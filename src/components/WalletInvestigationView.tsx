import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Share2, 
  Sparkles, 
  FolderPlus, 
  FileText, 
  Copy, 
  Check, 
  ShieldAlert, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Calendar, 
  Activity, 
  IndianRupee, 
  AlertTriangle, 
  ExternalLink,
  Sliders,
  Layers,
  ChevronRight,
  Info,
  Clock
} from 'lucide-react';
import { Wallet, Transaction, RiskLevel } from '../types';
import { formatINR, formatCrypto, calculateRiskScore } from '../data/syntheticData';

interface WalletInvestigationViewProps {
  currentWalletAddress: string;
  onSearchWallet: (address: string) => void;
  wallets: Wallet[];
  transactions: Transaction[];
  onTraceFunds: (address: string) => void;
  onRunAIAnalysis: (wallet: Wallet) => void;
  onOpenNewCase: (initialWallet: string) => void;
  onGenerateReport: (wallet: Wallet) => void;
  onInspectTransaction: (tx: Transaction) => void;
}

export const WalletInvestigationView: React.FC<WalletInvestigationViewProps> = ({
  currentWalletAddress,
  onSearchWallet,
  wallets,
  transactions,
  onTraceFunds,
  onRunAIAnalysis,
  onOpenNewCase,
  onGenerateReport,
  onInspectTransaction
}) => {
  const [searchInput, setSearchInput] = useState(currentWalletAddress || '0xA21F984B87d903C3f6d71b876E842189a42E891C');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'simulator' | 'transactions'>('overview');

  // Simulator State
  const [simVelocity, setSimVelocity] = useState(92);
  const [simAmount, setSimAmount] = useState(85);
  const [simCounterparty, setSimCounterparty] = useState(88);
  const [simNetwork, setSimNetwork] = useState(80);
  const [simBehavioral, setSimBehavioral] = useState(75);

  useEffect(() => {
    if (currentWalletAddress) {
      setSearchInput(currentWalletAddress);
    }
  }, [currentWalletAddress]);

  // Locate the wallet or fallback to the primary flagged hub
  const activeWallet = 
    wallets.find(w => w.address.toLowerCase() === (currentWalletAddress || searchInput).trim().toLowerCase()) ||
    wallets.find(w => w.address.includes('A21F')) ||
    wallets[0];

  // Connected Transactions for this wallet
  const relatedTransactions = transactions.filter(
    tx => tx.from_wallet.toLowerCase() === activeWallet.address.toLowerCase() ||
          tx.to_wallet.toLowerCase() === activeWallet.address.toLowerCase()
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(activeWallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearchWallet(searchInput.trim());
    }
  };

  // Calculate live simulator score
  const simResult = calculateRiskScore({
    velocity: simVelocity,
    amountAnomaly: simAmount,
    counterparty: simCounterparty,
    networkConnectivity: simNetwork,
    behavioralAnomaly: simBehavioral
  });

  const isHighRisk = activeWallet.risk_score >= 71;
  const isCritical = activeWallet.risk_score >= 85;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Search & Presets Bar */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
        <div>
          <h1 className="text-base font-bold text-white tracking-tight">Wallet Intelligence & Forensic Audit</h1>
          <p className="text-xs text-slate-400">Search any cryptocurrency address to extract heuristic risk indicators, counterparty history, and multi-hop paths.</p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <Search className="w-4 h-4 text-cyan-400" />
            </div>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Enter wallet address (e.g. 0xA21F...91C)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-md shadow-cyan-950 transition-all cursor-pointer"
          >
            Search Wallet
          </button>
          <button
            type="button"
            onClick={() => onTraceFunds(activeWallet.address)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-950 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Trace Funds</span>
          </button>
        </form>

        {/* Quick Demo Wallet Selectors for Evaluators */}
        <div className="flex items-center gap-2 flex-wrap pt-1 text-xs">
          <span className="text-[11px] font-semibold text-slate-400">Quick Evaluate:</span>
          {[
            { label: '0xA21F...91C (Peel Hub)', addr: '0xA21F984B87d903C3f6d71b876E842189a42E891C', risk: '91 HIGH' },
            { label: '0x9F4C...31B (Mixer)', addr: '0x9F4C3810237da8991209bca7165902194301131B', risk: '96 CRIT' },
            { label: '0xE710...65C (Ponzi Vault)', addr: '0xE7109988164b38290234ca761048b9204123565C', risk: '94 CRIT' },
            { label: '0x3A8B...99F (Dormant Mule)', addr: '0x3A8B01928374628192a01928472910395729199F', risk: '87 HIGH' },
            { label: '0x1092...5a11 (FIU Exchange)', addr: '0x109283746aBcDEf7810293847561928374615a11', risk: '14 LOW' },
          ].map((item) => (
            <button
              key={item.addr}
              onClick={() => {
                setSearchInput(item.addr);
                onSearchWallet(item.addr);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeWallet.address.toLowerCase() === item.addr.toLowerCase()
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 font-bold'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border-slate-800'
              }`}
            >
              <span>{item.label}</span>
              <span className={`text-[9px] px-1 rounded ${item.risk.includes('CRIT') || item.risk.includes('HIGH') ? 'bg-rose-950 text-rose-400' : 'bg-emerald-950 text-emerald-400'}`}>
                {item.risk}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Profile & Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Wallet Profile & Risk Breakdown
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'transactions'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Connected Transactions ({relatedTransactions.length})
          </button>
          <button
            onClick={() => setActiveTab('simulator')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'simulator'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span>Risk Scoring Engine Simulator</span>
          </button>
        </div>

        {/* Action Buttons for this Wallet */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onRunAIAnalysis(activeWallet)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold shadow-md shadow-cyan-950 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Forensic Audit</span>
          </button>
          <button
            onClick={() => onOpenNewCase(activeWallet.address)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5 text-cyan-400" />
            <span>Add to Case</span>
          </button>
          <button
            onClick={() => onGenerateReport(activeWallet)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-indigo-400" />
            <span>Generate Brief</span>
          </button>
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Wallet Profile Summary Card (Requirement Section 4) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Stats Left 2 Cols */}
            <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-6">
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Target Wallet</span>
                    {activeWallet.label && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-cyan-400 text-[11px] font-semibold border border-slate-700">
                        {activeWallet.label}
                      </span>
                    )}
                    {activeWallet.cluster_id && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 text-[10px] font-bold border border-amber-500/20">
                        {activeWallet.cluster_id}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <p className="font-mono text-sm sm:text-base font-bold text-white break-all">
                      {activeWallet.address}
                    </p>
                    <button
                      onClick={handleCopy}
                      title="Copy Address"
                      className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Risk Badge */}
                <div className="text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center">
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    isCritical ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse' :
                    isHighRisk ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                    'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${isHighRisk ? 'bg-rose-400' : 'bg-emerald-400'}`} />
                    <span>{activeWallet.risk_level} RISK</span>
                  </div>
                  <div className="mt-1 font-mono text-sm text-slate-400">
                    Risk Score: <span className={`font-bold ${isHighRisk ? 'text-rose-400' : 'text-emerald-400'}`}>{activeWallet.risk_score}</span> / 100
                  </div>
                </div>
              </div>

              {/* Numerical Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  <span className="text-[11px] font-medium text-slate-400 block">Wallet Age</span>
                  <p className="text-lg font-bold text-white font-mono mt-1">{activeWallet.wallet_age} days</p>
                  <span className="text-[10px] text-slate-400">First seen 2026</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  <span className="text-[11px] font-medium text-slate-400 block">Transactions</span>
                  <p className="text-lg font-bold text-white font-mono mt-1">{activeWallet.transaction_count}</p>
                  <span className="text-[10px] text-cyan-400">High velocity</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  <span className="text-[11px] font-medium text-slate-400 block">Incoming Value</span>
                  <p className="text-lg font-bold text-emerald-400 font-mono mt-1">{formatINR(activeWallet.incoming_value)}</p>
                  <span className="text-[10px] text-slate-400">Total credited</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  <span className="text-[11px] font-medium text-slate-400 block">Outgoing Value</span>
                  <p className="text-lg font-bold text-rose-400 font-mono mt-1">{formatINR(activeWallet.outgoing_value)}</p>
                  <span className="text-[10px] text-slate-400">Total drained</span>
                </div>
              </div>

              {/* Additional Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2 text-slate-300">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Entity: <strong className="text-white">{activeWallet.entity_type || 'Unknown'}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Net Balance: <strong className="text-white font-mono">{formatINR(activeWallet.balance)}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Last Active: <strong className="text-white font-mono">{activeWallet.last_seen}</strong></span>
                </div>
              </div>
            </div>

            {/* Right 1 Col: Why Flagged Indicators */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">Why was this wallet flagged?</h3>
                </div>

                <div className="space-y-2.5 mt-3.5">
                  {activeWallet.risk_factors.map((factor, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs">
                      <span className="text-rose-400 shrink-0 mt-0.5">⚠️</span>
                      <span className="text-slate-300 leading-relaxed">{factor}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400">
                <p className="font-semibold text-slate-200">Forensic Typology:</p>
                <p className="mt-0.5">Rapid multi-tier structuring with peel deductions to evade FIU-IND thresholds.</p>
              </div>
            </div>
          </div>

          {/* Horizontal Risk Contribution Chart (Requirement Section 4) */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Risk Factor Contribution Breakdown</h3>
                <p className="text-xs text-slate-400">Normalized mathematical contribution of weighted forensic features to final risk score ({activeWallet.risk_score}/100).</p>
              </div>
              <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-2.5 py-1 rounded-lg">
                Isolation Forest + Heuristic Weights
              </span>
            </div>

            <div className="space-y-3.5">
              {[
                { name: 'Transaction Velocity', pct: activeWallet.risk_contributions?.velocity || 28, color: 'bg-rose-500', desc: 'Rapid succession of transactions within short block windows' },
                { name: 'Counterparty Risk', pct: activeWallet.risk_contributions?.counterparty || 24, color: 'bg-orange-500', desc: 'Direct interaction with high-risk mixer or sanctioned contracts' },
                { name: 'Transaction Amount Anomaly', pct: activeWallet.risk_contributions?.amountAnomaly || 20, color: 'bg-amber-500', desc: 'Statistical deviation (>850%) from normal baseline behavior' },
                { name: 'Network Connectivity', pct: activeWallet.risk_contributions?.networkConnectivity || 16, color: 'bg-indigo-500', desc: 'Degree centrality and cluster proximity in fraud graph' },
                { name: 'Behavioral Anomaly', pct: activeWallet.risk_contributions?.behavioralAnomaly || 12, color: 'bg-cyan-500', desc: 'Automated script signatures and immediate balance draining' },
              ].map((item) => (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-200">{item.name}</span>
                      <span className="text-[11px] text-slate-400 hidden sm:inline">— {item.desc}</span>
                    </div>
                    <span className="font-mono font-bold text-white">{item.pct}%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-700`}
                      style={{ width: `${Math.min(100, item.pct * 3.2)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Simulator Tab (Requirement Section 10) */}
      {activeTab === 'simulator' && (
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-cyan-400" />
                <h2 className="text-base font-bold text-white">Interactive Risk Scoring Engine Simulator</h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Transparent risk formula: <code className="text-cyan-300 font-mono text-[11px]">Risk Score = (Velocity × 0.25) + (Amount Anomaly × 0.20) + (Counterparty × 0.20) + (Network × 0.15) + (Behavioral × 0.20)</code>
              </p>
            </div>

            {/* Realtime Calculated Outcome */}
            <div className="flex items-center gap-4 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Simulated Score</span>
                <span className="text-2xl font-extrabold font-mono text-white">{simResult.score} / 100</span>
              </div>
              <div className={`px-3 py-1.5 rounded-xl text-xs font-extrabold uppercase ${
                simResult.level === 'CRITICAL' || simResult.level === 'HIGH'
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                  : simResult.level === 'MEDIUM'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              }`}>
                {simResult.level} RISK
              </div>
            </div>
          </div>

          {/* Interactive Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              {/* Velocity */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-200">Transaction Velocity (Weight 0.25)</span>
                  <span className="font-mono font-bold text-cyan-400">{simVelocity}/100</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={simVelocity}
                  onChange={(e) => setSimVelocity(+e.target.value)}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
                <p className="text-[10px] text-slate-400 mt-1">Inter-transaction latency & rapid hop frequency</p>
              </div>

              {/* Amount Anomaly */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-200">Amount Anomaly (Weight 0.20)</span>
                  <span className="font-mono font-bold text-cyan-400">{simAmount}/100</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={simAmount}
                  onChange={(e) => setSimAmount(+e.target.value)}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
                <p className="text-[10px] text-slate-400 mt-1">Deviation from baseline account historical averages</p>
              </div>

              {/* Counterparty Risk */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-200">Counterparty Risk (Weight 0.20)</span>
                  <span className="font-mono font-bold text-cyan-400">{simCounterparty}/100</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={simCounterparty}
                  onChange={(e) => setSimCounterparty(+e.target.value)}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
                <p className="text-[10px] text-slate-400 mt-1">Exposure to darknet, sanctioned pools, or unverified P2P</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Network Connectivity */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-200">Network Connectivity (Weight 0.15)</span>
                  <span className="font-mono font-bold text-cyan-400">{simNetwork}/100</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={simNetwork}
                  onChange={(e) => setSimNetwork(+e.target.value)}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
                <p className="text-[10px] text-slate-400 mt-1">Graph closeness centrality and cluster cohesion</p>
              </div>

              {/* Behavioral Anomaly */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-200">Behavioral Anomaly (Weight 0.20)</span>
                  <span className="font-mono font-bold text-cyan-400">{simBehavioral}/100</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={simBehavioral}
                  onChange={(e) => setSimBehavioral(+e.target.value)}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
                <p className="text-[10px] text-slate-400 mt-1">Dormancy awakenings, bot-like scheduling, balance sweeps</p>
              </div>

              {/* Quick Presets */}
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[11px] font-bold uppercase text-slate-400 block mb-2">
                  Load Standard Fraud Typology Presets:
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => { setSimVelocity(95); setSimAmount(85); setSimCounterparty(88); setSimNetwork(80); setSimBehavioral(75); }}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
                  >
                    Peel Chain (High Velocity)
                  </button>
                  <button
                    onClick={() => { setSimVelocity(60); setSimAmount(98); setSimCounterparty(40); setSimNetwork(35); setSimBehavioral(95); }}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
                  >
                    Dormant Mule Awakening
                  </button>
                  <button
                    onClick={() => { setSimVelocity(20); setSimAmount(25); setSimCounterparty(10); setSimNetwork(15); setSimBehavioral(10); }}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
                  >
                    Compliant Retail User
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Connected Transactions Tab */}
      {activeTab === 'transactions' && (
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Transactions Linked to this Wallet</h3>
              <p className="text-xs text-slate-400">All inbound and outbound transfers mapped for {activeWallet.address.substring(0, 10)}...</p>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Showing {relatedTransactions.length} on-chain records
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase text-[10px] font-semibold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Tx Hash</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">From / To</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Value (INR)</th>
                  <th className="py-3 px-4 text-right">Risk Score</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {relatedTransactions.map((tx) => {
                  const isInbound = tx.to_wallet.toLowerCase() === activeWallet.address.toLowerCase();
                  return (
                    <tr key={tx.transaction_id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-mono text-cyan-400 font-semibold">
                        {tx.hash.substring(0, 8)}...{tx.hash.substring(tx.hash.length - 6)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium text-[10px]">
                          {tx.transaction_type}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono">
                        <div className="flex items-center gap-1 text-[11px]">
                          {isInbound ? (
                            <>
                              <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span className="text-slate-400 truncate max-w-[120px]">From: {tx.from_wallet.substring(0, 6)}...</span>
                            </>
                          ) : (
                            <>
                              <ArrowUpRight className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                              <span className="text-slate-400 truncate max-w-[120px]">To: {tx.to_wallet.substring(0, 6)}...</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-white">
                        {formatCrypto(tx.amount, tx.asset)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                        {formatINR(tx.amount_inr)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold">
                        <span className={tx.risk_score >= 71 ? 'text-rose-400' : 'text-amber-400'}>
                          {tx.risk_score}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => onInspectTransaction(tx)}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
