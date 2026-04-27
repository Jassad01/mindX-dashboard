import React from 'react';
import { CheckCircle2, Target, Clock, Edit2, Trash2 } from 'lucide-react';
import { getDeadlineStatus } from '../utils/helpers';
import CoachMark from './CoachMark';

const CyberTaskCard = ({ task, onToggle, onEdit, onDelete, onToggleFocus, themeColor, isFocusGuideTarget, onClearFocusGuide }) => {
    const deadlineStatus = getDeadlineStatus(task.deadline);
    
    return (
        <div className={`group relative flex items-start gap-4 bg-black/40 hover:bg-black/60 backdrop-blur-sm rounded-2xl p-4 border ${isFocusGuideTarget ? 'border-amber-500/50 shadow-[0_0_20px_rgba(251,191,36,0.3)] z-50' : 'border-white/5 hover:border-white/20'} transition-all duration-300 hover:-translate-y-1 hover:shadow-lg animate-in fade-in slide-in-from-bottom-2 ${task.completed ? 'opacity-50' : ''}`}>
            <button 
                
                onClick={(e) => {
                    e.stopPropagation();
                    onToggle(task.id);
                }}
                className={`mt-1 w-5 h-5 rounded-full border-2 ${task.completed ? `border-${themeColor}-400 bg-${themeColor}-400/20` : 'border-slate-600'} group-hover:border-${themeColor}-400 flex items-center justify-center transition-colors`}
            
            >
                {task.completed && <CheckCircle2 size={14} className={`text-${themeColor}-400`} />}
                {!task.completed && <div className={`w-2.5 h-2.5 rounded-full bg-${themeColor}-400 opacity-0 active:opacity-100 transform scale-0 active:scale-100 transition-all duration-200 shadow-[0_0_10px_currentColor]`}></div>}
            </button>

            <div className="flex-1 min-w-0">
                <h4 className={`text-slate-200 font-medium truncate leading-tight mb-1 group-hover:text-white transition-colors ${task.completed ? 'line-through text-slate-500' : ''}`}>{task.title}</h4>
                <p className="text-slate-500 text-xs truncate mb-3">{task.desc}</p>
                
                <div className="flex flex-wrap gap-2 items-center">
                    {task.inFocus && !task.isUrgent && task.isImportant && (
                         <span className="text-[10px] px-2 py-0.5 rounded-full border border-amber-500/50 bg-amber-500/10 text-amber-400 font-bold flex items-center gap-1 shadow-[0_0_10px_rgba(251,191,36,0.2)]">
                            <Target size={10} /> FOCUSED
                        </span>
                    )}
                    {deadlineStatus && (
                         <span className={`text-[10px] px-2 py-0.5 rounded-full border ${deadlineStatus.border} ${deadlineStatus.bg} ${deadlineStatus.color} flex items-center gap-1`}>
                            <Clock size={10} />
                            {deadlineStatus.text}
                        </span>
                    )}
                    {task.tags && task.tags.map((tag, i) => {
                        let tagStyle = "bg-slate-800/50 text-slate-400 border-slate-700";
                        if (tag.type === 'overdue') tagStyle = "bg-red-500/10 text-red-300 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]";
                        if (tag.type === 'critical') tagStyle = "bg-red-600 text-white border-red-500 animate-pulse font-bold shadow-[0_0_15px_rgba(220,38,38,0.5)]";
                        if (tag.type === 'goal') tagStyle = "bg-purple-500/10 text-purple-300 border-purple-500/20 shadow-[0_0_10px_rgba(168,85,247,0.1)]";
                        if (tag.type === 'time') tagStyle = "bg-white/5 text-slate-300 border-white/10";

                        return (
                            <span key={i} className={`text-[10px] px-2 py-0.5 rounded-full border ${tagStyle} flex items-center gap-1`}>
                                {typeof tag.label === 'string' ? tag.label : 'Tag'}
                            </span>
                        );
                    })}
                </div>
            </div>

<div className={`absolute right-3 top-3 flex gap-1 transition-all duration-200 ${isFocusGuideTarget ? '!opacity-100 translate-x-0 z-[999]' : 'opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0'}`}>                {(!task.isUrgent && task.isImportant) && (
                    <div className="relative">
                        {isFocusGuideTarget && (
                            <CoachMark message="Click here to set this as your Active Task." position="left" variant="amber" />
                        )}
                        <button 
                            onClick={(e) => { 
                                 e.stopPropagation(); 
                                 if(onToggleFocus) onToggleFocus(task.id); 
                                 if(onClearFocusGuide) onClearFocusGuide();
                             }}
                            className={`p-1.5 rounded-lg transition-all duration-300 ${isFocusGuideTarget ? 'bg-amber-500 text-black shadow-[0_0_20px_rgba(251,191,36,0.6)] ring-2 ring-amber-400 animate-pulse scale-110' : task.inFocus ? 'text-amber-400 bg-amber-500/20' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}
                            title={task.inFocus ? "Remove from Focus" : "Set as Active Task"}
                        >
                            <Target size={14} className={isFocusGuideTarget ? "stroke-[2.5]" : ""} />
                        </button>
                    </div>
                )}
                <button 
                    onClick={() => onEdit(task)}
                    className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                >
                    <Edit2 size={14} />
                </button>
                <button 
                    onClick={() => onDelete(task.id)}
                    className="p-1.5 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                >
                    <Trash2 size={14} />
                </button>
            </div>
        </div>
    );
};

export default CyberTaskCard;