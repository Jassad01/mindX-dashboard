import React from 'react';
import { ChevronRight, CheckCircle2 } from 'lucide-react';

const TourGuide = ({ step, onNext, onEnd }) => {
    if (!step) return null;

    const tourData = {
        1: {
            title: "Welcome to MindX.",
            text: "Most people spend their lives putting out urgent fires. MindX protects your long-term goals. See the project above? It's important, but has no deadline. Let's process it.",
            btnText: "NEXT: BREAK IT DOWN"
        },
        2: {
            title: "Break It Down.",
            text: "Big goals cause paralysis. The system forces you to break heavy goals into bite-sized missions. Now that it's broken down, we need to guarantee it happens.",
            btnText: "NEXT: ALLOCATE TIME"
        },
        3: {
            title: "Allocate Execution Time.",
            text: "A goal without a time block is just a wish. You drag your broken-down missions directly into your weekly schedule blocks. No more guessing what to do and when.",
            btnText: "NEXT: EXECUTE"
        },
        4: {
            title: "Laser Focus.",
            text: "When it's time to work, the Matrix fades away. You get a single, hyper-focused view of exactly what you need to execute right now. Ready to start?",
            btnText: "END SIMULATION & START"
        }
    };

    const current = tourData[step];

    return (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[250] w-[90%] max-w-lg">
            <div className="bg-[#0f172a]/95 backdrop-blur-xl border border-amber-500/50 rounded-3xl p-6 shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_30px_rgba(251,191,36,0.15)] animate-in slide-in-from-bottom-8 duration-500">
                <h3 className="text-amber-400 font-black tracking-widest uppercase text-xs mb-3 flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-full w-full bg-amber-500"></span>
                    </span>
                    System Tour {step}/4
                </h3>
                <h4 className="text-white text-xl font-bold mb-2">{current.title}</h4>
                <p className="text-slate-300 text-sm leading-relaxed mb-6">{current.text}</p>
                <button 
                    onClick={step === 4 ? onEnd : onNext}
                    className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-black font-black tracking-widest text-xs rounded-xl transition-all shadow-[0_0_20px_rgba(251,191,36,0.3)] flex items-center justify-center gap-2 transform active:scale-95"
                >
                    {current.btnText} {step === 4 ? <CheckCircle2 size={16} strokeWidth={3} /> : <ChevronRight size={16} strokeWidth={3} />}
                </button>
            </div>
        </div>
    );
};

export default TourGuide;