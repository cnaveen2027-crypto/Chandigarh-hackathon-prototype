import React, { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  ShieldAlert, 
  Flame, 
  Layers, 
  PieChart as PieIcon, 
  Coins, 
  Activity 
} from 'lucide-react';
import { formatINR } from '../data/syntheticData';

export const AnalyticsView: React.FC = () => {
  const [timePeriod, setTimePeriod] = useState<'7d' | '30d' | '90d'>('30d');

  // Trend Data
  const trendData = [
    { date: 'Aug 01', totalVolume: 120, suspiciousVolume: 18 },
    { date: 'Aug 05', totalVolume: 160, suspiciousVolume: 24 },
    { date: 'Aug 10', totalVolume: 210, suspiciousVolume: 42 },
    { date: 'Aug 15', totalVolume: 280, suspiciousVolume: 65 },
    { date: 'Aug 20', totalVolume: 340, suspiciousVolume: 88 },
  ];

  // Fraud Typology Breakdown
  const typologyData = [
    { name: 'Peel Chain Structuring', share: 38, count: 142, color: '#ef4444' },
    { name: 'Mixer & Tumbler Dispersal', share: 26, count: 98, color: '#a855f7' },
    { name: 'Multi-Tier Layering', share: 18, count: 68, color: '#f59e0b' },
    { name: 'Ransomware / Extortion Flow', share: 11, count: 41, color: '#0ea5e9' },
    { name: 'Dormant Mule Consolidation', share: 7, count: 26, color: '#10b981' },
  ];

  // Asset Distribution Data
  const assetData = [
    { name: 'USDT (Tether)', value: 62, color: '#22c55e', amount: '₹11.6 Cr' },
    { name: 'ETH (Ethereum)', value: 21, color: '#6366f1', amount: '₹3.9 Cr' },
    { name: 'BTC (Bitcoin)', value: 12, color: '#f59e0b', amount: '₹2.2 Cr' },
    { name: 'MATIC & TRX', value: 5, color: '#06b6d4', amount: '₹1.0 Cr' },
  ];

  // Top Flagged Syndicates Table
  const topSyndicates = [
    { id: 'SYN-9082', label: 'Chandigarh-Dubai Peel Network', wallets: 12, value: '₹18.7 Cr', risk: 94, status: 'Active Surveillance' },
    { id: 'SYN-4412', label: 'Tornado Tumbler Dispersal Group', wallets: 8, value: '₹9.4 Cr', risk: 96, status: 'Freezing Ordered' },
    { id: 'SYN-1109', label: 'Telegram Crypto Investment Scam', wallets: 15, value: '₹14.2 Cr', risk: 91, status: 'FIR Filed' },
    { id: 'SYN-6721', label: 'P2P Mule Bank Syndicate', wallets: 6, value: '₹5.8 Cr', risk: 88, status: 'Under Notice' },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-white tracking-tight">Forensic Analytics & Typology Intelligence</h1>
            <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 text-[10px] font-bold border border-cyan-500/30">
              AGGREGATED TELEMETRY
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Statistical patterns, cross-chain distribution, and crime typology distribution for macro policy.
          </p>
        </div>

        {/* Time Period Selector */}
        <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800 self-start sm:self-auto">
          {(['7d', '30d', '90d'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setTimePeriod(p)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                timePeriod === p ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {p === '7d' ? 'Last 7 Days' : p === '30d' ? 'Last 30 Days' : 'Last 90 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* Top Row Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Chart: Macro Volume vs Flagged Fraud */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">Monthly Transaction Flow vs Flagged Fraud (₹ Cr)</h2>
              <p className="text-xs text-slate-400">Total volume compared against AI-flagged suspicious fund routing</p>
            </div>
            <span className="text-xs font-mono font-bold text-rose-400 bg-rose-950/50 border border-rose-500/30 px-2 py-0.5 rounded">
              26.4% Flagged Ratio
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="anTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="anSusp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#f8fafc', fontSize: '12px' }}
                  formatter={(val: any) => [`₹${val} Crores`, 'Volume']}
                />
                <Area type="monotone" dataKey="totalVolume" name="Total Throughput" stroke="#0ea5e9" strokeWidth={2} fill="url(#anTotal)" />
                <Area type="monotone" dataKey="suspiciousVolume" name="Flagged Suspicious" stroke="#ef4444" strokeWidth={2} fill="url(#anSusp)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Chart: Typology Distribution */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div>
            <h2 className="text-sm font-bold text-white">Dominant Fraud Typology Distribution</h2>
            <p className="text-xs text-slate-400">Classification of illicit patterns detected by the heuristic and ML engine</p>
          </div>

          <div className="space-y-3 pt-1">
            {typologyData.map((item) => (
              <div key={item.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 font-mono">{item.count} Cases</span>
                    <span className="font-bold text-white font-mono w-8 text-right">{item.share}%</span>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${item.share * 2.5}%`, backgroundColor: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Asset Distribution & Top Syndicates Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Asset Distribution */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">Crypto Asset Preference</h2>
            <p className="text-xs text-slate-400">Stablecoins vs native cryptocurrency in detected fraud</p>
          </div>

          <div className="relative h-48 w-full flex items-center justify-center my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={assetData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                  {assetData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#0f172a" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#f8fafc', fontSize: '12px' }}
                  formatter={(val: any) => [`${val}% of illicit flow`, 'Share']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-extrabold text-white font-mono">62%</span>
              <span className="text-[10px] uppercase font-bold text-slate-400">USDT Led</span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs border-t border-slate-800 pt-3">
            {assetData.map((a) => (
              <div key={a.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: a.color }} />
                  <span className="text-slate-300">{a.name}</span>
                </div>
                <span className="font-mono font-bold text-emerald-400">{a.amount}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Flagged Syndicates Table */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">Top Active Fraud Syndicates / Clusters</h2>
              <p className="text-xs text-slate-400">Ranked by aggregate volume and network density</p>
            </div>
            <span className="text-xs font-mono text-cyan-400">4 Active Clusters</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase text-[10px] font-semibold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Cluster ID</th>
                  <th className="py-3 px-4">Syndicate Label</th>
                  <th className="py-3 px-4 text-center">Wallets</th>
                  <th className="py-3 px-4 text-right">Value (INR)</th>
                  <th className="py-3 px-4 text-right">Risk Score</th>
                  <th className="py-3 px-4 text-center">Action Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {topSyndicates.map((syn) => (
                  <tr key={syn.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-cyan-400">{syn.id}</td>
                    <td className="py-3 px-4 font-semibold text-white">{syn.label}</td>
                    <td className="py-3 px-4 text-center font-mono text-slate-300">{syn.wallets}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">{syn.value}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-rose-400">{syn.risk} / 100</td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold">
                        {syn.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
