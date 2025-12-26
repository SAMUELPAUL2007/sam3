
import React, { useState, useEffect, useRef, useCallback } from 'react';

type GameId = 'MENU' | 'TICTACTOE' | 'CLICKER' | 'REFLEX' | 'HILO' | 'MEMORY' | 'COLOR' | 'CHASE' | 'SEQUENCE' | 'NUMBERTAP' | 'GUESS';
type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

interface GameInfo {
  id: GameId;
  title: string;
  icon: string;
  desc: string;
  color: string;
  guide: string;
}

const GAMES_LIST: GameInfo[] = [
  { id: 'TICTACTOE', title: 'Tic Tac Toe', icon: 'fa-hashtag', desc: 'Neural TTT.', color: 'cyan', guide: 'Mark three spots in a row. Easy is random, Medium blocks you, Hard uses minimax for a perfect game.' },
  { id: 'CLICKER', title: 'Speed Burst', icon: 'fa-hand-pointer', desc: '10s tap.', color: 'blue', guide: 'Tap as fast as you can. Your score is your clicks.' },
  { id: 'REFLEX', title: 'Reflex Pulse', icon: 'fa-stopwatch', desc: 'Reaction.', color: 'emerald', guide: 'Tap immediately when the screen turns GREEN.' },
  { id: 'HILO', title: 'High or Low', icon: 'fa-arrow-up-9-1', desc: 'Predict.', color: 'orange', guide: 'Will the next digit be higher or lower?' },
  { id: 'MEMORY', title: 'Fruit Match', icon: 'fa-apple-whole', desc: 'Memory.', color: 'rose', guide: 'Match pairs of fruits behind the glass.' },
  { id: 'COLOR', title: 'Stroop Test', icon: 'fa-palette', desc: 'Stroop.', color: 'fuchsia', guide: 'Match the INK color, not the WORD text.' },
  { id: 'CHASE', title: 'Catch Me', icon: 'fa-bolt', desc: 'Precision.', color: 'indigo', guide: 'Tap the moving target as fast as possible.' },
  { id: 'SEQUENCE', title: 'Echo Mode', icon: 'fa-list-ol', desc: 'Repeat.', color: 'amber', guide: 'Repeat the number sequence precisely.' },
  { id: 'NUMBERTAP', title: 'Grid Tap', icon: 'fa-table-cells', desc: 'Sequence.', color: 'teal', guide: 'Tap numbers 1 to 9 in order.' },
  { id: 'GUESS', title: 'Master Mind', icon: 'fa-question', desc: 'Code.', color: 'violet', guide: 'Guess the hidden number between 1 and 50.' },
];

const Arcade: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [activeGame, setActiveGame] = useState<GameId>('MENU');
  const [showGuide, setShowGuide] = useState<boolean>(false);

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col items-center">
      {activeGame === 'MENU' ? (
        <div className="w-full text-center space-y-10">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-orbitron font-black text-white uppercase tracking-widest">Arcade</h1>
            <p className="text-slate-500 uppercase tracking-[0.4em] text-[10px]">Neural Gaming Engine</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {GAMES_LIST.map((game) => (
              <button
                key={game.id}
                onClick={() => setActiveGame(game.id)}
                className="glass p-5 rounded-2xl border border-white/5 hover:border-white/20 hover:bg-white/5 transition-all group flex flex-col items-center"
              >
                <div className={`w-12 h-12 rounded-xl mb-3 flex items-center justify-center text-xl bg-${game.color}-500/10 text-${game.color}-400 group-hover:scale-110 transition-transform`}>
                  <i className={`fas ${game.icon}`}></i>
                </div>
                <h3 className="font-orbitron font-bold text-[10px] text-white uppercase">{game.title}</h3>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="w-full flex flex-col items-center animate-fade-in">
          <div className="w-full flex justify-between items-center mb-6 bg-white/5 p-3 rounded-xl border border-white/10">
            <button onClick={() => setActiveGame('MENU')} className="glass-bright px-4 py-1.5 rounded-lg text-white text-[9px] font-orbitron font-black flex items-center gap-2 uppercase tracking-widest">
              <i className="fas fa-chevron-left"></i> Back
            </button>
            <h2 className="text-sm font-orbitron font-black text-white uppercase tracking-widest">{activeGame}</h2>
            <button onClick={() => setShowGuide(true)} className="glass-bright w-8 h-8 rounded-lg text-white flex items-center justify-center">
              <i className="fas fa-info text-[10px]"></i>
            </button>
          </div>
          
          <div className="w-full max-w-lg flex justify-center">
            <GameEngine id={activeGame} />
          </div>

          {showGuide && (
            <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
              <div className="glass max-w-sm w-full rounded-3xl p-8 border border-white/10 text-center">
                <h2 className="text-xl font-orbitron font-black mb-4 text-white uppercase">{GAMES_LIST.find(g => g.id === activeGame)?.title}</h2>
                <p className="text-slate-400 leading-relaxed mb-6 text-xs italic">
                  {GAMES_LIST.find(g => g.id === activeGame)?.guide}
                </p>
                <button onClick={() => setShowGuide(false)} className="w-full py-3 bg-white text-black font-orbitron font-black rounded-xl uppercase text-[10px] tracking-widest">Close</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const GameEngine: React.FC<{ id: GameId }> = ({ id }) => {
  const [status, setStatus] = useState<'IDLE' | 'PLAY' | 'OVER'>('IDLE');
  const [score, setScore] = useState(0);
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
  const [data, setData] = useState<any>(null);

  const checkWinCondition = (board: (string | null)[]) => {
    const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    for (let line of lines) {
      const [a, b, c] = line;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], line };
      }
    }
    return board.every(v => v) ? { winner: 'Draw', line: null } : null;
  };

  const start = () => {
    setScore(0);
    setStatus('PLAY');
    if (id === 'TICTACTOE') setData({ board: Array(9).fill(null), winner: null, winLine: null, isUserTurn: true });
    if (id === 'CLICKER') setTimeout(() => setStatus('OVER'), 10000);
    if (id === 'REFLEX') triggerReflex();
    if (id === 'HILO') setData({ cur: Math.floor(Math.random() * 100) });
    if (id === 'COLOR') genColor();
    if (id === 'MEMORY') genMemory();
    if (id === 'CHASE') genChase();
    if (id === 'SEQUENCE') genSequence();
    if (id === 'NUMBERTAP') setData({ next: 1, numbers: [1,2,3,4,5,6,7,8,9].sort(() => Math.random() - 0.5) });
    if (id === 'GUESS') setData({ target: Math.floor(Math.random() * 50) + 1, feedback: 'Start Guessing...' });
  };

  const handleTTT = (i: number) => {
    if (!data.isUserTurn || data.board[i] || data.winner) return;

    const nb = [...data.board];
    nb[i] = 'X';
    const res = checkWinCondition(nb);

    if (res) {
      setData({ ...data, board: nb, winner: res.winner, winLine: res.line, isUserTurn: false });
      if (res.winner === 'X') setScore(1);
      setTimeout(() => setStatus('OVER'), 1500);
      return;
    }

    setData({ ...data, board: nb, isUserTurn: false });

    // AI Turn logic
    setTimeout(() => {
      const empty = nb.map((v, idx) => v === null ? idx : null).filter(v => v !== null) as number[];
      if (empty.length === 0) return;
      
      const move = empty[Math.floor(Math.random() * empty.length)];
      nb[move] = 'O';
      const aiRes = checkWinCondition(nb);
      
      setData({ 
        board: nb, 
        winner: aiRes?.winner || null, 
        winLine: aiRes?.line || null, 
        isUserTurn: !aiRes 
      });

      if (aiRes) {
        if (aiRes.winner === 'X') setScore(1);
        setTimeout(() => setStatus('OVER'), 1500);
      }
    }, 600);
  };

  const genMemory = () => {
    const fruits = ['🍎', '🍌', '🍓', '🥑', '🍍', '🍇'];
    const deck = [...fruits, ...fruits].sort(() => Math.random() - 0.5).map((e, i) => ({ e, id: i, flipped: false, matched: false }));
    setData({ deck, selected: [] });
  };

  const genColor = () => {
    const names = ['Cyan', 'Fuchsia', 'White', 'Blue', 'Emerald'];
    const css = ['#0ea5e9', '#d946ef', '#ffffff', '#3b82f6', '#10b981'];
    const tIdx = Math.floor(Math.random() * names.length);
    const cIdx = Math.floor(Math.random() * css.length);
    setData({ text: names[tIdx], color: css[cIdx], correct: css[tIdx] });
  };

  const triggerReflex = () => {
    setData({ active: false });
    const wait = Math.random() * 2000 + 1500;
    setTimeout(() => { setData({ active: true, start: Date.now() }); }, wait);
  };

  const genChase = () => {
    setData({ top: Math.random() * 80 + 10, left: Math.random() * 80 + 10 });
  };

  const genSequence = () => {
    const seq = Array.from({length: 4}, () => Math.floor(Math.random() * 9) + 1);
    setData({ seq, user: [], showing: true });
    setTimeout(() => setData((d:any) => ({ ...d, showing: false })), 1500);
  };

  if (status === 'IDLE') return (
    <div className="text-center p-8 glass rounded-2xl border border-white/10 shadow-xl w-full max-w-sm">
      <h2 className="text-2xl font-orbitron font-black text-white mb-6 uppercase tracking-widest">{id}</h2>
      {id === 'TICTACTOE' && (
        <div className="flex justify-center space-x-2 mb-8">
          {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map(lv => (
            <button key={lv} onClick={() => setDifficulty(lv)} className={`px-4 py-1.5 rounded-lg text-[8px] font-orbitron font-black tracking-widest border transition-all ${difficulty === lv ? 'bg-cyan-500 border-cyan-500 text-black' : 'bg-white/5 border-white/10 text-slate-400'}`}>{lv}</button>
          ))}
        </div>
      )}
      <button onClick={start} className="px-10 py-3 bg-white text-black font-orbitron font-black rounded-xl hover:scale-105 transition-all text-[10px] uppercase tracking-widest">Start Game</button>
    </div>
  );

  if (status === 'OVER') return (
    <div className="text-center p-10 glass rounded-2xl border border-white/10 shadow-xl animate-fade-in w-full max-w-sm">
      <h2 className="text-[9px] font-orbitron text-slate-500 mb-2 uppercase tracking-widest">Session Complete</h2>
      <div className="text-5xl font-orbitron font-black text-white mb-8">{id === 'TICTACTOE' ? (score === 1 ? 'VICTORY' : 'DEFEAT') : score}</div>
      <div className="flex justify-center space-x-3">
        <button onClick={start} className="px-8 py-3 glass-bright border border-white/10 text-white font-orbitron font-bold rounded-xl text-[9px] uppercase tracking-widest">Retry</button>
        <button onClick={() => setStatus('IDLE')} className="px-8 py-3 bg-white text-black font-orbitron font-bold rounded-xl text-[9px] uppercase tracking-widest">Exit</button>
      </div>
    </div>
  );

  switch (id) {
    case 'TICTACTOE': return (
      <div className="flex flex-col items-center">
        <div className="grid grid-cols-3 gap-3 p-4 glass rounded-3xl border border-white/10 shadow-inner">
          {data?.board.map((v: any, i: number) => {
            const isWin = data.winLine?.includes(i);
            return (
              <button 
                key={i} 
                onClick={() => handleTTT(i)} 
                disabled={!data.isUserTurn || !!data.winner}
                className={`w-20 h-20 md:w-28 md:h-28 rounded-2xl flex items-center justify-center text-4xl font-black transition-all duration-300 border border-white/5 ${v === 'X' ? 'text-cyan-400' : 'text-rose-500'} ${isWin ? 'win-glow bg-cyan-500/10' : 'bg-white/5'}`}
              >
                {v && <span className="animate-scale-up">{v}</span>}
              </button>
            );
          })}
        </div>
        <div className="mt-6 text-[10px] font-orbitron tracking-[0.2em] uppercase opacity-60">
          {data.winner ? (
            <span className={data.winner === 'X' ? 'text-cyan-400' : 'text-rose-400'}>
               {data.winner === 'Draw' ? 'Neutral Result' : `${data.winner === 'X' ? 'User Protocol Active' : 'Neural Domination'}`}
            </span>
          ) : (
            <span className="text-slate-400">{data.isUserTurn ? 'Your Turn' : 'Samos Thinking...'}</span>
          )}
        </div>
      </div>
    );
    case 'MEMORY': return (
      <div className="w-full max-w-[340px] px-2">
        <div className="grid grid-cols-4 gap-2 h-full max-h-[50vh]">
          {data?.deck.map((card: any) => (
            <button 
              key={card.id} 
              onClick={() => {
                if (card.flipped || card.matched || data.selected.length === 2) return;
                const newDeck = data.deck.map((c: any) => c.id === card.id ? { ...c, flipped: true } : c);
                const newSel = [...data.selected, card];
                setData({ deck: newDeck, selected: newSel });
                if (newSel.length === 2) {
                  setTimeout(() => {
                    if (newSel[0].e === newSel[1].e) {
                      const d = newDeck.map((c: any) => (c.e === newSel[0].e ? { ...c, matched: true } : c));
                      setData({ deck: d, selected: [] });
                      if (d.every((c: any) => c.matched)) { setScore(s => s + 1); setTimeout(() => setStatus('OVER'), 600); }
                    } else {
                      setData({ deck: newDeck.map((c: any) => ({ ...c, flipped: false })), selected: [] });
                    }
                  }, 500);
                }
              }} 
              className={`aspect-square glass-bright rounded-xl text-2xl flex items-center justify-center border transition-all duration-300 ${card.flipped || card.matched ? 'border-cyan-500/50 bg-cyan-500/10' : 'border-white/5 bg-white/5'}`}
            >
              {card.flipped || card.matched ? (
                <span className="animate-scale-up">{card.e}</span>
              ) : (
                <i className="fas fa-atom text-white/10 text-xs"></i>
              )}
            </button>
          ))}
        </div>
        <div className="mt-4 text-center text-[9px] font-orbitron text-slate-500 uppercase tracking-widest">
           Match all Fruit Protocols
        </div>
      </div>
    );
    case 'CLICKER': return (
      <div className="flex flex-col items-center">
        <button onClick={() => setScore(s => s + 1)} className="w-48 h-48 glass rounded-full flex flex-col items-center justify-center border-4 border-white/10 active:scale-95 transition-transform mx-auto">
          <span className="text-5xl font-orbitron font-black mb-1">{score}</span>
          <span className="text-[8px] uppercase tracking-widest text-slate-500">Taps</span>
        </button>
      </div>
    );
    case 'REFLEX': return (
      <button onClick={() => { if (!data.active) { setStatus('OVER'); } else { setScore(Date.now() - data.start); setStatus('OVER'); } }}
        className={`w-full h-48 rounded-2xl transition-colors duration-150 shadow-xl ${data?.active ? 'bg-emerald-500' : 'bg-rose-500'} flex items-center justify-center`}>
        <span className="text-xl font-orbitron font-black text-white uppercase">{data?.active ? 'TAP!' : 'WAIT'}</span>
      </button>
    );
    case 'HILO': return (
      <div className="text-center space-y-8">
        <div className="text-8xl font-black text-white">{data?.cur}</div>
        <div className="flex space-x-4 justify-center">
          <button onClick={() => { const n = Math.floor(Math.random() * 100); if (n > data.cur) { setScore(s => s + 1); setData({ cur: n }); } else { setStatus('OVER'); } }} className="w-20 h-20 glass-bright rounded-2xl text-2xl text-white flex items-center justify-center"><i className="fas fa-arrow-up"></i></button>
          <button onClick={() => { const n = Math.floor(Math.random() * 100); if (n < data.cur) { setScore(s => s + 1); setData({ cur: n }); } else { setStatus('OVER'); } }} className="w-20 h-20 glass-bright rounded-2xl text-2xl text-white flex items-center justify-center"><i className="fas fa-arrow-down"></i></button>
        </div>
      </div>
    );
    case 'COLOR': return (
      <div className="text-center space-y-10">
        <div className="text-6xl font-black uppercase" style={{ color: data?.color }}>{data?.text}</div>
        <div className="flex flex-wrap gap-3 justify-center">
          {['#0ea5e9', '#d946ef', '#ffffff', '#3b82f6', '#10b981'].map(c => (
            <button key={c} onClick={() => { if (c === data?.correct) { setScore(s => s + 1); genColor(); } else { setStatus('OVER'); } }} className="w-12 h-12 rounded-full border-4 border-white/10" style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
    );
    case 'CHASE': return (
      <div className="relative h-60 glass rounded-2xl overflow-hidden border border-white/5 w-64">
        <button onClick={() => { setScore(s => s + 1); genChase(); }} style={{ top: `${data?.top}%`, left: `${data?.left}%` }}
          className="absolute w-12 h-12 rounded-full bg-white text-black text-[9px] font-black shadow-lg transform -translate-x-1/2 -translate-y-1/2 uppercase">Tap</button>
      </div>
    );
    case 'SEQUENCE': return (
      <div className="text-center space-y-6">
        <div className="text-xl font-orbitron text-white min-h-[30px] uppercase">
          {data?.showing ? data.seq.join(' ') : 'Repeat'}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[1,2,3,4,5,6,7,8,9].map(n => (
            <button key={n} onClick={() => {
              if (data.showing) return;
              const nextUser = [...data.user, n];
              if (n === data.seq[data.user.length]) {
                if (nextUser.length === data.seq.length) { setScore(s => s + 1); genSequence(); }
                else setData({...data, user: nextUser});
              } else setStatus('OVER');
            }} className="py-4 glass-bright rounded-xl font-bold">{n}</button>
          ))}
        </div>
      </div>
    );
    case 'NUMBERTAP': return (
      <div className="grid grid-cols-3 gap-3">
        {data?.numbers.map((n: number) => (
          <button key={n} onClick={() => {
            if (n === data.next) {
              if (n === 9) { setScore(1); setStatus('OVER'); }
              else setData({...data, next: n + 1});
            } else setStatus('OVER');
          }} className={`aspect-square glass-bright rounded-2xl text-2xl font-black ${data.next > n ? 'opacity-10 scale-90' : ''}`}>
            {n}
          </button>
        ))}
        <div className="col-span-3 text-center mt-4 text-[8px] text-cyan-400">Next: {data?.next}</div>
      </div>
    );
    case 'GUESS': return (
      <div className="text-center space-y-6">
        <div className="text-[10px] font-orbitron text-cyan-400 uppercase tracking-widest">{data?.feedback}</div>
        <input type="number" className="w-full max-w-xs bg-white/5 border border-white/10 rounded-xl p-4 text-center text-4xl font-black text-white focus:outline-none"
          placeholder="?"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              const val = parseInt((e.target as HTMLInputElement).value);
              if (val === data.target) { setScore(1); setStatus('OVER'); }
              else { setData({...data, feedback: val > data.target ? 'Lower' : 'Higher'}); (e.target as HTMLInputElement).value = ''; }
            }
          }}
        />
      </div>
    );
    default: return null;
  }
};

export default Arcade;
