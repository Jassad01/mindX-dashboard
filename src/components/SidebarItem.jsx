import React from 'react';
import CoachMark from './CoachMark';

const SidebarItem = ({ icon: Icon, label, active, onClick, collapsed, coachMark }) => (
  <div className="relative w-full">
    {coachMark && !collapsed && <CoachMark message={coachMark} position="right" variant="amber" />}
    <button
        onClick={onClick}
        className={`flex items-center w-full p-3 mb-2 rounded-xl transition-all duration-300 group relative overflow-hidden ${
        active 
            ? 'text-white shadow-[0_0_20px_rgba(79,70,229,0.3)]' 
            : 'text-slate-400 hover:text-indigo-300'
        } ${coachMark ? 'ring-2 ring-amber-500 ring-offset-2 ring-offset-[#020617] animate-pulse bg-amber-900/20' : ''}`}
    >
        {active && (
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-indigo-600/5 border-l-2 border-indigo-500"></div>
        )}
        
        <div className="relative z-10 flex items-center">
            {Icon && <Icon size={22} strokeWidth={active ? 2.5 : 2} className={active ? "drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]" : ""} />}
            {!collapsed && (
            <span className={`ml-3 font-medium tracking-wide ${active ? 'text-white' : ''}`}>
                {label}
            </span>
            )}
        </div>
    </button>
  </div>
);

export default SidebarItem;