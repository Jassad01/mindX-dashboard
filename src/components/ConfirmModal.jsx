import React from 'react';
import { AlertTriangle } from 'lucide-react';

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, isDestructive = true }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onCancel} />
            <div className="relative w-full max-w-sm bg-[#0a0f1e] border border-white/10 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] p-6 animate-in zoom-in-95 duration-200">
                <div className="flex items-center gap-3 mb-4 text-white">
                    <AlertTriangle size={24} className={isDestructive ? "text-red-500" : "text-amber-500"} />
                    <h3 className="text-xl font-black tracking-tight uppercase">{title}</h3>
                </div>
                <p className="text-slate-300 text-sm mb-8 leading-relaxed">
                    {message}
                </p>
                <div className="flex gap-3">
                    <button 
                        onClick={onCancel}
                        className="flex-1 py-3 rounded-xl font-bold tracking-widest text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
                    >
                        CANCEL
                    </button>
                    <button 
                        onClick={() => { onConfirm(); onCancel(); }}
                        className={`flex-1 py-3 rounded-xl font-bold tracking-widest text-xs transition-all shadow-lg text-white ${isDestructive ? 'bg-red-600 hover:bg-red-500 shadow-[0_0_15px_rgba(220,38,38,0.3)]' : 'bg-indigo-600 hover:bg-indigo-500'}`}
                    >
                        CONFIRM
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;