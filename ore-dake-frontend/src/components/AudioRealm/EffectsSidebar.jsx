import React from 'react';
import { Settings2, Power } from 'lucide-react';

const EffectsSidebar = ({ activeRackEffects, updateEffectParam, setActiveModal, applyEffects, isProcessing, audioFile, renderProgress }) => {
  
  // قائمة المؤثرات الـ 11 التي طلبناها
  const rackSections = [
    { id: 'ai_restoration', title: '1. Noise Reduction / Restoration', toggleKey: 'deepfilter' },
    { id: 'amplitude', title: '2. Amplitude and Compression', toggleKey: 'compressor' },
    { id: 'eq', title: '3. Filter and EQ', toggleKey: 'eq' },
    { id: 'delay', title: '4. Delay and Echo', toggleKey: 'delay' },
    { id: 'reverb', title: '5. Reverb (Space)', toggleKey: 'reverb' },
    { id: 'modulation', title: '6. Modulation FX', toggleKey: 'chorus' },
    { id: 'time_pitch', title: '7. Time and Pitch', toggleKey: 'pitch_shift' },
    { id: 'stereo', title: '8. Stereo Imagery', toggleKey: 'stereo_expand' },
    { id: 'special', title: '9. Special Effects', toggleKey: 'distortion' },
    { id: 'diagnostics', title: '10. Diagnostics (Clipping)', toggleKey: 'diagnostics' },
    { id: 'vst_manager', title: '11. VST3 Plug-In Manager', toggleKey: 'vst_manager' },
  ];

  return (
    <aside className="w-[340px] bg-[#252526] border-r border-[#111111] flex flex-col z-10 overflow-y-auto custom-scrollbar shrink-0">
      <div className="p-4 border-b border-[#111111] bg-[#1e1e1e] min-h-full pb-8 flex flex-col">
        <h2 className="text-[12px] font-black text-white tracking-widest mb-5 uppercase text-[#aaaaaa]">MASTER EFFECTS RACK</h2>
        
        <div className="flex-1 space-y-2">
          {rackSections.map((section) => (
            <div key={section.id} className="bg-[#252526] p-2 border border-[#333333] rounded-sm flex justify-between items-center group hover:border-[#555] transition-colors">
              <span className={`text-[11px] font-bold tracking-wide ${section.id === 'ai_restoration' ? 'text-purple-400' : 'text-gray-300 group-hover:text-white'}`}>
                {section.title}
              </span>
              <div className="flex items-center gap-3">
                <button onClick={() => setActiveModal(section.id)} className="text-gray-500 hover:text-white opacity-0 group-hover:opacity-100 transition-all" title="Open Settings">
                  <Settings2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => updateEffectParam(section.toggleKey, 'active', !activeRackEffects[section.toggleKey].active)} 
                  className={`p-1 rounded transition-colors ${activeRackEffects[section.toggleKey].active ? (section.id === 'ai_restoration' ? 'text-purple-400 bg-purple-500/10' : 'text-[#007acc] bg-[#007acc]/10') : 'text-gray-600 hover:text-gray-400'}`}
                  title="Toggle Effect"
                >
                  <Power className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-[#333333]">
          <button 
            onClick={applyEffects}
            disabled={isProcessing || !audioFile}
            className={`w-full py-3 rounded-sm text-[11px] font-bold tracking-widest transition-all shadow-[0_0_15px_rgba(0,0,0,0.5)]
              ${isProcessing ? 'bg-[#444] text-[#888] animate-pulse' : !audioFile ? 'bg-[#1e1e1e] text-[#555] border border-[#333]' : 'bg-[#007acc] text-white hover:bg-[#005f9e]'}`}
          >
            {isProcessing ? `APPLYING EFFECTS... ${renderProgress}%` : 'APPLY EFFECTS RACK'}
          </button>
        </div>
      </div>
    </aside>
  );
};

export default EffectsSidebar;