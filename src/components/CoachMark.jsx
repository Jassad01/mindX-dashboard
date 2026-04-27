import React from 'react';
import { Zap as ZapIcon } from 'lucide-react';

const CoachMark = ({ message, position = "top", variant = "indigo" }) => {
    const posClasses = {
        top: "bottom-full left-1/2 -translate-x-1/2 mb-4",
        bottom: "top-full left-1/2 -translate-x-1/2 mt-4",
        left: "right-full top-1/2 -translate-y-1/2 mr-4",
        right: "left-full top-1/2 -translate-y-1/2 ml-4",
        "bottom-right": "top-full right-0 mt-4",
    };
    const isAmber = variant === "amber";

    const arrowClasses = {
        top: `bottom-[-5px] left-1/2 -translate-x-1/2 ${isAmber ? 'border-t-amber-500' : 'border-t-indigo-500'} border-l-transparent border-r-transparent border-b-transparent`,
        bottom: `top-[-5px] left-1/2 -translate-x-1/2 ${isAmber ? 'border-b-amber-500' : 'border-b-indigo-500'} border-l-transparent border-r-transparent border-t-transparent`,
        left: `right-[-5px] top-1/2 -translate-y-1/2 ${isAmber ? 'border-l-amber-500' : 'border-l-indigo-500'} border-t-transparent border-b-transparent border-r-transparent`,
        right: `left-[-5px] top-1/2 -translate-y-1/2 ${isAmber ? 'border-r-amber-500' : 'border-r-indigo-500'} border-t-transparent border-b-transparent border-l-transparent`,
        "bottom-right": `top-[-5px] right-[10px] border-b-amber-500 border-l-transparent border-r-transparent border-t-transparent`,
    };

    return (
        <div className={`absolute ${posClasses[position]} z-[9999] w-max max-w-[250px] pointer-events-none animate-in fade-in zoom-in duration-500`}>
            <div className={`${isAmber ? 'bg-amber-900 border-amber-500 shadow-[0_0_40px_rgba(251,191,36,0.8)] text-amber-50' : 'bg-indigo-900 border-indigo-500 shadow-[0_0_40px_rgba(99,102,241,0.6)] text-indigo-50'} backdrop-blur-xl text-xs leading-relaxed px-4 py-3 rounded-xl border relative`}>
                <div className={`flex items-center gap-1.5 mb-1.5 ${isAmber ? 'text-amber-400' : 'text-indigo-400'} text-[9px] font-black uppercase tracking-widest`}>
                    <ZapIcon size={10} className="animate-pulse"/> System Directive
                </div>
                {message}
                <div className={`absolute w-0 h-0 border-[6px] ${arrowClasses[position]}`}></div>
            </div>
        </div>
    );
};

export default CoachMark;