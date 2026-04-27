import React from 'react';
import { LayoutGrid, Target, Calendar, Zap } from 'lucide-react';

const TopNav = ({ activeTab, setActiveTab, tourStep, onNextTourStep }) => {
    const navItems = [
        { id: 'matrix', label: 'PRIORITIES', icon: LayoutGrid },
        { id: 'builder', label: 'PLANNER', icon: Target },
        { id: 'weekplan', label: 'WEEKLY SCHEDULE', icon: Calendar },
        { id: 'dashboard', label: 'EXECUTE', icon: Zap }
    ];

    return (
        <div className={`fixed top-6 left-1/2 -translate-x-1/2 w-[95%] max-w-[800px] animate-in slide-in-from-top-4 fade-in duration-500 transition-all ${[6, 10, 13].includes(tourStep) ? 'z-[250]' : 'z-[150]'}`}>
            <div className="flex items-center justify-between gap-2 p-1.5 bg-[#0a0f1e]/80 backdrop-blur-2xl border border-slate-700/50 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.8)]">
                {navItems.map(item => {
                    const isActive = activeTab === item.id;
                    // The Spotlight Logic
                    const isSpotlight = (tourStep === 6 && item.id === 'builder') || (tourStep === 10 && item.id === 'weekplan') || (tourStep === 13 && item.id === 'dashboard');
                    const isDimmed = (tourStep === 6 && item.id !== 'builder') || (tourStep === 10 && item.id !== 'weekplan') || (tourStep === 13 && item.id !== 'dashboard');
                    const Icon = item.icon;
                    
                    return (
                        <button
                            key={item.id}
                            onClick={() => {
                                if (tourStep > 0) {
                                    if (tourStep === 6 && item.id === 'builder') onNextTourStep();
                                    if (tourStep === 10 && item.id === 'weekplan') onNextTourStep();
                                    if (tourStep === 13 && item.id === 'dashboard') onNextTourStep();
                                    return; 
                                }
                                setActiveTab(item.id);
                            }}
                            className={`flex-1 flex items-center justify-center gap-2 px-3 md:px-4 h-10 rounded-xl font-bold text-[10px] md:text-[11px] tracking-widest uppercase transition-all duration-300 group whitespace-nowrap ${
                                isActive 
                                ? 'bg-amber-500 text-black shadow-[0_0_20px_rgba(251,191,36,0.3)] scale-[1.02]' 
                                : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white shadow-inner border border-white/5 hover:border-white/10'
                            } ${isSpotlight ? 'ring-2 ring-amber-500 shadow-[0_0_30px_rgba(251,191,36,0.6)] animate-pulse bg-amber-500/20 cursor-pointer' : ''} ${isDimmed ? 'opacity-30 pointer-events-none' : ''}`}
                        >
                            <Icon 
                                size={16} 
                                className={`shrink-0 transition-colors duration-300 ${isActive ? 'text-black' : (isSpotlight ? 'text-amber-400' : 'text-slate-400 group-hover:text-amber-400')}`} 
                            />
                            <span className={isSpotlight ? 'text-amber-400' : ''}>{item.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default TopNav;