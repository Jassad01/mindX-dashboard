import React from 'react';
import { Plus } from 'lucide-react';
import CoachMark from './CoachMark';

const NeuralFab = ({ onClick, visible, coachMark }) => (
  <div className={`absolute bottom-8 right-8 z-50 transform transition-all duration-500 ${visible ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}>
    {coachMark && <CoachMark message={coachMark} position="left" variant="amber" />}
    <button 
        onClick={onClick}
        className={`w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-[0_0_30px_rgba(79,70,229,0.4)] hover:scale-110 hover:bg-indigo-500 hover:shadow-[0_0_50px_rgba(79,70,229,0.6)] transition-all duration-500 group ${coachMark ? 'animate-bounce' : ''}`}
    >
        <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-ping opacity-20"></div>
        <Plus size={32} strokeWidth={3} className="group-hover:rotate-90 transition-transform duration-300" />
    </button>
  </div>
);

export default NeuralFab;