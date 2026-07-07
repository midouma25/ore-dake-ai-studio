import React, { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import Timeline from 'wavesurfer.js/dist/plugins/timeline.esm.js';

const SmartAudioTimeline = ({ audioUrl }) => {
  const waveformRef = useRef(null);
  const timelineRef = useRef(null);
  const wavesurfer = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState('00:00:00.000');

  const formatTime = (seconds) => {
    const date = new Date(seconds * 1000);
    const mm = String(date.getUTCMinutes()).padStart(2, '0');
    const ss = String(date.getUTCSeconds()).padStart(2, '0');
    const ms = String(date.getUTCMilliseconds()).padStart(3, '0');
    return `${mm}:${ss}.${ms}`;
  };

  useEffect(() => {
    if (wavesurfer.current) wavesurfer.current.destroy();

    wavesurfer.current = WaveSurfer.create({
      container: waveformRef.current,
      waveColor: '#47a843', // أخضر استوديوهات Audition الكلاسيكي
      progressColor: '#6bf065', // لون التقدم الفاقع
      cursorColor: '#ff0000', // مؤشر أحمر حاد
      cursorWidth: 1,
      height: 180,
      normalize: true,
      backgroundColor: '#181818',
      plugins: [
        Timeline.create({
          container: timelineRef.current,
          height: 20,
          timeInterval: 1,
          primaryLabelInterval: 5,
          style: {
            fontSize: '10px',
            color: '#888888',
          }
        }),
      ],
    });

    wavesurfer.current.load(audioUrl);
    wavesurfer.current.on('play', () => setIsPlaying(true));
    wavesurfer.current.on('pause', () => setIsPlaying(false));
    wavesurfer.current.on('audioprocess', (time) => setCurrentTime(formatTime(time)));
    wavesurfer.current.on('seek', (progress) => setCurrentTime(formatTime(progress * wavesurfer.current.getDuration())));

    return () => wavesurfer.current.destroy();
  }, [audioUrl]);

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      
      {/* وحدة النقل الرقمية (Transport & Timecode) */}
      <div className="h-12 bg-[#252526] border-b border-[#111111] flex items-center px-4 justify-between shrink-0">
        <div className="flex items-center gap-1 bg-[#1e1e1e] p-1 border border-[#333333] rounded-sm">
          <button onClick={() => wavesurfer.current?.stop()} className="w-8 h-6 flex justify-center items-center text-[#aaaaaa] hover:bg-[#444444] rounded-sm">
            <div className="w-2.5 h-2.5 bg-current"></div>
          </button>
          <button onClick={() => wavesurfer.current?.playPause()} className="w-8 h-6 flex justify-center items-center text-[#aaaaaa] hover:bg-[#444444] rounded-sm">
            {isPlaying ? (
              <div className="flex gap-1"><div className="w-1 h-2.5 bg-current"></div><div className="w-1 h-2.5 bg-current"></div></div>
            ) : (
              <div className="w-0 h-0 border-t-[5px] border-t-transparent border-l-[8px] border-l-current border-b-[5px] border-b-transparent ml-1"></div>
            )}
          </button>
          <button className="w-8 h-6 flex justify-center items-center text-[#aaaaaa] hover:bg-[#444444] rounded-sm">
             <div className="w-2.5 h-2.5 rounded-full bg-red-600"></div>
          </button>
        </div>

        {/* Timecode Box */}
        <div className="font-mono text-xl text-[#00ff00] bg-black px-3 py-1 border border-[#333333] shadow-inner tracking-widest">
          {currentTime}
        </div>
      </div>

      {/* مسطرة الوقت (Timeline Ruler) */}
      <div ref={timelineRef} className="w-full bg-[#252526] border-b border-[#111111] ml-[240px]"></div>

      {/* 📊 منطقة المسار (Track Details & Waveform) */}
      <div className="flex flex-1 w-full bg-[#1e1e1e]">
        
        {/* رأس المسار (Track Header - Audition Style) */}
        <div className="w-[240px] bg-[#252526] border-r border-b border-[#111111] p-2 flex flex-col shrink-0">
          <div className="flex justify-between items-center mb-2">
            <input type="text" defaultValue="Track 1" className="bg-transparent border-none text-white font-semibold focus:outline-none focus:bg-[#333333] px-1 w-2/3" />
            <span className="text-[10px] text-[#888888]">WAV</span>
          </div>
          
          <div className="flex gap-1 mb-3">
            <button className="w-6 h-6 flex items-center justify-center bg-[#333333] border border-[#111111] rounded-sm text-[#aaaaaa] hover:bg-[#444444] text-[10px] font-bold">M</button>
            <button className="w-6 h-6 flex items-center justify-center bg-[#333333] border border-[#111111] rounded-sm text-[#aaaaaa] hover:bg-[#444444] text-[10px] font-bold">S</button>
            <button className="w-6 h-6 flex items-center justify-center bg-[#333333] border border-[#111111] rounded-sm text-[#aaaaaa] hover:bg-[#444444] text-[10px] font-bold text-red-500">R</button>
            <button className="w-6 h-6 flex items-center justify-center bg-[#333333] border border-[#111111] rounded-sm text-[#aaaaaa] hover:bg-[#444444] text-[10px] font-bold text-blue-400">I</button>
          </div>

          <div className="space-y-2">
            {/* Volume Control */}
            <div className="flex items-center gap-2">
              <span className="text-[9px] text-[#888888] w-6">VOL</span>
              <input type="range" className="flex-1 h-1 bg-black rounded-lg appearance-none cursor-pointer accent-[#007acc]" />
              <span className="text-[9px] text-white w-6 text-right">0dB</span>
            </div>
            {/* Pan Control */}
            <div className="flex items-center gap-2">
              <span className="text-[9px] text-[#888888] w-6">PAN</span>
              <input type="range" className="flex-1 h-1 bg-black rounded-lg appearance-none cursor-pointer accent-[#007acc]" />
              <span className="text-[9px] text-white w-6 text-right">C</span>
            </div>
          </div>
        </div>

        {/* الموجة الصوتية (Waveform Display) */}
        <div className="flex-1 relative border-b border-[#111111]">
          <div ref={waveformRef} className="absolute inset-0" />
        </div>

        {/* Fake dB Meter (على الجانب الأيمن) */}
        <div className="w-4 bg-[#111111] border-l border-[#222222] flex flex-col p-0.5 justify-end gap-0.5">
           {/* محاكاة للمبات مستوى الصوت */}
           <div className="h-4 bg-red-600/20 w-full"></div>
           <div className="h-8 bg-yellow-500/20 w-full"></div>
           <div className="h-full bg-green-500/40 w-full border-t border-green-500"></div>
        </div>
      </div>
      
    </div>
  );
};

export default SmartAudioTimeline;