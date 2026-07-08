import React from 'react';
import { Settings2, Headphones, X, Power, Loader2 } from 'lucide-react';

const EffectModal = ({ 
  activeModal, 
  activeRackEffects, 
  updateEffectParam, 
  closeModal, 
  togglePreviewMode, 
  isPreviewMode, 
  isPreviewLoading 
}) => {
  if (!activeModal) return null;

  // دالة مساعدة لرسم أشرطة السحب بشكل نظيف
  const renderSlider = (effect, param, label, min, max, step, unit) => (
    <div className="flex items-center gap-4 mt-5 group">
      <span className="text-[11px] text-[#888888] group-hover:text-[#cccccc] transition-colors w-24 shrink-0 font-bold uppercase tracking-wider">{label}</span>
      <input 
        type="range" min={min} max={max} step={step} 
        value={activeRackEffects[effect][param]} 
        onChange={(e) => updateEffectParam(effect, param, e.target.value)} 
        className="flex-1 h-1 bg-[#1a1a1a] border border-[#333] rounded-lg appearance-none cursor-pointer accent-[#007acc] outline-none" 
      />
      <div className="bg-black border border-[#2a2a2a] rounded px-2 py-1 w-16 flex justify-center items-center">
         <span className="text-[11px] text-[#00ffcc] font-mono tracking-widest">{activeRackEffects[effect][param]}{unit}</span>
      </div>
    </div>
  );

  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex justify-center items-center">
      <div className="bg-[#181818] border border-[#333] rounded-md shadow-2xl w-[500px] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* رأس النافذة */}
        <div className="flex justify-between items-center px-4 py-3 border-b border-[#222] bg-[#252526]">
           <div className="flex items-center gap-2">
             <Settings2 className="w-4 h-4 text-[#007acc]" />
             <h3 className="text-white font-black text-[11px] uppercase tracking-[0.2em] text-[#007acc]">
               {activeModal.replace('_', ' ')} Processor
             </h3>
           </div>
           <div className="flex items-center gap-3">
             {isPreviewLoading && <Loader2 className="w-4 h-4 text-[#007acc] animate-spin" />}
             <button onClick={closeModal} className="text-gray-500 hover:text-white transition-colors bg-[#222] hover:bg-red-500 rounded p-1"><X className="w-4 h-4"/></button>
           </div>
        </div>

        {/* محتوى النافذة (الـ 11 فلتر) */}
        <div className="p-6 bg-[#181818] max-h-[60vh] overflow-y-auto custom-scrollbar">
          {activeModal === 'ai_restoration' && (
            <>
              {renderSlider('noise_gate', 'threshold', 'Gate Thresh', -60, 0, 1, ' dB')}
              {renderSlider('de_esser', 'intensity', 'De-Esser', 0, 100, 1, ' %')}
              {renderSlider('de_clicker', 'sensitivity', 'De-Clicker', 0, 100, 1, ' %')}
            </>
          )}
          {activeModal === 'amplitude' && (
            <>
              {renderSlider('compressor', 'threshold', 'Comp Thresh', -40, 0, 1, ' dB')}
              {renderSlider('compressor', 'ratio', 'Comp Ratio', 1, 10, 0.5, ' :1')}
              {renderSlider('limiter', 'threshold', 'Limit Thresh', -10, 0, 0.5, ' dB')}
            </>
          )}
          {activeModal === 'eq' && (
            <>
              {renderSlider('eq', 'highpass_cutoff', 'Bass Cut (HPF)', 20, 300, 5, ' Hz')}
              {renderSlider('eq', 'mid_freq', 'Mid Freq', 500, 4000, 10, ' Hz')}
              {renderSlider('eq', 'mid_gain', 'Mid Gain', -12, 12, 0.5, ' dB')}
            </>
          )}
          {activeModal === 'delay' && (
            <>
              {renderSlider('delay', 'delay_time', 'Echo Time', 0.1, 1.5, 0.1, ' s')}
              {renderSlider('delay', 'feedback', 'Feedback', 0, 1.0, 0.05, ' x')}
            </>
          )}
          {activeModal === 'reverb' && (
            <>
              {renderSlider('reverb', 'room_size', 'Room Size', 0, 1.0, 0.05, ' x')}
              {renderSlider('reverb', 'damping', 'Damping', 0, 1.0, 0.05, ' x')}
            </>
          )}
          {activeModal === 'modulation' && (
            <>
              {renderSlider('chorus', 'rate_hz', 'Chorus Rate', 0.1, 5.0, 0.1, ' Hz')}
              {renderSlider('flanger', 'depth', 'Flanger Depth', 0, 100, 1, ' %')}
              {renderSlider('phaser', 'rate_hz', 'Phaser Rate', 0.1, 5.0, 0.1, ' Hz')}
            </>
          )}
          {activeModal === 'time_pitch' && (
            <>
              {renderSlider('pitch_shift', 'semitones', 'Pitch Shift', -12, 12, 1, ' st')}
              {renderSlider('time_stretch', 'speed', 'Speed Stretch', 0.5, 2.0, 0.05, ' x')}
            </>
          )}
          {activeModal === 'stereo' && (
            <>
              {renderSlider('stereo_expand', 'width', 'Stereo Width', 0, 200, 5, ' %')}
              {renderSlider('stereo_pan', 'pan', 'L/R Panning', -100, 100, 5, ' %')}
            </>
          )}
          {activeModal === 'special' && (
            <>
              {renderSlider('distortion', 'drive', 'Distortion', 0, 20, 0.5, ' dB')}
              {renderSlider('lofi', 'bit_depth', 'Vinyl Bit-crush', 4, 16, 1, ' bit')}
            </>
          )}
          {activeModal === 'diagnostics' && (
            <>
              {renderSlider('diagnostics', 'clip_detect', 'Clipping Ceil', -2.0, 0, 0.1, ' dB')}
            </>
          )}
          {activeModal === 'vst_manager' && (
            <div className="mt-2 flex flex-col gap-2">
              <span className="text-[11px] text-[#888888] font-bold uppercase">Select VST3 Plugin:</span>
              <select 
                value={activeRackEffects.vst_manager.plugin_name}
                onChange={(e) => updateEffectParam('vst_manager', 'plugin_name', e.target.value)}
                className="w-full bg-black text-white border border-[#444] p-2 rounded text-[11px] outline-none font-mono"
              >
                <option value="none">None (Internal DSP Engine)</option>
                <option value="FabFilter_ProQ3.vst3">FabFilter Pro-Q 3</option>
                <option value="Waves_L2.vst3">Waves L2 Ultramaximizer</option>
              </select>
            </div>
          )}
        </div>

        {/* ذيل النافذة */}
        <div className="px-5 py-4 border-t border-[#222] bg-[#1e1e1e] flex justify-between items-center">
           <button 
              onClick={togglePreviewMode}
              className={`flex items-center gap-2 px-4 py-2 rounded text-[11px] font-black tracking-widest transition-all border
                ${isPreviewMode ? 'bg-[#007acc]/10 text-[#007acc] border-[#007acc] shadow-[0_0_15px_rgba(0,122,204,0.4)]' : 'bg-black text-gray-400 border-[#333] hover:border-[#555] hover:text-white'}`}
           >
              <Power className={`w-3.5 h-3.5 ${isPreviewMode ? 'animate-pulse' : ''}`} />
              {isPreviewMode ? 'LIVE PREVIEW: ON' : 'PREVIEW: OFF'}
           </button>
           
           <button onClick={closeModal} className="bg-[#2a2a2a] hover:bg-[#444] text-white px-8 py-2 rounded text-[11px] font-bold tracking-widest border border-[#444] transition-colors">
              CONFIRM
           </button>
        </div>
      </div>
    </div>
  );
};

export default EffectModal;