import React from 'react';
import { Settings, X, Zap, Moon } from 'lucide-react';

const SettingsModal = ({ isOpen, onClose, settings, onUpdate }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
       <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
       <div className="relative w-full max-w-md bg-[#0f172a] border border-white/10 rounded-3xl shadow-2xl p-8 animate-in zoom-in-95 duration-200">
          <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                 <Settings size={24} className="text-indigo-400"/> SYSTEM CONFIG
              </h2>
              <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={24}/></button>
          </div>
          
          <div className="space-y-6">
             <div className="p-4 bg-slate-900/50 rounded-xl border border-white/5">
                 <label className="text-xs font-bold text-slate-500 uppercase block mb-2 flex items-center gap-2">
                    <Zap size={12} className="text-emerald-400" /> Cycle Start (Wake)
                </label>
                <input 
                    type="time" 
                    value={settings.wakeTime} 
                    onChange={e => onUpdate({...settings, wakeTime: e.target.value})} 
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg py-3 px-4 text-white font-mono text-lg focus:border-indigo-500 outline-none focus:ring-1 focus:ring-indigo-500/50" 
                />
             </div>
             
             <div className="p-4 bg-slate-900/50 rounded-xl border border-white/5">
                <label className="text-xs font-bold text-slate-500 uppercase block mb-2 flex items-center gap-2">
                    <Moon size={12} className="text-indigo-400" /> Cycle End (Bed)
                </label>
                <input 
                    type="time" 
                    value={settings.bedTime} 
                    onChange={e => onUpdate({...settings, bedTime: e.target.value})} 
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg py-3 px-4 text-white font-mono text-lg focus:border-indigo-500 outline-none focus:ring-1 focus:ring-indigo-500/50" 
                />
             </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/5">
              <button 
                onClick={onClose} 
                className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold tracking-wide transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(79,70,229,0.5)]"
              >
                 SAVE SETTINGS
              </button>
          </div>
       </div>
    </div>
  )
};

export default SettingsModal;