import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Clock, Target, Layers, Check, StickyNote, X, AlertTriangle, Maximize2, ListTodo, HelpCircle, ChevronRight, ChevronDown, Link as LinkIcon } from 'lucide-react';
import { getMins, getDeadlineStatus, calculateProgress } from '../utils/helpers';
import BrandLogo from './BrandLogo';
import CoachMark from './CoachMark';

const DashboardView = ({ tasks, onUpdateTask, bioSettings, onJumpToPlanner, tourStep, onNextTourStep }) => {    const [selectedMonitorTask, setSelectedMonitorTask] = useState(null);
    const [expandedOpsGroups, setExpandedOpsGroups] = useState({});
    const [expandedDashboardNotes, setExpandedDashboardNotes] = useState({});
    const [systemStatus, setSystemStatus] = useState('SYSTEM ONLINE');
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    
    const dashboardContainerRef = useRef(null);

    // --- SPOTLIGHT TOUR LOGIC ---
    useEffect(() => {
        if (tourStep === 14) setIsGuideOpen(true);
    }, [tourStep]);

    const handleAcknowledge = () => {
        setIsGuideOpen(false);
        if (tourStep === 14) onNextTourStep();
    };

    const getHighlightStyles = (targetStep, baseClasses) => {
        if (tourStep === targetStep) {
            return `${baseClasses} relative z-[250] scale-[1.02] shadow-[0_0_50px_rgba(251,191,36,0.2)] ring-2 ring-amber-500 transition-all duration-500 bg-[#0a0f1e]`;
        }
        return `${baseClasses} transition-all duration-500`;
    };
    const sequenceLogRef = useRef(null); 

    useEffect(() => {
        if ('Notification' in window && Notification.permission !== 'granted') {
            Notification.requestPermission();
        }
    }, []);
    
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dashboardContainerRef.current && dashboardContainerRef.current.contains(event.target)) {
                 if (!event.target.closest('.note-trigger-btn') && !event.target.closest('.note-popup-panel')) {
                     setExpandedDashboardNotes({});
                 }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const checkStatus = () => {
            if (!bioSettings) return;
            const now = new Date();
            const currentMins = now.getHours() * 60 + now.getMinutes();
            const wakeMins = getMins(bioSettings.wakeTime);
            const bedMins = getMins(bioSettings.bedTime);

            let isAwake = false;
            if (wakeMins < bedMins) {
                isAwake = currentMins >= wakeMins && currentMins < bedMins;
            } else {
                isAwake = currentMins >= wakeMins || currentMins < bedMins;
            }
            setSystemStatus(isAwake ? 'SYSTEM ONLINE' : 'RECHARGE CYCLE');
        };
        
        checkStatus();
        const interval = setInterval(checkStatus, 60000);
        return () => clearInterval(interval);
    }, [bioSettings]);

    const toggleOpsGroup = (group) => {
        setExpandedOpsGroups(prev => ({...prev, [group]: !prev[group]}));
    };

    const toggleDashboardNote = (stepId) => {
        setExpandedDashboardNotes(prev => {
            if (prev[stepId]) return { ...prev, [stepId]: false };
            return { [stepId]: true };
        });
    };

    // --- NEW: Priority + Deadline Sorting Algorithm ---
    const activeOperations = useMemo(() => {
        return tasks
            .filter(t => {
                if (t.completed || t.strategyBypassed) return false;
                if (t.steps && t.steps.length > 0 && t.steps.every(s => s.completed)) return false;
                return (t.isUrgent && t.isImportant) || (!t.isUrgent && t.isImportant && t.inFocus);
            })
            .sort((a, b) => {
                // 1. First, sort by Priority (Critical gets higher score than Focused)
                const getScore = (task) => {
                    if (task.isUrgent && task.isImportant) return 2;
                    if (task.inFocus) return 1;
                    return 0;
                };
                const scoreDiff = getScore(b) - getScore(a);
                if (scoreDiff !== 0) return scoreDiff;

                // 2. If they are in the same priority group, sort by closest Deadline
                if (!a.deadline && !b.deadline) return 0;
                if (!a.deadline) return 1;
                if (!b.deadline) return -1;
                return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
            });
    }, [tasks]);

    const opsGroups = useMemo(() => {
        return {
            CRITICAL: activeOperations.filter(t => t.isUrgent && t.isImportant),
            FOCUSED: activeOperations.filter(t => !t.isUrgent && t.isImportant && t.inFocus),
        };
    }, [activeOperations]);

    useEffect(() => {
        if (!selectedMonitorTask && activeOperations.length > 0) {
            setSelectedMonitorTask(activeOperations[0]);
        }
    }, [activeOperations]);

    // Keep the local task in sync with global recalculations (Progress Ring & Parent Groups)
    useEffect(() => {
        if (selectedMonitorTask) {
            const freshTask = tasks.find(t => t.id === selectedMonitorTask.id);
            if (freshTask) setSelectedMonitorTask(freshTask);
        }
    }, [tasks]);

    const handleToggleStep = (stepId) => {
        if (!selectedMonitorTask) return;
        
        const updatedSteps = selectedMonitorTask.steps.map(s => 
            s.id === stepId ? { ...s, completed: !s.completed } : s
        );
        const updatedTask = { ...selectedMonitorTask, steps: updatedSteps };
        setSelectedMonitorTask(updatedTask); // Instant visual update
        
        if (onUpdateTask) {
             onUpdateTask(updatedTask); // Triggers global recalculation
        }
    };

    const calculateHours = (task) => {
        if (!task || !task.steps) return { total: task.estimatedHours || 0, done: 0, left: task.estimatedHours || 0 };
        const total = task.estimatedHours || 0;
        const done = task.steps.filter(s => s.completed).reduce((acc, s) => acc + (s.estimatedHours || 0), 0);
        const left = Math.max(0, total - done);
        return { total, done, left };
    };

    const firstUncheckedStepId = useMemo(() => {
        if (!selectedMonitorTask || !selectedMonitorTask.steps) return null;
        const steps = selectedMonitorTask.steps;
        let foundId = null;

        const traverse = (parentId = null) => {
            const children = steps
                .filter(s => s.parentId === (parentId ? parentId : undefined) || (parentId === null && !s.parentId))
                .sort((a,b) => (a.sequence || 0) - (b.sequence || 0));
            
            for (const child of children) {
                if (foundId) return;
                
                if (!child.completed) {
                    const hasChildren = steps.some(s => s.parentId === child.id);
                    if (!hasChildren) {
                        foundId = child.id;
                        return;
                    } else {
                        traverse(child.id);
                    }
                }
            }
        };
        traverse(null);
        return foundId;
    }, [selectedMonitorTask]);

// Replaced dropRightPanelWalls with Spotlight Logic
    useEffect(() => {
        if (firstUncheckedStepId) {
            const timer = setTimeout(() => {
                const el = document.getElementById(`dashboard-step-${firstUncheckedStepId}`);
                const container = sequenceLogRef.current;
                
                if (el && container) {
                    const containerRect = container.getBoundingClientRect();
                    const elRect = el.getBoundingClientRect();
                    const scrollTopPos = container.scrollTop + (elRect.top - containerRect.top) - (containerRect.height / 2) + (elRect.height / 2);
                    
                    container.scrollTo({
                        top: scrollTopPos,
                        behavior: 'smooth'
                    });
                }
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [selectedMonitorTask?.id, firstUncheckedStepId]);

    const renderTextWithLinks = (text) => {
        if (!text) return null;
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const parts = text.split(urlRegex);
        
        return parts.map((part, index) => {
            if (part.match(urlRegex)) {
                return (
                    <a 
                        key={index} 
                        href={part} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 hover:underline underline-offset-4 bg-cyan-500/10 px-1.5 rounded transition-colors break-all my-1"
                    >
                        <LinkIcon size={12} className="shrink-0" />
                        {part}
                    </a>
                );
            }
            return <span key={index}>{part}</span>;
        });
    };

    const renderSequenceTree = (steps, parentId = null, depth = 0) => {
        const children = steps
            .filter(s => s.parentId === (parentId ? parentId : undefined) || (parentId === null && !s.parentId))
            .sort((a,b) => (a.sequence || 0) - (b.sequence || 0));

        if (children.length === 0) return null;

        return children.map((step) => {
            const hasChildren = steps.some(s => s.parentId === step.id);
            const hasNote = step.notes && step.notes.trim().length > 0;
            const isNoteExpanded = expandedDashboardNotes[step.id];
            
            return (
                <div key={step.id} id={`dashboard-step-${step.id}`} className={`relative ${isNoteExpanded ? 'z-50' : 'z-10'}`}>
                    {depth > 0 && (
                        <div 
                            className="absolute left-[-16px] top-0 bottom-0 w-[2px] bg-slate-800"
                            style={{ top: '-10px', height: 'calc(100% + 10px)' }}
                        />
                    )}
                    {depth > 0 && (
                        <div className="absolute left-[-16px] top-[24px] w-[12px] h-[2px] bg-slate-800" />
                    )}

                    <div className={`
                        mb-2 p-3 rounded-lg border transition-all flex flex-col relative
                        ${hasChildren 
                            ? 'bg-slate-900/50 border-white/5 mt-4 mb-2' 
                            : step.completed 
                                ? 'bg-emerald-500/5 border-emerald-500/20 opacity-50' 
                                : 'bg-black/20 border-white/5 hover:bg-white/5'
                        }
                    `}>
                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-3">
                                {hasChildren ? (
                                    <Layers size={14} className="text-indigo-400" />
                                ) : (
                                    <button 
                                        onClick={() => handleToggleStep(step.id)}
                                        className={`w-5 h-5 rounded flex items-center justify-center border transition-colors shrink-0 ${
                                            step.completed ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-slate-600 text-transparent hover:border-emerald-500'
                                        }`}
                                    >
                                        <Check size={12} strokeWidth={4} />
                                    </button>
                                )}
                                
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className={`text-sm ${hasChildren ? 'font-bold text-indigo-100 tracking-wide' : 'font-medium text-slate-200'} ${step.completed ? 'line-through text-slate-500' : ''}`}>
                                        {step.text || (hasChildren ? 'Untitled Group' : 'Untitled Task')}
                                    </span>
                                    {hasNote && (
                                        <div className="relative flex items-center">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); toggleDashboardNote(step.id); }}
                                                className={`note-trigger-btn p-1.5 rounded-md transition-all duration-200 ${isNoteExpanded ? 'bg-amber-500 text-black shadow-[0_0_15px_rgba(251,191,36,0.6)] scale-110' : 'bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500 hover:text-black hover:shadow-[0_0_15px_rgba(251,191,36,0.6)]'}`}
                                                title="Toggle Operational Notes"
                                            >
                                                <StickyNote size={14} />
                                            </button>
                                            
                                            {isNoteExpanded && (
                                                <>
                                                    <div 
                                                        className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm animate-in fade-in duration-200" 
                                                        onClick={(e) => { e.stopPropagation(); toggleDashboardNote(step.id); }}
                                                    ></div>
                                                    
                                                    <div 
                                                        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-[#0a0f1e]/95 backdrop-blur-xl border border-amber-500/50 rounded-2xl p-6 shadow-[0_20px_50px_rgba(251,191,36,0.4)] z-[210] pointer-events-auto animate-in fade-in zoom-in-95 duration-200 note-popup-panel"
                                                        onClick={e => e.stopPropagation()} 
                                                    >
                                                        <div className="flex items-center justify-between mb-4 border-b border-amber-500/20 pb-3">
                                                            <span className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-2">
                                                                <Target size={14} /> Execution Details
                                                            </span>
                                                            <button onClick={(e) => { e.stopPropagation(); toggleDashboardNote(step.id); }} className="text-slate-500 hover:text-amber-400 transition-colors p-1 bg-white/5 rounded-lg">
                                                                <X size={16} />
                                                            </button>
                                                        </div>
                                                        <div className="text-sm text-slate-200 font-mono whitespace-pre-wrap break-words leading-relaxed max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
                                                            {renderTextWithLinks(step.notes)}
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {!hasChildren && (
                                <div className="flex items-center gap-3 shrink-0">
                                    <span className="text-xs font-mono text-slate-500">{step.estimatedHours}h</span>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <div className="pl-6 border-l border-slate-800/50 ml-3 relative z-0">
                        {renderSequenceTree(steps, step.id, depth + 1)}
                    </div>
                </div>
            );
        });
    };

    return (
      <div ref={dashboardContainerRef} className="h-full w-full overflow-y-auto custom-scrollbar flex flex-col p-6 max-w-[1920px] mx-auto relative">
          
          {isGuideOpen && (
              <div className={`fixed inset-0 flex items-center justify-center p-4 ${tourStep === 14 ? 'z-[300]' : 'z-[200]'}`}>
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => tourStep !== 14 && setIsGuideOpen(false)} />
                  <div className={`relative w-full max-w-md bg-[#0f172a] border border-amber-500/30 rounded-3xl shadow-[0_0_40px_rgba(251,191,36,0.2)] p-8 animate-in zoom-in-95 duration-200 text-center ${tourStep === 14 ? 'ring-2 ring-amber-500' : ''}`}>
                      <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-400/30 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                          <BrandLogo size={32} className="bg-amber-400" />
                      </div>
                      <h3 className="text-2xl font-black text-white mb-4 tracking-tight">Execution Protocol Active.</h3>
                      <p className="text-slate-300 text-sm leading-relaxed mb-6 text-left">
                          You've sorted the chaos and mapped the strategy. Now it's time to move.<br/><br/>
                          <ul className="list-disc pl-5 space-y-2">
                              <li>Only tasks marked as <strong className="text-red-400">Critical</strong> or manually pinned as <strong className="text-amber-400">Focused</strong> will appear here.</li>
                              <li>Select an operation from the left to load its tactical breakdown.</li>
                              <li>Use the Sequence Log to check off steps and track your remaining hourly load.</li>
                          </ul>
                      </p>
                      <p className="text-amber-400/80 text-xs font-mono text-center italic mb-8">
                          Focus only on the next physical action.
                      </p>
                      <button 
                          onClick={handleAcknowledge}
                          className={`w-full py-3 text-black font-bold tracking-widest text-xs rounded-xl transition-all ${tourStep === 14 ? 'bg-amber-500 hover:bg-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.6)] animate-pulse' : 'bg-amber-500 hover:bg-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.3)]'}`}
                      >
                          ACKNOWLEDGE
                      </button>
                  </div>
              </div>
          )}

          {/* Contextual Execution Protocol Help Button - Snapped to Top Right */}
          <button 
              onClick={() => setIsGuideOpen(true)} 
              className="fixed top-7 right-10 z-[150] w-12 h-12 bg-amber-500/10 backdrop-blur-xl border border-amber-500/30 rounded-xl flex items-center justify-center text-amber-400 hover:bg-amber-500/20 transition-all shadow-[0_0_15px_rgba(251,191,36,0.15)] hover:shadow-[0_0_20px_rgba(251,191,36,0.3)]"
              title="Execution Protocol Guide"
          >
              <HelpCircle size={24} />
          </button>

          {/* THE FIX: Removed z-10 from the grid wrapper so the highlighted panel can pop out */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0 relative">
            
            <div className="lg:col-span-4 bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl flex flex-col shadow-2xl relative overflow-hidden z-10">
                <div className="p-5 border-b border-white/5 bg-black/20 flex justify-between items-center">
                    <div className="relative flex items-center gap-2">
                        <Layers size={18} className="text-cyan-400" />
                        <h3 className="font-bold text-white">OPERATIONS</h3>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-1 rounded">{activeOperations.length} TASKS</span>
                </div>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
                    {activeOperations.length === 0 ? (
                        <div className="text-center p-8 text-slate-500 flex flex-col items-center gap-4">
                            <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto border border-amber-400/30 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                                <Target size={32} className="text-amber-400 opacity-80" />
                            </div>
                            <span className="text-sm text-slate-300 leading-relaxed">Your dashboard is clear.<br/><br/>Click the pulsing (+) button to add an urgent task, or go to the Matrix and pin a strategic project to focus.</span>
                        </div>
                    ) : (
                        ['CRITICAL', 'FOCUSED'].map(groupKey => {
                            const groupTasks = opsGroups[groupKey];
                            if (!groupTasks || groupTasks.length === 0) return null;
                            const isExpanded = expandedOpsGroups[groupKey];
                            
                            let groupLabel = groupKey;
                            let groupColor = 'text-slate-400';
                            let borderColor = 'border-slate-500/30';
                            let bgClass = 'bg-slate-500/10';
                            
                            if (groupKey === 'CRITICAL') { groupLabel = 'High Priority (Mandatory)'; groupColor = 'text-red-400'; borderColor = 'border-red-500/30'; bgClass='bg-red-500/10'; }
                            else if (groupKey === 'FOCUSED') { groupLabel = 'Strategic Focus (Manual)'; groupColor = 'text-amber-400'; borderColor = 'border-amber-500/30'; bgClass='bg-amber-500/10'; }

                            return (
                                <div key={groupKey} className="mb-4">
                                    <button 
                                        onClick={() => toggleOpsGroup(groupKey)}
                                        className={`w-full flex items-center justify-between p-3 rounded-xl border ${borderColor} ${bgClass} mb-2 transition-all hover:brightness-110`}
                                    >
                                        <span className={`text-xs font-bold tracking-widest ${groupColor}`}>{groupLabel}</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-mono text-slate-400 bg-black/30 px-1.5 rounded">{groupTasks.length}</span>
                                            {isExpanded ? <ChevronDown size={14} className={groupColor}/> : <ChevronRight size={14} className={groupColor}/>}
                                        </div>
                                    </button>

                                    {isExpanded && (
                                    <div className="space-y-2 animate-in slide-in-from-top-2 fade-in">
                                        {groupTasks.map(task => {
                                            const isActive = selectedMonitorTask?.id === task.id;
                                            const progress = calculateProgress(task);
                                            const hours = calculateHours(task);
                                            const deadlineStatus = getDeadlineStatus(task.deadline);
                                            
                                            let accentColor = groupKey === 'CRITICAL' ? 'red' : 'amber';

                                            return (
                                                <button
                                                    key={task.id}
                                                    onClick={() => { 
                                                        setSelectedMonitorTask(task); 
                                                        if (onClearDashboardGuide) onClearDashboardGuide(); 
                                                    }}
                                                    className={`w-full text-left p-4 rounded-xl border transition-all duration-300 group relative overflow-hidden ${
                                                        isActive 
                                                            ? `bg-white/5 border-${accentColor}-500/50 shadow-[0_0_15px_rgba(0,0,0,0.3)]` 
                                                            : `bg-black/20 border-white/5 hover:bg-white/5 hover:border-white/10`
                                                    }`}
                                                >
                                                    {isActive && <div className={`absolute left-0 top-0 bottom-0 w-1 bg-${accentColor}-500`}></div>}
                                                    
                                                    <div className="flex justify-between items-start mb-2 pl-2">
                                                        <h4 className={`font-bold truncate pr-2 ${isActive ? 'text-white' : 'text-slate-300'}`}>{task.title}</h4>
                                                        <span className={`text-[10px] font-mono px-1.5 rounded border border-${accentColor}-500/30 text-${accentColor}-400 bg-${accentColor}-500/10`}>
                                                            {progress}%
                                                        </span>
                                                    </div>
                                                    
                                                    <div className="pl-2">
                                                        <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                                                            <div className={`h-full bg-${accentColor}-500 transition-all duration-500`} style={{ width: `${progress}%` }}></div>
                                                        </div>
                                                        <div className="flex justify-between mt-2 text-[10px] text-slate-500 font-mono">
                                                            <span>{hours.done}h DONE</span>
                                                            {deadlineStatus ? (
                                                                <span className={`${deadlineStatus.color}`}>{deadlineStatus.text}</span>
                                                            ) : (
                                                                <span>{hours.left}h LEFT</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

<div className={getHighlightStyles(15, "lg:col-span-8 bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 relative flex flex-col shadow-2xl overflow-hidden z-20")}>                {selectedMonitorTask ? (
                    <>
                        <div className="absolute inset-0 opacity-[0.02]" 
                             style={{backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)', backgroundSize: '40px 40px'}}>
                        </div>

                        <div className="relative z-10 flex items-start justify-between mb-6 border-b border-white/5 pb-6 gap-6">
                            
                            {/* LEFT: Title and Desc */}
                            <div className="flex-1 min-w-0 pr-4">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className={`px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold tracking-widest text-slate-300 border border-slate-700`}>
                                        ID: {selectedMonitorTask.id.toString().slice(-4)}
                                    </div>
                                    {selectedMonitorTask.isUrgent ? (
                                        <div className="flex items-center gap-1 text-[10px] font-bold text-red-400 animate-pulse"><AlertTriangle size={12}/> CRITICAL</div>
                                    ) : selectedMonitorTask.inFocus ? (
                                        <div className="flex items-center gap-1 text-[10px] font-bold text-amber-400"><Target size={12}/> FOCUSED</div>
                                    ) : null}
                                </div>
<h2 className="text-3xl font-black text-slate-100 tracking-tight break-words line-clamp-2 drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]">{selectedMonitorTask.title}</h2>                                
                            </div>
                            
                            {/* MIDDLE: Compact Open Planner Button & Stats - Centered */}
                            <div className="shrink-0 flex flex-col items-center pt-1 gap-4">
                                <button 
                                    onClick={() => onJumpToPlanner(selectedMonitorTask.id)}
                                    className="group flex items-center gap-2 px-4 py-2 bg-fuchsia-500/10 hover:bg-fuchsia-500 border border-fuchsia-500/30 hover:border-fuchsia-400 rounded-xl text-fuchsia-400 hover:text-white transition-all duration-300 shadow-[0_0_15px_rgba(217,70,239,0.15)] hover:shadow-[0_0_25px_rgba(217,70,239,0.5)]"
                                >
                                    <span className="text-xs font-bold tracking-widest uppercase">Open Planner</span>
                                    <Maximize2 size={14} className="group-hover:scale-110 transition-transform" />
                                </button>

                                <div className="flex items-baseline gap-4 bg-slate-900/60 backdrop-blur-md py-2 px-4 rounded-xl border border-white/10 shadow-[0_5px_15px_rgba(0,0,0,0.3)] w-fit whitespace-nowrap overflow-x-auto custom-scrollbar">
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Total Load</span>
                                        <span className="text-xl font-black font-mono text-white">{calculateHours(selectedMonitorTask).total}h</span>
                                    </div>
                                    <div className="w-[2px] h-4 bg-white/10 self-center rounded-full"></div>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-indigo-400 text-[10px] font-bold uppercase tracking-widest">Executed</span>
                                        <span className="text-xl font-black font-mono text-indigo-300 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]">{calculateHours(selectedMonitorTask).done}h</span>
                                    </div>
                                    <div className="w-[2px] h-4 bg-white/10 self-center rounded-full"></div>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Remaining</span>
                                        <span className="text-xl font-black font-mono text-white">{calculateHours(selectedMonitorTask).left}h</span>
                                    </div>
                                </div>
                            </div>

                            {/* RIGHT: Progress Ring */}
                            <div className="flex-1 flex justify-end min-w-0">
                                <div className="shrink-0 relative w-20 h-20 flex items-center justify-center">
                                    <svg className="w-full h-full transform -rotate-90">
                                        <circle cx="40" cy="40" r="34" stroke="rgba(255,255,255,0.1)" strokeWidth="6" fill="none" />
                                        <circle 
                                            cx="40" cy="40" r="34" 
                                            stroke="url(#gradient)" 
                                            strokeWidth="6" 
                                            fill="none" 
                                            strokeDasharray="213.6" 
                                            strokeDashoffset={213.6 * (1 - calculateProgress(selectedMonitorTask) / 100)} 
                                            strokeLinecap="round"
                                            className="transition-all duration-1000 ease-out"
                                        />
                                        <defs>
                                            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                <stop offset="0%" stopColor="#22d3ee" />
                                                <stop offset="100%" stopColor="#818cf8" />
                                            </linearGradient>
                                        </defs>
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-lg font-black text-white">{calculateProgress(selectedMonitorTask)}%</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
                            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                                <ListTodo size={16} className="text-fuchsia-400" /> SEQUENCE LOG
                            </h3>
                            
                            <div ref={sequenceLogRef} className="flex-1 custom-scrollbar pr-2 space-y-2 pb-12 relative z-10 overflow-y-auto">
                                {selectedMonitorTask.steps && selectedMonitorTask.steps.length > 0 ? (
                                    renderSequenceTree(selectedMonitorTask.steps)
                                ) : (
                                    <div className="p-4 rounded-xl border border-dashed border-white/10 text-slate-500 text-center text-sm">
                                        No sub-sequences defined. Task is singular.
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-600">
                        <Target size={64} className="mb-4 opacity-20" />
                        <p className="text-sm tracking-widest uppercase">Select an active operation</p>
                    </div>
                )}
            </div>

          </div>
      </div>
    );
};

export default DashboardView;