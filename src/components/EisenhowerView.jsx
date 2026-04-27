import React, { useState, useEffect } from 'react';
import { HelpCircle, Zap } from 'lucide-react';
import BrandLogo from './BrandLogo';
import CyberQuadrant from './CyberQuadrant';

const EisenhowerView = ({ tasks, onToggle, onEdit, onDelete, onToggleFocus, tourStep, onNextTourStep, focusGuideActive, onClearFocusGuide, onJumpToDashboard }) => {
    const [isGuideOpen, setIsGuideOpen] = useState(false);  useEffect(() => {
      if (tourStep === 1) setIsGuideOpen(true);
  }, [tourStep]);

  const handleAcknowledge = () => {
      setIsGuideOpen(false);
      if (tourStep === 1) onNextTourStep();
  };

  const sortByDeadline = (a, b) => {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  };

  const doFirst = tasks.filter(t => t.isUrgent && t.isImportant).sort(sortByDeadline);
  const planIt = tasks.filter(t => !t.isUrgent && t.isImportant).sort(sortByDeadline);
  const delegateIt = tasks.filter(t => t.isUrgent && !t.isImportant).sort(sortByDeadline);
  const eliminateIt = tasks.filter(t => !t.isUrgent && !t.isImportant).sort(sortByDeadline);

  const getHighlightStyles = (targetStep, colorType) => {
      if (tourStep === targetStep) {
          let shadowColor = '';
          let ringColor = '';
          
          if (colorType === 'red') {
              shadowColor = 'shadow-[0_0_50px_rgba(239,68,68,0.3)]';
              ringColor = 'ring-red-500/50';
          } else if (colorType === 'blue') {
              shadowColor = 'shadow-[0_0_50px_rgba(59,130,246,0.3)]';
              ringColor = 'ring-blue-500/50';
          } else if (colorType === 'amber') {
              shadowColor = 'shadow-[0_0_50px_rgba(251,191,36,0.3)]';
              ringColor = 'ring-amber-500/50';
          } else if (colorType === 'emerald') {
              shadowColor = 'shadow-[0_0_50px_rgba(16,185,129,0.3)]';
              ringColor = 'ring-emerald-500/50';
          }
          
          return `relative z-[250] scale-[1.02] ${shadowColor} rounded-3xl ring-4 ${ringColor} transition-all duration-500 bg-[#0f172a] min-h-0 flex flex-col`;
      }
      return "transition-all duration-500 h-full relative min-h-0 flex flex-col";
  };

  return (
    <div className="h-full flex flex-col p-6 overflow-hidden relative">
        {isGuideOpen && (
            <div className={`fixed inset-0 flex items-center justify-center p-4 ${tourStep === 1 ? 'z-[300]' : 'z-[200]'}`}>
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => tourStep !== 1 && setIsGuideOpen(false)} />
                <div className={`relative w-full max-w-md bg-[#0f172a] border border-amber-500/50 rounded-3xl shadow-[0_0_50px_rgba(251,191,36,0.3)] p-8 animate-in zoom-in-95 duration-200 text-center ${tourStep === 1 ? 'ring-2 ring-amber-500' : ''}`}>
                    <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-400/30 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                        <BrandLogo size={32} className="bg-amber-400" />
                    </div>
                    <h3 className="text-2xl font-black text-white mb-4 tracking-tight">Escape the Dopamine Trap.</h3>
                    <p className="text-slate-300 text-sm leading-relaxed mb-6 text-left">
                        We naturally spend our energy putting out fires and chasing strict deadlines. But the moment we are free, we fall into a trap: wasting time on high-dopamine, low-value distractions just because they are easy.<br/><br/>
                        True life improvement doesn't live in the emergencies—it lives entirely in the <strong className="text-blue-400">PLAN IT</strong> quadrant. These are the strategic, non-urgent goals that actually move the needle on your life.
                    </p>
                    <button 
                        onClick={handleAcknowledge}
                        className={`w-full py-3 text-black font-bold tracking-widest text-xs rounded-xl transition-all ${tourStep === 1 ? 'bg-amber-500 hover:bg-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.6)] animate-pulse' : 'bg-amber-500/80 hover:bg-amber-400'}`}
                    >
                        ACKNOWLEDGE
                    </button>
                </div>
            </div>
        )}

        {/* Contextual Matrix Philosophy Help Button - Snapped to Top Right */}
        <button 
            onClick={() => setIsGuideOpen(true)} 
            className="fixed top-7 right-10 z-[150] w-12 h-12 bg-amber-500/10 backdrop-blur-xl border border-amber-500/30 rounded-xl flex items-center justify-center text-amber-400 hover:bg-amber-500/20 transition-all shadow-[0_0_15px_rgba(251,191,36,0.15)] hover:shadow-[0_0_20px_rgba(251,191,36,0.3)]"
            title="Matrix Philosophy Guide"
        >
            <HelpCircle size={24} />
        </button>

        {tasks.length === 0 && tourStep === 0 && (
            <div className="absolute inset-0 z-50 flex items-center justify-center p-6 pointer-events-none">
                <div className="absolute inset-0 bg-[#020617]/60 backdrop-blur-md pointer-events-none"></div>
                <div className="relative z-10 text-center bg-[#0a0f1e] p-8 rounded-3xl border border-amber-500/30 shadow-[0_0_40px_rgba(251,191,36,0.2)] max-w-md animate-in zoom-in-95 pointer-events-auto">
                    <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-400/30 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                        <Zap size={32} className="text-amber-400 animate-pulse" />
                    </div>
                    <h3 className="text-2xl font-black text-white mb-4 tracking-tight">MATRIX EMPTY</h3>
                    <p className="text-slate-300 text-sm leading-relaxed mb-0">
                        Start by capturing your tasks. Click the pulsing (+) button in the bottom right to add your first objective.
                    </p>
                </div>
            </div>
        )}

        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 md:grid-rows-2 gap-6 max-w-[1600px] mx-auto w-full relative z-10">
            {/* LOCAL DARK OVERLAY: Covers the inactive quadrants, but sits behind the z-[250] active quadrant! */}
            {[2, 3, 4, 5].includes(tourStep) && (
                <div className="absolute inset-[-20px] z-[100] bg-[#020617]/85 backdrop-blur-sm transition-all duration-500 pointer-events-auto rounded-3xl"></div>
            )}
            
            <div className={getHighlightStyles(2, 'red')}>
                <CyberQuadrant title="DO IT" subtitle="[ important tasks with a deadline ]" themeColor="red" tasks={doFirst} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} onToggleFocus={onToggleFocus} />
            </div>
            <div className={getHighlightStyles(3, 'blue')}>
                <CyberQuadrant 
                    title="PLAN IT" 
                    subtitle="[ moves the needle on your goals ]" 
                    themeColor="blue" 
                    quote="The magic you are looking for is in the work you are avoiding."
                    tasks={planIt} 
                    onToggle={onToggle} 
                    onEdit={onEdit} 
                    onDelete={onDelete} 
                    onToggleFocus={(id) => {
                        onToggleFocus(id);
                        if (focusGuideActive) {
                            if (onClearFocusGuide) onClearFocusGuide();
                            if (onJumpToDashboard) setTimeout(() => onJumpToDashboard(), 300);
                        }
                    }}
                    focusGuideTaskIndex={focusGuideActive ? 0 : -1}
                    onClearFocusGuide={onClearFocusGuide}
                />
            </div>
            <div className={getHighlightStyles(4, 'amber')}>
                <CyberQuadrant title="DELEGATE IT" subtitle="[ can someone or something else do this? ]" themeColor="amber" tasks={delegateIt} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} onToggleFocus={onToggleFocus} />
            </div>
            <div className={getHighlightStyles(5, 'emerald')}>
                <CyberQuadrant title="ELIMINATE IT" subtitle="[ distractions and noise ]" themeColor="emerald" tasks={eliminateIt} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} onToggleFocus={onToggleFocus} />
            </div>
        </div>
    </div>
  );
};

export default EisenhowerView;