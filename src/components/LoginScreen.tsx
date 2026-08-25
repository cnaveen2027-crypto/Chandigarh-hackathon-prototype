import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, User, KeyRound, ArrowRight, CheckCircle, AlertCircle, FileText } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (investigatorName: string, badgeId: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [investigatorId, setInvestigatorId] = useState('INSP-CHD-7714');
  const [password, setPassword] = useState('••••••••••••');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      onLogin('Insp. Rajesh Sharma', 'CHD-POL-7714');
      setIsLoading(false);
    }, 600);
  };

  const handleQuickDemoLogin = (name: string, badge: string) => {
    setIsLoading(true);
    setTimeout(() => {
      onLogin(name, badge);
      setIsLoading(false);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans select-none">
      {/* Background Gradients & Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(14,165,233,0.15),rgba(255,255,255,0))]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      {/* Top Banner */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-700 flex items-center justify-center shadow-lg shadow-cyan-500/20 border border-cyan-400/30">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight text-white">CryptoFlow Intelligence</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                PROTOTYPE v2.6
              </span>
            </div>
            <p className="text-xs text-slate-400">Cyber Crime & Financial Intelligence Platform</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Chandigarh Police Hackathon 2026</span>
          </div>
        </div>
      </header>

      {/* Main Login Card */}
      <main className="relative z-10 w-full max-w-md mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl border border-slate-800/80 bg-slate-900/80 backdrop-blur-xl p-8 shadow-2xl shadow-black/60 relative overflow-hidden"
        >
          {/* Top highlight bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500" />

          <div className="text-center mb-6">
            <div className="inline-flex p-3 rounded-2xl bg-cyan-950/40 border border-cyan-500/20 text-cyan-400 mb-3 shadow-inner">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">Investigator Authentication</h1>
            <p className="text-xs text-slate-400 mt-1">
              Authorized Cyber Crime Cell & FIU-IND Access Only
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Investigator / Official ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={investigatorId}
                  onChange={(e) => setInvestigatorId(e.target.value)}
                  placeholder="e.g. INSP-CHD-7714"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700/80 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Secure Credential / Token
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700/80 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-sm font-semibold shadow-lg shadow-cyan-900/40 transition-all duration-150 disabled:opacity-60 cursor-pointer"
              >
                {isLoading ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Secure Login</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Demo Login Preset Buttons for Hackathon Judges */}
          <div className="mt-6 pt-5 border-t border-slate-800/80">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-center mb-3">
              ⚡ 1-Click Demo Profiles (Hackathon Evaluation)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleQuickDemoLogin('Insp. Rajesh Sharma', 'CHD-POL-7714')}
                className="text-left p-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 text-xs text-slate-200 transition-colors group cursor-pointer"
              >
                <div className="font-semibold group-hover:text-cyan-400 flex items-center justify-between">
                  <span>Insp. Rajesh Sharma</span>
                  <CheckCircle className="w-3.5 h-3.5 text-cyan-400 opacity-60 group-hover:opacity-100" />
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">Lead Cyber Investigator</div>
              </button>
              <button
                onClick={() => handleQuickDemoLogin('SI Gurpreet Singh', 'CHD-POL-8422')}
                className="text-left p-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 text-xs text-slate-200 transition-colors group cursor-pointer"
              >
                <div className="font-semibold group-hover:text-cyan-400 flex items-center justify-between">
                  <span>SI Gurpreet Singh</span>
                  <CheckCircle className="w-3.5 h-3.5 text-cyan-400 opacity-60 group-hover:opacity-100" />
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">FIU-IND Liaison Officer</div>
              </button>
            </div>
          </div>

          <div className="mt-5 text-center">
            <div className="inline-flex items-center gap-1.5 text-[11px] text-amber-400/90 bg-amber-950/30 border border-amber-500/20 px-3 py-1 rounded-full">
              <AlertCircle className="w-3 h-3" />
              <span>Hackathon Demonstration Environment</span>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Compliance Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-4 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-cyan-400" />
          <span>For authorized investigative and compliance use only.</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="text-slate-400">Synthetic / Demo blockchain data strictly for hackathon evaluation.</span>
          <span className="text-slate-400">Compliant with PMLA 2002 & IT Act 2000 forensic standards.</span>
        </div>
      </footer>
    </div>
  );
};
