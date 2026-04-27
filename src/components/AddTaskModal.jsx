import React, { useState, useEffect } from 'react';
import { X, Zap, HelpCircle, Flame, Star, Calendar, Check, ArrowRight, Zap as ZapIcon } from 'lucide-react';
import BrandLogo from './BrandLogo';
import CoachMark from './CoachMark';
import CyberDatePicker from './CyberDatePicker';

const AddTaskModal = ({ isOpen, onClose, onAdd, onUpdate, taskToEdit, onboardingStep }) => {
  const [title, setTitle] = useState('');
  const [localTitle, setLocalTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [isImportant, setIsImportant] = useState(false);
  const [deadline, setDeadline] = useState('');
  const [showGuide, setShowGuide] = useState(false);
  const [isReminderOnly, setIsReminderOnly] = useState(false);

  useEffect(() => {
    if (taskToEdit) {
        setTitle(taskToEdit.title);
        setLocalTitle(taskToEdit.title);
        setDesc(taskToEdit.desc || '');
        setIsUrgent(taskToEdit.isUrgent);
        setIsImportant(taskToEdit.isImportant);
        setDeadline(taskToEdit.deadline || '');
        setIsReminderOnly(taskToEdit.strategyBypassed || false);
    } else {
        setTitle('');
        setLocalTitle('');
        setDesc('');
        setIsUrgent(false);
        setIsImportant(false);
        setDeadline('');
        setIsReminderOnly(false);
    }
    if (!isOpen) setShowGuide(false);
  }, [taskToEdit, isOpen]);

  const isFirstTask = onboardingStep === 'CAPTURE';

  if (!isOpen) return null;

  // --- UPDATED: Neutral White/Slate Glow for Default State ---
  let targetQuadrant = 'ELIMINATE IT';
  let targetColor = 'slate'; 
  let glowStyles = 'border-slate-500/50 shadow-[0_0_40px_rgba(255,255,255,0.05),inset_0_0_20px_rgba(255,255,255,0.02)]';

  if (isUrgent && isImportant) { 
      targetQuadrant = 'DO IT'; 
      targetColor = 'red'; 
      glowStyles = 'border-red-500/50 shadow-[0_0_50px_rgba(239,68,68,0.3),inset_0_0_20px_rgba(239,68,68,0.05)]'; 
  }
  else if (!isUrgent && isImportant) { 
      targetQuadrant = 'PLAN IT'; 
      targetColor = 'blue'; 
      glowStyles = 'border-blue-500/50 shadow-[0_0_50px_rgba(59,130,246,0.3),inset_0_0_20px_rgba(59,130,246,0.05)]'; 
  }
  else if (isUrgent && !isImportant) { 
      targetQuadrant = 'DELEGATE IT'; 
      targetColor = 'amber'; 
      glowStyles = 'border-amber-500/50 shadow-[0_0_50px_rgba(251,191,36,0.3),inset_0_0_20px_rgba(251,191,36,0.05)]'; 
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const taskData = {
      id: taskToEdit ? taskToEdit.id : Date.now(),
      title,
      desc,
      isUrgent,
      isImportant,
      deadline: isUrgent ? deadline : null,
      createdAt: taskToEdit ? taskToEdit.createdAt : new Date(),
      steps: taskToEdit ? taskToEdit.steps : [],
      energy: taskToEdit ? taskToEdit.energy : null,
      estimatedHours: taskToEdit ? taskToEdit.estimatedHours : 0,
      tags: isUrgent && deadline ? [{label: 'Deadline', type: 'critical'}] : [],
      strategyBypassed: isReminderOnly,
      inFocus: taskToEdit ? (taskToEdit.inFocus || false) : false
    };

    if (taskToEdit) {
        onUpdate(taskData);
    } else {
        onAdd(taskData);
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full max-w-lg bg-[#0f172a] rounded-3xl overflow-visible animate-in zoom-in-95 duration-300 transition-all border ${showGuide ? 'border-amber-500/80 shadow-[0_0_50px_rgba(251,191,36,0.4),inset_0_0_20px_rgba(251,191,36,0.1)]' : glowStyles}`}>
        
        <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
            <div className={`absolute top-0 left-0 right-0 h-1 transition-colors duration-500 ${showGuide ? 'bg-amber-500 shadow-[0_0_20px_rgba(251,191,36,0.8)]' : `bg-${targetColor}-500 shadow-[0_0_20px_currentColor]`}`}></div>
        </div>
        
        {showGuide ? (
            <div className="relative z-10 flex flex-col p-8 animate-in fade-in duration-300">
                <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-12 bg-amber-500/10 rounded-full flex items-center justify-center border border-amber-400/30 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                        <BrandLogo size={24} className="bg-amber-400" />
                    </div>
                    <button type="button" onClick={() => setShowGuide(false)} className="text-slate-500 hover:text-amber-400 transition-colors">
                        <X size={24} />
                    </button>
                </div>
                <h3 className="text-2xl font-black text-white mb-2 tracking-tight">Capture the Chaos.</h3>
                <p className="text-slate-300 text-sm leading-relaxed mb-6">
                    Your brain is for executing ideas, not storing them. Dump whatever is weighing on you right now. Then, be ruthlessly honest:
                </p>
                <div className="space-y-3 mb-6">
                    <div className="flex items-start gap-3 bg-white/5 p-3 rounded-xl border border-white/10">
                        <Flame size={18} className="text-red-400 mt-0.5 shrink-0" />
                        <div>
                            <span className="text-red-400 font-bold text-[10px] tracking-widest uppercase block mb-0.5">Urgent</span>
                            <span className="text-slate-300 text-xs">It demands immediate attention and has a strict deadline.</span>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 bg-white/5 p-3 rounded-xl border border-white/10">
                        <Star size={18} className="text-blue-400 mt-0.5 shrink-0" />
                        <div>
                            <span className="text-blue-400 font-bold text-[10px] tracking-widest uppercase block mb-0.5">Important</span>
                            <span className="text-slate-300 text-xs">It drives your actual long-term goals and growth.</span>
                        </div>
                    </div>
                </div>
                <p className="text-amber-400/80 text-xs font-mono text-center italic mt-auto">Let the Matrix calculate where it belongs.</p>
                
                <button type="button" onClick={() => setShowGuide(false)} className="w-full mt-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-bold tracking-widest text-xs rounded-xl transition-all shadow-[0_0_20px_rgba(251,191,36,0.3)]">
                    GOT IT
                </button>
            </div>
        ) : (
        <div className="p-8 relative z-10 animate-in fade-in duration-300">
          <div className="flex justify-between items-center mb-6 relative">
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <Zap className={`text-${targetColor}-400 transition-colors duration-300`} size={24} fill="currentColor" />
              {taskToEdit ? 'EDIT TASK' : 'NEW TASK'}
              {!taskToEdit && (
                  <button 
                      type="button" 
                      onClick={() => setShowGuide(true)} 
                      className="ml-1 p-1 rounded-lg text-slate-500 hover:text-amber-400 hover:bg-white/5 transition-colors"
                      title="Task Creation Guide"
                  >
                      <HelpCircle size={18} />
                  </button>
              )}
            </h2>
            <button type="button" onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
              <X size={24} />
            </button>
          </div>

          <div className="mb-6 relative">
            {isFirstTask && !title && (
                <CoachMark message="Type the name of your task or goal here." position="bottom" variant="amber" />
            )}
            <input 
              autoFocus
              type="text" 
              placeholder="Dump a task, anxiety, or goal here..."
              value={localTitle}
              onChange={(e) => { setLocalTitle(e.target.value); setTitle(e.target.value); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSubmit(e); } }}
              className="w-full bg-slate-900/50 border-b-2 border-slate-700 focus:border-indigo-500 text-xl font-medium text-white placeholder:text-slate-600 py-3 px-2 outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6 relative">
            {isFirstTask && title && !isImportant && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 z-[300] w-max flex flex-col items-center animate-in fade-in zoom-in duration-500 pointer-events-none">
                    <div className="bg-amber-950/95 backdrop-blur-xl text-amber-50 text-xs leading-relaxed px-4 py-3 rounded-xl border border-amber-500 shadow-[0_0_40px_rgba(251,191,36,0.8)] w-[280px] relative">
                        <div className="flex items-center gap-1.5 mb-1.5 text-amber-400 text-[9px] font-black uppercase tracking-widest">
                            <ZapIcon size={10} className="animate-pulse"/> System Directive
                        </div>
                        You can prioritize tasks however you need. However, since this system is built to help you execute strategic goals, please mark this first task as Important to unlock the Planner.
                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-[6px] border-t-amber-500 border-l-transparent border-r-transparent border-b-transparent"></div>
                    </div>
                </div>
            )}
            
            {/* UPDATED: Urgent Button - White Glow Unselected, Red Glow Selected */}
            <button 
              type="button"
              onClick={() => setIsUrgent(!isUrgent)}
              className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all duration-300 ${
                  isUrgent 
                  ? 'border-red-500 bg-red-500/10 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]' 
                  : 'border-slate-500 bg-slate-800/40 text-slate-300 shadow-[0_0_15px_rgba(255,255,255,0.05)] hover:border-slate-300 hover:bg-slate-700/50 hover:text-white hover:shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:-translate-y-0.5'
              } ${isFirstTask && title && !isImportant ? 'ring-2 ring-amber-500 ring-offset-2 ring-offset-[#0f172a] shadow-[0_0_25px_rgba(251,191,36,0.4)] animate-pulse' : ''}`}
            >
              <Flame size={24} fill={isUrgent ? "currentColor" : "none"} className="transition-colors duration-300" />
              <span className="font-bold text-sm">URGENT</span>
            </button>

            {/* UPDATED: Important Button - White Glow Unselected, Blue Glow Selected */}
            <button 
              type="button"
              onClick={() => setIsImportant(!isImportant)}
              className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all duration-300 ${
                  isImportant 
                  ? 'border-blue-500 bg-blue-500/10 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.3)]' 
                  : 'border-slate-500 bg-slate-800/40 text-slate-300 shadow-[0_0_15px_rgba(255,255,255,0.05)] hover:border-slate-300 hover:bg-slate-700/50 hover:text-white hover:shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:-translate-y-0.5'
              } ${isFirstTask && title && !isImportant ? 'ring-2 ring-amber-500 ring-offset-2 ring-offset-[#0f172a] shadow-[0_0_25px_rgba(251,191,36,0.4)] animate-pulse' : ''}`}
              style={{ animationDelay: isFirstTask && title && !isImportant ? '150ms' : '0ms' }}
            >
              <Star size={24} fill={isImportant ? "currentColor" : "none"} className="transition-colors duration-300" />
              <span className="font-bold text-sm">IMPORTANT</span>
            </button>
          </div>

          {isUrgent && (
            <div className="mb-6 animate-in slide-in-from-top-2 fade-in relative">
              {isFirstTask && isUrgent && !deadline && (
                  <CoachMark message="Urgent tasks require a strict deadline. Set the date and time." position="bottom" variant="amber" />
              )}
              <label className="text-xs font-bold text-red-400 mb-2 block uppercase tracking-wider">Deadline Required</label>
              
              <CyberDatePicker 
                  dateValue={deadline} 
                  onDateChange={setDeadline} 
              />
              
            </div>
          )}

          {isUrgent && isImportant && (
              <div className="mb-6 animate-in slide-in-from-top-2 fade-in relative">
                  {isFirstTask && deadline && !isReminderOnly && (
                      <CoachMark message="Check this if this is just a reminder, not a task that needs a plan. The system will remind you when the time comes." position="bottom" variant="amber" />
                  )}
                  <label className={`flex items-center gap-3 p-4 rounded-xl border border-red-500/30 bg-red-500/10 cursor-pointer hover:bg-red-500/20 transition-all group shadow-[0_0_15px_rgba(220,38,38,0.1)] ${isFirstTask && deadline && !isReminderOnly ? 'ring-2 ring-amber-500 ring-offset-2 ring-offset-[#0f172a] shadow-[0_0_20px_rgba(251,191,36,0.6)] animate-pulse' : ''}`}>
                      <div className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all duration-300 ${isReminderOnly ? 'bg-red-500 border-red-500 text-white shadow-[0_0_10px_rgba(239,68,68,0.8)]' : 'border-red-500/50 text-transparent group-hover:border-red-400'}`}>
                          {isReminderOnly && <Check size={16} strokeWidth={4} />}
                      </div>
                      <div className="flex-1">
                          <span className="text-sm font-black text-red-400 block tracking-widest uppercase">Auto-Reminder Only</span>
                          <span className="text-[10px] text-red-200/60 font-mono tracking-wide mt-0.5 block">Skip Planner. Drop straight into Weekly Schedule.</span>
                      </div>
                      <input type="checkbox" className="hidden" checked={isReminderOnly} onChange={(e) => setIsReminderOnly(e.target.checked)} />
                  </label>
              </div>
          )}

          <div className="mb-8 p-3 rounded-lg bg-slate-900/50 border border-slate-800 flex justify-between items-center">
            <span className="text-xs text-slate-500 font-mono">TARGET SECTOR:</span>
            <span className={`text-xs font-bold px-2 py-1 rounded bg-${targetColor}-500/20 text-${targetColor}-400 border border-${targetColor}-500/30 transition-colors duration-300`}>
              {targetQuadrant}
            </span>
          </div>

          <div className="relative mt-8">
            {isFirstTask && title && isImportant && (
                <CoachMark message="Perfect. Now drop it into the Matrix to build your strategy." position="top" variant="amber" />
            )}
            
            <button 
              type="button" 
              onClick={handleSubmit}
              className={`w-full py-4 rounded-xl font-black text-white shadow-lg transition-all duration-300 transform active:scale-95 flex items-center justify-center gap-2
                ${title && (!isFirstTask || isImportant) && (!isUrgent || deadline) ? `bg-${targetColor}-600 hover:bg-${targetColor}-500 shadow-${targetColor}-500/20` : 'bg-slate-800 text-slate-500 cursor-not-allowed'}
                ${isFirstTask && title && isImportant ? 'ring-2 ring-amber-500 ring-offset-2 ring-offset-[#0f172a] shadow-[0_0_25px_rgba(251,191,36,0.4)] animate-pulse' : ''}
              `}
              style={{ animationDelay: isFirstTask && title && isImportant ? '300ms' : '0ms' }}
              disabled={!title || (isFirstTask && !isImportant) || (isUrgent && !deadline)}
            >
              {taskToEdit ? 'UPDATE MATRIX' : 'ADD TO MATRIX'} <ArrowRight size={20} />
            </button>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};

export default AddTaskModal;