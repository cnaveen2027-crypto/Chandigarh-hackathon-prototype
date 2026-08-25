import React, { useState } from 'react';
import { 
  FolderLock, 
  Plus, 
  Clock, 
  User, 
  ShieldAlert, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowUpRight, 
  Search, 
  Calendar, 
  Copy, 
  Check, 
  Trash2, 
  Share2, 
  Sparkles,
  Edit3,
  ExternalLink,
  Shield,
  Layers,
  Gavel,
  Tag,
  Hash,
  Download,
  AlertCircle,
  Activity,
  Send,
  X
} from 'lucide-react';
import { Case, CasePriority, CaseStatus, Wallet, Transaction, TimelineEvent } from '../types';
import { formatINR } from '../data/syntheticData';
import { exportCaseToPdf } from '../utils/exportCasePdf';

interface CaseManagementViewProps {
  cases: Case[];
  wallets?: Wallet[];
  transactions?: Transaction[];
  onSelectCase?: (c: Case) => void;
  onOpenCreateCaseModal: () => void;
  onUpdateCase: (updatedCase: Case) => void;
  onDeleteCase?: (caseId: string) => void;
  onInvestigateWallet: (address: string) => void;
  onTraceFunds?: (address: string) => void;
  onGenerateReportForCase: (c: Case) => void;
  onShowToast?: (title: string, message?: string, type?: 'success' | 'warning' | 'info' | 'error') => void;
}

export const CaseManagementView: React.FC<CaseManagementViewProps> = ({
  cases,
  wallets = [],
  transactions = [],
  onSelectCase,
  onOpenCreateCaseModal,
  onUpdateCase,
  onDeleteCase,
  onInvestigateWallet,
  onTraceFunds,
  onGenerateReportForCase,
  onShowToast
}) => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(cases[0]?.case_id || '');
  const [statusFilter, setStatusFilter] = useState<'ALL' | CaseStatus>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | CasePriority>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Active Dossier Sub-tab: 'overview' | 'wallets' | 'timeline' | 'evidence' | 'notices'
  const [activeDossierTab, setActiveDossierTab] = useState<'overview' | 'wallets' | 'timeline' | 'evidence' | 'notices'>('overview');

  // Input states
  const [newNoteInput, setNewNoteInput] = useState('');
  const [newWalletInput, setNewWalletInput] = useState('');
  const [newTxInput, setNewTxInput] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [showAddTag, setShowAddTag] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Timeline Event Form
  const [showAddTimeline, setShowAddTimeline] = useState(false);
  const [newTimelineEvent, setNewTimelineEvent] = useState<{
    title: string;
    desc: string;
    type: 'alert' | 'analysis' | 'case_update' | 'action' | 'evidence';
  }>({
    title: '',
    desc: '',
    type: 'case_update'
  });

  // Edit Case Modal
  const [isEditingCase, setIsEditingCase] = useState(false);
  const [editFormData, setEditFormData] = useState<{
    title: string;
    fir_number: string;
    priority: CasePriority;
    status: CaseStatus;
    estimated_seizure_inr: number;
    notes: string;
  }>({
    title: '',
    fir_number: '',
    priority: 'High',
    status: 'Open',
    estimated_seizure_inr: 0,
    notes: ''
  });

  // Ensure an active case is always selected safely
  const activeCase = cases.find(c => c.case_id === selectedCaseId) || cases[0] || null;

  // Filtered cases list
  const filteredCases = cases.filter(c => {
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || c.priority === priorityFilter;
    
    if (!matchesStatus || !matchesPriority) return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.case_id.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.suspected_wallet.toLowerCase().includes(q) ||
      (c.fir_number && c.fir_number.toLowerCase().includes(q)) ||
      (c.investigator && c.investigator.toLowerCase().includes(q)) ||
      (c.tags && c.tags.some(t => t.toLowerCase().includes(q)))
    );
  });

  // Helper copy function
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    if (onShowToast) {
      onShowToast('Copied to Clipboard', `${label}: ${text.substring(0, 20)}...`, 'info');
    }
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Safe data accessors
  const linkedWallets: string[] = activeCase
    ? (activeCase.wallets || activeCase.linked_wallets || (activeCase.suspected_wallet ? [activeCase.suspected_wallet] : []))
    : [];

  const linkedTransactions: string[] = activeCase
    ? (activeCase.transactions || activeCase.linked_transactions || [])
    : [];

  const timelineEvents: TimelineEvent[] = activeCase
    ? (activeCase.timeline || [])
    : [];

  const evidenceNotes: string[] = activeCase
    ? (activeCase.evidence_notes || (activeCase.notes ? [activeCase.notes] : []))
    : [];

  const caseTags: string[] = activeCase
    ? (activeCase.tags || [])
    : [];

  // Handlers for updating active case
  const handleStatusChange = (newStatus: CaseStatus) => {
    if (!activeCase) return;
    const updated: Case = {
      ...activeCase,
      status: newStatus,
      updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      timeline: [
        ...timelineEvents,
        {
          id: `TL-${Date.now()}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          title: `Status Changed to ${newStatus}`,
          description: `Investigator transitioned case status to ${newStatus}.`,
          actor: activeCase.investigator,
          type: 'case_update'
        }
      ]
    };
    onUpdateCase(updated);
    if (onShowToast) {
      onShowToast('Status Updated', `Case ${activeCase.case_id} is now ${newStatus}.`, 'success');
    }
  };

  const handleAddNote = () => {
    if (!newNoteInput.trim() || !activeCase) return;
    const timeString = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateString = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const formattedNote = `[${dateString} ${timeString}] ${newNoteInput.trim()}`;
    
    const updated: Case = {
      ...activeCase,
      evidence_notes: [...evidenceNotes, formattedNote],
      notes: activeCase.notes ? `${activeCase.notes}\n\n${formattedNote}` : formattedNote,
      updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    
    onUpdateCase(updated);
    setNewNoteInput('');
    if (onShowToast) {
      onShowToast('Note Appended', 'Forensic note added to case dossier.', 'success');
    }
  };

  const handleDeleteNote = (index: number) => {
    if (!activeCase) return;
    const updatedNotes = evidenceNotes.filter((_, idx) => idx !== index);
    const updated: Case = {
      ...activeCase,
      evidence_notes: updatedNotes,
      updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    onUpdateCase(updated);
    if (onShowToast) {
      onShowToast('Note Removed', 'Evidence note deleted.', 'info');
    }
  };

  const handleAddTimeline = () => {
    if (!newTimelineEvent.title.trim() || !activeCase) return;
    const timeNow = new Date().toISOString().replace('T', ' ').substring(0, 19);
    
    const updated: Case = {
      ...activeCase,
      timeline: [
        ...timelineEvents,
        {
          id: `TL-${Date.now()}`,
          timestamp: timeNow,
          date: timeNow,
          title: newTimelineEvent.title.trim(),
          description: newTimelineEvent.desc.trim() || 'Official investigative action recorded.',
          actor: activeCase.investigator,
          type: newTimelineEvent.type
        }
      ],
      updated_at: timeNow
    };
    
    onUpdateCase(updated);
    setNewTimelineEvent({ title: '', desc: '', type: 'case_update' });
    setShowAddTimeline(false);
    if (onShowToast) {
      onShowToast('Event Logged', 'Timeline updated with new forensic milestone.', 'success');
    }
  };

  const handleAddWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWalletInput.trim() || !activeCase) return;
    const cleanAddr = newWalletInput.trim();
    
    if (linkedWallets.includes(cleanAddr)) {
      if (onShowToast) {
        onShowToast('Already Linked', 'This wallet address is already part of this case.', 'warning');
      }
      return;
    }

    const updatedWallets = [...linkedWallets, cleanAddr];
    const updated: Case = {
      ...activeCase,
      wallets: updatedWallets,
      linked_wallets: updatedWallets,
      updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      timeline: [
        ...timelineEvents,
        {
          id: `TL-${Date.now()}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          title: 'Linked Suspect Address Added',
          description: `Associated wallet ${cleanAddr} with active case dossier.`,
          actor: activeCase.investigator,
          type: 'evidence'
        }
      ]
    };

    onUpdateCase(updated);
    setNewWalletInput('');
    if (onShowToast) {
      onShowToast('Wallet Linked', `Address ${cleanAddr.substring(0, 10)}... linked to case.`, 'success');
    }
  };

  const handleRemoveWallet = (addrToRemove: string) => {
    if (!activeCase) return;
    if (addrToRemove === activeCase.suspected_wallet && linkedWallets.length === 1) {
      if (onShowToast) {
        onShowToast('Cannot Remove Primary', 'Case must have at least one primary suspect wallet.', 'warning');
      }
      return;
    }

    const updatedWallets = linkedWallets.filter(w => w !== addrToRemove);
    const updated: Case = {
      ...activeCase,
      wallets: updatedWallets,
      linked_wallets: updatedWallets,
      suspected_wallet: addrToRemove === activeCase.suspected_wallet ? (updatedWallets[0] || '') : activeCase.suspected_wallet,
      updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };

    onUpdateCase(updated);
    if (onShowToast) {
      onShowToast('Wallet Unlinked', `Address ${addrToRemove.substring(0, 10)}... removed.`, 'info');
    }
  };

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTxInput.trim() || !activeCase) return;
    const cleanHash = newTxInput.trim();

    if (linkedTransactions.includes(cleanHash)) {
      if (onShowToast) {
        onShowToast('Already Linked', 'This transaction hash is already tagged in this case.', 'warning');
      }
      return;
    }

    const updatedTxs = [...linkedTransactions, cleanHash];
    const updated: Case = {
      ...activeCase,
      transactions: updatedTxs,
      linked_transactions: updatedTxs,
      updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      timeline: [
        ...timelineEvents,
        {
          id: `TL-${Date.now()}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          title: 'Flagged Transaction Hash Attached',
          description: `Appended hash ${cleanHash.substring(0, 16)}... as evidentiary item.`,
          actor: activeCase.investigator,
          type: 'evidence'
        }
      ]
    };

    onUpdateCase(updated);
    setNewTxInput('');
    if (onShowToast) {
      onShowToast('Transaction Linked', `Hash ${cleanHash.substring(0, 12)}... added to dossier.`, 'success');
    }
  };

  const handleAddTag = () => {
    if (!newTagInput.trim() || !activeCase) return;
    const tag = newTagInput.trim();
    if (caseTags.includes(tag)) return;

    const updatedTags = [...caseTags, tag];
    const updated: Case = {
      ...activeCase,
      tags: updatedTags,
      updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    onUpdateCase(updated);
    setNewTagInput('');
    setShowAddTag(false);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (!activeCase) return;
    const updatedTags = caseTags.filter(t => t !== tagToRemove);
    const updated: Case = {
      ...activeCase,
      tags: updatedTags,
      updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    onUpdateCase(updated);
  };

  const openEditModal = () => {
    if (!activeCase) return;
    setEditFormData({
      title: activeCase.title,
      fir_number: activeCase.fir_number || 'FIR-782/2026',
      priority: activeCase.priority,
      status: activeCase.status,
      estimated_seizure_inr: activeCase.estimated_seizure_inr || 187000000,
      notes: activeCase.notes || ''
    });
    setIsEditingCase(true);
  };

  const handleSaveEditCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase) return;

    const updated: Case = {
      ...activeCase,
      title: editFormData.title.trim() || activeCase.title,
      fir_number: editFormData.fir_number.trim() || 'FIR-782/2026',
      priority: editFormData.priority,
      status: editFormData.status,
      estimated_seizure_inr: editFormData.estimated_seizure_inr,
      notes: editFormData.notes,
      updated_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };

    onUpdateCase(updated);
    setIsEditingCase(false);
    if (onShowToast) {
      onShowToast('Case Saved', `Case ${activeCase.case_id} parameters updated.`, 'success');
    }
  };

  const handleDownloadPdf = () => {
    if (!activeCase) return;

    exportCaseToPdf({
      caseData: activeCase,
      wallets,
      transactions,
      investigatorName: activeCase.investigator,
      investigatorBadge: activeCase.investigator_badge
    });

    if (onShowToast) {
      onShowToast('PDF Exported', `Official Case Dossier for ${activeCase.case_id} downloaded.`, 'success');
    }
  };

  // Find wallet metadata helper
  const getWalletMeta = (addr: string) => {
    return wallets.find(w => w.address.toLowerCase() === addr.toLowerCase());
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-base font-bold text-white tracking-tight">Case Dossier & Evidence Management</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/80 text-cyan-400 text-[10px] font-bold border border-cyan-500/30">
              {cases.length} REGISTERED FILES
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 text-[10px] font-bold border border-emerald-500/30 hidden sm:inline">
              SEC 91 CrPC COMPLIANT
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Maintain judicial evidence trails, suspect wallet clusters, chronologies, and statutory notice drafts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={onOpenCreateCaseModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-md shadow-cyan-950 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Open New Case</span>
          </button>
        </div>
      </div>

      {/* Main Layout: Left Cases List, Right Selected Case Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 4 Cols: Cases Filter & List */}
        <div className="lg:col-span-4 space-y-3">
          {/* Search & Filter Controls */}
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2.5 shadow-lg">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search cases by ID, title, wallet..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Dropdowns */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="w-full px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Open">Open</option>
                  <option value="Under Investigation">Under Investigation</option>
                  <option value="Escalated">Escalated</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Priority</label>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value as any)}
                  className="w-full px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="ALL">All Priorities</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Cases List */}
          <div className="space-y-2.5 max-h-[750px] overflow-y-auto pr-1">
            {filteredCases.length === 0 ? (
              <div className="p-8 text-center bg-slate-900/60 border border-slate-800 rounded-2xl text-xs text-slate-500">
                <FolderLock className="w-8 h-8 mx-auto text-slate-600 mb-2 opacity-50" />
                <p>No investigation cases match the selected filter criteria.</p>
              </div>
            ) : (
              filteredCases.map((c) => {
                const isSelected = activeCase?.case_id === c.case_id;
                const isCritical = c.priority === 'Critical';
                const isHigh = c.priority === 'High';
                const cWallets = c.wallets || c.linked_wallets || [c.suspected_wallet];
                const cTimeline = c.timeline || [];

                return (
                  <div
                    key={c.case_id}
                    onClick={() => {
                      setSelectedCaseId(c.case_id);
                      if (onSelectCase) onSelectCase(c);
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                      isSelected
                        ? 'bg-slate-900 border-cyan-500/60 shadow-xl shadow-cyan-950/40 ring-1 ring-cyan-500/40'
                        : 'bg-slate-900/70 hover:bg-slate-900 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {/* Active Accent Bar */}
                    {isSelected && (
                      <div className="absolute top-0 left-0 bottom-0 w-1 bg-gradient-to-b from-cyan-400 to-blue-600" />
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-cyan-400 font-bold">{c.case_id}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        isCritical ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                        isHigh ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                        'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      }`}>
                        {c.priority}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-white mt-1.5 line-clamp-1 group-hover:text-cyan-300 transition-colors">
                      {c.title}
                    </h3>
                    
                    <p className="text-[10px] text-slate-400 font-mono truncate mt-1 flex items-center gap-1.5">
                      <span className="text-slate-500">Target:</span>
                      <span className="text-slate-300">{c.suspected_wallet.substring(0, 10)}...{c.suspected_wallet.substring(c.suspected_wallet.length - 6)}</span>
                    </p>

                    <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-800/80 text-[10px] text-slate-400">
                      <div className="flex items-center gap-2">
                        <span className="font-mono bg-slate-950 px-1.5 py-0.5 rounded text-slate-400 border border-slate-800">
                          {cWallets.length} Wallets
                        </span>
                        <span className="font-mono bg-slate-950 px-1.5 py-0.5 rounded text-slate-400 border border-slate-800">
                          {cTimeline.length} Logs
                        </span>
                      </div>
                      <span className={`font-semibold px-2 py-0.5 rounded text-[10px] ${
                        c.status === 'Open' ? 'text-amber-400 bg-amber-500/10' :
                        c.status === 'Under Investigation' ? 'text-cyan-400 bg-cyan-500/10' :
                        c.status === 'Escalated' ? 'text-rose-400 bg-rose-500/10' :
                        'text-emerald-400 bg-emerald-500/10'
                      }`}>
                        {c.status}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right 8 Cols: Selected Case Dossier */}
        {activeCase ? (
          <div className="lg:col-span-8 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-6">
            {/* Header & Main Actions */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800 pb-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
                    {activeCase.case_id}
                  </span>
                  <button
                    onClick={() => handleCopy(activeCase.case_id, 'Case ID')}
                    className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                    title="Copy Case ID"
                  >
                    {copiedText === activeCase.case_id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>

                  <span className="px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px] font-semibold border border-slate-700">
                    FIR: {activeCase.fir_number || 'FIR-782/2026'}
                  </span>

                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                    activeCase.priority === 'Critical' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                    activeCase.priority === 'High' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                    'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  }`}>
                    {activeCase.priority} Priority
                  </span>
                </div>

                <h2 className="text-lg font-bold text-white tracking-tight">{activeCase.title}</h2>
                <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
                  {activeCase.notes || activeCase.description || 'Active cyber crime investigation dossier.'}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-wrap shrink-0">
                <button
                  onClick={handleDownloadPdf}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all cursor-pointer"
                  title="Download Formatted Case Dossier PDF for Law Enforcement Documentation"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Export PDF</span>
                </button>

                <button
                  onClick={openEditModal}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all cursor-pointer"
                  title="Edit Case Details"
                >
                  <Edit3 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Edit File</span>
                </button>

                <button
                  onClick={() => onGenerateReportForCase(activeCase)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-md shadow-cyan-950 transition-all cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Generate Report</span>
                </button>
              </div>
            </div>

            {/* Key Dossier Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Lead Investigator</span>
                <p className="text-xs font-semibold text-white mt-1 truncate">{activeCase.investigator}</p>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">{activeCase.investigator_badge || 'CHD-POL-7714'}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Case Status</span>
                <select
                  value={activeCase.status}
                  onChange={(e) => handleStatusChange(e.target.value as CaseStatus)}
                  className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-cyan-300 font-semibold cursor-pointer focus:outline-none focus:border-cyan-500"
                >
                  <option value="Open">Open</option>
                  <option value="Under Investigation">Under Investigation</option>
                  <option value="Escalated">Escalated</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Registered Date</span>
                <p className="text-xs font-mono text-slate-300 mt-1">{activeCase.created_at || '2026-08-20'}</p>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">Updated: {activeCase.updated_at?.substring(11, 16) || '11:30'}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Est. Seizure Target</span>
                <p className="text-xs font-mono font-bold text-emerald-400 mt-1">
                  {formatINR(activeCase.estimated_seizure_inr || 187000000)}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">PMLA Section 5</p>
              </div>
            </div>

            {/* Tags Bar */}
            <div className="flex items-center gap-1.5 flex-wrap p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <span className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-1 mr-1">
                <Tag className="w-3 h-3 text-cyan-400" />
                Tags:
              </span>
              {caseTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-slate-300 border border-slate-700 text-[11px]"
                >
                  <span>{tag}</span>
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-rose-400 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}

              {showAddTag ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    autoFocus
                    placeholder="New Tag..."
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                    className="px-2 py-0.5 rounded bg-slate-900 border border-cyan-500/50 text-[11px] text-white focus:outline-none"
                  />
                  <button
                    onClick={handleAddTag}
                    className="p-1 rounded bg-cyan-600 text-white hover:bg-cyan-500"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => setShowAddTag(false)}
                    className="p-1 rounded hover:bg-slate-800 text-slate-400"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowAddTag(true)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/30 text-[10px] font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Tag</span>
                </button>
              )}
            </div>

            {/* Dossier Section Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs">
              <button
                onClick={() => setActiveDossierTab('overview')}
                className={`px-3.5 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer shrink-0 ${
                  activeDossierTab === 'overview'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                Suspect & Linked Wallets ({linkedWallets.length})
              </button>

              <button
                onClick={() => setActiveDossierTab('timeline')}
                className={`px-3.5 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  activeDossierTab === 'timeline'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Timeline & Actions ({timelineEvents.length})</span>
              </button>

              <button
                onClick={() => setActiveDossierTab('evidence')}
                className={`px-3.5 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  activeDossierTab === 'evidence'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Investigator Notes ({evidenceNotes.length})</span>
              </button>

              <button
                onClick={() => setActiveDossierTab('notices')}
                className={`px-3.5 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  activeDossierTab === 'notices'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Gavel className="w-3.5 h-3.5" />
                <span>Section 91 Notice Draft</span>
              </button>
            </div>

            {/* TAB 1: Suspect & Linked Wallets */}
            {activeDossierTab === 'overview' && (
              <div className="space-y-4">
                {/* Primary Suspect Card */}
                <div className="p-4 rounded-xl bg-slate-950 border border-rose-500/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                      <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">
                        Primary Suspect Accumulator
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                      TARGET ZERO
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-slate-900/90 border border-slate-800">
                    <div className="space-y-0.5">
                      <span className="font-mono text-xs font-bold text-cyan-300 break-all">
                        {activeCase.suspected_wallet}
                      </span>
                      <p className="text-[11px] text-slate-400">
                        {getWalletMeta(activeCase.suspected_wallet)?.label || 'High Velocity Layering Node'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleCopy(activeCase.suspected_wallet, 'Target Address')}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        {copiedText === activeCase.suspected_wallet ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>Copy</span>
                      </button>

                      <button
                        onClick={() => onInvestigateWallet(activeCase.suspected_wallet)}
                        className="px-2.5 py-1 rounded bg-cyan-950 hover:bg-cyan-900 text-cyan-400 border border-cyan-500/40 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowUpRight className="w-3 h-3" />
                        <span>Audit Profile</span>
                      </button>

                      {onTraceFunds && (
                        <button
                          onClick={() => onTraceFunds(activeCase.suspected_wallet)}
                          className="px-2.5 py-1 rounded bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-500/40 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Activity className="w-3 h-3" />
                          <span>Trace Graph</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Linked Wallets List */}
                <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Connected Layering & Mule Wallets ({linkedWallets.length})
                    </span>
                  </div>

                  <div className="space-y-2">
                    {linkedWallets.map((addr, idx) => {
                      const meta = getWalletMeta(addr);
                      const isPrimary = addr === activeCase.suspected_wallet;
                      return (
                        <div
                          key={addr}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs hover:border-slate-700 transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-slate-500 font-bold w-5">#{idx + 1}</span>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs text-slate-200">{addr}</span>
                                {isPrimary && (
                                  <span className="px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 text-[9px] font-bold">
                                    PRIMARY
                                  </span>
                                )}
                              </div>
                              {meta && (
                                <p className="text-[10px] text-slate-400 mt-0.5">
                                  {meta.label || meta.entity_type} • Risk: <span className="font-bold text-rose-400">{meta.risk_score}/100</span>
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 self-end sm:self-auto">
                            <button
                              onClick={() => handleCopy(addr, 'Wallet')}
                              className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                              title="Copy"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => onInvestigateWallet(addr)}
                              className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30 text-[10px] font-semibold hover:bg-cyan-900 cursor-pointer"
                            >
                              Audit
                            </button>
                            {onTraceFunds && (
                              <button
                                onClick={() => onTraceFunds(addr)}
                                className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30 text-[10px] font-semibold hover:bg-indigo-900 cursor-pointer"
                              >
                                Trace
                              </button>
                            )}
                            {!isPrimary && (
                              <button
                                onClick={() => handleRemoveWallet(addr)}
                                className="p-1 rounded hover:bg-rose-950 text-slate-500 hover:text-rose-400"
                                title="Unlink Wallet"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Add Wallet Form */}
                  <form onSubmit={handleAddWallet} className="flex gap-2 pt-2 border-t border-slate-800">
                    <input
                      type="text"
                      placeholder="Add connected wallet address (0x...)"
                      value={newWalletInput}
                      onChange={(e) => setNewWalletInput(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-300 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Link Address
                    </button>
                  </form>
                </div>

                {/* Linked Transactions List */}
                <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
                  <span className="text-xs font-bold text-white uppercase tracking-wider block">
                    Evidentiary On-Chain Transactions ({linkedTransactions.length})
                  </span>

                  {linkedTransactions.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">No specific transaction hashes manually tagged yet.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {linkedTransactions.map((hash) => (
                        <div key={hash} className="flex items-center justify-between p-2 rounded-lg bg-slate-900/70 border border-slate-800 text-xs font-mono">
                          <span className="text-slate-300 truncate max-w-md">{hash}</span>
                          <button
                            onClick={() => handleCopy(hash, 'Tx Hash')}
                            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Tx Hash Form */}
                  <form onSubmit={handleAddTransaction} className="flex gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Attach transaction hash (0x...)"
                      value={newTxInput}
                      onChange={(e) => setNewTxInput(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      Attach Tx
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 2: Chronological Timeline & Actions */}
            {activeDossierTab === 'timeline' && (
              <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Chronological Evidence & Action Timeline
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleDownloadPdf}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      title="Export Case Details & Timeline to PDF"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Export Timeline PDF</span>
                    </button>

                    <button
                      onClick={() => setShowAddTimeline(!showAddTimeline)}
                      className="px-3 py-1.5 rounded-xl bg-cyan-950 text-cyan-400 hover:bg-cyan-900 border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Log Investigative Action</span>
                    </button>
                  </div>
                </div>

                {/* Add Event Form Modal/Drawer */}
                {showAddTimeline && (
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-cyan-400">Add Milestone / Event Log</span>
                      <button onClick={() => setShowAddTimeline(false)} className="text-slate-500 hover:text-white">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Event Type</label>
                        <select
                          value={newTimelineEvent.type}
                          onChange={(e) => setNewTimelineEvent({ ...newTimelineEvent, type: e.target.value as any })}
                          className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                        >
                          <option value="case_update">Case Update / Notice</option>
                          <option value="action">Court / Police Action</option>
                          <option value="evidence">Digital Evidence Attached</option>
                          <option value="analysis">Forensic Analysis</option>
                          <option value="alert">Intelligence Alert</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Event Title</label>
                        <input
                          type="text"
                          placeholder="e.g. Bank freeze order served under Sec 102"
                          value={newTimelineEvent.title}
                          onChange={(e) => setNewTimelineEvent({ ...newTimelineEvent, title: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Description / Evidentiary Reference</label>
                      <textarea
                        rows={2}
                        placeholder="Provide details, official dispatch numbers, or officer notes..."
                        value={newTimelineEvent.desc}
                        onChange={(e) => setNewTimelineEvent({ ...newTimelineEvent, desc: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 resize-none"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setShowAddTimeline(false)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-400 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleAddTimeline}
                        className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white cursor-pointer"
                      >
                        Save Event to Timeline
                      </button>
                    </div>
                  </div>
                )}

                {/* Timeline Events List */}
                <div className="space-y-4 relative pl-6 border-l-2 border-slate-800 ml-2 pt-2">
                  {timelineEvents.map((tm) => {
                    const eventTypeColor = 
                      tm.type === 'alert' ? 'bg-rose-500' :
                      tm.type === 'action' ? 'bg-emerald-500' :
                      tm.type === 'evidence' ? 'bg-purple-500' :
                      tm.type === 'analysis' ? 'bg-cyan-500' : 'bg-amber-500';

                    return (
                      <div key={tm.id} className="relative group">
                        {/* Dot indicator */}
                        <span className={`absolute -left-[31px] top-1 w-3 h-3 rounded-full ${eventTypeColor} border-2 border-slate-950 shadow-md`} />

                        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/90 group-hover:border-slate-700 transition-colors">
                          <div className="flex items-baseline justify-between gap-2 flex-wrap">
                            <h4 className="text-xs font-bold text-white flex items-center gap-2">
                              <span>{tm.title}</span>
                              <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 font-normal">
                                {tm.type || 'Log'}
                              </span>
                            </h4>
                            <span className="text-[10px] font-mono text-slate-500">
                              {tm.timestamp || tm.date || 'Recent'}
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{tm.description}</p>
                          <p className="text-[10px] text-cyan-400/80 font-mono mt-1">Logged by: {tm.actor || activeCase.investigator}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: Investigator Evidence Notes */}
            {activeDossierTab === 'evidence' && (
              <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Investigator Forensic Observation Notes
                    </span>
                  </div>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {evidenceNotes.length === 0 ? (
                    <p className="text-xs text-slate-500 italic p-4 text-center">No notes recorded yet. Type below to add your first note.</p>
                  ) : (
                    evidenceNotes.map((note, idx) => (
                      <div
                        key={idx}
                        className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-200 leading-relaxed group"
                      >
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-mono text-cyan-400 block font-bold">NOTE #{idx + 1}</span>
                          <p>{note}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteNote(idx)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 transition-opacity cursor-pointer"
                          title="Delete note"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Note Input */}
                <div className="flex gap-2 pt-2 border-t border-slate-800">
                  <input
                    type="text"
                    value={newNoteInput}
                    onChange={(e) => setNewNoteInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                    placeholder="Type new forensic observation or case progress note..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    onClick={handleAddNote}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Add Note</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 4: Section 91 Notice Draft */}
            {activeDossierTab === 'notices' && (
              <div className="p-5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Gavel className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Section 91 CrPC Summons & Freeze Requisition Notice
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      const noticeText = `OFFICE OF THE SUPERINTENDENT OF POLICE (CYBER CRIME)\nCHANDIGARH POLICE HEADQUARTERS, SECTOR 9, CHANDIGARH\n\nNOTICE UNDER SECTION 91 OF CODE OF CRIMINAL PROCEDURE, 1973\n\nTo: Compliance Officer / Nodal Officer, Registered Virtual Digital Asset Service Provider\nCase File: ${activeCase.case_id} | FIR No: ${activeCase.fir_number || 'FIR-782/2026'}\nSubject: ${activeCase.title}\n\n1. Target Addresses Under Inquiry:\n${linkedWallets.map(w => `• ${w}`).join('\n')}\n\n2. Mandatory Information Required within 24 Hours:\n- Complete KYC / AML documents (Aadhaar, PAN, Passport, IP Logs)\n- Bank account details linked to fiat deposit/withdrawal rails\n- Counterparty transaction ledger with cryptographic proofs\n\nOfficer: ${activeCase.investigator}\nBadge: ${activeCase.investigator_badge || 'CHD-POL-7714'}`;
                      handleCopy(noticeText, 'Section 91 Notice');
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold hover:bg-amber-500/30 transition-all cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Full Legal Summons</span>
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 font-mono space-y-3 leading-relaxed">
                  <div className="text-center border-b border-slate-800 pb-2">
                    <p className="font-bold text-white">OFFICE OF THE SUPERINTENDENT OF POLICE (CYBER CRIME)</p>
                    <p className="text-[10px] text-slate-400">CHANDIGARH POLICE HEADQUARTERS, SECTOR 9, CHANDIGARH</p>
                    <p className="text-amber-400 font-bold mt-1">NOTICE UNDER SECTION 91 CrPC (REQUISITION OF DIGITAL EVIDENCE)</p>
                  </div>

                  <p><strong>To:</strong> Nodal Officer (Compliance), FIU-IND Registered VDA Exchange Entity</p>
                  <p><strong>Ref:</strong> Case File {activeCase.case_id} (FIR No: {activeCase.fir_number || 'FIR-782/2026'})</p>
                  <p><strong>Subject:</strong> Urgent freeze and KYC submission for suspected mule wallet {activeCase.suspected_wallet}</p>

                  <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
                    <p className="text-[11px] text-cyan-300">
                      Pursuant to on-chain tracking in FIR No. {activeCase.fir_number || 'FIR-782/2026'}, the following cryptocurrency addresses have been traced to multi-tier layering of proceeds of crime:
                    </p>
                    <ul className="list-disc pl-5 mt-1 space-y-0.5 text-[10px] text-slate-400">
                      {linkedWallets.map(w => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-[11px]">
                    You are hereby directed to provide verified KYC identity records, bank account identifiers, and linked login IP history within 24 hours under Section 91 CrPC read with Section 69 Information Technology Act.
                  </p>

                  <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-400">
                    <span>Investigating Officer: <strong>{activeCase.investigator}</strong></span>
                    <span>Badge: <strong>{activeCase.investigator_badge || 'CHD-POL-7714'}</strong></span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="lg:col-span-8 p-12 text-center text-slate-400 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col items-center justify-center space-y-3">
            <FolderLock className="w-12 h-12 text-slate-600" />
            <h3 className="text-sm font-bold text-white">No Case Selected</h3>
            <p className="text-xs max-w-sm">Select a case from the list on the left or click "+ Open New Case" to register a new cyber crime file.</p>
            <button
              onClick={onOpenCreateCaseModal}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer"
            >
              + Create Case
            </button>
          </div>
        )}
      </div>

      {/* Edit Case Modal */}
      {isEditingCase && activeCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Edit Case File {activeCase.case_id}</h3>
              </div>
              <button onClick={() => setIsEditingCase(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditCase} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Case Title</label>
                <input
                  type="text"
                  required
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">FIR Number</label>
                  <input
                    type="text"
                    value={editFormData.fir_number}
                    onChange={(e) => setEditFormData({ ...editFormData, fir_number: e.target.value })}
                    placeholder="FIR-782/2026"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Priority</label>
                  <select
                    value={editFormData.priority}
                    onChange={(e) => setEditFormData({ ...editFormData, priority: e.target.value as CasePriority })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Status</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as CaseStatus })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Open">Open</option>
                    <option value="Under Investigation">Under Investigation</option>
                    <option value="Escalated">Escalated</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Est. Seizure (₹ INR)</label>
                  <input
                    type="number"
                    value={editFormData.estimated_seizure_inr}
                    onChange={(e) => setEditFormData({ ...editFormData, estimated_seizure_inr: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Investigation Notes</label>
                <textarea
                  rows={4}
                  value={editFormData.notes}
                  onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditingCase(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
