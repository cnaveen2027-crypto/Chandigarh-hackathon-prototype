import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  Play, 
  Bell, 
  Sparkles, 
  Check, 
  ChevronDown, 
  ShieldAlert, 
  Flame, 
  Layers, 
  Activity, 
  ExternalLink,
  Plus
} from 'lucide-react';
import { Alert, DemoScenario, NavigationTab } from '../types';
import { demoScenarios } from '../data/syntheticData';

interface NavbarProps {
  onOpenSearch: () => void;
  onSelectScenario: (scenario: DemoScenario) => void;
  alerts: Alert[];
  onNavigateToWallet: (address: string) => void;
  onNavigateToTab: (tab: NavigationTab) => void;
  onOpenNewCaseModal: () => void;
  activeScenarioId?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSearch,
  onSelectScenario,
  alerts,
  onNavigateToWallet,
  onNavigateToTab,
  onOpenNewCaseModal,
  activeScenarioId
}) => {
  const [showScenarioDropdown, setShowScenarioDropdown] = useState(false);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);

  const scenarioRef = useRef<HTMLDivElement>(null);
  const notifyRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (scenarioRef.current && !scenarioRef.current.contains(event.target as Node)) {
        setShowScenarioDropdown(false);
      }
      if (notifyRef.current && !notifyRef.current.contains(event.target as Node)) {
        setShowNotificationsDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadAlerts = alerts.filter(a => a.status === 'New');

  return (
    <header className="h-16 bg-slate-950/90 border-b border-slate-800/80 px-6 flex items-center justify-between sticky top-0 z-20 backdrop-blur-md">
      {/* Title & Police Hackathon Badge */}
      <div className="flex items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-white tracking-tight">CryptoFlow Intelligence</h2>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-400 border border-cyan-500/30 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              Chandigarh Police Hackathon 2026
            </span>
          </div>
          <p className="text-[11px] text-slate-400">AI-Powered Crypto Fraud & Financial Intelligence</p>
        </div>
      </div>

      {/* Center Search Trigger */}
      <div className="flex-1 max-w-md mx-6">
        <button
          onClick={onOpenSearch}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-400 transition-all group cursor-pointer shadow-inner"
        >
          <div className="flex items-center gap-2.5">
            <Search className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition-colors" />
            <span className="truncate">Search wallet, transaction hash, case ID...</span>
          </div>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-400 bg-slate-950 border border-slate-800 rounded">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Action Controls */}
      <div className="flex items-center gap-2.5">
        {/* Demo Mode Dropdown (Crucial for Hackathon Demonstration) */}
        <div className="relative" ref={scenarioRef}>
          <button
            onClick={() => setShowScenarioDropdown(!showScenarioDropdown)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 border border-amber-500/40 text-amber-300 text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>🎬 Demo Mode</span>
            <ChevronDown className="w-3.5 h-3.5 text-amber-400 opacity-70" />
          </button>

          {showScenarioDropdown && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl shadow-black/80 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3.5 py-2 border-b border-slate-800">
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Select Hackathon Demo Scenario
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Instantly load realistic fraud typologies for evaluation.
                </p>
              </div>

              <div className="py-1 max-h-96 overflow-y-auto">
                {demoScenarios.map((sc, idx) => {
                  const isSelected = activeScenarioId === sc.id;
                  const icons = [Flame, ShieldAlert, Layers, Activity];
                  const Icon = icons[idx % icons.length];
                  return (
                    <button
                      key={sc.id}
                      onClick={() => {
                        onSelectScenario(sc);
                        setShowScenarioDropdown(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 hover:bg-slate-800/80 transition-colors flex items-start gap-2.5 cursor-pointer ${
                        isSelected ? 'bg-amber-500/10 border-l-2 border-amber-500' : ''
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${isSelected ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <p className={`text-xs font-bold truncate ${isSelected ? 'text-amber-300' : 'text-slate-200'}`}>
                            {sc.title.split(':')[1] || sc.title}
                          </p>
                          {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0 ml-1" />}
                        </div>
                        <p className="text-[10px] text-slate-400 font-medium truncate mt-0.5">{sc.subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifyRef}>
          <button
            onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
            className="relative p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors cursor-pointer"
            title="Active Intelligence Alerts"
          >
            <Bell className="w-4 h-4" />
            {unreadAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center shadow-lg shadow-rose-500/50 animate-pulse">
                {unreadAlerts.length}
              </span>
            )}
          </button>

          {showNotificationsDropdown && (
            <div className="absolute right-0 mt-2 w-88 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl shadow-black/80 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">Live Intelligence Alerts</p>
                  <p className="text-[10px] text-slate-400">{unreadAlerts.length} Unresolved high-priority alerts</p>
                </div>
                <button
                  onClick={() => {
                    onNavigateToTab('alerts');
                    setShowNotificationsDropdown(false);
                  }}
                  className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>View All</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              <div className="divide-y divide-slate-800/60 max-h-80 overflow-y-auto">
                {alerts.slice(0, 5).map((alt) => (
                  <div
                    key={alt.alert_id}
                    onClick={() => {
                      onNavigateToWallet(alt.wallet_address);
                      setShowNotificationsDropdown(false);
                    }}
                    className="p-3 hover:bg-slate-800/60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        alt.severity === 'Critical' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                        alt.severity === 'High' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                        'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {alt.severity} ({alt.risk_score})
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">{alt.timestamp.split(' ')[1] || alt.timestamp}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-200 mt-1 truncate">{alt.reason}</p>
                    <p className="text-[10px] text-slate-400 font-mono truncate mt-0.5">{alt.wallet_address}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Quick New Case Button */}
        <button
          onClick={onOpenNewCaseModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold shadow-md shadow-cyan-950 transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Case</span>
        </button>
      </div>
    </header>
  );
};
