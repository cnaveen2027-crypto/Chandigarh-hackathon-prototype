import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Search, 
  X, 
  FolderPlus, 
  Sparkles, 
  Check, 
  AlertTriangle, 
  Activity, 
  ChevronRight, 
  Terminal, 
  Info,
  Clock,
  Flame,
  Layers,
  ArrowRight
} from 'lucide-react';
import { 
  Wallet, 
  Transaction, 
  Alert, 
  Case, 
  NavigationTab, 
  DemoScenario, 
  AlertStatus, 
  AIAnalysisResult,
  GraphNode,
  GraphEdge
} from './types';
import { 
  allSyntheticWallets, 
  allSyntheticTransactions, 
  initialAlerts, 
  initialCases, 
  getDemoGraphData, 
  demoScenarios,
  formatINR
} from './data/syntheticData';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LoginScreen } from './components/LoginScreen';
import { DashboardView } from './components/DashboardView';
import { WalletInvestigationView } from './components/WalletInvestigationView';
import { TransactionExplorerView } from './components/TransactionExplorerView';
import { NetworkAnalysisView } from './components/NetworkAnalysisView';
import { AlertsView } from './components/AlertsView';
import { CaseManagementView } from './components/CaseManagementView';
import { AnalyticsView } from './components/AnalyticsView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { AIFraudDetectionModal } from './components/AIFraudDetectionModal';
import { TransactionDetailsModal } from './components/TransactionDetailsModal';
import { ToastContainer, ToastMessage } from './components/Toast';

export default function App() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [investigatorName, setInvestigatorName] = useState<string>('Insp. Rajesh Sharma');
  const [investigatorBadge, setInvestigatorBadge] = useState<string>('CHD-POL-7714');

  // Navigation State
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');
  const [currentWalletAddress, setCurrentWalletAddress] = useState<string>(
    '0xA21F984B87d903C3f6d71b876E842189a42E891C'
  );
  const [activeScenarioId, setActiveScenarioId] = useState<string>('SCENARIO-1');
  const [reportTargetCaseId, setReportTargetCaseId] = useState<string>('');

  // Primary Data State
  const [wallets, setWallets] = useState<Wallet[]>(allSyntheticWallets);
  const [transactions, setTransactions] = useState<Transaction[]>(allSyntheticTransactions);
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);
  const [cases, setCases] = useState<Case[]>(initialCases);

  // Modals State
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [globalSearchTerm, setGlobalSearchTerm] = useState<string>('');
  const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState<boolean>(false);
  const [newCaseData, setNewCaseData] = useState({
    title: '',
    priority: 'High' as 'Critical' | 'High' | 'Medium' | 'Low',
    suspected_wallet: '',
    tags: 'Peel Chain, High Velocity',
    notes: ''
  });

  const [aiModalData, setAiModalData] = useState<{
    hash?: string;
    fromWallet: string;
    toWallet: string;
    amountINR: number;
    asset: string;
    transactionType: string;
    hopsCount: number;
    riskScore: number;
    riskIndicators?: string[];
  } | null>(null);

  const [inspectTransaction, setInspectTransaction] = useState<Transaction | null>(null);

  // Toast Notifications State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (title: string, message?: string, type: 'success' | 'warning' | 'info' | 'error' = 'info') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      dismissToast(id);
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Keyboard shortcut for Command+K search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handler for Demo Scenario Selection
  const handleSelectScenario = (scenario: DemoScenario) => {
    setActiveScenarioId(scenario.id);
    setCurrentWalletAddress(scenario.target_wallet);
    setActiveTab(scenario.initial_tab);

    showToast(
      `Loaded: ${scenario.title.split(':')[0]}`,
      `${scenario.subtitle} - Target: ${scenario.target_wallet.substring(0, 8)}...`,
      'info'
    );
  };

  // Handler for Wallet Investigation
  const handleInvestigateWallet = (address: string) => {
    setCurrentWalletAddress(address);
    setActiveTab('wallet-investigation');
    showToast('Loaded Target Wallet', `Profiling on-chain telemetry for ${address.substring(0, 10)}...`, 'info');
  };

  // Handler for Tracing Funds
  const handleTraceFunds = (address: string) => {
    setCurrentWalletAddress(address);
    setActiveTab('network-analysis');
  };

  // Handler for Updating Alert Status
  const handleUpdateAlertStatus = (alertId: string, status: AlertStatus) => {
    setAlerts((prev) =>
      prev.map((alt) => (alt.alert_id === alertId ? { ...alt, status } : alt))
    );
    showToast('Alert Updated', `Alert ${alertId} marked as ${status}.`, 'success');
  };

  // Handler for Updating Case
  const handleUpdateCase = (updatedCase: Case) => {
    setCases((prev) =>
      prev.map((c) => (c.case_id === updatedCase.case_id ? updatedCase : c))
    );
    showToast('Case Dossier Updated', `Case ${updatedCase.case_id} updated successfully.`, 'success');
  };

  // Handler for Triggering AI Scan on Transaction or Wallet
  const handleTriggerAIScan = (target?: Partial<Transaction> | Partial<Wallet>) => {
    if (target && 'from_wallet' in target && 'to_wallet' in target) {
      const tx = target as Transaction;
      setAiModalData({
        hash: tx.hash,
        fromWallet: tx.from_wallet,
        toWallet: tx.to_wallet,
        amountINR: tx.amount_inr,
        asset: tx.asset,
        transactionType: tx.transaction_type,
        hopsCount: tx.hops_count,
        riskScore: tx.risk_score,
        riskIndicators: tx.risk_indicators
      });
    } else {
      const activeW = wallets.find((w) => w.address === currentWalletAddress) || wallets[0];
      setAiModalData({
        hash: '0x72819a4b87c09321e89b472819034871625341092837461524351627384950aa',
        fromWallet: activeW.address,
        toWallet: '0xB72A3C44910287Ee019Cff2198031AA4789E518D',
        amountINR: 8500000,
        asset: 'USDT',
        transactionType: 'Peel Chain',
        hopsCount: 4,
        riskScore: activeW.risk_score,
        riskIndicators: activeW.risk_factors
      });
    }
  };

  // Handler for Creating a New Case
  const handleCreateCaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaseData.title.trim()) {
      showToast('Validation Error', 'Please specify a title for the investigation case.', 'warning');
      return;
    }

    const newId = `CASE-CHD-2026-${String(cases.length + 90).padStart(3, '0')}`;
    const targetAddr = newCaseData.suspected_wallet.trim() || currentWalletAddress;

    const createdCase: Case = {
      case_id: newId,
      title: newCaseData.title,
      priority: newCaseData.priority,
      suspected_wallet: targetAddr,
      wallets: [targetAddr],
      transactions: [],
      status: 'Open',
      investigator: `${investigatorName} (${investigatorBadge})`,
      investigator_badge: investigatorBadge,
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      notes: newCaseData.notes || 'Initial case registration initiated via Cyber Crime Portal.',
      tags: newCaseData.tags.split(',').map((t) => t.trim()).filter(Boolean),
      timeline: [
        {
          id: `TL-${Date.now()}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          title: 'Case Dossier Created',
          description: `Case registered with primary suspect wallet ${targetAddr}.`,
          actor: investigatorName,
          type: 'case_update'
        }
      ]
    };

    setCases([createdCase, ...cases]);
    setIsNewCaseModalOpen(false);
    setNewCaseData({
      title: '',
      priority: 'High',
      suspected_wallet: '',
      tags: 'Peel Chain, High Velocity',
      notes: ''
    });

    showToast('Case Registered', `Dossier ${newId} has been created.`, 'success');
    setActiveTab('cases');
  };

  // Graph Data prepared for Network Analysis View
  const graphData = React.useMemo(() => {
    const raw = getDemoGraphData(4);
    const nodes: GraphNode[] = raw.nodes.map((n, idx) => ({
      id: n.id,
      address: n.address,
      label: n.label,
      entity_type: n.entity_type,
      risk_score: n.risk_score,
      risk_level: n.risk_level,
      tx_count: n.tx_count,
      in_flow: n.in_flow,
      out_flow: n.out_flow,
      cluster_id: n.cluster_id,
      hop_distance: idx === 0 ? 0 : idx <= 3 ? 1 : idx <= 6 ? 2 : 3
    }));

    const edges: GraphEdge[] = raw.links.map((l) => ({
      source: l.source,
      target: l.target,
      amount_inr: l.amount_inr,
      asset: l.asset,
      risk_score: l.risk_score,
      tx_hash: l.tx_hash,
      label: l.label,
      is_mixer: l.target === '0x9F4C3810237da8991209bca7165902194301131B'
    }));

    return { nodes, edges };
  }, []);

  // Quick Global Search Filter
  const searchResults = React.useMemo(() => {
    if (!globalSearchTerm.trim()) return { wallets: [], transactions: [], cases: [] };
    const term = globalSearchTerm.toLowerCase();

    const wRes = wallets.filter(
      (w) => w.address.toLowerCase().includes(term) || (w.label && w.label.toLowerCase().includes(term))
    ).slice(0, 4);

    const tRes = transactions.filter(
      (t) => t.hash.toLowerCase().includes(term) || t.transaction_id.toLowerCase().includes(term)
    ).slice(0, 4);

    const cRes = cases.filter(
      (c) => c.case_id.toLowerCase().includes(term) || c.title.toLowerCase().includes(term)
    ).slice(0, 3);

    return { wallets: wRes, transactions: tRes, cases: cRes };
  }, [globalSearchTerm, wallets, transactions, cases]);

  // If not authenticated, render Login Screen
  if (!isAuthenticated) {
    return (
      <LoginScreen
        onLogin={(name, badge) => {
          setInvestigatorName(name);
          setInvestigatorBadge(badge);
          setIsAuthenticated(true);
          showToast('Authentication Successful', `Welcome, ${name} (${badge})`, 'success');
        }}
      />
    );
  }

  const unreadAlertsCount = alerts.filter((a) => a.status === 'New').length;
  const openCasesCount = cases.filter((c) => c.status === 'Open' || c.status === 'Under Investigation').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Main Navigation Bar */}
      <Navbar
        onOpenSearch={() => setIsSearchOpen(true)}
        onSelectScenario={handleSelectScenario}
        alerts={alerts}
        onNavigateToWallet={handleInvestigateWallet}
        onNavigateToTab={(tab) => setActiveTab(tab)}
        onOpenNewCaseModal={() => {
          setNewCaseData((prev) => ({ ...prev, suspected_wallet: currentWalletAddress }));
          setIsNewCaseModalOpen(true);
        }}
        activeScenarioId={activeScenarioId}
      />

      {/* Main Content Layout with Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => setActiveTab(tab)}
          unreadAlertsCount={unreadAlertsCount}
          openCasesCount={openCasesCount}
          onLogout={() => {
            setIsAuthenticated(false);
            showToast('Signed Out', 'Session terminated.', 'info');
          }}
          investigatorName={investigatorName}
          investigatorBadge={investigatorBadge}
        />

        {/* Dynamic View Viewport */}
        <main className="flex-1 overflow-y-auto bg-slate-950/95 relative grid-bg min-h-[calc(100vh-4rem-2rem)]">
          {activeTab === 'dashboard' && (
            <DashboardView
              onInvestigateWallet={handleInvestigateWallet}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onTriggerAIScan={() => handleTriggerAIScan()}
              alerts={alerts}
              wallets={wallets}
              transactions={transactions}
              onOpenNewCaseModal={() => setIsNewCaseModalOpen(true)}
            />
          )}

          {activeTab === 'wallet-investigation' && (
            <WalletInvestigationView
              currentWalletAddress={currentWalletAddress}
              onSearchWallet={(addr) => setCurrentWalletAddress(addr)}
              wallets={wallets}
              transactions={transactions}
              onTraceFunds={handleTraceFunds}
              onRunAIAnalysis={(w) => handleTriggerAIScan(w)}
              onOpenNewCase={(addr) => {
                setNewCaseData((prev) => ({ ...prev, suspected_wallet: addr }));
                setIsNewCaseModalOpen(true);
              }}
              onGenerateReport={(w) => {
                setActiveTab('reports');
              }}
              onInspectTransaction={(tx) => setInspectTransaction(tx)}
            />
          )}

          {activeTab === 'transaction-explorer' && (
            <TransactionExplorerView
              transactions={transactions}
              onSelectTransaction={(tx) => setInspectTransaction(tx)}
              onTraceFunds={handleTraceFunds}
            />
          )}

          {activeTab === 'network-analysis' && (
            <NetworkAnalysisView
              initialTargetAddress={currentWalletAddress}
              graphData={graphData}
              wallets={wallets}
              onInvestigateWallet={handleInvestigateWallet}
              onRunAIScan={(addr) => handleTriggerAIScan({ from_wallet: addr } as any)}
            />
          )}

          {activeTab === 'alerts' && (
            <AlertsView
              alerts={alerts}
              onInvestigateWallet={handleInvestigateWallet}
              onOpenNewCase={(addr, title) => {
                setNewCaseData({
                  title: `Case: ${title}`,
                  priority: 'Critical',
                  suspected_wallet: addr,
                  tags: 'Alert Escalation, PMLA Section 3',
                  notes: `Escalated from live intelligence alert: ${title}`
                });
                setIsNewCaseModalOpen(true);
              }}
              onUpdateAlertStatus={handleUpdateAlertStatus}
            />
          )}

          {activeTab === 'cases' && (
            <CaseManagementView
              cases={cases}
              wallets={wallets}
              transactions={transactions}
              onSelectCase={(c) => {}}
              onOpenCreateCaseModal={() => {
                setNewCaseData((prev) => ({ ...prev, suspected_wallet: currentWalletAddress }));
                setIsNewCaseModalOpen(true);
              }}
              onUpdateCase={handleUpdateCase}
              onDeleteCase={(caseId) => {
                setCases(prev => prev.filter(c => c.case_id !== caseId));
                showToast('Case Dossier Removed', `Case ${caseId} has been archived.`, 'info');
              }}
              onInvestigateWallet={handleInvestigateWallet}
              onTraceFunds={handleTraceFunds}
              onGenerateReportForCase={(c) => {
                setReportTargetCaseId(c.case_id);
                setActiveTab('reports');
              }}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'analytics' && <AnalyticsView />}

          {activeTab === 'reports' && (
            <ReportsView
              cases={cases}
              wallets={wallets}
              investigatorName={investigatorName}
              investigatorBadge={investigatorBadge}
              initialCaseId={reportTargetCaseId || cases[0]?.case_id}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView onShowToast={(t, m, type) => showToast(t, m, type)} />
          )}
        </main>
      </div>

      {/* Compliance & Security Footer Bar */}
      <footer className="h-8 bg-slate-900/90 border-t border-slate-800 px-6 flex items-center justify-between text-[10px] text-slate-400 font-mono select-none z-20 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            LIVE FORENSIC ENGINE ACTIVE
          </span>
          <span className="hidden sm:inline text-slate-600">|</span>
          <span className="hidden sm:inline text-slate-400">PMLA 2002 / CrPC Section 91 Compliant Dossier Format</span>
        </div>
        <div className="flex items-center gap-4 text-slate-400">
          <span>Tricity Sandbox Node #04</span>
          <span className="hidden md:inline text-cyan-400/80">Chandigarh Police Hackathon 2026</span>
        </div>
      </footer>

      {/* Global Command+K Search Modal */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-800 flex items-center gap-3">
              <Search className="w-5 h-5 text-cyan-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={globalSearchTerm}
                onChange={(e) => setGlobalSearchTerm(e.target.value)}
                placeholder="Search by wallet address, transaction hash, case title, or alert ID..."
                className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
              />
              <button
                onClick={() => setIsSearchOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-4 space-y-4">
              {!globalSearchTerm.trim() ? (
                <div className="space-y-3">
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Quick Suggestions</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        handleInvestigateWallet('0xA21F984B87d903C3f6d71b876E842189a42E891C');
                        setIsSearchOpen(false);
                      }}
                      className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 text-left text-xs transition-colors cursor-pointer"
                    >
                      <span className="font-bold text-rose-400 block truncate">Suspected Peel Hub (Alpha)</span>
                      <span className="font-mono text-[10px] text-slate-400 truncate block mt-0.5">0xA21F...891C (Risk: 91)</span>
                    </button>

                    <button
                      onClick={() => {
                        handleInvestigateWallet('0x9F4C3810237da8991209bca7165902194301131B');
                        setIsSearchOpen(false);
                      }}
                      className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 text-left text-xs transition-colors cursor-pointer"
                    >
                      <span className="font-bold text-purple-400 block truncate">Darknet / Mixer Conduit</span>
                      <span className="font-mono text-[10px] text-slate-400 truncate block mt-0.5">0x9F4C...131B (Risk: 96)</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {searchResults.wallets.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Wallets</p>
                      <div className="space-y-1">
                        {searchResults.wallets.map((w) => (
                          <div
                            key={w.wallet_id}
                            onClick={() => {
                              handleInvestigateWallet(w.address);
                              setIsSearchOpen(false);
                            }}
                            className="p-2.5 rounded-xl hover:bg-slate-800/80 transition-colors flex items-center justify-between cursor-pointer"
                          >
                            <div>
                              <p className="text-xs font-semibold text-slate-200">{w.label || w.wallet_id}</p>
                              <p className="text-[10px] font-mono text-cyan-400">{w.address}</p>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300">
                              Score: {w.risk_score}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.cases.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Investigation Cases</p>
                      <div className="space-y-1">
                        {searchResults.cases.map((c) => (
                          <div
                            key={c.case_id}
                            onClick={() => {
                              setActiveTab('cases');
                              setIsSearchOpen(false);
                            }}
                            className="p-2.5 rounded-xl hover:bg-slate-800/80 transition-colors flex items-center justify-between cursor-pointer"
                          >
                            <div>
                              <p className="text-xs font-semibold text-slate-200">{c.title}</p>
                              <p className="text-[10px] text-slate-400">{c.case_id} • Priority: {c.priority}</p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-500" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.transactions.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Transactions</p>
                      <div className="space-y-1">
                        {searchResults.transactions.map((tx) => (
                          <div
                            key={tx.transaction_id}
                            onClick={() => {
                              setInspectTransaction(tx);
                              setIsSearchOpen(false);
                            }}
                            className="p-2.5 rounded-xl hover:bg-slate-800/80 transition-colors flex items-center justify-between cursor-pointer"
                          >
                            <div>
                              <p className="text-xs font-mono text-cyan-300 truncate max-w-sm">{tx.hash}</p>
                              <p className="text-[10px] text-slate-400">{formatINR(tx.amount_inr)} • {tx.transaction_type}</p>
                            </div>
                            <span className="text-[10px] font-bold text-slate-300">{tx.risk_level}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.wallets.length === 0 && searchResults.cases.length === 0 && searchResults.transactions.length === 0 && (
                    <div className="p-8 text-center text-slate-500 text-xs">
                      No matching on-chain assets or dossiers found for "{globalSearchTerm}".
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* New Case Creation Modal */}
      {isNewCaseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500" />
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-cyan-400" />
                <h2 className="text-sm font-bold text-white tracking-tight">Open New Investigation Case</h2>
              </div>
              <button
                onClick={() => setIsNewCaseModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCaseSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Case Title / Operation Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newCaseData.title}
                  onChange={(e) => setNewCaseData({ ...newCaseData, title: e.target.value })}
                  placeholder="e.g. Operation Tricity Flow: Sector 17 Crypto Ponzi Ring"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Case Priority</label>
                  <select
                    value={newCaseData.priority}
                    onChange={(e) => setNewCaseData({ ...newCaseData, priority: e.target.value as any })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Critical">Critical Priority</option>
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Low">Low Priority</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Assigned Investigator</label>
                  <input
                    type="text"
                    disabled
                    value={`${investigatorName} (${investigatorBadge})`}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-400 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Primary Suspected Wallet Address
                </label>
                <input
                  type="text"
                  value={newCaseData.suspected_wallet}
                  onChange={(e) => setNewCaseData({ ...newCaseData, suspected_wallet: e.target.value })}
                  placeholder="0x..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-300 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  value={newCaseData.tags}
                  onChange={(e) => setNewCaseData({ ...newCaseData, tags: e.target.value })}
                  placeholder="Peel Chain, PMLA Section 3, Mixer Obfuscation"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Initial Forensic Intelligence Notes</label>
                <textarea
                  rows={3}
                  value={newCaseData.notes}
                  onChange={(e) => setNewCaseData({ ...newCaseData, notes: e.target.value })}
                  placeholder="Enter initial investigative observations, reported victim transactions, and target addresses..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsNewCaseModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold shadow-md transition-all cursor-pointer"
                >
                  Register Case Dossier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Fraud Detection Modal */}
      <AIFraudDetectionModal
        targetData={aiModalData}
        onClose={() => setAiModalData(null)}
        onAddFindingsToCase={(result) => {
          showToast('Findings Added', 'AI explanation appended to active case timeline.', 'success');
          setAiModalData(null);
        }}
      />

      {/* Transaction Details Modal */}
      <TransactionDetailsModal
        transaction={inspectTransaction}
        onClose={() => setInspectTransaction(null)}
        onTraceFunds={(addr) => {
          handleTraceFunds(addr);
          setInspectTransaction(null);
        }}
        onViewNetwork={(addr) => {
          handleTraceFunds(addr);
          setInspectTransaction(null);
        }}
        onCreateCase={(tx) => {
          setNewCaseData({
            title: `Case: Suspected Transaction ${tx.transaction_id}`,
            priority: tx.risk_level === 'CRITICAL' ? 'Critical' : 'High',
            suspected_wallet: tx.from_wallet,
            tags: `${tx.transaction_type}, Flagged Tx`,
            notes: `Initiated from transaction ${tx.hash}. Involves ${formatINR(tx.amount_inr)} (${tx.asset}).`
          });
          setInspectTransaction(null);
          setIsNewCaseModalOpen(true);
        }}
        onRunAIAnalysis={(tx) => {
          setInspectTransaction(null);
          handleTriggerAIScan(tx);
        }}
        onGenerateReport={(tx) => {
          setActiveTab('reports');
          setInspectTransaction(null);
        }}
      />

      {/* Global Toast Notification System */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
