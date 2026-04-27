import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Check, Clock } from 'lucide-react';

const CyberDatePicker = ({ dateValue, onDateChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    const [showTimePicker, setShowTimePicker] = useState(false);
    
    const [currentViewDate, setCurrentViewDate] = useState(dateValue ? new Date(dateValue) : new Date());
    const [selectedDay, setSelectedDay] = useState(dateValue ? new Date(dateValue).getDate() : null);

    const [hours, setHours] = useState(dateValue ? new Date(dateValue).getHours() % 12 || 12 : 12);
    const [minutes, setMinutes] = useState(dateValue ? new Date(dateValue).getMinutes().toString().padStart(2, '0') : '00');
    const [ampm, setAmpm] = useState(dateValue && new Date(dateValue).getHours() >= 12 ? 'PM' : 'AM');

    const toggleOpen = () => {
        setIsOpen(!isOpen);
        if (!isOpen) setShowTimePicker(false);
    };

    const daysInMonth = new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentViewDate.getFullYear(), currentViewDate.getMonth(), 1).getDay();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const handlePrevMonth = () => setCurrentViewDate(new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() - 1, 1));
    const handleNextMonth = () => setCurrentViewDate(new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() + 1, 1));

    const handleConfirm = () => {
        if (!selectedDay) return;
        const finalDate = new Date(currentViewDate.getFullYear(), currentViewDate.getMonth(), selectedDay);
        let hr24 = parseInt(hours);
        if (ampm === 'PM' && hr24 !== 12) hr24 += 12;
        if (ampm === 'AM' && hr24 === 12) hr24 = 0;
        finalDate.setHours(hr24, parseInt(minutes), 0);
        onDateChange(finalDate.toISOString());
        setIsOpen(false);
    };

    const blanks = Array(firstDayOfMonth).fill(null);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const allCells = [...blanks, ...days];
    
    const hoursList = Array.from({ length: 12 }, (_, i) => i + 1);
    const minutesList = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));
    const ampmList = ['AM', 'PM'];

    return (
        <div className="relative w-full">
            <style>{`
                .cyber-scroll::-webkit-scrollbar { display: none; }
                .cyber-scroll { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>

            <div 
                onClick={toggleOpen}
                className="w-full bg-[#0f172a] border border-slate-700 hover:border-amber-500/50 rounded-xl p-3 flex items-center justify-between cursor-pointer transition-colors shadow-inner"
            >
                <div className="flex items-center gap-3 text-slate-300">
                    <Calendar size={18} className="text-amber-400" />
                    <span className="text-sm font-mono">
                        {dateValue ? new Date(dateValue).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : "SET DEADLINE..."}
                    </span>
                </div>
            </div>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm" onClick={() => setIsOpen(false)}></div>
                    
                    {/* THE FIX: Added border-2, a massive golden outer glow, and a subtle inner glow */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] bg-[#0a0f1e] border-2 border-amber-500/80 shadow-[0_0_50px_rgba(251,191,36,0.4),inset_0_0_20px_rgba(251,191,36,0.1)] rounded-3xl p-5 z-[101] animate-in fade-in zoom-in-95 origin-center">
                        
                        {!showTimePicker ? (
                            <div className="animate-in slide-in-from-left-4 fade-in duration-200">
                                <div className="flex flex-col mb-4 border-b border-amber-500/20 pb-3 relative">
                                    {/* NEW: Today's Date Display */}
                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#0a0f1e] px-2 text-[10px] font-bold text-amber-500/80 tracking-widest uppercase">
                                        Today: {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                    </div>
                                    
                                    <div className="flex justify-between items-center mt-2">
                                        <button onClick={handlePrevMonth} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-amber-400 transition-colors">
                                            <ChevronLeft size={16} />
                                        </button>
                                        <span className="text-sm font-black text-white tracking-widest uppercase">
                                            {monthNames[currentViewDate.getMonth()]} {currentViewDate.getFullYear()}
                                        </span>
                                        <button onClick={handleNextMonth} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-amber-400 transition-colors">
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-7 gap-1 mb-2">
                                    {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                                        <div key={day} className="text-[10px] font-bold text-slate-500 text-center mb-1">{day}</div>
                                    ))}
                                    {allCells.map((day, i) => {
                                        const isSelected = selectedDay === day;
                                        return (
                                            <button
                                                key={i}
                                                disabled={!day}
                                                onClick={() => day && setSelectedDay(day)}
                                                className={`h-8 w-full rounded flex items-center justify-center text-xs font-mono transition-all ${
                                                    !day ? 'opacity-0 cursor-default' : 
                                                    isSelected ? 'bg-amber-500 text-black font-black shadow-[0_0_15px_rgba(251,191,36,0.6)] scale-110 z-10' : 
                                                    'text-slate-300 hover:bg-slate-800 hover:text-white'
                                                }`}
                                            >
                                                {day}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="mt-4 pt-4 border-t border-amber-500/20 flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-500 tracking-widest uppercase">Time</span>
                                    <button 
                                        onClick={() => setShowTimePicker(true)} 
                                        className="px-4 py-2 bg-slate-900/80 border border-slate-700 hover:border-amber-500 rounded-xl text-white font-mono text-sm transition-all flex items-center gap-2 hover:shadow-[0_0_15px_rgba(251,191,36,0.3)] hover:text-amber-400"
                                    >
                                        <Clock size={14} className="text-amber-400" />
                                        {hours}:{minutes} {ampm}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="animate-in slide-in-from-right-4 fade-in duration-200">
                                <div className="flex justify-between items-center mb-6 border-b border-amber-500/20 pb-3">
                                    <button onClick={() => setShowTimePicker(false)} className="text-slate-400 hover:text-amber-400 flex items-center gap-1 text-xs font-bold tracking-widest uppercase transition-colors">
                                        <ChevronLeft size={16} /> Back
                                    </button>
                                    <span className="text-sm font-black text-white tracking-widest uppercase">Set Time</span>
                                    <div className="w-16"></div>
                                </div>

                                <div className="relative h-[120px] bg-[#050810] rounded-2xl border border-amber-500/20 overflow-hidden shadow-inner flex items-center justify-center font-mono">
                                    
                                    <div className="absolute top-1/2 left-4 right-4 h-10 -translate-y-1/2 bg-amber-500/10 border border-amber-500/20 rounded-xl pointer-events-none z-0 shadow-[inset_0_0_10px_rgba(251,191,36,0.05)]"></div>

                                    <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-[#050810] to-transparent z-20 pointer-events-none"></div>
                                    <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-[#050810] to-transparent z-20 pointer-events-none"></div>

                                    <div className="flex h-full items-center justify-center relative z-10 w-full px-6">
                                        
                                        <div className="w-1/3 h-full overflow-y-scroll snap-y snap-mandatory cyber-scroll flex flex-col items-center">
                                            <div className="h-[40px] shrink-0"></div> 
                                            {hoursList.map(h => (
                                                <div key={h} onClick={() => setHours(h)} className={`h-10 w-full flex items-center justify-center shrink-0 snap-center cursor-pointer transition-all duration-200 ${parseInt(hours) === h ? 'text-amber-400 font-bold text-xl drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]' : 'text-slate-500 hover:text-slate-300 text-lg'}`}>
                                                    {h}
                                                </div>
                                            ))}
                                            <div className="h-[40px] shrink-0"></div>
                                        </div>

                                        <div className="text-amber-500/50 font-bold text-xl pb-1 px-1">:</div>

                                        <div className="w-1/3 h-full overflow-y-scroll snap-y snap-mandatory cyber-scroll flex flex-col items-center">
                                            <div className="h-[40px] shrink-0"></div>
                                            {minutesList.map(m => (
                                                <div key={m} onClick={() => setMinutes(m)} className={`h-10 w-full flex items-center justify-center shrink-0 snap-center cursor-pointer transition-all duration-200 ${minutes === m ? 'text-amber-400 font-bold text-xl drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]' : 'text-slate-500 hover:text-slate-300 text-lg'}`}>
                                                    {m}
                                                </div>
                                            ))}
                                            <div className="h-[40px] shrink-0"></div>
                                        </div>

                                        <div className="w-1/3 h-full overflow-y-scroll snap-y snap-mandatory cyber-scroll flex flex-col items-center">
                                            <div className="h-[40px] shrink-0"></div>
                                            {ampmList.map(a => (
                                                <div key={a} onClick={() => setAmpm(a)} className={`h-10 w-full flex items-center justify-center shrink-0 snap-center cursor-pointer transition-all duration-200 ${ampm === a ? 'text-amber-400 font-bold text-lg tracking-wider drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]' : 'text-slate-500 hover:text-slate-300 text-sm tracking-wider'}`}>
                                                    {a}
                                                </div>
                                            ))}
                                            <div className="h-[40px] shrink-0"></div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        )}

                        <button 
                            onClick={handleConfirm}
                            disabled={!selectedDay}
                            className={`w-full mt-6 py-3.5 rounded-xl font-bold tracking-widest text-xs flex items-center justify-center gap-2 transition-all ${
                                selectedDay 
                                ? 'bg-amber-500 text-black hover:bg-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.5)]' 
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                        >
                            <Check size={16} strokeWidth={3} /> CONFIRM DEADLINE
                        </button>

                    </div>
                </>
            )}
        </div>
    );
};

export default CyberDatePicker;