import React from 'react';
import AudioWorkspace from './components/AudioRealm/AudioWorkspace';

function App() {
  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans overflow-hidden">
      {/* استدعاء بوابة الصوت كشاشة رئيسية حالياً */}
      <AudioWorkspace />
    </div>
  );
}

export default App;