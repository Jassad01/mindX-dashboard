import React from 'react';
import { X, Grid2x2, ListTodo, Calendar, LayoutDashboard } from 'lucide-react';
import BrandLogo from './BrandLogo';

const TutorialModal = ({ isOpen, onClose, isFirstTime, onStart }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
            {/* If it's the first time, clicking the background does nothing. They MUST click Initialize. */}
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={!isFirstTime ? onClose : undefined} />
            
            <div className="relative w-full max-w-2xl bg-[#0a0f1e] border border-amber-500/50 rounded-3xl shadow-[0_0_50px_rgba(251,191,36,0.2)] p-8 md:p-10 animate-in zoom-in-95 slide-in-from-bottom-4 duration-500 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-600"></div>
              
                <div className="flex justify-between items-start mb-6">
                    <div>
                       <h2 className="text-3xl md:text-4xl font-black text-white tracking-tighter uppercase flex items-center gap-3">
                            <BrandLogo size={36} className="bg-amber-400" /> 
                            <div className="flex items-baseline"><span>MIND</span><span className="text-amber-500 text-5xl md:text-6xl">X</span></div>
                        </h2>
                        <p className="text-amber-400 text-sm mt-1 font-mono tracking-widest uppercase">Your External Mind</p>
                    </div>
                    {/* Hide the X button if they are a first-time user */}
                    {!isFirstTime && (
                        <button onClick={onClose} className="text-slate-500 hover:text-amber-400 transition-colors">
                            <X size={24} />
                        </button>
                    )}
                </div>

                <div className="space-y-4 mb-8">
                    <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                        The biological human brain is built for processing, problem-solving, and creating. It is <em>not</em> built to be a chaotic storage drive for thousands of floating tasks, deadlines, and anxieties.
                    </p>
                    <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                        This is your external mind. A place to capture the chaos, break massive goals into actionable sequences, and execute your daily missions with absolute clarity.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <div className="bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-colors">
                        <div className="text-red-400 flex items-center gap-2 mb-1.5 font-black tracking-widest text-xs"><Grid2x2 size={14}/> 1. CAPTURE</div>
                        <p className="text-slate-300 text-sm">Empty your head into the Matrix.</p>
                    </div>
                    <div className="bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-colors">
                        <div className="text-fuchsia-400 flex items-center gap-2 mb-1.5 font-black tracking-widest text-xs"><ListTodo size={14}/> 2. BREAKDOWN</div>
                        <p className="text-slate-300 text-sm">Break tasks down in the Planner.</p>
                    </div>
                    <div className="bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-colors">
                        <div className="text-blue-400 flex items-center gap-2 mb-1.5 font-black tracking-widest text-xs"><Calendar size={14}/> 3. ALLOCATE</div>
                        <p className="text-slate-300 text-sm">Build your architecture in the Schedule.</p>
                    </div>
                    <div className="bg-white/5 border border-white/10 p-4 rounded-xl hover:bg-white/10 transition-colors">
                        <div className="text-emerald-400 flex items-center gap-2 mb-1.5 font-black tracking-widest text-xs"><LayoutDashboard size={14}/> 4. EXECUTE</div>
                        <p className="text-slate-300 text-sm">Focus only on the next action in the Dashboard.</p>
                    </div>
                </div>

                <p className="text-center text-amber-400/80 text-xs font-mono italic mb-8">
                    Escape the dopamine trap. Let the system calculate the priorities while you focus on execution.
                </p>

                <button 
                    onClick={isFirstTime ? onStart : onClose} 
                    className={`w-full py-4 font-black tracking-widest rounded-xl transition-all hover:scale-[1.02] flex items-center justify-center gap-2 ${
                        isFirstTime 
                        ? 'bg-amber-500 text-black shadow-[0_0_30px_rgba(251,191,36,0.6)] animate-pulse hover:bg-amber-400' 
                        : 'bg-slate-800 text-white hover:bg-slate-700'
                    }`}
                >
                    {isFirstTime ? 'INITIALIZE WORKSPACE' : 'CLOSE GUIDE'}
                </button>
            </div>
        </div>
    )
};

export default TutorialModal;