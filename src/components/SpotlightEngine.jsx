import React from 'react';
import { ChevronRight, CheckCircle2 } from 'lucide-react';

const SpotlightEngine = ({ step, onNext }) => {
    const tooltips = {
        1: { title: "THE MATRIX", text: "Welcome to your command center. This is where you quickly capture and sort the chaos of your mind based on Urgency and Importance.", position: "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" },
        2: { title: "DO IT", text: "Here you will find tasks that are highly important and have strict deadlines. Examples: Paying rent, submitting a school project, or fixing an emergency.", position: "top-[25%] left-[50%] ml-4 md:ml-12" }, 
        3: { title: "PLAN IT", text: "Here you will find long-term goals that improve your life but don't have a due date. Examples: Learning a language, building a business, or hitting the gym.", position: "top-[25%] right-[50%] mr-4 md:mr-12" }, 
        4: { title: "DELEGATE IT", text: "Here you will find tasks that need to be done soon, but not necessarily by you. Examples: Replying to minor emails, scheduling appointments, or household chores.", position: "bottom-[25%] left-[50%] ml-4 md:ml-12" }, 
        5: { title: "ELIMINATE IT", text: "Here you will find low-value distractions that drain your time and energy. Examples: Mindless social media scrolling, binge-watching TV, or bad habits.", position: "bottom-[25%] right-[50%] mr-4 md:mr-12" }, 
        
        6: { title: "THE PLANNER", text: "Tasks from your DO IT and PLAN IT quadrants are sent here. Click the glowing PLANNER tab above to enter the breakdown phase.", position: "top-24 left-1/2 -translate-x-1/2" },
        
        8: { title: "PROJECT LIST", text: "Your important missions sit in this inbox waiting to be processed. You select one to map out its strategy.", position: "top-[40%] left-[360px]" },
        9: { title: "THE CANVAS", text: "This is where you break the mission down into tiny, actionable nodes. When the steps are clear, execution is effortless.", position: "top-[40%] left-6 md:left-12" },

        10: { title: "WEEKLY SCHEDULE", text: "A goal without a time block is just a wish. Click the glowing WEEKLY SCHEDULE tab above to allocate your time.", position: "top-24 left-1/2 -translate-x-1/2" },

        12: { title: "THE TIMELINE", text: "Drag your Focus blocks onto the board. This is where you reserve the actual hours to execute your bite-sized nodes.", position: "top-[20%] left-1/2 -translate-x-1/2" },

        13: { title: "EXECUTE", text: "Planning is done. Time to work. Click the glowing EXECUTE tab.", position: "top-24 left-[88%] -translate-x-1/2" },

        15: { title: "LASER FOCUS", text: "The noise fades. The Matrix disappears. Only your current objective remains. Good luck.", position: "top-[40%] left-6 md:left-12" }
    };

    const current = tooltips[step];
    
    if (!current) return null;

    return (
        <>
            {/* Global dark overlay - turned off for Matrix steps so the local Matrix overlay can handle the quadrants! */}
<div className={`fixed inset-0 z-[200] transition-all duration-500 ${[6, 10, 13].includes(step) ? 'bg-[#020617]/85 backdrop-blur-sm pointer-events-auto' : 'bg-transparent pointer-events-none'}`}></div>            <div className={`fixed z-[260] w-[340px] bg-[#0f172a] border border-amber-500/80 rounded-2xl p-6 shadow-[0_0_50px_rgba(251,191,36,0.3)] animate-in fade-in duration-500 ${current.position}`}>
                <h4 className="text-amber-400 font-black tracking-widest uppercase text-sm mb-3 flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-full w-full bg-amber-500"></span>
                    </span>
                    {current.title}
                </h4>
                <p className="text-slate-300 text-[13px] leading-relaxed mb-0">{current.text}</p>
                
{!([6, 10, 13].includes(step)) && (                    <button 
                        onClick={onNext}
                        className="w-full mt-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-black tracking-widest text-xs rounded-xl transition-all shadow-[0_0_20px_rgba(251,191,36,0.4)] flex items-center justify-center gap-2 transform active:scale-95"
                    >
                        {step === 15 ? 'END SIMULATION' : 'NEXT'} {step === 15 ? <CheckCircle2 size={16} strokeWidth={3} /> : <ChevronRight size={16} strokeWidth={3} />}
                    </button>
                )}
            </div>
        </>
    );
};

export default SpotlightEngine;