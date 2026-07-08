import React, { useState, useRef, useEffect } from 'react';
import { MousePointer2, Scissors, MoveHorizontal, ZoomIn } from 'lucide-react';
import SmartAudioTimeline from './SmartAudioTimeline';
import EffectsSidebar from './EffectsSidebar';
import EffectModal from './EffectModal';

const AudioWorkspace = () => {
  const [audioFile, setAudioFile] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);

  const [activeModal, setActiveModal] = useState(null); 
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  
  // 👻 المشغل الشبحي المستقل (لن يتدخل في مشغل الموجة الرئيسي أبداً)
  const previewAudioRef = useRef(new Audio());
  const previewTimeoutRef = useRef(null);

  // حالة الفلاتر الـ 11 الشاملة
  const [activeRackEffects, setActiveRackEffects] = useState({
    deepfilter: { active: false },
    noise_gate: { active: false, threshold: -40.0 },
    de_esser: { active: false, intensity: 50 },
    de_clicker: { active: false, sensitivity: 50 },
    compressor: { active: true, threshold: -20.0, ratio: 4.0 },
    limiter: { active: false, threshold: -0.5 },
    eq: { active: true, highpass_cutoff: 80, mid_freq: 1000, mid_gain: 0, lowpass_cutoff: 12000 },
    delay: { active: false, delay_time: 0.3, feedback: 0.3 }, 
    reverb: { active: false, room_size: 0.5, damping: 0.5 }, 
    chorus: { active: false, depth: 0.5, rate_hz: 1.5 },
    flanger: { active: false, depth: 50, feedback: 30 },
    phaser: { active: false, rate_hz: 1.0, depth: 50 },
    pitch_shift: { active: false, semitones: 0 },
    time_stretch: { active: false, speed: 1.0 },
    stereo_expand: { active: false, width: 100 },
    stereo_pan: { active: false, pan: 0 },
    distortion: { active: false, drive: 5.0 },
    lofi: { active: false, bit_depth: 8 },
    diagnostics: { active: false, clip_detect: -0.1 },
    vst_manager: { active: false, plugin_name: 'none' }
  });

  const updateEffectParam = (effectName, paramName, value) => {
    setActiveRackEffects(prev => {
      let finalValue = typeof value === 'boolean' || paramName === 'plugin_name' ? value : parseFloat(value);
      if (typeof finalValue === 'number' && isNaN(finalValue)) finalValue = 0; 
      return { ...prev, [effectName]: { ...prev[effectName], [paramName]: finalValue } };
    });

    // 🚀 إعادة إرسال البيانات لسيرفر Python لكي تُطبق الفلاتر الثقيلة فعلياً
    if (audioFile && isPreviewMode) {
      clearTimeout(previewTimeoutRef.current);
      previewTimeoutRef.current = setTimeout(() => { triggerLivePreview(); }, 400); 
    }
  };

  const triggerLivePreview = async () => {
    if (!audioFile) return;
    setIsPreviewLoading(true);
    const formData = new FormData();
    formData.append('audioFile', audioFile); 
    formData.append('effects', JSON.stringify(activeRackEffects));

    try {
      const response = await fetch('http://localhost:5000/api/studio/preview', { method: 'POST', body: formData });
      const data = await response.json();
      
      if (data.success && data.previewUrl) {
        const mainAudio = document.querySelector('audio'); 
        const ghost = previewAudioRef.current;
        ghost.src = data.previewUrl;
        
        ghost.onloadeddata = () => {
          if (mainAudio) {
            ghost.currentTime = mainAudio.currentTime; 
            if (!mainAudio.paused) ghost.play().catch(e => console.log(e)); 
          } else {
            ghost.play().catch(e => console.log(e));
          }
          setIsPreviewLoading(false);
        };
      }
    } catch (err) {
      console.error("Preview failed", err);
      setIsPreviewLoading(false);
    }
  };

  const togglePreviewMode = () => {
    const mainAudio = document.querySelector('audio');
    
    if (!isPreviewMode) {
      setIsPreviewMode(true);
      if (mainAudio) {
        mainAudio.muted = true; // نكتم الصوت الأساسي لكي نسمع المعاينة فقط
        if (mainAudio.paused) mainAudio.play(); 
      }
      triggerLivePreview();
    } else {
      setIsPreviewMode(false);
      if (mainAudio) {
        mainAudio.currentTime = previewAudioRef.current.currentTime; 
        mainAudio.muted = false; // نرجع الصوت الأساسي
      }
      previewAudioRef.current.pause(); 
    }
  };

  const closeModal = () => {
    const mainAudio = document.querySelector('audio');
    if (mainAudio) {
      if (isPreviewMode) mainAudio.currentTime = previewAudioRef.current.currentTime;
      mainAudio.muted = false;
    }
    previewAudioRef.current.pause();
    setIsPreviewMode(false);
    setActiveModal(null);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAudioFile(file);
    setAudioUrl(URL.createObjectURL(file));
  };

  const applyEffects = async () => {
    if (!audioFile) return;
    setIsProcessing(true);
    setRenderProgress(10);
    const formData = new FormData();
    formData.append('audioFile', audioFile);
    formData.append('effects', JSON.stringify(activeRackEffects));

    try {
      const response = await fetch('http://localhost:5000/api/studio/process', { method: 'POST', body: formData });
      const initData = await response.json();
      if (initData.success && initData.jobId) {
        const pollInterval = setInterval(async () => {
          const statusRes = await fetch(`http://localhost:5000/api/studio/status/${initData.jobId}`);
          const statusData = await statusRes.json();
          if (statusData.success) {
            if (statusData.status === 'processing') setRenderProgress(statusData.progress || 50);
            else if (statusData.status === 'completed') {
              clearInterval(pollInterval);
              setAudioUrl(statusData.fileUrl);
              setIsProcessing(false);
              setRenderProgress(100);
            } else if (statusData.status === 'failed') {
              clearInterval(pollInterval);
              setIsProcessing(false);
            }
          }
        }, 1000);
      }
    } catch (error) { setIsProcessing(false); }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#1e1e1e] text-white font-sans overflow-hidden relative">
      
      {/* 1. استدعاء مكون النافذة العائمة المنفصل (سيقرأ البيانات من هذا الملف) */}
      <EffectModal 
        activeModal={activeModal} 
        activeRackEffects={activeRackEffects}
        updateEffectParam={updateEffectParam}
        closeModal={closeModal}
        togglePreviewMode={togglePreviewMode}
        isPreviewMode={isPreviewMode}
        isPreviewLoading={isPreviewLoading} // أعدنا مؤشر التحميل لكي تعرف أن السيرفر يعمل
      />

      {/* 2. الشريط العلوي للمشروع */}
      <header className="h-10 bg-[#252526] border-b border-[#111111] flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-6">
          <div className="text-[12px] m-0 p-0 leading-none select-none">
            <span className="font-black text-white tracking-widest">ORE DAKE</span>
            <span className="text-gray-400 font-bold ml-1">Audition AI</span>
          </div>
          <nav className="flex gap-4 text-[11px] text-[#aaaaaa] font-medium tracking-wide select-none">
            {['File', 'Edit', 'Multitrack', 'Clip', 'Effects', 'Favorites', 'View', 'Window', 'Help'].map(item => (
              <span key={item} className="hover:text-white cursor-pointer transition-colors">{item}</span>
            ))}
          </nav>
        </div>
        <label className="bg-[#007acc] hover:bg-[#005f9e] px-4 py-1 rounded-sm text-[11px] font-bold tracking-wider cursor-pointer transition-colors text-white shadow-md">
          Import Media
          <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
        </label>
      </header>

      {/* 3. شريط الأدوات (المقص والتكبير) */}
      <div className="h-10 bg-[#1e1e1e] border-b border-[#111111] flex items-center px-4 gap-4 shrink-0">
        <div className="flex bg-[#252526] rounded-sm border border-[#333333] overflow-hidden">
          <button className="p-1 hover:bg-[#333333] text-gray-300 transition-colors bg-[#333333]"><MousePointer2 className="w-4 h-4" /></button>
          <button className="p-1 hover:bg-[#333333] text-gray-400 transition-colors border-l border-[#333333]"><Scissors className="w-4 h-4" /></button>
          <button className="p-1 hover:bg-[#333333] text-gray-400 transition-colors border-l border-[#333333]"><MoveHorizontal className="w-4 h-4" /></button>
        </div>
        <div className="flex bg-[#252526] rounded-sm border border-[#333333] overflow-hidden">
           <button className="p-1 hover:bg-[#333333] text-gray-400 transition-colors"><ZoomIn className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        
        {/* 4. استدعاء مكون الرف الجانبي المنفصل */}
        <EffectsSidebar 
          activeRackEffects={activeRackEffects}
          updateEffectParam={updateEffectParam}
          setActiveModal={setActiveModal}
          applyEffects={applyEffects}
          isProcessing={isProcessing}
          audioFile={audioFile}
          renderProgress={renderProgress}
        />

        {/* 5. مساحة العمل (الموجة الصوتية) */}
        <main className="flex-1 bg-[#121212] flex flex-col justify-center items-center relative">
          {audioUrl ? (
             <div className="w-4/5 p-6 bg-[#1a1a1a] border border-[#2a2a2a] rounded shadow-2xl relative overflow-hidden">
                {/* عاد المشغل الأساسي للعمل بحرية تامة دون اختطاف من المتصفح! */}
                <SmartAudioTimeline audioUrl={audioUrl} /> 
             </div>
          ) : (
            <h2 className="text-[13px] font-bold tracking-[0.2em] text-[#444444] m-0 p-0 select-none">NO MEDIA LOADED</h2>
          )}
        </main>
      </div>
    </div>
  );
};

export default AudioWorkspace;