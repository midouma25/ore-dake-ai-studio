import React, { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { Play, Pause, SkipBack } from 'lucide-react';

const SmartAudioTimeline = ({ audioUrl }) => {
  const waveformRef = useRef(null);
  const wavesurfer = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    // تدمير النسخة القديمة إذا تم رفع ملف جديد
    if (wavesurfer.current) {
      wavesurfer.current.destroy();
    }

    // تهيئة WaveSurfer
    wavesurfer.current = WaveSurfer.create({
      container: waveformRef.current,
      waveColor: '#4f46e5', // لون الموجة (Indigo)
      progressColor: '#818cf8', // لون التقدم
      cursorColor: '#ffffff',
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      height: 128,
      normalize: true, // تكبير الموجات الضعيفة بصرياً
    });

    // تحميل الملف الصوتي
    wavesurfer.current.load(audioUrl);

    // متابعة حالة التشغيل
    wavesurfer.current.on('play', () => setIsPlaying(true));
    wavesurfer.current.on('pause', () => setIsPlaying(false));

    return () => {
      wavesurfer.current.destroy();
    };
  }, [audioUrl]);

  const togglePlay = () => {
    wavesurfer.current.playPause();
  };

  const stopAudio = () => {
    wavesurfer.current.stop();
    wavesurfer.current.seekTo(0);
  };

  return (
    <div className="bg-[#18181b] border border-gray-800 rounded-xl p-4 flex flex-col gap-4 shadow-2xl">
      {/* أزرار التحكم بالمشغل */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">Master Track</h3>
        <div className="flex items-center gap-3">
          <button onClick={stopAudio} className="p-2 hover:bg-gray-700 rounded-full text-gray-300">
            <SkipBack size={18} />
          </button>
          <button onClick={togglePlay} className="p-2 bg-indigo-600 hover:bg-indigo-500 rounded-full text-white shadow-lg shadow-indigo-900/50">
            {isPlaying ? <Pause size={20} /> : <Play size={20} fill="currentColor" />}
          </button>
        </div>
      </div>

      {/* حاوية الموجة الصوتية */}
      <div ref={waveformRef} className="w-full bg-[#0a0a0a] rounded-lg overflow-hidden border border-gray-800" />
    </div>
  );
};

export default SmartAudioTimeline;