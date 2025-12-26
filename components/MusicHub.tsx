
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Song } from '../types';
import { searchMusic, getInitialSongs } from '../services/itunesService';

interface MusicHubProps {
  onBack: () => void;
}

const MusicHub: React.FC<MusicHubProps> = ({ onBack }) => {
  const [query, setQuery] = useState('');
  const [initialSongs, setInitialSongs] = useState<Song[]>([]);
  const [searchResults, setSearchResults] = useState<Song[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // Playback State
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [prevVolume, setPrevVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isRepeat, setIsRepeat] = useState(false);

  // Dragging State (Hidden Feature - No unique cursor)
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const playerRef = useRef<HTMLDivElement>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const playPromiseRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    const loadInit = async () => {
      const songs = await getInitialSongs();
      setInitialSongs(songs);
    };
    loadInit();
  }, []);

  // Sync volume to audio element hardware
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume, currentSong]);

  useEffect(() => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const results = await searchMusic(query);
      setSearchResults(results);
      setIsSearching(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const currentPlaylist = searchResults.length > 0 ? searchResults : initialSongs;

  // Dragging Logic (Hidden feature)
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    const target = e.target as HTMLElement;
    // Don't drag if interacting with controls or slider
    if (target.closest('button') || target.closest('input') || target.closest('.progress-bar')) return;

    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    if (playerRef.current) {
      const rect = playerRef.current.getBoundingClientRect();
      dragOffset.current = {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    }
  };

  const handleDragMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (!isDragging) return;

    const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;

    let newX = clientX - dragOffset.current.x;
    let newY = clientY - dragOffset.current.y;

    if (playerRef.current) {
      const rect = playerRef.current.getBoundingClientRect();
      newX = Math.max(0, Math.min(newX, window.innerWidth - rect.width));
      newY = Math.max(0, Math.min(newY, window.innerHeight - rect.height));
    }

    setPosition({ x: newX, y: newY });
  }, [isDragging]);

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleDragMove);
      window.addEventListener('mouseup', handleDragEnd);
      window.addEventListener('touchmove', handleDragMove, { passive: false });
      window.addEventListener('touchend', handleDragEnd);
    } else {
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragEnd);
      window.removeEventListener('touchmove', handleDragMove);
      window.removeEventListener('touchend', handleDragEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragEnd);
      window.removeEventListener('touchmove', handleDragMove);
      window.removeEventListener('touchend', handleDragEnd);
    };
  }, [isDragging, handleDragMove]);

  const playSong = async (song: Song) => {
    if (currentSong?.trackId === song.trackId) {
      togglePlay();
      return;
    }
    if (playPromiseRef.current) {
      try { await playPromiseRef.current; } catch (e) {}
    }
    if (audioRef.current) {
      audioRef.current.pause();
      setCurrentSong(song);
      setCurrentTime(0);
      audioRef.current.src = song.previewUrl;
      audioRef.current.volume = volume;
      try {
        playPromiseRef.current = audioRef.current.play();
        setIsPlaying(true);
        await playPromiseRef.current;
      } catch (error: any) {
        if (error.name !== 'AbortError') console.error("Playback failed:", error);
        setIsPlaying(false);
      }
    }
  };

  const togglePlay = async () => {
    if (!currentSong || !audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        playPromiseRef.current = audioRef.current.play();
        setIsPlaying(true);
        await playPromiseRef.current;
      } catch (error: any) {
        if (error.name !== 'AbortError') console.error("Toggle play failed:", error);
        setIsPlaying(false);
      }
    }
  };

  const toggleMute = () => {
    if (volume > 0) {
      setPrevVolume(volume);
      setVolume(0);
    } else {
      setVolume(prevVolume || 0.8);
    }
  };

  const handleNext = () => {
    if (!currentSong || currentPlaylist.length === 0) return;
    const currentIndex = currentPlaylist.findIndex(s => s.trackId === currentSong.trackId);
    const nextIndex = (currentIndex + 1) % currentPlaylist.length;
    playSong(currentPlaylist[nextIndex]);
  };

  const handlePrevious = () => {
    if (!currentSong || currentPlaylist.length === 0) return;
    const currentIndex = currentPlaylist.findIndex(s => s.trackId === currentSong.trackId);
    const prevIndex = (currentIndex - 1 + currentPlaylist.length) % currentPlaylist.length;
    playSong(currentPlaylist[prevIndex]);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseFloat(e.target.value));
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const clickedValue = (x / rect.width) * duration;
    audioRef.current.currentTime = clickedValue;
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
    };
  }, []);

  return (
    <div className="flex flex-col h-[78vh] animate-fade-in text-white relative">
      {/* Search Hub */}
      <div className="flex-none pb-6">
        <div className="max-w-2xl mx-auto">
          <div className="relative">
            <i className={`fas ${isSearching ? 'fa-spinner fa-spin' : 'fa-magnifying-glass'} absolute left-6 top-1/2 -translate-y-1/2 text-slate-500`}></i>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search music..."
              className="w-full glass-bright rounded-2xl py-4 pl-14 pr-6 text-sm focus:outline-none border border-white/10 focus:border-cyan-500/30 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Music Grid */}
      <div className="flex-1 overflow-y-auto pb-44 custom-scroll px-2">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {currentPlaylist.map((song) => (
            <div 
              key={song.trackId} 
              onClick={() => playSong(song)}
              className={`group cursor-pointer glass-bright p-4 rounded-3xl hover:bg-white/10 transition-all border ${currentSong?.trackId === song.trackId ? 'border-cyan-500/40 bg-cyan-500/5' : 'border-white/5'}`}
            >
              <div className="relative aspect-square mb-4 rounded-2xl overflow-hidden">
                <img src={song.artworkUrl100.replace('100x100', '400x400')} className="w-full h-full object-cover group-hover:scale-105 transition-transform" alt="" />
                <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${currentSong?.trackId === song.trackId ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                   <i className={`fas ${currentSong?.trackId === song.trackId && isPlaying ? 'fa-pause' : 'fa-play'} text-white text-xl`}></i>
                </div>
              </div>
              <div className="px-1 truncate text-center">
                <div className="text-[12px] font-bold truncate text-white">{song.trackName}</div>
                <div className="text-[9px] text-slate-500 truncate uppercase tracking-widest mt-1">{song.artistName}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* HIDDEN DRAGGABLE PLAYER BAR */}
      {currentSong && (
        <div 
          ref={playerRef}
          onMouseDown={handleDragStart}
          onTouchStart={handleDragStart}
          style={position ? { 
            left: `${position.x}px`, 
            top: `${position.y}px`, 
            bottom: 'auto', 
            transform: 'none' 
          } : {}}
          className={`fixed ${!position ? 'bottom-6 left-1/2 -translate-x-1/2' : ''} w-[95%] max-w-4xl glass rounded-[2.5rem] border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.6)] z-[1000] overflow-hidden animate-fade-in`}
        >
          <div className="px-8 py-5 flex items-center justify-between relative select-none">
            
            <div className="flex items-center w-1/3 pointer-events-none">
              <img src={currentSong.artworkUrl100} className="w-12 h-12 rounded-xl border border-white/10 shadow-lg" alt="" />
              <div className="ml-4 truncate">
                <div className="text-[14px] font-black truncate text-white leading-tight">{currentSong.trackName}</div>
                <div className="text-[11px] text-slate-400 truncate mt-0.5">{currentSong.artistName}</div>
              </div>
            </div>

            <div className="flex items-center justify-center w-1/3 space-x-6">
              <button onClick={handlePrevious} className="text-slate-400 hover:text-white transition-colors text-xs hidden sm:block">
                <i className="fas fa-backward-step"></i>
              </button>
              <button onClick={togglePlay} className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-all shadow-xl">
                <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'} text-sm`}></i>
              </button>
              <button onClick={handleNext} className="text-slate-400 hover:text-white transition-colors text-xs hidden sm:block">
                <i className="fas fa-forward-step"></i>
              </button>
            </div>

            <div className="flex items-center justify-end w-1/3 space-x-6">
              <button onClick={() => setIsRepeat(!isRepeat)} className={`text-[10px] ${isRepeat ? 'text-cyan-400' : 'text-slate-500 hover:text-white'}`}>
                <i className="fas fa-repeat"></i>
              </button>

              {/* Visible Volume Control below speaker */}
              <div className="flex flex-col items-center space-y-2 pt-1 min-w-[50px]">
                <button onClick={toggleMute} className="text-slate-400 hover:text-white transition-all">
                  <i className={`fas ${volume === 0 ? 'fa-volume-mute text-rose-400' : 'fa-volume-high'} text-sm`}></i>
                </button>
                <input 
                  type="range" min="0" max="1" step="0.01" value={volume} onChange={handleVolumeChange}
                  className="w-14 h-1 accent-cyan-400 bg-white/10 rounded-full appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 w-full h-[3px] bg-white/5 cursor-pointer progress-bar" onClick={handleSeek}>
            <div className="h-full bg-cyan-400 transition-all duration-300 ease-linear" style={{ width: `${(currentTime / (duration || 1)) * 100}%` }} />
          </div>
        </div>
      )}

      <audio ref={audioRef} onEnded={handleNext} className="hidden" />
    </div>
  );
};

export default MusicHub;
