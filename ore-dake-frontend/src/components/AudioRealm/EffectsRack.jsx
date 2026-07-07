import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Power, Settings2, Trash2, Plus } from 'lucide-react';

const EffectsRack = () => {
  // التصنيفات مطابقة تماماً لصورة Adobe Audition
  const effectCategories = [
    { id: 'amp', name: 'Amplitude and Compression', items: ['Amplify', 'Dynamics Processing', 'Hard Limiter', 'Multiband Compressor'] },
    { id: 'delay', name: 'Delay and Echo', items: ['Analog Delay', 'Delay', 'Echo'] },
    { id: 'diag', name: 'Diagnostics', items: ['DeClipper', 'DeClicker'] },
    { id: 'eq', name: 'Filter and EQ', items: ['Parametric Equalizer', 'Graphic Equalizer (30 Bands)', 'Notch Filter'] },
    { id: 'mod', name: 'Modulation', items: ['Chorus', 'Flanger', 'Phaser'] },
    { id: 'noise', name: 'Noise Reduction / Restoration', items: ['DeepFilterNet3 (AI)', 'Adaptive Noise Reduction', 'DeReverb'] },
    { id: 'reverb', name: 'Reverb', items: ['Convolution Reverb', 'Studio Reverb'] },
    { id: 'special', name: 'Special', items: ['Distortion', 'Vocal Enhancer'] },
    { id: 'stereo', name: 'Stereo Imagery', items: ['Center Channel Extractor', 'Stereo Expander'] },
    { id: 'time', name: 'Time and Pitch', items: ['Pitch Shifter', 'Stretch and Pitch'] },
    { id: 'vst', name: 'VST / VST3', items: ['FabFilter Pro-Q 3', 'Waves CLA-76'] },
  ];

  const [expandedCategory, setExpandedCategory] = useState('eq');
  
  // محاكاة الفلاتر النشطة في الرف
  const [activeEffects, setActiveEffects] = useState([
    { id: 1, name: 'Adaptive Noise Reduction', power: true },
    { id: 2, name: 'Parametric Equalizer', power: true }
  ]);

  const toggleCategory = (id) => {
    setExpandedCategory(expandedCategory === id ? null : id);
  };

  return (
    <div className="flex flex-col h-full bg-[#252526] text-[#cccccc] text-[11px] select-none">
      
      {/* 🟢 القسم الأول: رف الفلاتر النشطة (Active Rack Slots) */}
      <div className="p-2 border-b border-[#111111]">
        <div className="flex justify-between items-center mb-2 px-1 text-[10px] text-[#888888] uppercase font-bold tracking-wider">
          <span>Rack Slots</span>
          <span>Mix</span>
        </div>
        
        <div className="space-y-1">
          {activeEffects.map((effect, index) => (
            <div key={effect.id} className="bg-[#1e1e1e] border border-[#333333] flex items-center group hover:border-[#555555] transition-colors">
              {/* زر التشغيل/الإيقاف */}
              <button className={`p-1.5 border-r border-[#333333] ${effect.power ? 'text-[#00ff00]' : 'text-[#555555]'} hover:bg-[#333333]`}>
                <Power size={12} />
              </button>
              
              {/* اسم الفلتر */}
              <div className="flex-1 px-2 py-1.5 truncate cursor-pointer font-medium text-[#eeeeee]">
                <span className="text-[#555555] mr-2 text-[9px]">{index + 1}</span>
                {effect.name}
              </div>

              {/* أزرار التحكم */}
              <div className="flex items-center gap-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-1 hover:bg-[#444444] rounded text-[#007acc]"><Settings2 size={12} /></button>
                <button className="p-1 hover:bg-[#444444] rounded text-red-400"><Trash2 size={12} /></button>
              </div>
            </div>
          ))}
          
          {/* شق فارغ لإضافة فلتر */}
          <div className="bg-[#1e1e1e] border border-[#333333] border-dashed flex items-center p-1.5 cursor-pointer hover:border-[#555555] hover:bg-[#2a2a2b] transition-colors text-[#888888]">
            <Plus size={12} className="mr-2" />
            <span className="italic">Add Effect...</span>
          </div>
        </div>

        {/* أزرار التحكم في الرف بأكمله */}
        <div className="flex gap-1 mt-2">
          <button className="flex-1 bg-[#333333] hover:bg-[#444444] border border-[#111111] py-1 rounded-sm text-[10px] font-bold transition-colors">Apply Rack</button>
          <button className="px-2 bg-[#333333] hover:bg-[#444444] border border-[#111111] py-1 rounded-sm text-[10px] text-[#00ff00] transition-colors"><Power size={12}/></button>
        </div>
      </div>

      {/* 🟢 القسم الثاني: مكتبة الفلاتر (Effects Browser) */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-2 py-1.5 bg-[#2d2d2d] border-b border-[#111111] text-[10px] font-bold text-[#888888] uppercase tracking-wider">
          Effects Browser
        </div>
        
        <div className="pb-4">
          {effectCategories.map((category) => (
            <div key={category.id} className="border-b border-[#111111]/50">
              {/* عنوان التصنيف */}
              <button 
                onClick={() => toggleCategory(category.id)}
                className="w-full flex items-center px-2 py-1.5 hover:bg-[#333333] transition-colors text-left"
              >
                <span className="mr-1 text-[#888888]">
                  {expandedCategory === category.id ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                </span>
                <span className={expandedCategory === category.id ? 'text-white' : 'text-[#cccccc]'}>
                  {category.name}
                </span>
              </button>
              
              {/* قائمة الفلاتر الفرعية */}
              {expandedCategory === category.id && (
                <div className="bg-[#1e1e1e] py-1">
                  {category.items.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="pl-6 pr-2 py-1 hover:bg-[#007acc] hover:text-white cursor-pointer transition-colors text-[#aaaaaa]"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default EffectsRack;