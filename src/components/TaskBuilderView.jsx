import React, { useState, useEffect, useMemo } from 'react';
import { HelpCircle, ListTodo, ChevronDown, ChevronRight, ChevronUp, Target, Layers } from 'lucide-react';
import BrandLogo from './BrandLogo';
import MindMapCanvas from './MindMapCanvas';

const TaskBuilderView = ({ tasks, onUpdateTask, onReorderTasks, onToggleFocus, jumpToTaskId, clearJumpToTask, onPrintReport, tourStep, onNextTourStep, onboardingStep }) => {    const [selectedTaskId, setSelectedTaskId] = useState(null);
    const [expandedGroups, setExpandedGroups] = useState({});
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    const [isInboxInfoOpen, setIsInboxInfoOpen] = useState(false);
    
    // STRICT FILTER: Only allow "Important" tasks and EXCLUDE Reminders
    const plannerTasks = useMemo(() => tasks.filter(t => t.isImportant && !t.strategyBypassed), [tasks]);

    // THE FIX: Spotlight Tour Modal Logic
    useEffect(() => {
        if (tourStep === 7) setIsGuideOpen(true);
    }, [tourStep]);

    // THE FIX: Spotlight Tour Modal Logic
    useEffect(() => {
        if (tourStep === 7) setIsGuideOpen(true);
    }, [tourStep]);

    const handleAcknowledge = () => {
        setIsGuideOpen(false);
        if (tourStep === 7 && onNextTourStep) onNextTourStep();
    };

    // THE FIX: Auto-select a task that needs breaking down (no steps), otherwise default to the first one!
    useEffect(() => {
        if (!selectedTaskId && plannerTasks.length > 0 && !jumpToTaskId) {
            // Find the first task that has no steps
            const taskNeedsBreakdown = plannerTasks.find(t => !t.steps || t.steps.length === 0);
            
            if (taskNeedsBreakdown) {
                setSelectedTaskId(taskNeedsBreakdown.id);
            } else {
                setSelectedTaskId(plannerTasks[0].id);
            }
            
            setExpandedGroups(prev => ({...prev, STRATEGIC: true, CRITICAL: true, DRIFT: true}));
        }
    }, [plannerTasks, selectedTaskId, jumpToTaskId]);

    useEffect(() => {
        if (jumpToTaskId) {
            setSelectedTaskId(jumpToTaskId);
            const task = plannerTasks.find(t => t.id === jumpToTaskId);
            if (task) {
                const isTaskActive = (t) => {
                    if (t.completed) return false;
                    if (t.steps && t.steps.length > 0) return !t.steps.every(s => s.completed);
                    return true;
                };
                
                let groupKey = 'DRIFT';
                if (!isTaskActive(task)) groupKey = 'COMPLETED';
                else if (task.steps && task.steps.length > 0) {
                    if (task.isUrgent && task.isImportant) groupKey = 'CRITICAL';
                    else if (!task.isUrgent && task.isImportant) groupKey = 'STRATEGIC';
                }
                
                setExpandedGroups(prev => ({...prev, [groupKey]: true}));
            }
            if (clearJumpToTask) clearJumpToTask();
        }
    }, [jumpToTaskId, plannerTasks, clearJumpToTask]);

    const selectedTask = plannerTasks.find(t => t.id === selectedTaskId);

    const toggleGroup = (group) => setExpandedGroups(prev => ({...prev, [group]: !prev[group]}));

    const isTaskActive = (t) => {
        if (t.completed) return false;
        if (t.steps && t.steps.length > 0) return !t.steps.every(s => s.completed);
        return true;
    };

    const taskGroups = {
        DRIFT: plannerTasks.filter(t => isTaskActive(t) && (!t.steps || t.steps.length === 0) && !t.strategyBypassed),
        CRITICAL: plannerTasks.filter(t => isTaskActive(t) && (t.steps && t.steps.length > 0) && t.isUrgent && t.isImportant),
        STRATEGIC: plannerTasks.filter(t => isTaskActive(t) && (t.steps && t.steps.length > 0) && !t.isUrgent && t.isImportant),
        COMPLETED: plannerTasks.filter(t => !isTaskActive(t)),
    };

    const handleDragStart = (e, taskId) => {
        e.dataTransfer.setData("text/plain", taskId.toString());
        e.dataTransfer.effectAllowed = "move";
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };

    const handleDrop = (e, targetTaskId) => {
        e.preventDefault();
        const sourceTaskId = parseInt(e.dataTransfer.getData("text/plain"));
        if (!sourceTaskId || sourceTaskId === targetTaskId) return;

        const sourceIndex = tasks.findIndex(t => t.id === sourceTaskId);
        const targetIndex = tasks.findIndex(t => t.id === targetTaskId);

        if (sourceIndex === -1 || targetIndex === -1) return;

        const newTasks = [...tasks];
        const [movedTask] = newTasks.splice(sourceIndex, 1);
        newTasks.splice(targetIndex, 0, movedTask);

        if(onReorderTasks) onReorderTasks(newTasks);
    };

    const handleAddStep = (parentId = null) => {
        if (!selectedTask) return;
        const currentMax = selectedTask.steps?.length ? Math.max(...selectedTask.steps.map(s => s.sequence || 0), 0) : 0;
        const newStep = { id: Date.now(), text: '', completed: false, parentId: parentId, estimatedHours: 0.5, sequence: currentMax + 1 };
        const updatedSteps = [...(selectedTask.steps || []), newStep];
        onUpdateTask({ ...selectedTask, steps: updatedSteps });
    };

    const handleUpdateStep = (stepId, text) => {
        if (!selectedTask) return;
        const updatedSteps = selectedTask.steps.map(s => s.id === stepId ? { ...s, text } : s);
        onUpdateTask({ ...selectedTask, steps: updatedSteps });
    };
    const handleUpdateStepNote = (stepId, note) => {
        if (!selectedTask) return;
        const updatedSteps = selectedTask.steps.map(s => s.id === stepId ? { ...s, notes: note } : s);
        onUpdateTask({ ...selectedTask, steps: updatedSteps });
    };

    const handleUpdateStepTime = (stepId, hours) => {
         if (!selectedTask) return;
         const rounded = Math.round(Math.max(0, hours) * 4) / 4;
         const updatedSteps = selectedTask.steps.map(s => s.id === stepId ? { ...s, estimatedHours: rounded } : s);
         onUpdateTask({ ...selectedTask, steps: updatedSteps });
    };
    
    const handleToggleStep = (stepId) => {
         if (!selectedTask) return;
         const updatedSteps = selectedTask.steps.map(s => s.id === stepId ? { ...s, completed: !s.completed } : s);
         onUpdateTask({ ...selectedTask, steps: updatedSteps });
    };

    const handleSwapSequence = (srcId, targetId, targetVal) => {
         if (!selectedTask || !selectedTask.steps) return;
         let newSteps = [...selectedTask.steps];
         
         const srcStep = newSteps.find(s => s.id === srcId);
         if(!srcStep) return;

         newSteps.forEach((s, idx) => { if(!s.sequence) s.sequence = idx + 1; });

         let targetStep;
         if (targetId) targetStep = newSteps.find(s => s.id === targetId);
         else if (targetVal) targetStep = newSteps.find(s => s.sequence === targetVal);

         if (targetStep && targetStep.id !== srcStep.id) {
             const tempSeq = srcStep.sequence;
             srcStep.sequence = targetStep.sequence;
             targetStep.sequence = tempSeq;
             onUpdateTask({ ...selectedTask, steps: newSteps });
         }
    };

    const handleDeleteStep = (stepId) => {
         if (!selectedTask) return;
         const getDescendants = (pid, allSteps) => {
             const children = allSteps.filter(s => s.parentId === pid);
             let descendants = [...children];
             children.forEach(child => { descendants = [...descendants, ...getDescendants(child.id, allSteps)]; });
             return descendants;
         };

         const toDelete = [stepId, ...getDescendants(stepId, selectedTask.steps).map(s => s.id)];
         const updatedSteps = selectedTask.steps.filter(s => !toDelete.includes(s.id));
         onUpdateTask({ ...selectedTask, steps: updatedSteps });
    }

    const handleUpdateEnergy = (level) => {
        if (!selectedTask) return;
        onUpdateTask({ ...selectedTask, energy: level });
    };
    
    const handleUpdateTime = (hours) => {
         if (!selectedTask) return;
         onUpdateTask({ ...selectedTask, estimatedHours: parseFloat(hours) || 0 });
    }

    const renderGroup = (key, title, colorClass, borderClass, bgClass) => {
        const groupTasks = taskGroups[key];
        if (groupTasks.length === 0) return null;
        const isExpanded = expandedGroups[key];

        return (
            <div className="mb-4">
                <div className="relative">
                    <button 
                        onClick={() => toggleGroup(key)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border ${borderClass} ${bgClass} mb-2 transition-all hover:brightness-110`}
                    >
                        <span className={`text-xs font-bold tracking-widest ${colorClass}`}>{title}</span>
                        <div className="flex items-center gap-2">
                            {key === 'DRIFT' && (
                                <div 
                                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsInboxInfoOpen(true); }}
                                    className={`p-1 rounded-md hover:bg-white/10 hover:text-amber-400 transition-colors ${colorClass}`}
                                    title="Inbox Actions Info"
                                >
                                    <HelpCircle size={14} />
                                </div>
                            )}
                            <span className="text-[10px] font-mono text-slate-400 bg-black/30 px-1.5 rounded">{groupTasks.length}</span>
                            {isExpanded ? <ChevronDown size={14} className={colorClass}/> : <ChevronRight size={14} className={colorClass}/>}
                        </div>
                    </button>
                </div>
                
                {isExpanded && (
                    <div className="space-y-2 animate-in slide-in-from-top-2 fade-in">
                        {groupTasks.map((t, index) => {
                            const isSelected = t.id === selectedTaskId;
                            return (
                                <div 
                                    key={t.id} 
                                    draggable={true}
                                    onDragStart={(e) => handleDragStart(e, t.id)}
                                    onDragOver={handleDragOver}
                                    onDrop={(e) => handleDrop(e, t.id)}
                                    onClick={() => setSelectedTaskId(t.id)}
                                    className={`p-4 rounded-xl cursor-pointer transition-all border ${isSelected ? 'bg-white/5 border-white/20 shadow-lg' : 'bg-black/20 border-white/5 hover:bg-white/5'} group relative`}
                                >
                                    <div className="flex gap-3 pr-2">
                                        <div className="flex flex-col items-center justify-start pt-0.5">
                                            <span className={`text-xs font-mono font-bold select-none ${isSelected ? 'text-indigo-400' : 'text-slate-600'}`}>
                                                {String(index + 1).padStart(2, '0')}
                                            </span>
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start">
                                                <h4 className={`font-medium truncate ${isSelected ? 'text-white' : 'text-slate-300'}`}>{t.title}</h4>
                                                
                                                {key === 'STRATEGIC' ? (
                                                    <div className="flex items-center gap-2">
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); if(onToggleFocus) onToggleFocus(t.id); }}
                                                            className={`flex-shrink-0 p-1.5 rounded-md transition-colors border ${t.inFocus ? 'bg-amber-500/20 border-amber-500/50 text-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.3)]' : 'bg-slate-800/50 border-white/5 text-slate-500 hover:text-white hover:bg-slate-700'}`}
                                                            title={t.inFocus ? "Remove from Focus" : "Set to Active Focus"}
                                                        >
                                                            <Target size={12} />
                                                        </button>
                                                        <div className={`w-2 h-2 rounded-full ${colorClass.replace('text-', 'bg-')} shadow-[0_0_5px_currentColor]`}></div>
                                                    </div>
                                                ) : (
                                                    <div className={`w-2 h-2 rounded-full ${colorClass.replace('text-', 'bg-')} shadow-[0_0_5px_currentColor]`}></div>
                                                )}
                                            </div>
                                            {t.steps && t.steps.length > 0 && (
                                                <div className="mt-2 text-[10px] text-slate-500 font-mono flex items-center gap-1">
                                                    <Layers size={10} /> 
                                                    {t.steps.filter(s => s.completed).length}/{t.steps.length} NODES
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    };

    // THE FIX: Spotlight highlight style helper
    const getHighlightStyles = (targetStep, baseClasses) => {
        if (tourStep === targetStep) {
            return `${baseClasses} relative z-[50] scale-[1.02] shadow-[0_0_50px_rgba(251,191,36,0.2)] ring-2 ring-amber-500 transition-all duration-500 bg-[#0a0f1e]`;
        }
        return `${baseClasses} transition-all duration-500 relative z-10`;
    };

    return (
        <div className="h-full flex p-6 gap-6 animate-in fade-in duration-500 max-w-[1920px] mx-auto w-full relative">
            
            {/* LOCAL DARK OVERLAY: Covers the background for the Planner tour steps! */}
            {[8, 9].includes(tourStep) && (
                <div className="absolute inset-[-30px] z-[40] bg-[#020617]/85 backdrop-blur-sm transition-all duration-500 pointer-events-auto rounded-3xl"></div>
            )}
            
            {isGuideOpen && (
                <div className={`fixed inset-0 flex items-center justify-center p-4 ${tourStep === 7 ? 'z-[300]' : 'z-[200]'}`}>
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => tourStep !== 7 && setIsGuideOpen(false)} />
                    <div className={`relative w-full max-w-md bg-[#0f172a] border border-amber-500/30 rounded-3xl shadow-[0_0_50px_rgba(251,191,36,0.3)] p-8 animate-in zoom-in-95 duration-200 text-center ${tourStep === 7 ? 'ring-2 ring-amber-500' : ''}`}>
                        <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-400/30 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                            <BrandLogo size={32} className="bg-amber-400" />
                        </div>
                        <h3 className="text-2xl font-black text-white mb-4 tracking-tight">You are not lazy.</h3>
                        <p className="text-slate-300 text-sm leading-relaxed mb-8">
                            You are just lacking clarity. Vague goals overwhelm you.<br/><br/>
                            Break them down into tiny, clear sub-steps so you never have to guess what to do next.
                        </p>
                        <button 
                            onClick={handleAcknowledge}
                            className={`w-full py-3 text-black font-bold tracking-widest text-xs rounded-xl transition-all ${tourStep === 7 ? 'bg-amber-500 hover:bg-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.6)] animate-pulse' : 'bg-amber-500 hover:bg-amber-400'}`}
                        >
                            ACKNOWLEDGE
                        </button>
                    </div>
                </div>
            )}

            {isInboxInfoOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsInboxInfoOpen(false)} />
                    <div className="relative w-full max-w-md bg-[#0f172a] border border-slate-500/30 rounded-3xl shadow-[0_0_40px_rgba(0,0,0,0.5)] p-8 animate-in zoom-in-95 duration-200 text-center">
                        <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6 border border-slate-700/50 shadow-[0_0_15px_rgba(0,0,0,0.2)]">
                            <ListTodo size={32} className="text-slate-400" />
                        </div>
                        <h3 className="text-2xl font-black text-white mb-4 tracking-tight">Inbox Operations</h3>
                        <p className="text-slate-300 text-sm leading-relaxed mb-8">
                            Here you can precisely break down heavy tasks into actionable sub-steps.
                        </p>
                        <button onClick={() => setIsInboxInfoOpen(false)} className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold tracking-widest text-xs rounded-xl transition-all shadow-lg">
                            GOT IT
                        </button>
                    </div>
                </div>
            )}

            {/* THE FIX: Wrapped Sidebar in spotlight highlight logic (Step 8) */}
            <div className={getHighlightStyles(8, "w-80 bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/5 flex flex-col overflow-hidden shadow-2xl h-full")}>
                <div className="p-6 border-b border-white/5 bg-slate-900/50 flex justify-between items-center">
                    <div>
                        <h2 className="font-bold text-white text-lg tracking-wide">Project List</h2>
                        <p className="text-xs text-slate-400 font-mono mt-1">Select a task to plan</p>
                    </div>
                    <button 
                        onClick={() => setIsGuideOpen(true)}
                        className="p-2 bg-white/5 hover:bg-amber-500/20 text-slate-400 hover:text-amber-400 rounded-lg transition-colors border border-transparent hover:border-amber-500/30"
                    >
                        <HelpCircle size={18} />
                    </button>
                </div>
                <div className="overflow-y-auto flex-1 p-4 custom-scrollbar">
                    {Object.values(taskGroups).every(g => g.length === 0) ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-600 opacity-50">
                             <Layers size={48} className="mb-4" />
                             <p className="text-sm">No active projects found.</p>
                        </div>
                    ) : (
                        <>
                            {renderGroup('DRIFT', 'Inbox (Unplanned)', 'text-slate-400', 'border-slate-500/30', 'bg-slate-500/10')}
                            {renderGroup('CRITICAL', 'High Priority', 'text-red-400', 'border-red-500/30', 'bg-red-500/10')}
                            {renderGroup('STRATEGIC', 'Long Term', 'text-blue-400', 'border-blue-500/30', 'bg-blue-500/10')}
                            {renderGroup('COMPLETED', 'Archive', 'text-emerald-500', 'border-emerald-500/30', 'bg-emerald-500/10')}
                        </>
                    )}
                </div>
            </div>

            {/* THE FIX: Wrapped Main Canvas in spotlight highlight logic (Step 9) */}
            <div className={getHighlightStyles(9, "flex-1 bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/5 flex flex-col shadow-2xl overflow-hidden")}>
                {!selectedTask ? (
                    <div className="flex-1 flex flex-col items-center justify-center relative p-8">
                        <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
                            <BrandLogo size={120} className="bg-amber-500" />
                        </div>
                        <div className="relative z-10 text-center bg-[#0a0f1e]/80 backdrop-blur-xl p-8 rounded-3xl border border-amber-500/30 shadow-[0_0_40px_rgba(251,191,36,0.15)] max-w-md w-full animate-in zoom-in-95">
                            <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-400/30 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                                <BrandLogo size={40} className="bg-amber-400" />
                            </div>
                            <h2 className="text-2xl font-black text-white mb-4 tracking-tight">You are not lazy.</h2>
                            <p className="text-slate-300 text-sm leading-relaxed mb-0">
                                Select a task from the left panel and break it down into tiny, clear sub-steps so you never have to guess what to do next.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 relative">
                        <MindMapCanvas 
                                selectedTask={selectedTask}
                                onAddStep={handleAddStep}
                                onUpdateStep={handleUpdateStep}
                                onToggleStep={handleToggleStep}
                                onDeleteStep={handleDeleteStep}
                                handleUpdateEnergy={handleUpdateEnergy}
                                handleUpdateTime={handleUpdateTime}
                                onUpdateStepTime={handleUpdateStepTime}
                                onSwapSequence={handleSwapSequence}
                                onUpdateStepNote={handleUpdateStepNote}
                                onPrintReport={() => onPrintReport(selectedTask)}
                                onboardingStep={onboardingStep}
                            />
                    </div>
                )}
            </div>
        </div>
    );
};

export default TaskBuilderView;