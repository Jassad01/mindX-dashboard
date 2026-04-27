import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import BrandLogo from './BrandLogo';

const Auth = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState(null);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user) onLogin(data.session);
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.session) onLogin(data.session);
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#020617] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-indigo-900/20 rounded-full blur-[120px] mix-blend-screen animate-pulse pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-amber-900/10 rounded-full blur-[100px] mix-blend-screen pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="flex flex-col items-center mb-10">
          <div className="w-20 h-20 bg-black/50 rounded-3xl flex items-center justify-center text-amber-400 border border-amber-500/30 shadow-[0_0_25px_rgba(251,191,36,0.15)] mb-6">
            <BrandLogo size={40} className="bg-amber-400" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-white leading-none mb-2">MIND<span className="text-amber-500">X</span></h1>
          <p className="font-serif italic text-sm tracking-wide bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-600 bg-clip-text text-transparent drop-shadow-[0_0_8px_rgba(251,191,36,0.5)] font-semibold">Your external mind</p>
        </div>

        <form onSubmit={handleAuth} className="bg-[#0f172a]/80 backdrop-blur-xl border border-slate-700/50 p-8 rounded-3xl shadow-2xl">
          <h2 className="text-xl font-bold text-white mb-6 text-center">
            {isSignUp ? 'Initialize Neural Link' : 'Access Your Matrix'}
          </h2>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3 text-red-400">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <p className="text-xs font-medium leading-relaxed">{error}</p>
            </div>
          )}

          <div className="space-y-4 mb-8">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-700 focus:border-amber-500 text-white placeholder:text-slate-600 rounded-xl py-3 pl-12 pr-4 outline-none transition-colors"
                required
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-700 focus:border-amber-500 text-white placeholder:text-slate-600 rounded-xl py-3 pl-12 pr-4 outline-none transition-colors"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-black font-black tracking-widest text-xs rounded-xl transition-all shadow-[0_0_20px_rgba(251,191,36,0.3)] flex items-center justify-center gap-2 mb-6 disabled:opacity-50"
          >
            {loading ? 'AUTHENTICATING...' : (isSignUp ? 'CREATE ACCOUNT' : 'ENTER SYSTEM')}
            {!loading && <ArrowRight size={16} />}
          </button>

          <p className="text-center text-sm text-slate-400">
            {isSignUp ? 'Already have access?' : 'Need to create an account?'}
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="ml-2 text-amber-400 font-bold hover:underline"
            >
              {isSignUp ? 'Log In' : 'Sign Up'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Auth;