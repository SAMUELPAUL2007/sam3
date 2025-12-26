
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { getSamResponse } from '../services/geminiService';
import JSZip from 'jszip';

interface ChatSamProps {
  onBack: () => void;
}

const ChatSam: React.FC<ChatSamProps> = ({ onBack }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Neural link established. I am SAM. I can help with general queries or generate full code solutions for your projects. How shall we proceed?",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [showDownloadRequested, setShowDownloadRequested] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userInput = input.toLowerCase();
    // Only show download options if specifically asked for
    const isRequestingDownload = userInput.includes('download') || 
                                userInput.includes('zip') || 
                                userInput.includes('export') || 
                                userInput.includes('files');

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setShowDownloadRequested(isRequestingDownload);

    const response = await getSamResponse(input, messages);
    
    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
  };

  const downloadZip = async (content: string) => {
    const zip = new JSZip();
    const codeBlocks = content.match(/```(?:[a-z]+)?\s*([\s\S]*?)```/g);
    
    if (!codeBlocks) return;

    codeBlocks.forEach((block, index) => {
      let code = block.replace(/```(?:[a-z]+)?\n?/, '').replace(/```$/, '').trim();
      
      let filename = `source_module_${index + 1}.txt`;
      const firstLine = code.split('\n')[0];
      const nameMatch = firstLine.match(/(?:\/\/|#|\/\*)\s*([\w.-]+\.[a-z0-9]+)/i);
      
      if (nameMatch) {
        filename = nameMatch[1];
      } else {
        const langMatch = block.match(/```([a-z]+)/i);
        const extMap: Record<string, string> = { 
          javascript: 'js', js: 'js', typescript: 'ts', ts: 'ts', 
          python: 'py', html: 'html', css: 'css', json: 'json', react: 'tsx'
        };
        const ext = extMap[langMatch?.[1]?.toLowerCase() || ''] || 'txt';
        filename = `logic_core_${index + 1}.${ext}`;
      }

      zip.file(filename, code);
    });

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SAM_SOURCE_EXPORT_${Date.now()}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const CodeBlock: React.FC<{ code: string; language: string }> = ({ code, language }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    return (
      <div className="my-8 rounded-2xl overflow-hidden border border-white/10 bg-[#02040a] shadow-2xl group/code">
        <div className="flex items-center justify-between px-6 py-4 bg-white/5 border-b border-white/5">
          <div className="flex items-center space-x-3">
            <div className="flex space-x-1.5">
              <div className="w-3 h-3 rounded-full bg-rose-500/30"></div>
              <div className="w-3 h-3 rounded-full bg-amber-500/30"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-500/30"></div>
            </div>
            <span className="ml-4 text-[10px] font-orbitron text-slate-400 tracking-[0.3em] font-bold uppercase">{language}</span>
          </div>
          <button 
            onClick={handleCopy}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 text-[10px] font-orbitron font-black uppercase tracking-widest ${copied ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-white/5 text-cyan-400 border border-white/5 hover:bg-white/10 hover:text-white'}`}
          >
            <i className={`fas ${copied ? 'fa-check' : 'fa-copy'}`}></i>
            <span>{copied ? 'Copied' : 'Copy Source'}</span>
          </button>
        </div>
        <pre className="p-8 text-[14px] font-mono text-blue-50/90 overflow-x-auto custom-scroll leading-relaxed bg-[#0d1117]/50">
          <code>{code}</code>
        </pre>
      </div>
    );
  };

  const renderContent = (content: string, isAssistant: boolean, msgId: string) => {
    if (!isAssistant) return <div className="text-[16px] leading-relaxed font-light">{content}</div>;

    const parts = content.split(/(```[\s\S]*?```)/g);
    const hasCode = content.includes('```');
    const isLastMessage = messages[messages.length - 1]?.id === msgId;

    return (
      <div className="space-y-6">
        {parts.map((part, i) => {
          if (part.startsWith('```')) {
            const langMatch = part.match(/```([a-z]+)/i);
            const language = langMatch ? langMatch[1].toUpperCase() : 'CODE';
            const code = part.replace(/```(?:[a-z]+)?\n?/, '').replace(/```$/, '').trim();
            
            return <CodeBlock key={i} code={code} language={language} />;
          }
          return <div key={i} className="text-[16px] leading-relaxed text-slate-200 font-light whitespace-pre-wrap">{part}</div>;
        })}

        {hasCode && isLastMessage && showDownloadRequested && (
          <div className="pt-4 animate-fade-in flex justify-start">
            <button 
              onClick={() => downloadZip(content)}
              className="group relative flex items-center space-x-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 border border-white/20 text-[11px] text-white font-orbitron hover:scale-105 transition-all duration-300 uppercase tracking-widest font-black shadow-xl"
            >
              <i className="fas fa-file-export"></i>
              <span>Download Project ZIP</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  // Full display logic
  const containerClasses = isMaximized 
    ? "fixed inset-0 z-[1000] w-screen h-screen m-0 rounded-none bg-[#02040a]" 
    : "max-w-5xl mx-auto w-full h-[80vh] rounded-[2.5rem] m-4 glass border border-white/10 shadow-[0_40px_80px_-15px_rgba(0,0,0,0.8)]";

  return (
    <div className={`${containerClasses} flex flex-col overflow-hidden animate-fade-in relative transition-all duration-500 ease-in-out`}>
      
      {/* Immersive HUD background */}
      {isMaximized && (
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:32px_32px]"></div>
          <div className="absolute top-0 left-0 w-full h-1/4 bg-gradient-to-b from-blue-500/5 to-transparent"></div>
          <div className="absolute bottom-0 left-0 w-full h-1/4 bg-gradient-to-t from-cyan-500/5 to-transparent"></div>
        </div>
      )}

      {/* Interface Header */}
      <div className="px-10 py-6 border-b border-white/5 flex items-center justify-between bg-black/60 backdrop-blur-2xl z-20">
        <div className="flex items-center space-x-5">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/10 flex items-center justify-center border border-blue-500/30 shadow-[0_0_20px_rgba(37,99,235,0.2)]">
            <i className="fas fa-microchip text-blue-400 text-xl"></i>
          </div>
          <div className="flex flex-col">
            <span className="text-base font-orbitron font-black text-white tracking-[0.4em] uppercase">Neural Link</span>
            <div className="flex items-center space-x-2 mt-1">
              <span className={`w-2 h-2 rounded-full ${isLoading ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
              <span className="text-[10px] text-slate-500 font-orbitron uppercase tracking-widest font-bold">STATUS: {isLoading ? 'PROCESSING' : 'SYNCHRONIZED'}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setIsMaximized(!isMaximized)}
            className={`w-12 h-12 rounded-2xl transition-all flex items-center justify-center border border-white/10 shadow-lg group ${isMaximized ? 'bg-blue-600 text-white border-blue-400/50' : 'glass-bright hover:bg-white/10 text-white'}`}
            title={isMaximized ? "Exit Workspace" : "Immersive Workspace"}
          >
            <i className={`fas ${isMaximized ? 'fa-compress-arrows-alt' : 'fa-expand-alt'} text-sm group-hover:scale-110 transition-transform`}></i>
          </button>
          <button 
            onClick={onBack}
            className="w-12 h-12 rounded-2xl glass-bright hover:bg-rose-500/20 text-white transition-all flex items-center justify-center border border-white/10 shadow-lg"
          >
            <i className="fas fa-power-off text-sm"></i>
          </button>
        </div>
      </div>

      {/* Optimized Conversation Scroll */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-10 py-10 space-y-12 custom-scroll z-10">
        <div className={`${isMaximized ? 'max-w-6xl' : 'max-w-4xl'} mx-auto w-full space-y-12 pb-32`}>
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
              <div className={`relative ${isMaximized ? 'max-w-[70%]' : 'max-w-[85%]'} rounded-[2rem] px-8 py-6 shadow-2xl transition-all duration-300 ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-br from-blue-600 to-indigo-800 text-white rounded-tr-none border border-white/10 shadow-blue-900/40' 
                    : 'bg-white/5 backdrop-blur-md border border-white/5 text-slate-100 rounded-tl-none'
                }`}>
                {renderContent(msg.content, msg.role === 'assistant', msg.id)}
                
                {msg.role === 'assistant' && (
                  <div className="absolute -left-4 top-0 w-2 h-8 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white/5 rounded-2xl px-8 py-5 border border-white/10 flex items-center space-x-4 animate-pulse">
                <div className="flex space-x-1.5">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                </div>
                <span className="text-[10px] font-orbitron text-cyan-400 uppercase tracking-[0.4em] font-black">SAM is thinking</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Professional Input Command Line */}
      <div className={`px-10 pb-10 pt-4 z-20 ${isMaximized ? 'bg-gradient-to-t from-black/80 to-transparent' : 'bg-transparent'}`}>
        <div className={`${isMaximized ? 'max-w-6xl' : 'max-w-4xl'} mx-auto relative`}>
          <form onSubmit={handleSend} className="group relative flex items-center bg-black/70 backdrop-blur-2xl rounded-[2.5rem] p-2.5 border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.6)] focus-within:border-blue-500/50 focus-within:ring-1 focus-within:ring-blue-500/20 transition-all duration-500">
            <div className="pl-8 text-slate-500 group-focus-within:text-cyan-400 transition-colors">
              <i className="fas fa-terminal text-sm"></i>
            </div>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Transmit query to SAM Neural Core..."
              className="flex-1 bg-transparent py-5 px-6 outline-none text-white placeholder-slate-600 text-[16px] font-light"
            />
            <button 
              type="submit"
              disabled={isLoading}
              className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center hover:bg-cyan-400 hover:scale-105 transition-all shadow-2xl active:scale-95 disabled:opacity-20"
            >
              <i className="fas fa-paper-plane text-xl"></i>
            </button>
          </form>
          <div className="mt-4 text-center">
             <span className="text-[9px] font-orbitron text-slate-600 uppercase tracking-[0.6em] select-none">Quantum Encryption Level 5 Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatSam;
