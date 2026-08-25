import React, { useState } from 'react';
import { 
  Shield, 
  Cpu, 
  Sliders, 
  Database, 
  Lock, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Save, 
  Server, 
  FileText,
  Key
} from 'lucide-react';

interface SettingsViewProps {
  onShowToast: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onShowToast }) => {
  const [velocityWeight, setVelocityWeight] = useState(25);
  const [amountWeight, setAmountWeight] = useState(20);
  const [counterpartyWeight, setCounterpartyWeight] = useState(20);
  const [networkWeight, setNetworkWeight] = useState(15);
  const [behavioralWeight, setBehavioralWeight] = useState(20);

  const [aiModel, setAiModel] = useState('gemini-3.7-flash');
  const [fiatCurrency, setFiatCurrency] = useState('INR');
  const [autoFlagThreshold, setAutoFlagThreshold] = useState(75);
  const [strictKycFilter, setStrictKycFilter] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  const totalWeight = velocityWeight + amountWeight + counterpartyWeight + networkWeight + behavioralWeight;

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalWeight !== 100) {
      onShowToast('Invalid Weight Distribution', `Weights must sum to 100% (currently ${totalWeight}%).`, 'warning');
      return;
    }
    setIsSaved(true);
    onShowToast('Configuration Saved', 'Forensic risk model weights and node rules updated.', 'success');
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-white tracking-tight">Platform Configuration & Compliance Settings</h1>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30">
              POLICE SPEC v2.6
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Tune heuristic risk weights, legal compliance protocols (PMLA 2002), and AI forensic analysis models.
          </p>
        </div>

        <button
          onClick={handleSaveSettings}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold shadow-md shadow-cyan-950 transition-all cursor-pointer"
        >
          {isSaved ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
          <span>{isSaved ? 'Saved' : 'Save Configuration'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Risk Scoring Weights Matrix */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-white">Heuristic Risk Scoring Weights</h2>
            </div>
            <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
              totalWeight === 100 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
            }`}>
              Total: {totalWeight}%
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Transaction Velocity Weight</span>
                <span className="font-mono text-cyan-400 font-bold">{velocityWeight}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                value={velocityWeight}
                onChange={(e) => setVelocityWeight(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Amount Anomaly Weight</span>
                <span className="font-mono text-cyan-400 font-bold">{amountWeight}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                value={amountWeight}
                onChange={(e) => setAmountWeight(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Counterparty Risk Exposure</span>
                <span className="font-mono text-cyan-400 font-bold">{counterpartyWeight}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                value={counterpartyWeight}
                onChange={(e) => setCounterpartyWeight(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Network Graph Centrality</span>
                <span className="font-mono text-cyan-400 font-bold">{networkWeight}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                value={networkWeight}
                onChange={(e) => setNetworkWeight(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Behavioral Anomaly Index</span>
                <span className="font-mono text-cyan-400 font-bold">{behavioralWeight}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                value={behavioralWeight}
                onChange={(e) => setBehavioralWeight(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* AI & Compliance Framework */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
              <Cpu className="w-4 h-4 text-indigo-400" />
              <h2 className="text-sm font-bold text-white">AI Forensic Engine Settings</h2>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Intelligence Model Engine</label>
                <select
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="gemini-3.7-flash">Gemini 3.7 Flash (Optimized for Real-Time Triage)</option>
                  <option value="gemini-3.7-thinking">Gemini 3.7 Thinking (Deep Multi-Modal Forensic Dossier Generation)</option>
                  <option value="heuristic-offline">Local Heuristic Isolation Forest (Offline Air-Gapped Mode)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Automated Alert Flagging Threshold (Score: 0-100)</label>
                <input
                  type="number"
                  min="50"
                  max="95"
                  value={autoFlagThreshold}
                  onChange={(e) => setAutoFlagThreshold(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
              <Shield className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-white">Statutory & Law Enforcement Nodes</h2>
            </div>

            <div className="space-y-2.5">
              <label className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={strictKycFilter}
                  onChange={(e) => setStrictKycFilter(e.target.checked)}
                  className="rounded text-cyan-500 focus:ring-0 bg-slate-900 border-slate-700"
                />
                <div>
                  <p className="font-semibold text-slate-200">Enforce FIU-IND Registered VDA Entity Tags</p>
                  <p className="text-[10px] text-slate-500">Auto-flag unverified offshore and P2P exchange rails</p>
                </div>
              </label>

              <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Server className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Node Connectivity:</span>
                </span>
                <span className="font-semibold text-emerald-400">Connected (Air-Gapped Sandbox)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
