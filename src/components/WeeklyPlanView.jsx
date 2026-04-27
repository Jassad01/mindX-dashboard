import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Briefcase, Target, Flame, RefreshCw, Coffee, BedDouble, Sun, Moon, X, Save, Download, Trash2, Move, Check, CheckCircle2, Layers, ChevronUp, ChevronDown, ChevronRight, HelpCircle, MoreHorizontal, Zap, BellRing, Maximize2, Minus, Plus } from 'lucide-react';
import { addTime, getMins, calculateProgress } from '../utils/helpers';
import BrandLogo from './BrandLogo';
import CoachMark from './CoachMark';
import EditableTime from './EditableTime';

const WeeklyPlanView = ({ schedule, setSchedule, bioSettings, onUpdateBioSettings, tasks, onUpdateTask, dayTemplates, onSaveTemplate, onDeleteTemplate, setActiveTab, onboardingStep, onActivateFocusGuide, requestConfirm, tourStep, onNextTourStep }) => {
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    const [isSleepConfigOpen, setIsSleepConfigOpen] = useState(false);
    const [hasViewedSleep, setHasViewedSleep] = useState(false);
    const [hasViewedDayOptions, setHasViewedDayOptions] = useState(false);
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    const [zoom, setZoom] = useState(1);
    const [openDayMenu, setOpenDayMenu] = useState(null);
    const [isDraggingPalette, setIsDraggingPalette] = useState(false);
    
    const [editingBlockTitle, setEditingBlockTitle] = useState(null); 
    const [templateModal, setTemplateModal] = useState(null); 
    const [newTemplateName, setNewTemplateName] = useState('');
    const [activeRoutineBlock, setActiveRoutineBlock] = useState(null);
    const [routineInputTexts, setRoutineInputTexts] = useState({});
    const [touchAction, setTouchAction] = useState(null);

    // --- SPOTLIGHT TOUR LOGIC ---
    useEffect(() => {
        if (tourStep === 11) setIsGuideOpen(true);
    }, [tourStep]);

    const handleAcknowledge = () => {
        setIsGuideOpen(false);
        if (tourStep === 11) onNextTourStep();
    };

    // THE FIX: Spotlight highlight style helper (Updated for multiple steps and Absolute Overlay)
    const getHighlightStyles = (targetSteps, baseClasses) => {
        const steps = Array.isArray(targetSteps) ? targetSteps : [targetSteps];
        if (steps.includes(tourStep)) {
            return `${baseClasses} relative z-[50] scale-[1.02] shadow-[0_0_50px_rgba(251,191,36,0.2)] ring-2 ring-amber-500 transition-all duration-500 bg-[#0a0f1e]`;
        }
        return `${baseClasses} transition-all duration-500 relative z-10`;
    };

    // --- Active Focused Tasks Calculation ---
    const activeFocusedTasks = useMemo(() => {
        return tasks.filter(t => {
            if (t.completed || t.strategyBypassed) return false;
            if (t.steps && t.steps.length > 0 && t.steps.every(s => s.completed)) return false;
            return (t.isUrgent && t.isImportant) || (!t.isUrgent && t.isImportant && t.inFocus);
        }).sort((a, b) => {
            if (a.isUrgent && a.isImportant && !(b.isUrgent && b.isImportant)) return -1;
            if (!(a.isUrgent && a.isImportant) && (b.isUrgent && b.isImportant)) return 1;
            return 0;
        });
    }, [tasks]);

    // --- Week Change Detection ---
    const getCurrentMonday = () => {
        const d = new Date();
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); 
        const monday = new Date(d.setDate(diff));
        monday.setHours(0,0,0,0);
        return monday;
    };
    const [currentWeekStart, setCurrentWeekStart] = useState(getCurrentMonday());

    useEffect(() => {
        const currentMondayStr = getCurrentMonday().toISOString().split('T')[0];
        const savedMonday = localStorage.getItem('mindExt_weekStart');

        if (savedMonday && savedMonday !== currentMondayStr) {
            if (schedule.length > 0) setSchedule([]); 
            localStorage.setItem('mindExt_weekStart', currentMondayStr);
        } else if (!savedMonday) {
            localStorage.setItem('mindExt_weekStart', currentMondayStr);
        }
    }, []);

    // --- Create Combined Sorted Blocks ---
    const combinedBlocks = useMemo(() => {
        const reminderBlocks = tasks.filter(t => t.strategyBypassed && !t.completed && t.deadline).map(t => {
            const deadlineDate = new Date(t.deadline);
            const weekStart = new Date(currentWeekStart);
            weekStart.setHours(0,0,0,0);
            
            const weekEnd = new Date(currentWeekStart);
            weekEnd.setDate(weekEnd.getDate() + 6);
            weekEnd.setHours(23,59,59,999);

            if (deadlineDate >= weekStart && deadlineDate <= weekEnd) {
                const dayOfDeadline = deadlineDate.getDay();
                const dayIndex = dayOfDeadline === 0 ? 6 : dayOfDeadline - 1;
                const timeString = deadlineDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', hour12: false});

                return {
                    id: `reminder-${t.id}`,
                    taskId: t.id,
                    dayIndex: dayIndex,
                    title: t.title,
                    type: 'reminder',
                    startTime: timeString,
                    endTime: timeString
                };
            }
            return null;
        }).filter(Boolean);

        const allBlocks = [...schedule, ...reminderBlocks];

        const wakeMins = getMins(bioSettings.wakeTime || "07:00");
        const getAdjustedMins = (timeStr) => {
            let mins = getMins(timeStr);
            if (mins < wakeMins) mins += 24 * 60;
            return mins;
        };

        return allBlocks.sort((a, b) => getAdjustedMins(a.startTime) - getAdjustedMins(b.startTime));
        
    }, [tasks, schedule, currentWeekStart, bioSettings.wakeTime]);

  const firstProdBlockId = combinedBlocks.find(b => b.type === 'prod' && !b.isExample)?.id;
   const firstEmptyRoutineId = useMemo(() => combinedBlocks.find(b => b.type === 'routine' && !b.isExample && (!b.checklist || b.checklist.length === 0))?.id, [combinedBlocks]);
   const hasPopulatedRoutine = useMemo(() => combinedBlocks.some(b => b.type === 'routine' && !b.isExample && b.checklist && b.checklist.length > 0), [combinedBlocks]);

    // --- Helper for Next Available Time ---
    const getNextAvailableStartTime = useCallback((targetDayIndex) => {
        const dayBlocks = schedule.filter(b => b.dayIndex === targetDayIndex);
        if (dayBlocks.length === 0) return bioSettings.wakeTime || "07:00";

        const wakeMins = getMins(bioSettings.wakeTime || "07:00");
        const getAdjustedMins = (timeStr) => {
            let mins = getMins(timeStr);
            if (mins < wakeMins) mins += 24 * 60;
            return mins;
        };

        dayBlocks.sort((a, b) => getAdjustedMins(a.startTime) - getAdjustedMins(b.startTime));
        const lastBlock = dayBlocks[dayBlocks.length - 1];
        return lastBlock.endTime;
    }, [schedule, bioSettings.wakeTime]);

    // --- Core Action Handlers ---
    const executeCreateBlock = (type, dayIndex) => {
        const defaultStartTime = getNextAvailableStartTime(dayIndex);
        const defaultEndTime = addTime(defaultStartTime, 1);

        let title = 'BUSY';
        if (type === 'prod') title = 'FOCUS';
        else if (type === 'routine') title = 'DAILY FLOW';
        else if (type === 'freetime') title = 'FREE TIME';
        else if (type === 'habit') title = 'HABIT';

        const newBlock = { id: Date.now(), dayIndex, title, type, startTime: defaultStartTime, endTime: defaultEndTime, checklist: [] };
        setSchedule(prev => [...prev, newBlock]);
    };

    const executeMoveBlock = (block, dayIndex) => {
        setSchedule(prev => prev.map(b => b.id === block.id ? { ...b, dayIndex } : b));
    };

    const executeBlockSwap = (sourceBlock, targetBlock) => {
        setSchedule(prev => prev.map(b => {
            if (b.id === sourceBlock.id) return { ...b, startTime: targetBlock.startTime, endTime: targetBlock.endTime, dayIndex: targetBlock.dayIndex };
            if (b.id === targetBlock.id) return { ...b, startTime: sourceBlock.startTime, endTime: sourceBlock.endTime, dayIndex: sourceBlock.dayIndex };
            return b;
        }));
    };

    // --- Drag & Drop Handlers (Desktop) ---
    const handlePaletteDragStart = (e, type) => {
        setIsDraggingPalette(true);
        e.dataTransfer.setData("application/json", JSON.stringify({ action: 'create', type }));
    };
    
    const handleBlockDragStart = (e, block) => {
        if (block.type === 'reminder') return;
        e.dataTransfer.setData("application/json", JSON.stringify({ action: 'move', block }));
    };

    const handleDropOnDay = (e, dayIndex) => {
        e.preventDefault();
        try {
            const data = JSON.parse(e.dataTransfer.getData("application/json"));
            if (data.action === 'move_routine_item') return;
            if (data.action === 'create') executeCreateBlock(data.type, dayIndex);
            else if (data.action === 'move') executeMoveBlock(data.block, dayIndex);
        } catch (err) {}
        setIsDraggingPalette(false);
    };

    const handleBlockDrop = (e, targetBlock) => {
        e.preventDefault(); e.stopPropagation();
        if (targetBlock.type === 'reminder') return;
        try {
            const data = JSON.parse(e.dataTransfer.getData("application/json"));
            if (data.action === 'move_routine_item') return;
            if (data.action === 'move' && data.block.id !== targetBlock.id) executeBlockSwap(data.block, targetBlock);
            else if (data.action === 'create') executeCreateBlock(data.type, targetBlock.dayIndex);
        } catch (err) {}
        setIsDraggingPalette(false);
    };

    // --- Touch Handlers (Mobile Tap-to-Move) ---
    const handleTouchDropOnDay = (dayIndex) => {
        if (!touchAction) return;
        if (touchAction.action === 'create') executeCreateBlock(touchAction.type, dayIndex);
        else if (touchAction.action === 'move') executeMoveBlock(touchAction.block, dayIndex);
        setTouchAction(null);
    };

    const handleTouchBlockSwap = (targetBlock) => {
        if (!touchAction || targetBlock.type === 'reminder') return;
        if (touchAction.action === 'move' && touchAction.block.id !== targetBlock.id) executeBlockSwap(touchAction.block, targetBlock);
        else if (touchAction.action === 'create') executeCreateBlock(touchAction.type, targetBlock.dayIndex);
        setTouchAction(null);
    };

    const handleTimeChange = (blockId, field, value) => {
        setSchedule(prev => prev.map(b => b.id === blockId ? { ...b, [field]: value } : b));
    };

    // --- Routine Block Local Handlers ---
    const handleAddLocalItem = (blockId, text) => {
        setSchedule(prev => prev.map(b => 
            b.id === blockId ? { ...b, checklist: [...(b.checklist || []), { id: Date.now(), text, done: false }] } : b
        ));
    };

    const handleToggleLocalItem = (blockId, itemId) => {
        setSchedule(prev => prev.map(b => 
            b.id === blockId ? { ...b, checklist: b.checklist.map(i => i.id === itemId ? { ...i, done: !i.done } : i) } : b
        ));
    };

    const handleDeleteLocalItem = (blockId, itemId) => {
        setSchedule(prev => prev.map(b => 
            b.id === blockId ? { ...b, checklist: b.checklist.filter(i => i.id !== itemId) } : b
        ));
    };

    const handleSwapLocalItem = (blockId, sourceId, targetId) => {
        if (sourceId === targetId) return;
        setSchedule(prev => prev.map(b => {
            if (b.id !== blockId) return b;
            const newChecklist = [...(b.checklist || [])];
            const sourceIdx = newChecklist.findIndex(i => i.id === sourceId);
            const targetIdx = newChecklist.findIndex(i => i.id === targetId);
            
            if (sourceIdx !== -1 && targetIdx !== -1) {
                const [movedItem] = newChecklist.splice(sourceIdx, 1);
                newChecklist.splice(targetIdx, 0, movedItem);
            }
            return { ...b, checklist: newChecklist };
        }));
    };

    const handleShiftLocalItem = (blockId, itemId, direction) => {
        setSchedule(prev => prev.map(b => {
            if (b.id !== blockId) return b;
            const newChecklist = [...(b.checklist || [])];
            const idx = newChecklist.findIndex(i => i.id === itemId);
            if (idx === -1) return b;
            
            if (direction === -1 && idx > 0) {
                [newChecklist[idx - 1], newChecklist[idx]] = [newChecklist[idx], newChecklist[idx - 1]];
            } else if (direction === 1 && idx < newChecklist.length - 1) {
                [newChecklist[idx + 1], newChecklist[idx]] = [newChecklist[idx], newChecklist[idx + 1]];
            }
            return { ...b, checklist: newChecklist };
        }));
    };

    const handleDeleteBlock = (id) => {
        requestConfirm("Delete Session", "Remove this session from the schedule?", () => setSchedule(prev => prev.filter(b => b.id !== id)));
    };

    const handleClearDay = (dayIndex) => {
        requestConfirm("Clear Schedule", `Clear all tasks for ${days[dayIndex]}? This cannot be undone.`, () => setSchedule(prev => prev.filter(b => b.dayIndex !== dayIndex)));
    };

    const handleSaveTemplateClick = (dayIndex) => setTemplateModal({ type: 'save', dayIndex });
    const handleLoadTemplateClick = (dayIndex) => setTemplateModal({ type: 'load', dayIndex });

    const confirmSaveTemplate = () => {
        if (!newTemplateName.trim() || templateModal?.dayIndex === null) return;
        const dayBlocks = schedule.filter(b => b.dayIndex === templateModal.dayIndex);
        if (dayBlocks.length === 0) return alert("This day is empty.");

        const templateBlocks = dayBlocks.map(b => ({
            ...b,
            id: undefined,
            dayIndex: undefined,
            checklist: b.checklist ? b.checklist.map(item => ({...item, done: false})) : [] 
        }));

        onSaveTemplate(newTemplateName, templateBlocks);
        setTemplateModal(null);
    };

    const confirmLoadTemplate = (template) => {
        if (!template || templateModal?.dayIndex === null) return;
        
        const newBlocks = template.blocks.map((b, index) => ({
            ...b,
            id: Date.now() + index,
            dayIndex: templateModal.dayIndex,
            checklist: b.checklist ? b.checklist.map((item, itemIdx) => ({...item, id: Date.now() + 1000 + itemIdx, done: false})) : []
        }));
        
        setSchedule([...schedule, ...newBlocks]);
        setTemplateModal(null);
    };

    const getBlockColors = (type) => {
        switch(type) {
            case 'work': return 'bg-blue-900/50 border-blue-500/50 text-blue-100 hover:border-blue-400';
            case 'prod': return 'bg-amber-950/40 backdrop-blur-2xl border-amber-500/40 text-amber-100 hover:border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.15)] hover:shadow-[0_0_30px_rgba(251,191,36,0.4)]';
            case 'habit': return 'bg-emerald-950/40 backdrop-blur-2xl border-emerald-500/40 text-emerald-100 hover:border-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:shadow-[0_0_30px_rgba(16,185,129,0.3)]';
            case 'routine': return 'bg-slate-800/80 border-slate-600 text-slate-300 hover:border-slate-400';
            case 'freetime': return 'bg-teal-900/50 border-teal-500/50 text-teal-100 hover:border-teal-400 shadow-[0_0_15px_rgba(20,184,166,0.15)]';
            default: return 'bg-slate-800 border-slate-600 text-slate-300';
        }
    };

    const getBlockIcon = (type, size = 12) => {
        switch(type) {
            case 'work': return <Briefcase size={size} className="text-blue-400" />;
            case 'prod': return <Target size={size} className="text-amber-400" />;
            case 'habit': return <Flame size={size} className="text-emerald-400" />;
            case 'routine': return <RefreshCw size={size} className="text-slate-400" />;
            case 'freetime': return <Coffee size={size} className="text-teal-400" />;
            default: return null;
        }
    };

    return (
        <div 
            className="h-full flex flex-col p-6 max-w-[1920px] mx-auto w-full overflow-hidden relative"
            onClick={() => setActiveRoutineBlock(null)}
            onDragEnd={() => setIsDraggingPalette(false)}
        >
            
            <style>{`
                .custom-time-input::-webkit-calendar-picker-indicator {
                    display: none;
                    -webkit-appearance: none;
                }
                .custom-time-input {
                    -moz-appearance: textfield;
                }
            `}</style>

            {/* LOCAL DARK OVERLAY: Covers the background for the Weekly Plan tour steps! */}
            {tourStep === 12 && (
                <div className="absolute inset-[-30px] z-[40] bg-[#020617]/85 backdrop-blur-sm transition-all duration-500 pointer-events-none rounded-3xl"></div>
            )}

            {templateModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setTemplateModal(null)} />
                    <div className="relative w-full max-w-sm bg-[#0a0f1e] border border-white/10 rounded-2xl shadow-2xl p-6 animate-in zoom-in-95">
                        <div className="flex justify-between items-center mb-6">
                             <div className="flex items-center gap-2 text-white">
                                 {templateModal.type === 'save' ? <Save size={18} className="text-emerald-400"/> : <Download size={18} className="text-blue-400"/>}
                                 <span className="font-bold tracking-widest text-sm uppercase">{templateModal.type === 'save' ? 'Save Template' : 'Load Template'}</span>
                             </div>
                             <button onClick={() => setTemplateModal(null)} className="text-slate-500 hover:text-white"><X size={18}/></button>
                        </div>

                        {templateModal.type === 'save' ? (
                            <div className="space-y-4">
                                <div className="relative">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Template Designation</label>
                                    <input 
                                        autoFocus
                                        type="text" 
                                        value={newTemplateName}
                                        onChange={(e) => setNewTemplateName(e.target.value)}
                                        placeholder="e.g. [ 9-4pm work day ]"
                                        className="w-full bg-slate-950 border rounded-lg py-3 px-4 text-white font-mono text-sm focus:border-emerald-500 outline-none transition-all border-slate-700"
                                    />
                                </div>
                                <div className="relative">
                                    <button 
                                        onClick={confirmSaveTemplate}
                                        disabled={!newTemplateName}
                                        className={`w-full py-3 rounded-xl font-bold tracking-widest text-xs flex items-center justify-center gap-2 transition-all ${!newTemplateName ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg'}`}
                                    >
                                        SAVE SNAPSHOT
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-2 max-h-[60vh] custom-scrollbar relative overflow-y-auto">
                                {dayTemplates.length === 0 ? (
                                    <div className="text-center py-8 text-slate-500 text-xs italic">No tactical templates found.</div>
                                ) : (
                                    dayTemplates.map((t, idx) => (
                                        <div key={t.id || idx} className="flex gap-2 group w-full relative">
                                            <button 
                                                onClick={() => confirmLoadTemplate(t)}
                                                className="flex-1 text-left p-4 rounded-xl border transition-all border-white/5 bg-white/5 hover:bg-white/10 hover:border-blue-500/50"
                                            >
                                                <div className="font-bold text-white text-sm mb-1">{t.name}</div>
                                                <div className="text-[10px] text-slate-500 font-mono">{t.blocks.length} MODULES</div>
                                            </button>
                                            <button 
                                                onClick={() => onDeleteTemplate(t.id)}
                                                className="w-14 rounded-xl border border-white/5 bg-white/5 hover:bg-red-500/10 hover:border-red-500/30 text-slate-600 hover:text-red-400 transition-all flex items-center justify-center"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {isGuideOpen && (
                <div className={`fixed inset-0 flex items-center justify-center p-4 ${tourStep === 11 ? 'z-[300]' : 'z-[200]'}`}>
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => tourStep !== 11 && setIsGuideOpen(false)} />
                    <div className={`relative w-full max-w-md bg-[#0f172a] border border-amber-500/30 rounded-3xl shadow-[0_0_40px_rgba(251,191,36,0.2)] p-8 animate-in zoom-in-95 duration-200 text-center ${tourStep === 11 ? 'ring-2 ring-amber-500' : ''}`}>
                        <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-400/30 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                            <BrandLogo size={32} className="bg-amber-400" />
                        </div>
                        <h3 className="text-2xl font-black text-white mb-4 tracking-tight">Build Your Architecture.</h3>
                        <div className="text-slate-300 text-sm leading-relaxed mb-6 text-left space-y-3">
                            <p>A solid week is built with intentional blocks, not scattered tasks.</p>
                            <ul className="space-y-2">
                                <li><strong className="text-blue-400">Busy:</strong> Protect this time. (Work, family, transit).</li>
                                <li><strong className="text-slate-400">Daily Flow:</strong> Recurring sequences. (Morning rituals, gym).</li>
                                <li><strong className="text-amber-400">Focus:</strong> Your dedicated execution time. When in a Focus block, you should be in the Dashboard executing active operations.</li>
                                <li><strong className="text-teal-400">Free Time:</strong> Scheduled rest. If you don't schedule it, you'll steal it from your Focus time.</li>
                            </ul>
                        </div>
                        <p className="text-amber-400/80 text-xs font-mono text-center italic mb-8">
                            Drag, drop, and build your system.
                        </p>
                        <button 
                            onClick={handleAcknowledge}
                            className={`w-full py-3 text-black font-bold tracking-widest text-xs rounded-xl transition-all ${tourStep === 11 ? 'bg-amber-500 hover:bg-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.6)] animate-pulse' : 'bg-amber-500 hover:bg-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.3)]'}`}
                        >
                            ACKNOWLEDGE
                        </button>
                    </div>
                </div>
            )}

            {/* Top Right Floating Controls for Weekly Schedule */}
<div className="fixed top-7 right-10 z-[150] flex items-center gap-4">                
                {/* Sleep Boundaries Button & Menu */}
                <div className="relative">
                    {onboardingStep === 'ALLOCATE' && !isSleepConfigOpen && !hasViewedSleep && (
                        <CoachMark message="Set your sleep boundaries first to define your active hours." position="left" variant="amber" />
                    )}
                    <button 
                        onClick={(e) => { 
                            e.stopPropagation(); 
                            setIsSleepConfigOpen(!isSleepConfigOpen); 
                            setHasViewedSleep(true); 
                        }}
className={`w-12 h-12 flex items-center justify-center rounded-xl border transition-all duration-300 group shadow-lg                            ${isSleepConfigOpen 
                                ? 'bg-indigo-600 border-indigo-400 text-white shadow-[0_0_20px_rgba(79,70,229,0.5)]' 
                                : 'bg-slate-900/80 backdrop-blur-xl border-slate-700/50 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/50 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                            } ${onboardingStep === 'ALLOCATE' && !isSleepConfigOpen && !hasViewedSleep ? 'ring-2 ring-amber-500 ring-offset-2 ring-offset-transparent shadow-[0_0_20px_rgba(251,191,36,0.6)] animate-pulse' : ''}`}
                        title="Sleep Boundaries"
                    >
                        <BedDouble size={24} />
                    </button>

                    {isSleepConfigOpen && (
                        <>
                            <div className="fixed inset-0 z-[80]" onClick={() => setIsSleepConfigOpen(false)}></div>
                            <div className="absolute top-full right-0 mt-4 w-72 bg-[#0f172a] border border-indigo-500/30 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] p-5 z-[90] animate-in slide-in-from-top-2 fade-in duration-200" onClick={e => e.stopPropagation()}>
                                <div className="absolute -top-1.5 right-4 w-3 h-3 bg-[#0f172a] border-t border-l border-indigo-500/30 transform rotate-45"></div>
                                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/5">
                                    <RefreshCw size={14} className="text-indigo-400" />
                                    <span className="text-xs font-bold text-white tracking-widest uppercase">Sleep Boundaries</span>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-1.5">
                                            <Sun size={10} className="text-amber-400" /> Wake Time
                                        </label>
                                        <input 
                                            type="time" 
                                            value={bioSettings.wakeTime}
                                            onChange={(e) => onUpdateBioSettings({...bioSettings, wakeTime: e.target.value})}
                                            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:border-indigo-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1.5 mb-1.5">
                                            <Moon size={10} className="text-indigo-400" /> Bed Time
                                        </label>
                                        <input 
                                            type="time" 
                                            value={bioSettings.bedTime}
                                            onChange={(e) => onUpdateBioSettings({...bioSettings, bedTime: e.target.value})}
                                            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:border-indigo-500 outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Contextual Schedule Protocol Help Button */}
                <button 
                    onClick={() => setIsGuideOpen(true)} 
className="w-12 h-12 bg-amber-500/10 backdrop-blur-xl border border-amber-500/30 rounded-xl flex items-center justify-center text-amber-400 hover:bg-amber-500/20 transition-all shadow-[0_0_15px_rgba(251,191,36,0.15)] hover:shadow-[0_0_20px_rgba(251,191,36,0.3)]"                    title="Schedule Protocol Guide"
                >
                    <HelpCircle size={24} />
                </button>
            </div>
            {/* THE FIX: Added Spotlight highlight logic (Step 12) to the main container */}
            <div className={getHighlightStyles(12, "flex-1 bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/5 shadow-2xl relative flex flex-col overflow-hidden")}>
                 {/* Palette Toolbar */}
                 <div className="flex justify-center gap-4 p-4 bg-black/30 border-b border-white/5 z-50 shrink-0 flex-wrap relative">
                     <div 
                         draggable onDragStart={e => handlePaletteDragStart(e, 'work')}
                         onClick={() => setTouchAction({ action: 'create', type: 'work' })}
                         className={`px-4 py-2 border rounded-xl cursor-move shadow-[0_0_15px_rgba(37,99,235,0.2)] flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-all hover:scale-105 ${touchAction?.type === 'work' ? 'bg-blue-500 text-white border-blue-400' : 'bg-blue-600/20 text-blue-400 border-blue-500/50 hover:bg-blue-600/40'}`}
                     >
                         <Briefcase size={14}/> Busy
                     </div>
                     <div className="relative z-50">
                         {/* NEW: Show immediately after viewing sleep boundaries */}
                         {onboardingStep === 'ALLOCATE' && hasViewedSleep && !touchAction && !isDraggingPalette && !schedule.some(b => b.type === 'prod' && !b.isExample) && (
                             <CoachMark message="Crucial step: Drag a Focus block onto your schedule to reserve execution time." position="bottom" variant="amber" />
                         )}
                         <div 
                             draggable onDragStart={e => handlePaletteDragStart(e, 'prod')}
                             onClick={() => setTouchAction({ action: 'create', type: 'prod' })}
                             className={`px-4 py-2 border rounded-xl cursor-move shadow-[0_0_15px_rgba(251,191,36,0.2)] flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-all hover:scale-105 ${touchAction?.type === 'prod' ? 'bg-amber-500 text-black border-amber-400' : 'bg-amber-600/20 text-amber-400 border-amber-500/50 hover:bg-amber-600/40'} ${onboardingStep === 'ALLOCATE' && hasViewedSleep && !schedule.some(b => b.type === 'prod' && !b.isExample) ? 'ring-2 ring-amber-500 ring-offset-2 ring-offset-[#0a0f1e] shadow-[0_0_20px_rgba(251,191,36,0.8)] animate-pulse' : ''}`}
                         >
                             <Target size={14}/> Focus
                         </div>
                     </div>
                     <div 
                         draggable onDragStart={e => handlePaletteDragStart(e, 'freetime')}
                         onClick={() => setTouchAction({ action: 'create', type: 'freetime' })}
                         className={`px-4 py-2 border rounded-xl cursor-move shadow-[0_0_15px_rgba(20,184,166,0.2)] flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-all hover:scale-105 ${touchAction?.type === 'freetime' ? 'bg-teal-500 text-white border-teal-400' : 'bg-teal-600/20 text-teal-400 border-teal-500/50 hover:bg-teal-600/40'}`}
                     >
                         <Coffee size={14}/> Free Time
                     </div>
                     <div className="relative z-50">
                         <div 
                             draggable onDragStart={e => handlePaletteDragStart(e, 'routine')}
                             onClick={() => setTouchAction({ action: 'create', type: 'routine' })}
                             className={`px-4 py-2 border rounded-xl cursor-move shadow-[0_0_15px_rgba(100,116,139,0.2)] flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-all hover:scale-105 ${touchAction?.type === 'routine' ? 'bg-slate-500 text-white border-slate-400' : 'bg-slate-700/50 text-slate-300 border-slate-500 hover:bg-slate-600/50'}`}
                         >
                             <RefreshCw size={14}/> Daily Flow
                         </div>
                     </div>
                 </div>

                 {/* Touch Action Floating Banner */}
                 {touchAction && (
                    <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-6 py-3 rounded-2xl shadow-[0_10px_40px_rgba(79,70,229,0.8)] z-[110] flex items-center gap-4 animate-in slide-in-from-bottom-8">
                        <span className="text-sm font-bold tracking-wider">
                            {touchAction.action === 'create' ? `Place New Block` : `Move Block`}
                            <span className="font-normal opacity-75 ml-2 hidden sm:inline">(Tap destination column or block)</span>
                        </span>
                        <button onClick={() => setTouchAction(null)} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                            <X size={20} />
                        </button>
                    </div>
                )}

                 {/* Header Row */}
                 <div className="flex border-b border-white/5 bg-black/20 z-20 shrink-0">
                    {days.map((day, i) => {
                        const date = new Date(currentWeekStart);
                        date.setDate(date.getDate() + i);
                        const dateStr = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                        const isToday = new Date().toDateString() === date.toDateString();

                        return (
                            <div key={day} className={`flex-1 py-3 text-center border-r border-white/5 last:border-r-0 flex flex-col items-center justify-between group cursor-default relative ${isToday ? 'bg-indigo-500/5' : ''}`}>
                                <div className="mb-2">
                                    <span className={`text-[10px] font-mono transition-colors ${isToday ? 'text-indigo-400 font-bold' : 'text-slate-500 group-hover:text-slate-400'}`}>{dateStr}</span>
                                    <span className={`text-sm font-black tracking-wider transition-colors block ${isToday ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>{day}</span>
                                </div>
                                <div className="relative mt-1 w-full flex justify-center">
                                    <div className="relative flex flex-col items-center z-40">
                                        <button 
                                            onClick={(e) => { 
                                                e.stopPropagation();
                                                setOpenDayMenu(openDayMenu === i ? null : i); 
                                                if (i === 0) setHasViewedDayOptions(true);
                                            }} 
                                            className={`p-1.5 rounded-md transition-all ${openDayMenu === i ? 'opacity-100 bg-white/10 text-white' : 'opacity-40 group-hover:opacity-100'} text-slate-500 hover:bg-white/10 hover:text-white`}
                                            title="Day Options"
                                        >
                                            <MoreHorizontal size={18} />
                                        </button>
                                    </div>
                                    {openDayMenu === i && (
                                        <>
                                            <div className="fixed inset-0 z-40 cursor-default" onClick={(e) => { e.stopPropagation(); setOpenDayMenu(null); }}></div>
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-44 bg-[#0f172a] border border-slate-700/50 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] p-1.5 z-50 animate-in slide-in-from-top-2 fade-in duration-200">
                                                <div className="relative w-full">
                                                    <button onClick={(e) => { e.stopPropagation(); handleSaveTemplateClick(i); setOpenDayMenu(null); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors text-left hover:bg-emerald-500/10 text-slate-300 hover:text-emerald-400">
                                                        <Save size={14} /> Save Template
                                                    </button>
                                                </div>
                                                <div className="relative w-full mt-1">
                                                    <button onClick={(e) => { e.stopPropagation(); handleLoadTemplateClick(i); setOpenDayMenu(null); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors text-left hover:bg-blue-500/10 text-slate-300 hover:text-blue-400">
                                                        <Download size={14} /> Load Template
                                                    </button>
                                                </div>
                                                <div className="h-[1px] w-full bg-white/5 my-1"></div>
                                                <button onClick={(e) => { e.stopPropagation(); handleClearDay(i); setOpenDayMenu(null); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium hover:bg-red-500/10 text-slate-300 hover:text-red-400 transition-colors text-left">
                                                    <Trash2 size={14} /> Clear Day
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                 </div>

                 {/* Columns Area - Kanban Style */}
                 <div className="relative flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar bg-[#050b14]">
                     <div 
                         className="flex min-h-full transition-transform duration-300"
                         style={{ 
                             transform: `scale(${zoom})`, 
                             transformOrigin: 'top left',
                             width: `${100 / zoom}%`
                         }}
                     >
                         {days.map((day, i) => (
                             <div 
                                 key={day} 
                                 className={`flex-1 border-r border-white/5 group/col z-10 flex flex-col gap-3 p-3 pb-32 min-w-[150px] transition-colors ${touchAction ? 'hover:bg-white/5 cursor-pointer' : ''}`}
                                 onDragOver={e => e.preventDefault()}
                                 onDrop={e => handleDropOnDay(e, i)}
                                 onClick={() => { if(touchAction) handleTouchDropOnDay(i); }}
                             >
                                 {/* Blocks for this day */}
                                 {combinedBlocks
                                     .filter(b => b.dayIndex === i)
                                     .map(block => {
                                     
                                     // Render Auto-Reminder Block
                                     if (block.type === 'reminder') {
                                         return (
                                             <div 
                                                 key={block.id}
                                                 className="relative rounded-xl shadow-[0_5px_15px_rgba(220,38,38,0.2)] flex flex-col overflow-hidden backdrop-blur-md shrink-0 w-full border-2 transition-all duration-300 bg-red-950/40 border-red-500/50 p-4 min-h-[6rem] cursor-default"
                                             >
                                                 <div className="flex flex-col items-center justify-center gap-2 z-10 w-full pointer-events-none mb-6">
                                                     <BellRing size={20} className="text-red-400 animate-pulse" />
                                                     <span className="text-red-100 text-xs font-black uppercase tracking-widest text-center drop-shadow-[0_0_8px_rgba(239,68,68,0.5)] truncate w-full px-2">
                                                         {block.title}
                                                     </span>
                                                 </div>
                                                 <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-auto">
                                                     <div className="flex items-center gap-1.5 bg-black/60 border border-red-500/30 rounded-full px-3 py-1 backdrop-blur-md shadow-lg">
                                                         <span className="text-[10px] text-red-200 font-mono font-bold whitespace-nowrap">DUE: {block.startTime}</span>
                                                     </div>
                                                 </div>
                                             </div>
                                         );
                                     }

                                     return (
                                         <div 
                                             key={block.id}
                                             className={`relative rounded-xl shadow-[0_5px_15px_rgba(0,0,0,0.5)] flex flex-col group/block overflow-visible backdrop-blur-md shrink-0 w-full hover:scale-[1.02] border-2 transition-all duration-300 ${getBlockColors(block.type)} ${touchAction?.block?.id === block.id ? 'ring-2 ring-white ring-offset-2 ring-offset-[#050b14] scale-[1.02]' : ''}`}
                                             onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                             onDrop={(e) => handleBlockDrop(e, block)}
                                             onClick={(e) => { 
                                                 if(touchAction) { e.stopPropagation(); handleTouchBlockSwap(block); } 
                                                 else if (block.type === 'routine') { 
                                                     e.stopPropagation(); 
                                                     if (activeRoutineBlock !== block.id) setActiveRoutineBlock(block.id);
                                                 }
                                             }}
                                         >
                                             {/* THE FIX: Coach mark only shows on the first Focus block, and vanishes once a task is activated! */}
                                             {onboardingStep === 'EXECUTE' && block.id === firstProdBlockId && activeFocusedTasks.length === 0 && (
                                                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] w-max pointer-events-none">
                                                     <CoachMark message="Click to link your task and execute." position="bottom" variant="amber" />
                                                 </div>
                                             )}

                                             {block.type === 'prod' ? (
                                                 /* PRODUCTIVITY BLOCK - Clickable Navigation Portal */
                                                 <div 
                                                     className="flex flex-col items-center justify-start cursor-pointer p-2 pt-6 pb-10 relative h-full min-h-[8rem] transition-all group/prod overflow-hidden"
                                                     title={activeFocusedTasks.length > 0 ? "Click to execute in Dashboard. Drag or tap handle to swap time slots." : "Click to select a focus in Decision Matrix. Drag or tap handle to swap time slots."}
                                                     onClick={(e) => { 
                                                         if(!touchAction) { 
                                                             e.stopPropagation(); 
                                                             if (activeFocusedTasks.length > 0) {
                                                                 setActiveTab('dashboard');
                                                             } else {
                                                                 setActiveTab('matrix');
                                                                 if(onActivateFocusGuide) onActivateFocusGuide();
                                                             }
                                                         } 
                                                     }}
                                                 >
                                                     
                                                     {/* Holographic Gloss Effects */}
                                                     <div className="absolute inset-0 bg-gradient-to-br from-amber-400/10 via-yellow-600/10 to-transparent opacity-0 group-hover/prod:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
                                                     <div className="absolute -top-10 -left-10 w-20 h-20 bg-amber-400/30 blur-3xl rounded-full group-hover/prod:scale-150 transition-transform duration-700 pointer-events-none"></div>
                                                     
                                                     {/* Top glass reflection line */}
                                                     <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-30 group-hover/prod:opacity-80 transition-opacity"></div>

                                                     {/* Floating Delete Badge */}
                                                     <div className="absolute top-1 right-1 z-20 opacity-0 group-hover/block:opacity-100 transition-opacity">
                                                         <button onClick={(e) => { e.stopPropagation(); handleDeleteBlock(block.id); }} className="text-slate-400 hover:text-red-400 p-1 bg-black/50 hover:bg-red-500/20 rounded backdrop-blur-md">
                                                             <X size={12}/>
                                                         </button>
                                                     </div>

                                                     {/* Move Handle */}
                                                     <div 
                                                         draggable
                                                         onDragStart={e => handleBlockDragStart(e, block)}
                                                         onClick={(e) => { e.stopPropagation(); setTouchAction({ action: 'move', block }); }}
                                                         className="absolute top-1 left-1 cursor-move opacity-50 hover:opacity-100 p-1.5 z-20 bg-black/50 rounded transition-opacity"
                                                         title="Drag or tap to move"
                                                     >
                                                         <Move size={12} className="text-white"/>
                                                     </div>

                                                     {/* Header & Dynamic Task List */}
                                                     <div className="flex flex-col items-center w-full h-full z-10 pointer-events-none">
                                                         <div className="flex items-center gap-1.5 mb-2 shrink-0">
                                                             <Target size={14} className="text-amber-400 animate-pulse" />
                                                             {editingBlockTitle === block.id ? (
                                                                 <input 
                                                                     autoFocus
                                                                     defaultValue={block.title}
                                                                     onBlur={(e) => {
                                                                         setSchedule(prev => prev.map(b => b.id === block.id ? {...b, title: e.target.value || b.title} : b));
                                                                         setEditingBlockTitle(null);
                                                                     }}
                                                                     onKeyDown={(e) => { if(e.key === 'Enter') e.currentTarget.blur(); }}
                                                                     className="w-20 bg-black/50 text-center text-white outline-none font-bold text-[10px] px-1 rounded pointer-events-auto shadow-inner uppercase tracking-widest"
                                                                     onClick={e => e.stopPropagation()}
                                                                 />
                                                             ) : (
                                                                 <span 
                                                                     onDoubleClick={(e) => { e.stopPropagation(); setEditingBlockTitle(block.id); }} 
                                                                     className="text-amber-400 text-[10px] font-black uppercase tracking-widest text-center drop-shadow-[0_0_8px_rgba(251,191,36,0.5)] pointer-events-auto cursor-text select-none group-hover/prod:text-amber-300 transition-colors"
                                                                     title="Double click to edit title"
                                                                 >
                                                                     {block.title}
                                                                 </span>
                                                             )}
                                                         </div>

                                                         {/* Task List Container */}
                                                         <div className="w-full flex-1 overflow-y-auto custom-scrollbar pointer-events-auto flex flex-col gap-1.5 pr-1">
                                                             {activeFocusedTasks.length > 0 ? (
                                                                 activeFocusedTasks.map(t => {
                                                                     const progress = calculateProgress(t);
                                                                     const hasSteps = t.steps && t.steps.length > 0;
                                                                     
                                                                     return (
                                                                         <div key={t.id} className="flex flex-col gap-1.5 bg-black/40 p-1.5 rounded-lg border border-amber-500/20 group-hover/prod:border-amber-500/40 transition-colors w-full">
                                                                             <div className="flex items-start gap-1.5">
                                                                                 <div className={`w-1.5 h-1.5 rounded-full mt-1 shrink-0 ${t.isUrgent ? 'bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.8)]' : 'bg-amber-400 shadow-[0_0_5px_rgba(251,191,36,0.8)]'}`}></div>
                                                                                 <div className="flex flex-col w-full min-w-0">
                                                                                     <span className="text-[10px] text-amber-50 leading-tight break-words font-medium text-left">
                                                                                         {t.title}
                                                                                     </span>
                                                                                     {hasSteps && (
                                                                                         <div className="w-full h-[2px] bg-amber-950/50 rounded-full mt-1.5 overflow-hidden">
                                                                                             <div 
                                                                                                 className={`h-full rounded-full transition-all duration-500 ${t.isUrgent ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]'}`}
                                                                                                 style={{ width: `${progress}%` }}
                                                                                             ></div>
                                                                                         </div>
                                                                                     )}
                                                                                 </div>
                                                                             </div>
                                                                         </div>
                                                                     );
                                                                 })
                                                             ) : (
                                                                 <div className="flex flex-col items-center justify-center h-full opacity-40">
                                                                     <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center mb-1">
                                                                         <Zap size={14} className="text-amber-400" />
                                                                     </div>
                                                                     <span className="text-[9px] font-mono text-amber-200 text-center leading-tight">NO ACTIVE<br/>FOCUS</span>
                                                                 </div>
                                                             )}
                                                         </div>
                                                     </div>

                                                     {/* Time Inputs Footer - Floating Pill */}
                                                     <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-auto" onClick={e => e.stopPropagation()}>
                                                         <div className="flex items-center gap-1.5 bg-black/60 border border-amber-500/30 rounded-full px-2 py-0.5 backdrop-blur-md shadow-lg group-hover/prod:border-amber-500/60 transition-colors">
                                                             <EditableTime value={block.startTime} onChange={v => handleTimeChange(block.id, 'startTime', v)} className="bg-transparent text-[10px] text-amber-200 font-mono font-bold outline-none text-center w-[34px] hover:text-white transition-colors" />
                                                             <span className="text-amber-500/50 text-[10px] font-bold leading-none">-</span>
                                                             <EditableTime value={block.endTime} onChange={v => handleTimeChange(block.id, 'endTime', v)} className="bg-transparent text-[10px] text-amber-200 font-mono font-bold outline-none text-center w-[34px] hover:text-white transition-colors" />
                                                         </div>
                                                     </div>
                                                 </div>
                                             ) : block.type === 'routine' ? (
                                                 <div 
                                                     className={`flex flex-col min-h-[8rem] ${!touchAction ? 'cursor-pointer hover:bg-white/5 transition-colors' : ''}`}
                                                 >
                                                     {!(activeRoutineBlock === block.id || (block.checklist && block.checklist.length > 0)) ? (
                                                         /* COVER STATE FOR ROUTINE - Perfectly Centered */
                                                         <div className="flex flex-col items-center justify-center p-4 relative h-full min-h-[8rem]" title="Drag or tap handle to move. Click to edit steps.">
                                                             {/* Floating Delete Badge */}
                                                             <div className="absolute top-1 right-1 z-20 opacity-0 group-hover/block:opacity-100 transition-opacity">
                                                                 <button onClick={(e) => { e.stopPropagation(); handleDeleteBlock(block.id); }} className="text-slate-400 hover:text-red-400 p-1 bg-black/50 hover:bg-red-500/20 rounded">
                                                                     <X size={12}/>
                                                                 </button>
                                                             </div>
                                                             
                                                             {/* Move Handle */}
                                                             <div 
                                                                 draggable
                                                                 onDragStart={e => handleBlockDragStart(e, block)}
                                                                 onClick={(e) => { e.stopPropagation(); setTouchAction({ action: 'move', block }); }}
                                                                 className="absolute top-1 left-1 cursor-move opacity-50 hover:opacity-100 p-1.5 z-20 bg-black/50 rounded transition-opacity"
                                                                 title="Drag or tap to move"
                                                             >
                                                                 <Move size={12} className="text-white"/>
                                                             </div>

                                                             {/* Centered Content */}
                                                             <div className="flex flex-col items-center justify-center gap-2 z-10 w-full pointer-events-none mb-6 mt-4">
                                                                 {getBlockIcon(block.type, 28)}
                                                                 <span className="text-slate-200 text-sm font-black uppercase tracking-widest text-center drop-shadow-md truncate w-full px-2">
                                                                     {block.title}
                                                                 </span>
                                                             </div>

                                                             {/* Time Inputs Footer - Floating Pill */}
                                                             <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-auto" onClick={e => e.stopPropagation()}>
                                                                 <div className="flex items-center gap-1.5 bg-black/60 border border-white/10 rounded-full px-3 py-1 backdrop-blur-md shadow-lg group-hover/block:border-white/30 transition-colors">
                                                                     <EditableTime value={block.startTime} onChange={v => handleTimeChange(block.id, 'startTime', v)} className="bg-transparent text-[10px] text-white font-mono font-bold outline-none text-center w-[36px] hover:text-cyan-200 transition-colors" />
                                                                     <span className="text-slate-500 text-[10px] font-bold leading-none">-</span>
                                                                     <EditableTime value={block.endTime} onChange={v => handleTimeChange(block.id, 'endTime', v)} className="bg-transparent text-[10px] text-white font-mono font-bold outline-none text-center w-[36px] hover:text-cyan-200 transition-colors" />
                                                                 </div>
                                                             </div>
                                                         </div>
                                                     ) : (
                                                         /* EXECUTION MODE FOR ROUTINE */
                                                         <div className={`flex flex-col h-full relative ${!touchAction ? 'cursor-default bg-black/20' : ''}`}>
                                                             {/* Floating Delete Badge */}
                                                             <div className="absolute top-1 right-1 z-20 opacity-0 group-hover/block:opacity-100 transition-opacity">
                                                                 <button onClick={(e) => { e.stopPropagation(); handleDeleteBlock(block.id); }} className="text-slate-400 hover:text-red-400 p-1 bg-black/50 hover:bg-red-500/20 rounded">
                                                                     <X size={12}/>
                                                                 </button>
                                                             </div>

                                                             {/* Touch/Drag Handle in Execution Mode */}
                                                             <div 
                                                                 draggable
                                                                 onDragStart={e => handleBlockDragStart(e, block)}
                                                                 onClick={(e) => { e.stopPropagation(); setTouchAction({ action: 'move', block }); }}
                                                                 className="absolute top-1 left-1 cursor-move opacity-50 hover:opacity-100 p-1.5 z-20 bg-black/50 rounded"
                                                                 title="Drag or tap to move."
                                                             >
                                                                 <Move size={12} className="text-white"/>
                                                             </div>

                                                             {/* Header Area */}
                                                             <div className="flex flex-col items-center justify-center pt-6 pb-2 border-b border-white/5 bg-black/30 pointer-events-none">
                                                                 {getBlockIcon(block.type, 16)}
                                                                 <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest text-center truncate w-[80%] mt-1">{block.title}</span>
                                                             </div>

                                                             {/* Content Area - Naturally expands */}
                                                             <div 
                                                                 className="p-3 flex flex-col w-full flex-1" 
                                                                 onClick={e => { if(!touchAction) e.stopPropagation(); }}
                                                             >
                                                                 <div className="w-full flex flex-col gap-1 items-start">
                                                                     {block.checklist?.map((item, itemIdx) => (
                                                                         <div 
                                                                             key={item.id}
                                                                             draggable
                                                                             onDragStart={(e) => {
                                                                                 e.stopPropagation();
                                                                                 e.dataTransfer.setData("application/json", JSON.stringify({ action: 'move_routine_item', blockId: block.id, itemId: item.id }));
                                                                             }}
                                                                             onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                                                             onDrop={(e) => {
                                                                                 e.preventDefault();
                                                                                 e.stopPropagation();
                                                                                 try {
                                                                                     const data = JSON.parse(e.dataTransfer.getData("application/json"));
                                                                                     if (data.action === 'move_routine_item' && data.blockId === block.id) {
                                                                                         handleSwapLocalItem(block.id, data.itemId, item.id);
                                                                                     }
                                                                                 } catch(err) {}
                                                                             }}
                                                                             className="flex items-start gap-1.5 text-xs text-slate-300 group/check w-full p-1 -mx-1 rounded hover:bg-white/5 transition-colors relative"
                                                                         >
                                                                             <div className="mt-[2px] cursor-grab opacity-30 hover:opacity-100 transition-opacity hidden md:block" title="Drag to reorder">
                                                                                 <Move size={10} />
                                                                             </div>
                                                                             <button 
                                                                                 onClick={(e) => { e.stopPropagation(); handleToggleLocalItem(block.id, item.id); }}
                                                                                 className={`mt-[1px] w-3 h-3 border rounded-sm flex-shrink-0 flex items-center justify-center transition-colors ${item.done ? 'bg-slate-500 border-slate-500' : 'border-slate-500/50 hover:border-slate-400'}`}
                                                                             >
                                                                                 {item.done && <Check size={8} className="text-black" strokeWidth={4} />}
                                                                             </button>
                                                                             <span className={`leading-tight break-words text-left flex-1 select-none ${item.done ? 'line-through opacity-50' : ''}`}>
                                                                                 {item.text}
                                                                             </span>
                                                                             
                                                                             {/* Touch Reorder Arrows */}
                                                                             <div className="opacity-0 group-hover/check:opacity-100 transition-opacity flex flex-col gap-[2px] items-center mr-1">
                                                                                 <button 
                                                                                     onClick={(e) => { e.stopPropagation(); handleShiftLocalItem(block.id, item.id, -1); }}
                                                                                     disabled={itemIdx === 0}
                                                                                     className={`text-slate-500 hover:text-white transition-colors ${itemIdx === 0 ? 'opacity-30 cursor-not-allowed' : ''}`}
                                                                                 >
                                                                                     <ChevronUp size={10} strokeWidth={3} />
                                                                                 </button>
                                                                                 <button 
                                                                                     onClick={(e) => { e.stopPropagation(); handleShiftLocalItem(block.id, item.id, 1); }}
                                                                                     disabled={itemIdx === block.checklist.length - 1}
                                                                                     className={`text-slate-500 hover:text-white transition-colors ${itemIdx === block.checklist.length - 1 ? 'opacity-30 cursor-not-allowed' : ''}`}
                                                                                 >
                                                                                     <ChevronDown size={10} strokeWidth={3} />
                                                                                 </button>
                                                                             </div>

                                                                             <button 
                                                                                 onClick={(e) => { e.stopPropagation(); handleDeleteLocalItem(block.id, item.id); }}
                                                                                 className="opacity-0 group-hover/check:opacity-100 text-slate-500 hover:text-red-400 transition-opacity mt-[1px]"
                                                                                 title="Delete task"
                                                                            >
                                                                                 <X size={12} />
                                                                             </button>
                                                                         </div>
                                                                     ))}
                                                                     
                                                                     {activeRoutineBlock === block.id && (
                                                                         <div className="relative w-full mt-1">
                                                                             <input 
                                                                                 autoFocus
                                                                                 value={routineInputTexts[block.id] || ""}
                                                                                 onChange={e => setRoutineInputTexts(prev => ({...prev, [block.id]: e.target.value}))}
                                                                                 onKeyDown={e => {
                                                                                     if (e.key === 'Enter' && (routineInputTexts[block.id] || '').trim()) {
                                                                                         handleAddLocalItem(block.id, routineInputTexts[block.id].trim());
                                                                                         setRoutineInputTexts(prev => ({...prev, [block.id]: ''}));
                                                                                     }
                                                                                 }}
                                                                                 placeholder="Add step..."
                                                                                 className={`w-full bg-black/40 border rounded px-2 py-1.5 text-[10px] text-white outline-none transition-colors border-white/10 focus:border-slate-400 placeholder:text-slate-600`}
                                                                                 onClick={e => e.stopPropagation()}
                                                                             />
                                                                         </div>
                                                                     )}
                                                                 </div>
                                                             </div>
                                                             
                                                             {/* Time Inputs Footer */}
                                                             <div className="bg-black/40 border-t border-white/5 flex items-center justify-center p-2 w-full pointer-events-auto mt-auto" onClick={e => e.stopPropagation()}>
                                                                 <div className="flex items-center gap-1.5 bg-black/60 border border-white/10 rounded-full px-3 py-1 backdrop-blur-md shadow-inner">
                                                                     <EditableTime value={block.startTime} onChange={v => handleTimeChange(block.id, 'startTime', v)} className="bg-transparent text-[10px] text-white font-mono font-bold outline-none text-center w-[36px] hover:text-cyan-200 transition-colors" />
                                                                     <span className="text-slate-500 text-[10px] font-bold leading-none">-</span>
                                                                     <EditableTime value={block.endTime} onChange={v => handleTimeChange(block.id, 'endTime', v)} className="bg-transparent text-[10px] text-white font-mono font-bold outline-none text-center w-[36px] hover:text-cyan-200 transition-colors" />
                                                                 </div>
                                                             </div>
                                                         </div>
                                                     )}
                                                 </div>
                                             ) : (
                                                 /* NON-PROD, NON-ROUTINE BLOCKS (Work, Free Time) - Perfectly Centered */
                                                 <div className="flex flex-col items-center justify-center p-4 relative min-h-[8rem]" title="Drag or tap handle to move slots. Double click title to edit.">
                                                     {/* Floating Delete Badge */}
                                                     <div className="absolute top-1 right-1 z-20 opacity-0 group-hover/block:opacity-100 transition-opacity">
                                                         <button onClick={(e) => { e.stopPropagation(); handleDeleteBlock(block.id); }} className="text-slate-400 hover:text-red-400 p-1 bg-black/50 hover:bg-red-500/20 rounded">
                                                             <X size={12}/>
                                                         </button>
                                                     </div>

                                                     {/* Move Handle */}
                                                     <div 
                                                         draggable
                                                         onDragStart={e => handleBlockDragStart(e, block)}
                                                         onClick={(e) => { e.stopPropagation(); setTouchAction({ action: 'move', block }); }}
                                                         className="absolute top-1 left-1 cursor-move opacity-50 hover:opacity-100 p-1.5 z-20 bg-black/50 rounded transition-opacity"
                                                         title="Drag or tap to move"
                                                     >
                                                         <Move size={12} className="text-white"/>
                                                     </div>

                                                     {/* Centered Content */}
                                                     <div className="flex flex-col items-center justify-center gap-2 z-10 w-full pointer-events-none mb-6">
                                                         {getBlockIcon(block.type, 28)}
                                                         {editingBlockTitle === block.id ? (
                                                             <input 
                                                                 autoFocus
                                                                 defaultValue={block.title}
                                                                 onBlur={(e) => {
                                                                     setSchedule(prev => prev.map(b => b.id === block.id ? {...b, title: e.target.value || b.title} : b));
                                                                     setEditingBlockTitle(null);
                                                                 }}
                                                                 onKeyDown={(e) => { if(e.key === 'Enter') e.currentTarget.blur(); }}
                                                                 className="w-24 bg-black/50 text-center text-white outline-none font-bold text-[10px] px-1 rounded pointer-events-auto shadow-inner uppercase tracking-widest mt-1"
                                                                 onClick={e => e.stopPropagation()}
                                                             />
                                                         ) : (
                                                             <span 
                                                                 onDoubleClick={(e) => { e.stopPropagation(); setEditingBlockTitle(block.id); }} 
                                                                 className="text-slate-200 text-xs font-black uppercase tracking-widest text-center drop-shadow-md truncate w-full px-2 pointer-events-auto cursor-text select-none hover:text-white transition-colors mt-1"
                                                                 title="Double click to edit title"
                                                             >
                                                                 {block.title}
                                                             </span>
                                                         )}
                                                     </div>

                                                     {/* Time Inputs Footer - Floating Pill */}
                                                     <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-auto" onClick={e => e.stopPropagation()}>
                                                         <div className="flex items-center gap-1.5 bg-black/60 border border-white/10 rounded-full px-3 py-1 backdrop-blur-md shadow-lg group-hover/block:border-white/30 transition-colors">
                                                             <EditableTime value={block.startTime} onChange={v => handleTimeChange(block.id, 'startTime', v)} className="bg-transparent text-[10px] text-white font-mono font-bold outline-none text-center w-[36px] hover:text-cyan-200 transition-colors" />
                                                             <span className="text-slate-500 text-[10px] font-bold leading-none">-</span>
                                                             <EditableTime value={block.endTime} onChange={v => handleTimeChange(block.id, 'endTime', v)} className="bg-transparent text-[10px] text-white font-mono font-bold outline-none text-center w-[36px] hover:text-cyan-200 transition-colors" />
                                                         </div>
                                                     </div>
                                                 </div>
                                             )}
                                         </div>
                                     );
                                 })}
                             </div>
                         ))}
                     </div>

                     {/* Zoom Controls Overlay */}
                     <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur border border-white/10 rounded-full p-2 flex gap-2 z-50 shadow-2xl">
                         <button onClick={() => setZoom(z => Math.max(0.4, z - 0.1))} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors" title="Zoom Out"><Minus size={16} /></button>
                         <span className="text-xs font-mono text-slate-400 flex items-center justify-center min-w-[3rem]">{Math.round(zoom * 100)}%</span>
                         <button onClick={() => setZoom(z => Math.min(2.0, z + 0.1))} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors" title="Zoom In"><Plus size={16} /></button>
                         <div className="w-[1px] h-6 bg-white/10 mx-1"></div>
                         <button onClick={() => setZoom(1)} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-indigo-400 transition-colors" title="Reset Zoom"><Maximize2 size={16} /></button>
                     </div>
                 </div>

             </div>
        </div>
    );
};

export default WeeklyPlanView;