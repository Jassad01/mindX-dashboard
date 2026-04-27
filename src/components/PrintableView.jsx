import React, { useEffect } from 'react';
import { CheckSquare, Square, X, Printer } from 'lucide-react';

const PrintableView = ({ task, onClose }) => {
    
    
    // --- ELECTRON PDF NAMING HACK ---
    const handlePrint = () => {
        const originalTitle = document.title;
        const originalUrl = window.location.href;
        
        // 1. Clean the title so it's a safe filename (no weird symbols)
        const safeTitle = task.title.replace(/[^a-zA-Z0-9-_\s]/g, '').trim().replace(/\s+/g, '_');
        const fakeFileName = `MindX_Strategy_${safeTitle}.html`;

        // 2. Set the DOM Title
        document.title = `MindX Strategy - ${task.title}`;

        try {
            // 3. Trick Electron into thinking the file is named after the task
            window.history.replaceState(null, '', fakeFileName);
        } catch (e) {}

        // 4. Give the app 150ms to register the fake URL, then print
        setTimeout(() => {
            window.print(); // App pauses here until you close the Print Dialog
            
            // 5. Instantly restore reality so your app doesn't break
            document.title = originalTitle;
            try {
                window.history.replaceState(null, '', originalUrl);
            } catch (e) {}
        }, 150);
    };
    // Calculate total executed hours vs estimated
    const totalHours = task.estimatedHours || 0;
    
    const renderPrintableTree = (steps, parentId = null, depth = 0) => {
        if (!steps) return null;
        
        const children = steps
            .filter(s => s.parentId === (parentId ? parentId : undefined) || (parentId === null && !s.parentId))
            .sort((a,b) => (a.sequence || 0) - (b.sequence || 0));

        if (children.length === 0) return null;

        return children.map(step => {
            const hasChildren = steps.some(s => s.parentId === step.id);
            
            return (
                <div key={step.id} className="mb-4 break-inside-avoid">
                    <div className="flex items-start gap-3">
                        <div className="mt-1">
                            {step.completed ? (
                                <CheckSquare size={18} className="text-slate-800" />
                            ) : (
                                <Square size={18} className="text-slate-400" />
                            )}
                        </div>
                        
                        <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-base ${hasChildren ? 'font-bold text-slate-900' : 'font-medium text-slate-700'} ${step.completed ? 'line-through text-slate-400' : ''}`}>
                                    {step.text}
                                </span>
                                {!hasChildren && step.estimatedHours > 0 && (
                                    <span className="text-xs font-mono text-slate-500">({step.estimatedHours}h)</span>
                                )}
                            </div>
                            
                            {step.notes && (
                                <div className="mt-2 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono text-slate-600 whitespace-pre-wrap break-words">
                                    {step.notes}
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <div className="ml-6 mt-3 border-l-2 border-slate-100 pl-4">
                        {renderPrintableTree(steps, step.id, depth + 1)}
                    </div>
                </div>
            );
        });
    };

    return (
        <div className="fixed inset-0 z-[9999] bg-slate-200 overflow-y-auto print:static print:bg-white print:overflow-visible">
            
            {/* Screen-only Action Bar */}
            <div className="sticky top-0 z-50 flex justify-end gap-3 p-4 bg-slate-900 shadow-lg print:hidden">
                <button 
                    onClick={handlePrint}
                    className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full font-bold tracking-widest text-sm transition-colors shadow-lg"
                >
                    <Printer size={18} /> PRINT PDF
                </button>
                <button 
                    onClick={onClose}
                    className="flex items-center gap-2 px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-full font-bold tracking-widest text-sm transition-colors shadow-lg"
                >
                    <X size={18} /> CLOSE
                </button>
            </div>

            {/* Print Container */}
            <div className="max-w-4xl mx-auto bg-white min-h-screen my-8 p-12 shadow-2xl print:shadow-none print:my-0 print:p-0 print:max-w-none print:w-full text-slate-900 font-sans">
                
                {/* Header */}
                <div className="flex justify-between items-start border-b-4 border-slate-900 pb-6 mb-8 break-inside-avoid">
                    <div>
                        <h1 className="text-5xl font-black text-slate-900 uppercase tracking-tighter mb-4">{task.title}</h1>
                        <div className="flex gap-6 font-mono text-xs font-bold text-slate-500 tracking-widest">
                            <span>ID: {task.id.toString().slice(-4)}</span>
                            <span>DATE: {new Date().toLocaleDateString()}</span>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-1">Status</div>
                        <div className="text-2xl font-black text-slate-900">{totalHours} HOURS</div>
                    </div>
                </div>

                {/* Priority Matrix Box */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mb-12 max-w-sm break-inside-avoid">
                    <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-3">Priority Matrix</div>
                    <div className="inline-block px-4 py-2 bg-slate-900 text-white font-black text-sm tracking-widest rounded-md uppercase">
                        {task.isUrgent && task.isImportant ? 'URGENT & IMPORTANT' : 
                         !task.isUrgent && task.isImportant ? 'IMPORTANT' : 
                         task.isUrgent && !task.isImportant ? 'DELEGATE' : 'DROP'}
                    </div>
                </div>

                {/* Execution Sequence List */}
                <div className="mt-8">
                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight border-b-2 border-slate-900 pb-2 mb-8 break-after-avoid">
                        Execution Sequence
                    </h2>
                    
                    <div className="space-y-2">
                        {task.steps && task.steps.length > 0 ? (
                            renderPrintableTree(task.steps)
                        ) : (
                            <p className="text-slate-500 italic">No sub-sequences defined for this task.</p>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default PrintableView;