import React, { useState } from 'react';
import SmartAudioTimeline from './SmartAudioTimeline';
import EffectsRack from './EffectsRack';
import { Upload, Mic, Settings } from 'lucide-react';

const AudioWorkspace = () => {
  const [audioFile, setAudioFile] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);

  // دالة استقبال الملف من المستخدم
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAudioFile(file);
      setAudioUrl(URL.createObjectURL(file));
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#0a0a0a]">
      
      {/* الشريط الجانبي: رف الفلاتر (Effects Rack) */}
      <div className="w-80 bg-[#121212] border-r border-gray-800 flex flex-col">
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-200">Effects Rack</h2>
          <Settings size={18} className="text-gray-400" />
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {/* سنقوم ببناء الفلاتر هنا لاحقاً */}
          <EffectsRack />
        </div>
      </div>

      {/* المنطقة الرئيسية: مساحة العمل والخط الزمني */}
      <div className="flex-1 flex flex-col">
        
        {/* شريط الأدوات العلوي (Top Toolbar) */}
        <div className="h-14 bg-[#121212] border-b border-gray-800 flex items-center px-4 justify-between">
          <h1 className="text-xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            ORE DAKE STUDIO
          </h1>
          
          <div className="flex gap-4">
            <button className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 px-4 py-1.5 rounded-md text-sm transition-colors">
              <Mic size={16} className="text-red-400" />
              Record
            </button>
            <label className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-1.5 rounded-md text-sm cursor-pointer transition-colors">
              <Upload size={16} />
              Import Audio
              <input type="file" accept="audio/*" className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
        </div>

        {/* منطقة الخط الزمني (Timeline Area) */}
        <div className="flex-1 p-6 bg-[#0f0f13] flex flex-col">
          {audioUrl ? (
            <SmartAudioTimeline audioUrl={audioUrl} />
          ) : (
            <div className="flex-1 flex items-center justify-center border-2 border-dashed border-gray-800 rounded-xl">
              <div className="text-center text-gray-500">
                <Upload size={48} className="mx-auto mb-4 opacity-50" />
                <p>Import an audio file to start processing</p>
              </div>
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
};

export default AudioWorkspace;