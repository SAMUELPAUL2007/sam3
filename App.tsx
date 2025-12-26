
import React, { useState } from 'react';
import { View } from './types';
import Home from './components/Home';
import ChatSam from './components/ChatSam';
import MusicHub from './components/MusicHub';
import Arcade from './components/Arcade';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.HOME);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleReload = () => {
    setRefreshKey(prev => prev + 1);
  };

  const renderView = () => {
    switch (currentView) {
      case View.HOME: return <Home key={`home-${refreshKey}`} onNavigate={setCurrentView} />;
      case View.CHAT: return <ChatSam key={`chat-${refreshKey}`} onBack={() => setCurrentView(View.HOME)} />;
      case View.MUSIC: return <MusicHub key={`music-${refreshKey}`} onBack={() => setCurrentView(View.HOME)} />;
      case View.GAMES: return <Arcade key={`arcade-${refreshKey}`} onBack={() => setCurrentView(View.HOME)} />;
      default: return <Home onNavigate={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-[#02040a]">
      {/* Precision Header - Inspired by Screenshot */}
      <nav className="sticky top-0 z-[500] px-6 py-5 flex items-center justify-between border-b border-white/5 bg-black/40 backdrop-blur-xl">
        <div 
          className="flex items-center space-x-4 cursor-pointer group" 
          onClick={() => setCurrentView(View.HOME)}
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-700 flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.4)] group-hover:scale-105 transition-transform duration-300">
            <i className="fas fa-atom text-white text-xl"></i>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-orbitron font-black text-white tracking-tighter leading-none">SAM OS</span>
            <span className="text-[8px] font-orbitron tracking-[0.4em] text-cyan-400 uppercase font-bold mt-1 opacity-80">STATUS: ACTIVE</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {currentView !== View.HOME && (
            <button 
              onClick={() => setCurrentView(View.HOME)}
              className="px-6 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-[10px] font-orbitron font-black text-white transition-all flex items-center space-x-2 uppercase tracking-[0.2em]"
            >
              <i className="fas fa-house text-[12px]"></i>
              <span>Home</span>
            </button>
          )}
          <button 
            onClick={handleReload}
            className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-cyan-500/50 flex items-center justify-center text-white hover:text-cyan-400 transition-all group"
            title="Refresh Interface"
          >
            <i className="fas fa-arrows-rotate text-sm group-active:rotate-180 transition-transform duration-500"></i>
          </button>
        </div>
      </nav>

      {/* Main Content Hub */}
      <main className="flex-1 flex flex-col items-center justify-start py-8 px-4">
        <div className="w-full max-w-6xl animate-fade-in">
          {renderView()}
        </div>
      </main>

      <footer className="py-6 text-center opacity-20 text-[9px] font-orbitron tracking-[0.8em] uppercase select-none pointer-events-none">
        Architected by SAM Neural Engine // v2.1.0
      </footer>
    </div>
  );
};

export default App;
