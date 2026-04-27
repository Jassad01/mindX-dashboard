import React from 'react';
import { Clock } from 'lucide-react';
import CyberTaskCard from './CyberTaskCard';

const CyberQuadrant = ({ title, subtitle, themeColor, tasks, onToggle, onEdit, onDelete, onToggleFocus, focusGuideTaskIndex, onClearFocusGuide, quote }) => {
    const colors = {
        red: {
            bg: 'bg-red-500/5',
            border: 'border-red-500/20',
            text: 'text-red-400',
            glow: 'drop-shadow-[0_0_8px_rgba(248,113,113,0.4)]',
            gradient: 'from-red-500/40',
            shadow: 'shadow-red-900/20'
        },
        blue: {
            bg: 'bg-blue-500/5',
            border: 'border-blue-500/20',
            text: 'text-blue-400',
            glow: 'drop-shadow-[0_0_8px_rgba(96,165,250,0.4)]',
            gradient: 'from-blue-500/40',
            shadow: 'shadow-blue-900/20'
        },
        amber: {
            bg: 'bg-amber-500/5',
            border: 'border-amber-500/20',
            text: 'text-amber-400',
            glow: 'drop-shadow-[0_0_8px_rgba(251,191,36,0.4)]',
            gradient: 'from-amber-500/40',
            shadow: 'shadow-amber-900/20'
        },
        emerald: {
            bg: 'bg-emerald-500/5',
            border: 'border-emerald-500/20',
            text: 'text-emerald-400',
            glow: 'drop-shadow-[0_0_8px_rgba(52,211,153,0.4)]',
            gradient: 'from-emerald-500/40',
            shadow: 'shadow-emerald-900/20'
        }
    };

    const totalTime = tasks.reduce((acc, t) => acc + (t.estimatedHours || 0), 0);
    const c = colors[themeColor];
    const isGuideActive = focusGuideTaskIndex !== undefined && focusGuideTaskIndex !== -1;

    return (
<div className={`h-full flex flex-col rounded-3xl backdrop-blur-md border ${c.border} ${c.bg} shadow-2xl ${c.shadow} transition-all duration-500 hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] relative group ${isGuideActive ? '!overflow-visible z-50' : 'overflow-hidden'}`}>            <div className="p-6 pb-2 relative z-10">
                {/* INJECTED GOLD QUOTE - Absolutely Positioned to TRUE Center */}
                {quote && (
                    <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-max pointer-events-none hidden xl:block z-20">
                        <div className="relative inline-block text-center px-4">
                            <div className="absolute left-0 top-1/2 w-6 h-[1px] bg-gradient-to-r from-transparent to-amber-500/60 -translate-x-full"></div>
                            <span className="font-serif italic text-xs tracking-wide bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-600 bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(251,191,36,0.5)] font-semibold whitespace-nowrap">
                                {quote}
                            </span>
                            <div className="absolute right-0 top-1/2 w-6 h-[1px] bg-gradient-to-l from-transparent to-amber-500/60 translate-x-full"></div>
                        </div>
                    </div>
                )}

                <div className="flex justify-between items-start mb-2 relative z-10">
                    <div>
                        <h2 className={`text-2xl font-black ${c.text} ${c.glow} tracking-tight`}>{title}</h2>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-widest mt-1">{subtitle}</p>
                    </div>
                </div>
                
                <div className={`h-[1px] w-full bg-gradient-to-r ${c.gradient} via-transparent to-transparent my-4 opacity-70`}></div>

                <div className="flex items-center justify-between bg-black/40 rounded-xl px-4 py-2 border border-white/5 mb-2">
                    <span className="text-xs text-slate-400 font-medium">Tasks: <span className="text-white">{tasks.length}</span></span>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                        <Clock size={12} />
                        <span className="text-white">{totalTime}h</span>
                    </div>
                </div>
            </div>

<div className={`flex-1 px-6 pb-28 space-y-3 custom-scrollbar scroll-smooth ${isGuideActive ? '!overflow-visible' : 'overflow-y-auto'}`}>                {tasks.map((task, index) => (
                    <CyberTaskCard 
                        key={task.id} 
                        task={task} 
                        themeColor={themeColor} 
                        onToggle={onToggle}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onToggleFocus={onToggleFocus}
                        isFocusGuideTarget={isGuideActive && focusGuideTaskIndex === index}
                        onClearFocusGuide={onClearFocusGuide}
                    />
                ))}
            </div>
        </div>
    );
};

export default CyberQuadrant;