import React, { useState } from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Search, 
  Filter, 
  ArrowUpRight, 
  FolderPlus, 
  Clock, 
  ChevronRight, 
  Eye, 
  Check, 
  XCircle,
  FileText
} from 'lucide-react';
import { Alert, AlertSeverity, AlertStatus } from '../types';
import { formatINR } from '../data/syntheticData';

interface AlertsViewProps {
  alerts: Alert[];
  onInvestigateWallet: (address: string) => void;
  onOpenNewCase: (address: string, alertTitle: string) => void;
  onUpdateAlertStatus: (alertId: string, status: AlertStatus) => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  onInvestigateWallet,
  onOpenNewCase,
  onUpdateAlertStatus
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | AlertSeverity>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AlertStatus>('ALL');

  const filteredAlerts = alerts.filter((alt) => {
    const matchesSearch = 
      alt.wallet_address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alt.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alt.alert_id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSev = severityFilter === 'ALL' || alt.severity === severityFilter;
    const matchesStatus = statusFilter === 'ALL' || alt.status === statusFilter;

    return matchesSearch && matchesSev && matchesStatus;
  });

  const criticalCount = alerts.filter(a => a.severity === 'Critical').length;
  const highCount = alerts.filter(a => a.severity === 'High').length;
  const newCount = alerts.filter(a => a.status === 'New').length;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-white tracking-tight">Intelligence Alerts & Triage Center</h1>
            <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-bold border border-rose-500/30">
              {newCount} UNTRIAGED
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Real-time heuristic & machine learning fraud triggers prioritized by risk impact.</p>
        </div>

        {/* Severity Metrics Quick Badges */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
            <span><strong>{criticalCount}</strong> Critical Priority</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-amber-950/40 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
            <span><strong>{highCount}</strong> High Priority</span>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4 text-cyan-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search alerts by reason, wallet address, ID..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/90 border border-slate-700/80 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        {/* Severity Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as any)}
            className="w-full md:w-auto px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-700/80 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="ALL">All Severities</option>
            <option value="Critical">🔴 Critical Severity</option>
            <option value="High">🟠 High Severity</option>
            <option value="Medium">🟡 Medium Severity</option>
            <option value="Low">🟢 Low Severity</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="w-full md:w-auto px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-700/80 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="New">New (Untriaged)</option>
            <option value="Under Investigation">Under Investigation</option>
            <option value="Resolved">Resolved</option>
            <option value="False Positive">False Positive</option>
          </select>
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-3">
        {filteredAlerts.map((alert) => {
          const isCritical = alert.severity === 'Critical';
          const isHigh = alert.severity === 'High';
          return (
            <div
              key={alert.alert_id}
              className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 shadow-xl transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold uppercase tracking-wider ${
                    isCritical ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' :
                    isHigh ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40' :
                    'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  }`}>
                    {alert.severity} ({alert.risk_score}/100)
                  </span>
                  <span className="text-xs font-mono text-slate-400">{alert.alert_id}</span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{alert.timestamp}</span>
                </div>
              </div>

              {/* Reason & Address */}
              <div>
                <h3 className="text-sm font-bold text-white">{alert.reason}</h3>
                <p className="text-xs font-mono text-cyan-300 mt-0.5 break-all">
                  Target Address: <strong>{alert.wallet_address}</strong>
                </p>
              </div>

              {/* Status & Action Buttons Bar */}
              <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                {/* Status Toggles */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-400 mr-1">Status:</span>
                  {(['New', 'Under Investigation', 'Resolved', 'False Positive'] as AlertStatus[]).map((st) => (
                    <button
                      key={st}
                      onClick={() => onUpdateAlertStatus(alert.alert_id, st)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                        alert.status === st
                          ? 'bg-cyan-600 text-white font-bold'
                          : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                {/* Direct Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onInvestigateWallet(alert.wallet_address)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
                  >
                    <span>Investigate</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onOpenNewCase(alert.wallet_address, alert.reason)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>Create Case</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredAlerts.length === 0 && (
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-slate-400 space-y-2">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400" />
            <p className="text-sm font-semibold text-white">No Matching Alerts Found</p>
            <p className="text-xs">All alerts for the selected criteria are reviewed and resolved.</p>
          </div>
        )}
      </div>
    </div>
  );
};
