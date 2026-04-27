import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Flame, Target } from 'lucide-react';

const CyberTaskSelector = ({ value, onChange, doItTasks, planItTasks, allTasks }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    const selectedTask = allTasks.find(t => t.id == value);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (id) => {
        onChange(id);
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={containerRef}>
            <button 
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full bg-slate-950 border rounded-lg py-3 px-4 text-left flex items-center justify-between transition-all ${isOpen ? 'border-indigo-500 ring-1 ring-indigo-500/50' : 'border-slate-700 hover:border-slate-500'}`}
            >
                <span className={`text-xs font-mono truncate ${selectedTask ? 'text-white font-bold' : 'text-slate-500'}`}>
                    {selectedTask ? selectedTask.title : "-- Generic Session --"}
                </span>
                <ChevronDown size={14} className={`text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[#0a0f1e] border border-indigo-500/30 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] z-50 max-h-[300px] overflow-y-auto custom-scrollbar animate-in slide-in-from-top-2 fade-in duration-200">
                    
                    <button 
                        onClick={() => handleSelect("")}
                        className="w-full text-left px-4 py-3 text-xs font-mono text-slate-400 hover:bg-white/5 hover:text-white transition-colors border-b border-white/5"
                    >
                        -- Generic Session --
                    </button>

                    {doItTasks.length > 0 && (
                        <div>
                            <div className="px-4 py-2 bg-red-900/10 text-[10px] font-bold text-red-400 uppercase tracking-widest border-b border-red-500/10 flex items-center gap-2">
                                <Flame size={10} /> [ DO IT ] - IMMEDIATE
                            </div>
                            {doItTasks.map(t => (
                                <button
                                    key={t.id}
                                    onClick={() => handleSelect(t.id)}
                                    className={`w-full text-left px-4 py-3 text-xs hover:bg-red-500/5 transition-colors border-b border-white/5 last:border-0 flex items-center gap-2 ${value == t.id ? 'text-red-400 font-bold bg-red-500/5' : 'text-slate-300'}`}
                                >
                                    <div className={`w-1.5 h-1.5 rounded-full ${value == t.id ? 'bg-red-500' : 'bg-slate-700'}`} />
                                    <span className="truncate">{t.title}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    {planItTasks.length > 0 && (
                        <div>
                            <div className="px-4 py-2 bg-blue-900/10 text-[10px] font-bold text-blue-400 uppercase tracking-widest border-b border-blue-500/10 flex items-center gap-2">
                                <Target size={10} /> [ PLAN IT ] - STRATEGIC
                            </div>
                            {planItTasks.map(t => (
                                <button
                                    key={t.id}
                                    onClick={() => handleSelect(t.id)}
                                    className={`w-full text-left px-4 py-3 text-xs hover:bg-blue-500/5 transition-colors border-b border-white/5 last:border-0 flex items-center gap-2 ${value == t.id ? 'text-blue-400 font-bold bg-blue-500/5' : 'text-slate-300'}`}
                                >
                                    <div className={`w-1.5 h-1.5 rounded-full ${value == t.id ? 'bg-blue-500' : 'bg-slate-700'}`} />
                                    <span className="truncate">{t.title}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CyberTaskSelector;