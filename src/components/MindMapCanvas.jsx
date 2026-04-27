import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Cpu, Clock, Minus, Plus, Move, Check, CheckCircle2, Layers, StickyNote, X, ChevronUp, ChevronDown, Download, Maximize2 } from 'lucide-react';
import BrandLogo from './BrandLogo';
import CoachMark from './CoachMark';

const MindMapCanvas = ({ selectedTask, onAddStep, onUpdateStep, onToggleStep, onDeleteStep, handleUpdateEnergy, handleUpdateTime, onUpdateStepTime, onSwapSequence, onUpdateStepNote, onPrintReport, onboardingStep }) => {
    const containerRef = useRef(null);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [isDragging, setIsDragging] = useState(false);
    const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
    const [expandedNotes, setExpandedNotes] = useState({});
    const prevStepsRef = useRef(selectedTask?.steps || []);
    const hasReorderedRef = useRef(false);
    const [localText, setLocalText] = useState({});
    const typingTimer = useRef(null);

    // --- 1. DEFINITIONS & MEMOIZATION ---
    
    // LEAF NODE CALCULATION FOR BADGES
    const leafNodes = useMemo(() => {
        if (!selectedTask?.steps) return [];
        return selectedTask.steps
            .filter(s => !selectedTask.steps.some(child => child.parentId === s.id))
            .sort((a, b) => (a.sequence || 0) - (b.sequence || 0));
    }, [selectedTask]);

    // TREE LAYOUT
    const buildTreeLayout = useMemo(() => {
        if (!selectedTask) return { nodes: [], edges: [] };

        const rootId = 'root';
        const rawSteps = selectedTask.steps || [];
        
        const treeMap = { [rootId]: [] };
        rawSteps.forEach(s => {
            const pid = s.parentId || rootId;
            if (!treeMap[pid]) treeMap[pid] = [];
            treeMap[pid].push(s);
        });

        const nodes = [];
        const edges = [];
        const HORIZONTAL_GAP = 350;
        const NODE_HEIGHT = 135; 

        const getSubtreeHeight = (nodeId) => {
            const children = treeMap[nodeId] || [];
            if (children.length === 0) return NODE_HEIGHT;
            const childrenHeight = children.reduce((sum, child) => {
                 return sum + getSubtreeHeight(child.id);
            }, 0);
            return childrenHeight; 
        };

        const placeNode = (nodeId, x, y, direction) => { 
            const children = treeMap[nodeId] || [];
            if (children.length === 0) return;

            let currentY = y - (getSubtreeHeight(nodeId) / 2); 

            children.forEach(child => {
                const childHeight = getSubtreeHeight(child.id);
                const childY = currentY + (childHeight / 2); 
                const childX = x + (HORIZONTAL_GAP * direction);

                const hasChildren = treeMap[child.id] && treeMap[child.id].length > 0;
                nodes.push({ ...child, x: childX, y: childY, direction, hasChildren });
                edges.push({ from: {x, y}, to: {x: childX, y: childY}, id: `${nodeId}-${child.id}` });

                placeNode(child.id, childX, childY, direction);
                currentY += childHeight;
            });
        };

        nodes.push({ id: rootId, type: 'root', x: 0, y: 0, title: selectedTask.title, isUrgent: selectedTask.isUrgent });
        
        const rootChildren = treeMap[rootId] || [];
        const leftChildren = rootChildren.filter((_, i) => i % 2 === 0);
        const rightChildren = rootChildren.filter((_, i) => i % 2 !== 0);

        let leftY = -(leftChildren.reduce((sum, c) => sum + getSubtreeHeight(c.id), 0)) / 2;
        leftChildren.forEach(child => {
            const h = getSubtreeHeight(child.id);
            const cy = leftY + h/2;
            const cx = -HORIZONTAL_GAP;
            const hasChildren = treeMap[child.id] && treeMap[child.id].length > 0;
            nodes.push({ ...child, x: cx, y: cy, direction: -1, hasChildren });
            edges.push({ from: {x:0, y:0}, to: {x: cx, y: cy}, id: `root-${child.id}` });
            placeNode(child.id, cx, cy, -1);
            leftY += h;
        });

        let rightY = -(rightChildren.reduce((sum, c) => sum + getSubtreeHeight(c.id), 0)) / 2;
        rightChildren.forEach(child => {
            const h = getSubtreeHeight(child.id);
            const cy = rightY + h/2;
            const cx = HORIZONTAL_GAP;
            const hasChildren = treeMap[child.id] && treeMap[child.id].length > 0;
            nodes.push({ ...child, x: cx, y: cy, direction: 1, hasChildren });
            edges.push({ from: {x:0, y:0}, to: {x: cx, y: cy}, id: `root-${child.id}` });
            placeNode(child.id, cx, cy, 1);
            rightY += h;
        });

        return { nodes, edges };

    }, [selectedTask]); 

    // ESTIMATED HOURS
    const totalEstHours = useMemo(() => {
        if (!selectedTask || !selectedTask.steps) return selectedTask?.estimatedHours || 0;
        const leafNodesList = selectedTask.steps.filter(s => !selectedTask.steps.some(child => child.parentId === s.id));
        return leafNodesList.reduce((acc, step) => acc + (step.estimatedHours || 0), 0);
    }, [selectedTask]);

    // --- 2. EFFECTS ---

    useEffect(() => {
        if(containerRef.current) {
            const { width, height } = containerRef.current.getBoundingClientRect();
            setPan({ x: width / 2, y: height / 2 });
        }
    }, [selectedTask?.id]); 

    // --- AUTO-PAN TO NEW STEPS ---
    useEffect(() => {
        const currentSteps = selectedTask?.steps || [];
        const prevSteps = prevStepsRef.current;

        if (currentSteps.length > prevSteps.length) {
            const newStep = currentSteps.find(cs => !prevSteps.some(ps => ps.id === cs.id));
            if (newStep && containerRef.current) {
                // Find the new node in the calculated layout to get its coordinates
                const layoutNode = buildTreeLayout.nodes.find(n => n.id === newStep.id);
                if (layoutNode) {
                    const { offsetWidth, offsetHeight } = containerRef.current;
                    setPan({
                        x: (offsetWidth / 2) - (layoutNode.x * zoom),
                        y: (offsetHeight / 2) - (layoutNode.y * zoom)
                    });
                    
                    // NEW: Automatically focus the cursor into the new subtask
                    setTimeout(() => {
                        const newInput = document.getElementById(`step-input-${newStep.id}`);
                        if (newInput) newInput.focus();
                    }, 100); // 100ms delay gives React time to actually draw the box
                }
            }
        }
        prevStepsRef.current = currentSteps;
    }, [selectedTask?.steps, buildTreeLayout.nodes, zoom]);

    // --- 3. HANDLERS ---

    const adjustTextareaHeight = (element) => {
        if (element) {
            element.style.height = 'auto';
            element.style.height = element.scrollHeight + 'px';
        }
    };

    const handleWheel = (e) => {
        e.preventDefault();
        const scaleAmount = -e.deltaY * 0.001;
        setZoom(z => Math.min(Math.max(0.2, z + scaleAmount), 3));
    };

    const handleMouseDown = (e) => {
        if (e.button === 0 && e.target === containerRef.current) {
            setIsDragging(true);
            setLastMousePos({ x: e.clientX, y: e.clientY });
        }
    };

    const handleMouseMove = (e) => {
        if (isDragging) {
            const dx = e.clientX - lastMousePos.x;
            const dy = e.clientY - lastMousePos.y;
            setPan(p => ({ x: p.x + dx, y: p.y + dy }));
            setLastMousePos({ x: e.clientX, y: e.clientY });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    // --- Touch handlers for panning the MindMap ---
    const handleTouchStart = (e) => {
        if (e.touches.length === 1 && e.target === containerRef.current) {
            setIsDragging(true);
            setLastMousePos({ x: e.touches[0].clientX, y: e.touches[0].clientY });
        }
    };

    const handleTouchMove = (e) => {
        if (isDragging && e.touches.length === 1) {
            const dx = e.touches[0].clientX - lastMousePos.x;
            const dy = e.touches[0].clientY - lastMousePos.y;
            setPan(p => ({ x: p.x + dx, y: p.y + dy }));
            setLastMousePos({ x: e.touches[0].clientX, y: e.touches[0].clientY });
        }
    };

    const handleBadgeDragStart = (e, stepId, currentSeq) => {
        e.dataTransfer.setData("text/plain", JSON.stringify({ stepId, currentSeq }));
        e.dataTransfer.effectAllowed = "move";
    };

    const handleBadgeDrop = (e, targetStepId, targetSeq) => {
        e.preventDefault();
        try {
            const data = JSON.parse(e.dataTransfer.getData("text/plain"));
            if (data.stepId && data.stepId !== targetStepId) {
                hasReorderedRef.current = true;
                onSwapSequence(data.stepId, targetStepId);
            }
        } catch (err) {
            console.error("Drop failed", err);
        }
    };

    const handleBadgeDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };

    const toggleNote = (id) => {
        setExpandedNotes(prev => ({ ...prev, [id]: !prev[id] }));
    };

    if (!selectedTask) return null;

    // We only show onboard tooltips when it's literally the first process
    const isOnboarding = onboardingStep === 'ALLOCATE';

    return (
        <div 
            className="w-full h-full relative overflow-hidden bg-[#050b14] cursor-grab active:cursor-grabbing select-none"
            ref={containerRef}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleMouseUp}
        >
            <div 
                className={`absolute inset-0 pointer-events-none opacity-20 ${isDragging ? '' : 'transition-[background-position] duration-500 ease-out'}`}
                style={{
                    backgroundImage: 'radial-gradient(circle, #f59e0b 1px, transparent 1px)',
                    backgroundSize: `${40 * zoom}px ${40 * zoom}px`,
                    backgroundPosition: `${pan.x}px ${pan.y}px`
                }}
            />

            <div 
                className={`absolute left-0 top-0 w-0 h-0 ${isDragging ? '' : 'transition-transform duration-500 ease-out'}`}
                style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
            >
                <svg className="absolute overflow-visible" style={{ pointerEvents: 'none', left: 0, top: 0 }}>
                    <defs>
                        <linearGradient id="gradientLine" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#f59e0b" stopOpacity="1" />
                            <stop offset="50%" stopColor="#fbbf24" stopOpacity="1" />
                            <stop offset="100%" stopColor="#fcd34d" stopOpacity="1" />
                        </linearGradient>
                        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                            <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                            <feMerge>
                                <feMergeNode in="coloredBlur"/>
                                <feMergeNode in="SourceGraphic"/>
                            </feMerge>
                        </filter>
                    </defs>
                    {buildTreeLayout.edges.map((edge) => {
                        const deltaX = edge.to.x - edge.from.x;
                        const cp1x = edge.from.x + (deltaX * 0.5);
                        const cp2x = edge.to.x - (deltaX * 0.5);
                        const d = `M ${edge.from.x} ${edge.from.y} C ${cp1x} ${edge.from.y}, ${cp2x} ${edge.to.y}, ${edge.to.x} ${edge.to.y}`;
                        
                        return (
                            <path 
                                key={edge.id}
                                d={d}
                                stroke="url(#gradientLine)"
                                strokeWidth="3"
                                fill="none"
                                filter="url(#glow)"
                                className="transition-all duration-300 opacity-80 animate-pulse" 
                            />
                        );
                    })}
                </svg>

                {buildTreeLayout.nodes.map((node) => {
                    if (node.type === 'root') {
                        return (
                            <div 
                                key={node.id}
                                className="absolute -translate-x-1/2 -translate-y-1/2 group z-30 mind-map-node" 
                                style={{ left: node.x, top: node.y }}
                            >
                                <div className="w-72 bg-slate-950/80 backdrop-blur-xl border-2 border-amber-500 rounded-2xl p-6 flex flex-col items-center justify-center shadow-[0_0_50px_rgba(251,191,36,0.5)] relative overflow-hidden">
                                    <div className="absolute inset-0 bg-amber-500/10 blur-xl"></div>
                                    <div className="flex items-center gap-2 mb-3 relative z-10">
                                        <Cpu size={16} className="text-amber-400" />
                                        <span className="text-[10px] font-mono text-amber-300 tracking-[0.2em] uppercase font-bold">MAIN GOAL</span>
                                    </div>
                                    <h3 className="text-white font-black text-center text-xl leading-tight mb-4 relative z-10 drop-shadow-lg">{node.title}</h3>
                                    
                                    <div className="mb-4 relative z-10 flex items-center justify-center">
                                        {(selectedTask.steps && selectedTask.steps.length > 0) ? (
                                            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                                                <Clock size={12} />
                                                <span className="text-xs font-bold font-mono">{Number.isInteger(totalEstHours) ? totalEstHours : totalEstHours.toFixed(2)}h ESTIMATED</span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center bg-slate-900/50 rounded-lg border border-amber-500/30 p-1 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
                                                <button 
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        const current = selectedTask.estimatedHours || 0;
                                                        handleUpdateTime(Math.max(0, current - 0.25));
                                                    }}
                                                    className="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                                                >
                                                    <Minus size={12} />
                                                </button>
                                                
                                                <div className="flex items-center justify-center min-w-[60px] px-2 gap-1.5">
                                                    <Clock size={12} className="text-amber-400"/>
                                                    <span className={`text-xs font-mono font-bold ${selectedTask.estimatedHours > 0 ? 'text-white' : 'text-slate-500'}`}>
                                                        {selectedTask.estimatedHours || 0}h
                                                    </span>
                                                </div>

                                                <button 
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        const current = selectedTask.estimatedHours || 0;
                                                        handleUpdateTime(current + 0.25);
                                                    }}
                                                    className="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                                                >
                                                    <Plus size={12} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center justify-center w-full">
                                    {/* ALWAYS show this Coachmark when a task has 0 steps as a helpful empty-state guide */}
                                    {(!selectedTask.steps || selectedTask.steps.length === 0) && (
                                        <CoachMark message="Break it down. Add your first actionable sub-step." position="bottom" variant="amber" />
                                    )}
                                    
                                    {/* Coachmark 2: Add the second step (Still tied to the onboarding tutorial) */}
                                    {onboardingStep === 'BREAKDOWN' && (leafNodes.length === 1 && leafNodes[0].estimatedHours !== 0.5 && (expandedNotes[leafNodes[0].id] || (leafNodes[0].notes && leafNodes[0].notes.trim().length > 0))) && (
                                        <CoachMark message="Perfect. Now click here to add a second sub-step to your sequence." position="bottom" variant="amber" />
                                    )}
                                    
                                    <button 
                                        onClick={() => onAddStep(null)} 
                                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all border ${(!selectedTask.steps || selectedTask.steps.length === 0) || (onboardingStep === 'BREAKDOWN' && (leafNodes.length === 1 && leafNodes[0].estimatedHours !== 0.5 && (expandedNotes[leafNodes[0].id] || (leafNodes[0].notes && leafNodes[0].notes.trim().length > 0)))) ? 'bg-amber-500 text-black border-amber-400 animate-pulse ring-4 ring-amber-500/50 shadow-[0_0_40px_rgba(251,191,36,0.8)] scale-110 relative z-50' : 'bg-amber-500 hover:bg-amber-400 text-black border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.6)] hover:scale-110'}`}
                                        onMouseDown={e => e.stopPropagation()}
                                        onTouchStart={e => e.stopPropagation()}
                                    >
                                        <Plus size={20} />
                                    </button>
                                </div>
                            </div>
                        );
                    }

                    const isLeft = node.direction === -1;
                    const hours = node.estimatedHours || 0;
                    const originalIndex = selectedTask.steps.findIndex(s => s.id === node.id);
                    const sequenceNum = node.sequence || (originalIndex + 1);
                    const isNoteOpen = expandedNotes[node.id];
                    const hasChildren = node.hasChildren;
                    
                    // --- CALCULATE VISUAL SEQUENCE ---
                    // Find where this node sits in the list of leaf nodes
                    let visualSequence = null;
                    if (!hasChildren) {
                        const idx = leafNodes.findIndex(l => l.id === node.id);
                        if (idx !== -1) visualSequence = idx + 1;
                    }

                    const isFirstStep = leafNodes[0]?.id === node.id;
                    
                    // Coach Mark Condition Flags
                    const showTitleCoachMark = !hasChildren && onboardingStep === 'BREAKDOWN' && isFirstStep && leafNodes.length === 1 && (!node.text || node.text.trim().length === 0);
                    const showTimeCoachMark = !hasChildren && onboardingStep === 'BREAKDOWN' && isFirstStep && leafNodes.length === 1 && hours === 0.5 && !isNoteOpen && (node.text && node.text.trim().length > 0);
                    const showNoteCoachMark = !hasChildren && onboardingStep === 'BREAKDOWN' && isFirstStep && leafNodes.length === 1 && hours !== 0.5 && !isNoteOpen && (!node.notes || node.notes.trim().length === 0);
                    const showSequenceCoachMark = !hasChildren && onboardingStep === 'BREAKDOWN' && leafNodes.length >= 2 && node.sequence === 2;
                    return (
                        <div 
                            key={node.id}
                            className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 mind-map-node" 
                            style={{ left: node.x, top: node.y, zIndex: isNoteOpen ? 40 : 20 }}
                            onMouseDown={e => e.stopPropagation()}
                            onTouchStart={e => e.stopPropagation()}
                        >
                            <button 
                                onClick={() => onAddStep(node.id)}
                                className={`
                                    absolute top-1/2 -translate-y-1/2 
                                    w-8 h-8 rounded-full 
                                    flex items-center justify-center 
                                    transition-all duration-300 z-[60]
                                    border-2 border-amber-500 bg-slate-950
                                    text-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.4)]
                                    hover:bg-amber-500 hover:text-black hover:border-amber-400 hover:scale-110 hover:shadow-[0_0_25px_rgba(251,191,36,0.8)]
                                    ${isLeft ? '-left-4' : '-right-4'}
                                `}
                                title="Add Sub-step"
                            >
                                <Plus size={16} strokeWidth={3} />
                            </button>

                            <div className={`
                                w-80 bg-slate-950/90 backdrop-blur-xl 
                                rounded-xl transition-all duration-300 
                               flex flex-col relative
                                border
                                ${(showTitleCoachMark || showTimeCoachMark || showNoteCoachMark || showSequenceCoachMark) ? '!overflow-visible z-[60]' : 'overflow-hidden'}
                                ${node.completed 
                                    ? 'border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.2)] opacity-80' 
                                    : 'border-amber-500/50 shadow-[0_0_20px_rgba(251,191,36,0.25)] hover:border-amber-400 hover:shadow-[0_0_30px_rgba(251,191,36,0.4)]'
                                }
                            `}>
                                <div className={`absolute top-0 ${isLeft ? 'left-0' : 'right-0'} z-[70]`}>
                                    {!hasChildren && visualSequence && (
                                    <div 
                                        draggable
                                        onDragStart={(e) => handleBadgeDragStart(e, node.id, node.sequence)}
                                        onDragOver={handleBadgeDragOver}
                                        onDrop={(e) => handleBadgeDrop(e, node.id, node.sequence)}
                                        className={`
                                            bg-amber-500 text-black text-xs font-bold 
                                            shadow-[0_0_10px_rgba(251,191,36,0.5)] border border-amber-400
                                            flex items-center justify-center cursor-move hover:bg-amber-400 transition-colors
                                            ${isLeft ? 'rounded-tl-xl rounded-br-xl' : 'rounded-tr-xl rounded-bl-xl'}
                                            w-8 h-6 overflow-hidden
                                            ${showSequenceCoachMark ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-[#0f172a] shadow-[0_0_25px_rgba(251,191,36,0.8)] animate-pulse z-50' : ''}
                                        `}
                                    >
                                        <input 
                                            key={visualSequence}
                                            defaultValue={visualSequence}
                                            type="text"
                                            className="w-full h-full bg-transparent text-center text-black font-mono outline-none border-none p-0 cursor-text text-xs font-bold"
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') e.currentTarget.blur();
                                            }}
                                            onBlur={(e) => {
                                                const val = parseInt(e.target.value);
                                                if (!isNaN(val) && val !== visualSequence && val > 0 && val <= leafNodes.length) {
                                                    const targetNode = leafNodes[val - 1];
                                                    if (targetNode) {
                                                        hasReorderedRef.current = true;
                                                        onSwapSequence(node.id, targetNode.id);
                                                    }
                                                } else {
                                                    e.target.value = visualSequence;
                                                }
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                e.target.select();
                                            }}
                                            onFocus={(e) => e.target.select()}
                                            onMouseDown={(e) => e.stopPropagation()}
                                            onTouchStart={(e) => e.stopPropagation()}
                                        />
                                    </div>
                                    )}
                                </div>

                                <div className={`absolute top-2 ${isLeft ? 'right-2' : 'left-2'} z-[60] flex gap-1`}>
                                     <button 
                                        onClick={() => toggleNote(node.id)}
                                        className={`p-1.5 rounded-lg transition-all duration-300 ${
                                            isNoteOpen 
                                                ? 'text-amber-300 bg-amber-500/20' 
                                                : node.notes && node.notes.trim().length > 0 
                                                    ? 'text-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.4)] bg-amber-500/10' 
                                                    : showNoteCoachMark 
                                                        ? 'text-amber-400 bg-amber-500/20 ring-2 ring-amber-500 ring-offset-2 ring-offset-[#0f172a] shadow-[0_0_20px_rgba(251,191,36,0.6)] animate-pulse'
                                                        : 'text-slate-500 hover:text-amber-400 hover:bg-amber-500/10'
                                        }`}
                                        title="Toggle Notes"
                                    >
                                        <StickyNote size={14} />
                                    </button>

                                    <button 
                                        onClick={() => onDeleteStep(node.id)}
                                        className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                        title="Delete Step"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>

                                <div className="w-full px-8 pt-8 pb-2 relative z-10">
                                    {showTitleCoachMark && (
                                        <CoachMark message="What is the exact physical action? Give your step a title." position="top" variant="amber" />
                                    )}
                                    <textarea
                                        id={`step-input-${node.id}`}
                                        value={localText[node.id] !== undefined ? localText[node.id] : node.text}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            // 1. Update UI Instantly
                                            setLocalText(prev => ({ ...prev, [node.id]: val }));
                                            adjustTextareaHeight(e.target);
                                            
                                            // 2. Debounce the heavy layout update
                                            clearTimeout(typingTimer.current);
                                            typingTimer.current = setTimeout(() => {
                                                onUpdateStep(node.id, val);
                                            }, 500); // Only send to global store after 0.5s pause
                                        }}
                                        ref={(el) => adjustTextareaHeight(el)}
                                        placeholder="What is the first physical action?"
                                        rows={1}
                                        className={`
                                            w-full bg-transparent border-none 
                                            text-sm font-bold font-sans
                                            focus:outline-none resize-none 
                                            leading-relaxed text-center
                                            overflow-hidden rounded transition-all duration-300
                                            ${node.completed 
                                                ? 'line-through text-slate-500' 
                                                : 'text-slate-100 placeholder:text-slate-600'
                                            }
                                            ${showTitleCoachMark ? 'ring-2 ring-amber-500 shadow-[0_0_15px_rgba(251,191,36,0.6)] animate-pulse bg-amber-500/10 placeholder:text-amber-300/70 p-1' : ''}
                                        `}
                                        style={{ minHeight: '24px' }}
                                    />
                                </div>
                                
                                {isNoteOpen && (
                                    <div className="w-full px-4 pb-4 animate-in slide-in-from-top-2 fade-in">
                                        <div className="bg-black/30 rounded-lg p-2 border border-white/5">
                                            <textarea 
                                                value={node.notes || ''}
                                                onChange={(e) => {
                                                    if(onUpdateStepNote) onUpdateStepNote(node.id, e.target.value);
                                                    adjustTextareaHeight(e.target);
                                                }}
                                                ref={(el) => adjustTextareaHeight(el)}
                                                placeholder="Add operational notes..."
                                                className="w-full bg-transparent border-none text-xs text-slate-300 placeholder:text-slate-600 focus:outline-none resize-none font-mono"
                                                rows={2}
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="w-full h-9 bg-black/40 border-t border-white/5 flex items-center justify-between px-3 mt-2">
                                    {!hasChildren ? (
                                    <button 
                                        onClick={() => onToggleStep(node.id)}
                                        className={`flex items-center gap-2 text-xs font-bold transition-colors ${node.completed ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'}`}
                                    >
                                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${node.completed ? 'bg-emerald-500/20 border-emerald-500' : 'border-slate-600'}`} >
                                            {node.completed && <Check size={10} />}
                                        </div>
                                        <span className="uppercase tracking-wider">{node.completed ? 'DONE' : 'PENDING'}</span>
                                    </button>
                                    ) : (
                                        <div className="flex items-center gap-2 text-xs font-bold transition-colors">
                                            <div className={`w-4 h-4 flex items-center justify-center ${node.completed ? 'text-emerald-400' : 'text-slate-500'}`}>
                                                {node.completed ? <CheckCircle2 size={14} /> : <Layers size={12} />}
                                            </div>
                                            <span className={`uppercase tracking-wider ${node.completed ? 'text-emerald-400' : 'text-slate-500'}`}>GROUP {node.completed && 'DONE'}</span>
                                        </div>
                                    )}

                                    <div className={`flex items-center bg-slate-900/50 rounded-lg p-0.5 relative transition-all duration-300 ${showTimeCoachMark ? 'border-amber-500 ring-2 ring-amber-500 ring-offset-2 ring-offset-[#0f172a] shadow-[0_0_20px_rgba(251,191,36,0.6)] animate-pulse z-50' : 'border border-white/5'}`}>
                                        {!hasChildren ? (
                                            <>
                                                <button 
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if(onUpdateStepTime) onUpdateStepTime(node.id, hours - 0.25);
                                                    }}
                                                    className="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 rounded transition-colors"
                                                >
                                                    <Minus size={12} />
                                                </button>
                                                
                                                <div className="flex items-center justify-center min-w-[36px] px-1">
                                                    <span className={`text-xs font-mono font-bold ${hours > 0 ? 'text-amber-400' : 'text-slate-600'}`}>
                                                        {hours > 0 ? `${hours}h` : '0h'}
                                                    </span>
                                                </div>

                                                <button 
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if(onUpdateStepTime) onUpdateStepTime(node.id, hours + 0.25);
                                                    }}
                                                    className="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 rounded transition-colors"
                                                >
                                                    <Plus size={12} />
                                                </button>
                                            </>
                                        ) : (
                                            <div className="flex items-center justify-center min-w-[60px] px-2 gap-1.5 opacity-70">
                                                <Clock size={10} className="text-slate-500"/>
                                                <span className={`text-xs font-mono font-bold ${hours > 0 ? 'text-amber-400' : 'text-slate-600'}`}>
                                                    {hours > 0 ? `${hours}h` : '0h'}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* HOURLY LOAD COACH MARK */}
                            {showTimeCoachMark && (
                                <div className="absolute bottom-0 right-14 z-50 pointer-events-none">
                                    <CoachMark message="How long will this take? Estimate the time." position="bottom" variant="amber" />
                                </div>
                            )}

                            {/* STICKY NOTE COACH MARK */}
                            {showNoteCoachMark && (
                                <div className={`absolute top-2 ${isLeft ? 'right-[51px]' : 'left-[21px]'} z-50 pointer-events-none`}>
                                    <CoachMark message="Need to add context? Click here to add operational notes." position="top" variant="amber" />
                                </div>
                            )}

                            {/* SEQUENCE REORDER COACH MARK */}
                            {showSequenceCoachMark && (
                                <div className={`absolute top-0 ${isLeft ? 'left-4' : 'right-4'} z-50 pointer-events-none`}>
                                    <CoachMark message="Control your sequence. Drag & drop this badge to swap, or click to type a new number." position="top" variant="amber" />
                                </div>
                            )}

                        </div>
                    );
                })}
            </div>
            
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur border border-white/10 rounded-full p-2 flex gap-2 z-50 shadow-2xl" onMouseDown={e => e.stopPropagation()} onTouchStart={e => e.stopPropagation()}>
                <button onClick={onPrintReport} className="p-2 hover:bg-white/10 rounded-full text-amber-400 hover:text-white transition-colors" title="Export Strategy Report">
                    <Download size={16} />
                </button>
                <div className="w-[1px] h-6 bg-white/10 mx-1"></div>
                <button onClick={() => setZoom(z => Math.max(0.4, z - 0.1))} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors" title="Zoom Out"><Minus size={16} /></button>
                <span className="text-xs font-mono text-slate-400 flex items-center justify-center min-w-[3rem]">{Math.round(zoom * 100)}%</span>
                <button onClick={() => setZoom(z => Math.min(2.0, z + 0.1))} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors" title="Zoom In"><Plus size={16} /></button>
                <div className="w-[1px] h-6 bg-white/10 mx-1"></div>
                <button onClick={() => setPan({x: containerRef.current?.offsetWidth/2 || 0, y: containerRef.current?.offsetHeight/2 || 0})} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-amber-400"><Move size={16} /></button>
                <button onClick={() => setZoom(1)} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-indigo-400 transition-colors" title="Reset Zoom"><Maximize2 size={16} /></button>
            </div>
        </div>
    );
};

export default MindMapCanvas;