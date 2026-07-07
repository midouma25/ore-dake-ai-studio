import React, { useState } from 'react';
import SmartAudioTimeline from './SmartAudioTimeline';
import { MousePointer2, Scissors, MoveHorizontal, ZoomIn, FileAudio, Sliders, Play, Pause, Square } from 'lucide-react';

const AudioWorkspace = () => {
  // ✅ 1. المكان الصحيح لجميع الـ States (في أعلى المكون مباشرة)
  const [audioFile, setAudioFile] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [activeTab, setActiveTab] = useState('effects');

  // هذه هي حالة الفلاتر الجديدة، يجب أن تكون هنا مع إخوتها
  const [activeRackEffects, setActiveRackEffects] = useState({
    compressor: { active: true, threshold: -20.0, ratio: 5.0 },
    eq_highpass: { active: true, cutoff: 120.0 },
    reverb: { active: true, room_size: 0.8, damping: 0.5 }
  });

 // 1. حالة جديدة لمعرفة هل السيرفر يعمل الآن أم لا (لعرض علامة تحميل)
  const [isProcessing, setIsProcessing] = useState(false);

  // 2. دالة الرفع (تكتفي بعرض الملف الخام في المشغل فقط)
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setAudioFile(file);
    setAudioUrl(URL.createObjectURL(file)); // رسم الموجة الأصلية
  };

  // 3. دالة المعالجة (تُستدعى فقط عند الضغط على زر Apply)
  const applyEffects = async () => {
    if (!audioFile) {
      alert("Please import an audio file first.");
      return;
    }

    setIsProcessing(true); // تشغيل علامة التحميل
    const formData = new FormData();
    formData.append('audioFile', audioFile);
    formData.append('effects', JSON.stringify(activeRackEffects));

    try {
      console.log('Rendering audio with current effects...');
      const response = await fetch('http://localhost:5000/api/studio/process', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (data.success && data.fileUrl) {
        console.log('Success! Replacing with processed audio...');
        setAudioUrl(data.fileUrl); // تحديث المشغل بالنسخة المعالجة
      }
    } catch (error) {
      console.error('Render failed:', error);
    } finally {
      setIsProcessing(false); // إيقاف علامة التحميل
    }
  };



  // دالة لتحديث قيم الفلاتر ديناميكياً
  const updateEffectParam = (effectName, paramName, value) => {
    setActiveRackEffects(prev => ({
      ...prev,
      [effectName]: {
        ...prev[effectName],
        [paramName]: parseFloat(value)
      }
    }));
  };


  return (
    <div className="h-screen w-full bg-[#181818] text-[#cccccc] flex flex-col font-sans overflow-hidden select-none text-[12px]">
      
      {/* 🟢 شريط القوائم العلوي (Menu Bar) */}
      <div className="h-7 bg-[#2d2d2d] border-b border-[#111111] flex items-center px-2 gap-4 text-[11px]">
        <div className="flex items-center gap-1 mr-4">
          <span className="font-bold text-white tracking-wide">ORE DAKE</span>
          <span className="text-[#888888]">Audition AI</span>
        </div>
        {['File', 'Edit', 'Multitrack', 'Clip', 'Effects', 'Favorites', 'View', 'Window', 'Help'].map(menu => (
          <button key={menu} className="hover:bg-[#444444] px-2 py-0.5 rounded-sm transition-colors">{menu}</button>
        ))}
      </div>

      {/* 🟢 شريط الأدوات (Tools Ribbon) */}
      <div className="h-10 bg-[#333333] border-b border-[#111111] flex items-center px-2 justify-between shadow-md z-10">
        <div className="flex items-center gap-1 bg-[#1e1e1e] p-1 rounded-sm border border-[#222222]">
          <button className="p-1.5 bg-[#444444] rounded-sm text-white shadow-inner"><MousePointer2 size={14} /></button>
          <button className="p-1.5 hover:bg-[#444444] rounded-sm text-[#aaaaaa] hover:text-white"><Scissors size={14} /></button>
          <button className="p-1.5 hover:bg-[#444444] rounded-sm text-[#aaaaaa] hover:text-white"><MoveHorizontal size={14} /></button>
          <button className="p-1.5 hover:bg-[#444444] rounded-sm text-[#aaaaaa] hover:text-white"><ZoomIn size={14} /></button>
        </div>

        <div className="flex gap-2">
           <label className="bg-[#007acc] hover:bg-[#005f9e] text-white px-3 py-1 rounded-sm cursor-pointer border border-[#005f9e] transition-colors">
            Import Media
            <input type="file" accept="audio/*" className="hidden" onChange={handleFileUpload} />
          </label>
        </div>
      </div>
{/* 🚀 زر تطبيق الفلاتر (Render Button) */}
            <div className="mt-4 pt-4 border-t border-[#333333]">
              <button 
                onClick={applyEffects}
                disabled={isProcessing || !audioFile}
                className={`w-full py-2 rounded-sm text-[11px] font-bold tracking-wider transition-all shadow-lg
                  ${isProcessing 
                    ? 'bg-[#444444] text-[#888888] cursor-not-allowed' 
                    : !audioFile 
                      ? 'bg-[#1e1e1e] text-[#555555] border border-[#333333] cursor-not-allowed'
                      : 'bg-[#007acc] hover:bg-[#005f9e] text-white border border-[#005f9e]'
                  }`}
              >
                {isProcessing ? 'RENDERING AUDIO...' : 'APPLY EFFECTS RACK'}
              </button>
            </div>
      {/* 🟢 مساحة العمل الرئيسية (Main Workspace) */}
      <div className="flex-1 flex overflow-hidden bg-[#1e1e1e]">
        
        {/* اللوحة الجانبية (Docked Panel) */}
{/* اللوحة الجانبية (Docked Panel) */}
        <aside className="w-80 bg-[#252526] border-r border-[#111111] flex flex-col z-10 overflow-y-auto">
          <div className="p-3 border-b border-[#111111] bg-[#1e1e1e]">
            <h2 className="text-[11px] font-bold text-[#888888] uppercase tracking-widest mb-3">Effects Rack</h2>
            
            {/* 🎚️ تحكم الكومبريسور (Compressor) */}
            <div className="mb-4 bg-[#252526] p-2 border border-[#333333] rounded-sm">
              <div className="flex justify-between text-[10px] text-white mb-2 font-bold">
                <span>1. Compressor</span>
                <span className="text-[#007acc]">Active</span>
              </div>
              
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[9px] text-[#888888] w-12">Thresh</span>
                <input 
                  type="range" min="-40" max="0" step="1" 
                  value={activeRackEffects.compressor.threshold} 
                  onChange={(e) => updateEffectParam('compressor', 'threshold', e.target.value)}
                  className="flex-1 h-1 bg-black rounded-lg appearance-none cursor-pointer accent-[#007acc]" 
                />
                <span className="text-[9px] text-white w-8 text-right">{activeRackEffects.compressor.threshold}dB</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[9px] text-[#888888] w-12">Ratio</span>
                <input 
                  type="range" min="1" max="20" step="0.5" 
                  value={activeRackEffects.compressor.ratio} 
                  onChange={(e) => updateEffectParam('compressor', 'ratio', e.target.value)}
                  className="flex-1 h-1 bg-black rounded-lg appearance-none cursor-pointer accent-[#007acc]" 
                />
                <span className="text-[9px] text-white w-8 text-right">{activeRackEffects.compressor.ratio}:1</span>
              </div>
            </div>

            {/* 🎚️ تحكم الصدى (Reverb) */}
            <div className="bg-[#252526] p-2 border border-[#333333] rounded-sm">
              <div className="flex justify-between text-[10px] text-white mb-2 font-bold">
                <span>2. Studio Reverb</span>
                <span className="text-[#007acc]">Active</span>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-[9px] text-[#888888] w-12">Room Size</span>
                <input 
                  type="range" min="0" max="1" step="0.1" 
                  value={activeRackEffects.reverb.room_size} 
                  onChange={(e) => updateEffectParam('reverb', 'room_size', e.target.value)}
                  className="flex-1 h-1 bg-black rounded-lg appearance-none cursor-pointer accent-[#007acc]" 
                />
                <span className="text-[9px] text-white w-8 text-right">{Math.round(activeRackEffects.reverb.room_size * 100)}%</span>
              </div>
            </div>

          </div>
        </aside>

        {/* منطقة الخط الزمني (Timeline Area) */}
        <main className="flex-1 flex flex-col relative bg-[#1e1e1e]">
          {audioUrl ? (
            <SmartAudioTimeline audioUrl={audioUrl} />
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <span className="text-[#555555] text-lg font-semibold tracking-widest uppercase">No Media Loaded</span>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AudioWorkspace;