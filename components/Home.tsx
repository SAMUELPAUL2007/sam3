
import React from 'react';
import { View } from '../types';

interface HomeProps {
  onNavigate: (view: View) => void;
}

const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-12">
      <div className="text-center max-w-3xl px-4">
        <h1 className="text-6xl md:text-9xl font-orbitron font-black tracking-tighter mb-6 bg-gradient-to-b from-white to-white/30 bg-clip-text text-transparent">
          SAM OS
        </h1>
        <p className="text-slate-400 text-lg md:text-xl font-light leading-relaxed max-w-xl mx-auto">
          A high-fidelity interface for intelligence, music, and leisure. Seamless, simple, and powerful.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
        <ModuleCard 
          icon="fa-brain" 
          title="AI CHAT" 
          desc="Consult with SAM, your personal AI partner."
          color="cyan"
          onClick={() => onNavigate(View.CHAT)}
        />
        <ModuleCard 
          icon="fa-music" 
          title="MUSIC" 
          desc="Stream sounds from across the globe."
          color="magenta"
          onClick={() => onNavigate(View.MUSIC)}
        />
        <ModuleCard 
          icon="fa-gamepad" 
          title="ARCADE" 
          desc="Quick, offline challenges to test your skills."
          color="blue"
          onClick={() => onNavigate(View.GAMES)}
        />
      </div>
    </div>
  );
};

const ModuleCard: React.FC<{
  icon: string;
  title: string;
  desc: string;
  color: string;
  onClick: () => void;
}> = ({ icon, title, desc, color, onClick }) => {
  const themes: any = {
    cyan: "border-cyan-500/20 hover:border-cyan-500/50 hover:bg-cyan-500/5",
    magenta: "border-fuchsia-500/20 hover:border-fuchsia-500/50 hover:bg-fuchsia-500/5",
    blue: "border-blue-500/20 hover:border-blue-500/50 hover:bg-blue-500/5"
  };

  return (
    <button 
      onClick={onClick}
      className={`glass group p-10 rounded-[2.5rem] border ${themes[color]} transition-all duration-500 text-left flex flex-col items-start h-full shadow-lg transform hover:-translate-y-2`}
    >
      <div className="mb-8 w-16 h-16 rounded-2xl glass-bright flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
        <i className={`fas ${icon} text-white`}></i>
      </div>
      <h3 className="text-2xl font-orbitron font-black mb-3 text-white">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed mb-6 font-light">{desc}</p>
      <div className="mt-auto text-[9px] font-orbitron tracking-[0.3em] text-white/30 group-hover:text-white transition-colors uppercase">
        Launch Module
      </div>
    </button>
  );
};

export default Home;
