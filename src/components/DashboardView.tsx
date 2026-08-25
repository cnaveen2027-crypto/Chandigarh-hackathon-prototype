import React, { useState, useEffect } from 'react';
import { 
  ArrowUpRight, 
  ShieldAlert, 
  Wallet as WalletIcon, 
  ArrowLeftRight, 
  BellRing, 
  IndianRupee, 
  ChevronRight, 
  Search, 
  Share2, 
  FolderPlus, 
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Flame,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { Alert, Transaction, Wallet, NavigationTab } from '../types';
import { formatINR } from '../data/syntheticData';

interface DashboardViewProps {
  onInvestigateWallet: (address: string) => void;
  onNavigateTab: (tab: NavigationTab) => void;
  onTriggerAIScan: () => void;
  alerts: Alert[];
  wallets: Wallet[];
  transactions: Transaction[];
  onOpenNewCaseModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onInvestigateWallet,
  onNavigateTab,
  onTriggerAIScan,
  alerts,
  wallets,
  transactions,
  onOpenNewCaseModal
}) => {
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('24h');
  const [animatedValues, setAnimatedValues] = useState({
    transactions: 0,
    wallets: 0,
    highRisk: 0,
    alerts: 0,
    value: 0
  });

  // Animated Counter Effect on Load
  useEffect(() => {
    const targetTransactions = 12847;
    const targetWallets = 3426;
    const targetHighRisk = 87;
    const targetAlerts = 24;
    const targetValue = 18.7;

    const duration = 1200;
    const steps = 30;
    const stepDuration = duration / steps;

    let step = 0;
    const interval = setInterval(() => {
      step++;
      const progress = Math.min(1, step / steps);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);

      setAnimatedValues({
        transactions: Math.floor(ease * targetTransactions),
        wallets: Math.floor(ease * targetWallets),
        highRisk: Math.floor(ease * targetHighRisk),
        alerts: Math.floor(ease * targetAlerts),
        value: +(ease * targetValue).toFixed(1)
      });

      if (step >= steps) {
        clearInterval(interval);
      }
    }, stepDuration);

    return () => clearInterval(interval);
  }, []);

  // Donut Chart Data
  const riskDonutData = [
    { name: 'Low Risk', value: 72, color: '#10b981', count: 2466 },
    { name: 'Medium Risk', value: 21, color: '#f59e0b', count: 719 },
    { name: 'High Risk', value: 7, color: '#ef4444', count: 241 },
  ];

  // Dynamic Activity Chart Data based on timeRange
  const activityData24h = [
    { time: '00:00', volume: 240, highRisk: 12 },
    { time: '03:00', volume: 180, highRisk: 8 },
    { time: '06:00', volume: 320, highRisk: 15 },
    { time: '09:00', volume: 890, highRisk: 48 },
    { time: '12:00', volume: 1140, highRisk: 72 },
    { time: '15:00', volume: 980, highRisk: 54 },
    { time: '18:00', volume: 1320, highRisk: 89 },
    { time: '21:00', volume: 850, highRisk: 42 },
    { time: '24:00', volume: 540, highRisk: 28 },
  ];

  const activityData7d = [
    { time: 'Day 1 (Mon)', volume: 3420, highRisk: 210 },
    { time: 'Day 2 (Tue)', volume: 3890, highRisk: 245 },
    { time: 'Day 3 (Wed)', volume: 4120, highRisk: 310 },
    { time: 'Day 4 (Thu)', volume: 4890, highRisk: 380 },
    { time: 'Day 5 (Fri)', volume: 5640, highRisk: 490 },
    { time: 'Day 6 (Sat)', volume: 4210, highRisk: 290 },
    { time: 'Day 7 (Sun)', volume: 3840, highRisk: 260 },
  ];

  const activityData30d = [
    { time: 'Week 1', volume: 18400, highRisk: 1240 },
    { time: 'Week 2', volume: 21900, highRisk: 1560 },
    { time: 'Week 3', volume: 28400, highRisk: 2120 },
    { time: 'Week 4', volume: 24600, highRisk: 1890 },
  ];

  const currentChartData = 
    timeRange === '24h' ? activityData24h :
    timeRange === '7d' ? activityData7d : activityData30d;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Welcome & Quick Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-900/90 via-slate-900/80 to-cyan-950/40 border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-white tracking-tight">Investigative Overview</h1>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-semibold border border-emerald-500/30 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Blockchain Stream Active
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time multi-chain forensic monitoring for Chandigarh Police Cyber Crime Cell.
          </p>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="flex items-center flex-wrap gap-2">
          <button
            onClick={() => onNavigateTab('wallet-investigation')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-cyan-400" />
            <span>Search Wallet</span>
          </button>
          <button
            onClick={() => onNavigateTab('network-analysis')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Trace Graph Flow</span>
          </button>
          <button
            onClick={onTriggerAIScan}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-xs font-bold text-white shadow-md shadow-cyan-950 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Risk Scan</span>
          </button>
        </div>
      </div>

      {/* 5 Animated Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Total Transactions */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Transactions</span>
            <div className="p-2 rounded-xl bg-blue-950/50 border border-blue-500/20 text-blue-400">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-white tracking-tight font-mono">
              {animatedValues.transactions.toLocaleString()}
            </p>
            <p className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1 font-medium">
              <TrendingUp className="w-3 h-3" />
              <span>+18.4% this week</span>
            </p>
          </div>
        </div>

        {/* Card 2: Monitored Wallets */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Monitored Wallets</span>
            <div className="p-2 rounded-xl bg-cyan-950/50 border border-cyan-500/20 text-cyan-400">
              <WalletIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-white tracking-tight font-mono">
              {animatedValues.wallets.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">104 Flagged clusters</p>
          </div>
        </div>

        {/* Card 3: High-Risk Wallets */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg relative overflow-hidden group hover:border-rose-900/50 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">High-Risk Wallets</span>
            <div className="p-2 rounded-xl bg-rose-950/50 border border-rose-500/20 text-rose-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-rose-400 tracking-tight font-mono">
              {animatedValues.highRisk}
            </p>
            <p className="text-[11px] text-rose-400/90 mt-1 flex items-center gap-1">
              <Flame className="w-3 h-3 text-rose-400" />
              <span>Critical Risk ≥ 71/100</span>
            </p>
          </div>
        </div>

        {/* Card 4: Active Alerts */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg relative overflow-hidden group hover:border-amber-900/50 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Active Alerts</span>
            <div className="p-2 rounded-xl bg-amber-950/50 border border-amber-500/20 text-amber-400">
              <BellRing className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-amber-400 tracking-tight font-mono">
              {animatedValues.alerts}
            </p>
            <p className="text-[11px] text-amber-400/80 mt-1">6 Require immediate action</p>
          </div>
        </div>

        {/* Card 5: Suspicious Value */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg relative overflow-hidden group hover:border-cyan-900/50 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Suspicious Value</span>
            <div className="p-2 rounded-xl bg-indigo-950/50 border border-indigo-500/20 text-indigo-400">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-white tracking-tight font-mono">
              ₹{animatedValues.value} Cr
            </p>
            <p className="text-[11px] text-cyan-400 mt-1">Across 12 syndicates</p>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Transaction Activity Area Chart */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-sm font-bold text-white">Transaction Activity Over Time</h2>
              <p className="text-xs text-slate-400">Total volume vs flagged high-risk transaction spikes</p>
            </div>
            {/* Time Toggle */}
            <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800 self-start sm:self-auto">
              {(['24h', '7d', '30d'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setTimeRange(r)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    timeRange === r
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {r === '24h' ? 'Last 24 hours' : r === '7d' ? 'Last 7 days' : 'Last 30 days'}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={currentChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="time" 
                  stroke="#64748b" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#334155' }} 
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#334155' }} 
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="volume" 
                  name="Total Txns" 
                  stroke="#0ea5e9" 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#volumeGradient)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="highRisk" 
                  name="High-Risk Txns" 
                  stroke="#ef4444" 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#riskGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-6 mt-3 text-xs text-slate-400 border-t border-slate-800/80 pt-3">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-cyan-500" />
              <span>Total Volume</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500" />
              <span>Flagged Suspicious Activity</span>
            </div>
          </div>
        </div>

        {/* Right Col: Risk Distribution Donut Chart */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">Risk Classification</h2>
            <p className="text-xs text-slate-400">Distribution across 3,426 monitored wallets</p>
          </div>

          <div className="relative h-52 w-full flex items-center justify-center my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskDonutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riskDonutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#0f172a" strokeWidth={3} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px'
                  }}
                  formatter={(val: any) => [`${val}% of monitored wallets`, 'Share']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-extrabold text-white font-mono">3,426</span>
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Wallets</span>
            </div>
          </div>

          {/* Breakdown Stats */}
          <div className="space-y-2 text-xs border-t border-slate-800/80 pt-3">
            {riskDonutData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-300 font-medium">{item.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-slate-400">{item.count}</span>
                  <span className="font-bold text-white w-10 text-right">{item.value}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Alerts Table (Requirement Section 3) */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white">Recent High-Priority Alerts</h2>
              <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-semibold border border-rose-500/30">
                Action Required
              </span>
            </div>
            <p className="text-xs text-slate-400">Live suspicious transactions flagged by the heuristic & ML risk scoring engine.</p>
          </div>
          <button
            onClick={() => onNavigateTab('alerts')}
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
          >
            <span>View All Alerts</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase text-[10px] font-semibold tracking-wider">
              <tr>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4">Wallet</th>
                <th className="py-3 px-4 text-right">Risk Score</th>
                <th className="py-3 px-4">Risk Level</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {alerts.slice(0, 5).map((alert) => {
                const isHigh = alert.risk_score >= 71;
                return (
                  <tr key={alert.alert_id} className="hover:bg-slate-800/40 transition-colors group">
                    <td className="py-3 px-4 text-slate-400 font-mono flex items-center gap-1.5 whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{alert.timestamp.split(' ')[1] || alert.timestamp}</span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-200">
                      <span className="font-semibold text-cyan-400">
                        {alert.wallet_address.substring(0, 6)}...{alert.wallet_address.substring(alert.wallet_address.length - 4)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold">
                      <span className={isHigh ? 'text-rose-400' : 'text-amber-400'}>
                        {alert.risk_score}
                      </span>
                      <span className="text-slate-500 text-[10px]"> / 100</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                        alert.severity === 'Critical' || alert.severity === 'High'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${isHigh ? 'bg-rose-400' : 'bg-amber-400'}`} />
                        {alert.severity === 'Critical' ? 'CRITICAL' : alert.severity === 'High' ? 'HIGH' : 'MEDIUM'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-300 max-w-xs truncate">
                      {alert.reason}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => onInvestigateWallet(alert.wallet_address)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold transition-all cursor-pointer group-hover:border-cyan-400"
                      >
                        <span>Investigate</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
