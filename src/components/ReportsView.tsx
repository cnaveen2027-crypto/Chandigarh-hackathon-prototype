import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  Sparkles, 
  Shield, 
  CheckCircle2, 
  Clock, 
  Building, 
  Gavel, 
  AlertCircle, 
  Copy, 
  Check,
  Share2,
  Lock
} from 'lucide-react';
import { Case, Wallet } from '../types';
import { formatINR } from '../data/syntheticData';
import { generateCaseReportWithAI } from '../services/api';
import { exportCaseToPdf } from '../utils/exportCasePdf';

interface ReportsViewProps {
  cases: Case[];
  wallets: Wallet[];
  investigatorName: string;
  investigatorBadge: string;
  initialCaseId?: string;
  onShowToast?: (title: string, message?: string, type?: 'success' | 'warning' | 'info' | 'error') => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  cases,
  wallets,
  investigatorName,
  investigatorBadge,
  initialCaseId,
  onShowToast
}) => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(initialCaseId || cases[0]?.case_id || '');
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);
  const [aiReportData, setAiReportData] = useState<any>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const activeCase = cases.find(c => c.case_id === selectedCaseId) || cases[0];

  const handleGenerateAIReport = async () => {
    if (!activeCase) return;
    setIsGeneratingAI(true);
    try {
      const res = await generateCaseReportWithAI({
        caseData: activeCase,
        wallets: activeCase.wallets || activeCase.linked_wallets || [],
        transactions: activeCase.transactions || activeCase.linked_transactions || [],
        investigator: investigatorName
      });
      setAiReportData(res);
      if (onShowToast) {
        onShowToast('Report Synthesized', 'AI has generated forensic insights and statutory recommendations.', 'success');
      }
    } catch (err) {
      console.error(err);
      if (onShowToast) {
        onShowToast('Generation Error', 'Failed to generate AI report.', 'error');
      }
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!activeCase) return;

    exportCaseToPdf({
      caseData: activeCase,
      wallets,
      investigatorName,
      investigatorBadge,
      aiSummary: aiReportData ? {
        executive_summary: aiReportData.executive_summary,
        key_findings: aiReportData.key_findings,
        statutory_recommendations: aiReportData.statutory_recommendations
      } : undefined
    });

    if (onShowToast) {
      onShowToast('PDF Exported', `Official Case Dossier for ${activeCase.case_id} downloaded.`, 'success');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const timelineEvents = activeCase?.timeline || [];
  const linkedWallets = activeCase?.wallets || activeCase?.linked_wallets || (activeCase?.suspected_wallet ? [activeCase.suspected_wallet] : []);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-white tracking-tight">Legal & Court-Admissible Intelligence Reports</h1>
            <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 text-[10px] font-bold border border-cyan-500/30">
              SEC 65B CERTIFIED
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Automated intelligence dossiers formatted for Judicial Magistrate, FIU-IND, and Senior Officers.
          </p>
        </div>

        {/* Case Selector Dropdown & Actions */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={selectedCaseId}
            onChange={(e) => {
              setSelectedCaseId(e.target.value);
              setAiReportData(null);
            }}
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            {cases.map((c) => (
              <option key={c.case_id} value={c.case_id}>
                {c.case_id} — {c.title}
              </option>
            ))}
          </select>

          <button
            onClick={handleGenerateAIReport}
            disabled={isGeneratingAI}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-md shadow-cyan-950 transition-all cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isGeneratingAI ? 'Synthesizing...' : 'AI Enhance Report'}</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-950 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Official PDF</span>
          </button>

          <button
            onClick={handlePrint}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all cursor-pointer"
            title="Print Report"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Report Document View (Paper Style in Dark Theme) */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-8 space-y-8 print:bg-white print:text-black">
        {/* Document Header */}
        <div className="border-b-2 border-slate-800 pb-6 flex flex-col md:flex-row justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-cyan-400" />
              <h2 className="text-lg font-extrabold text-white tracking-tight">
                OFFICIAL FINANCIAL INTELLIGENCE DOSSIER
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-mono">
              Chandigarh Police Cyber Crime Cell | Inter-Agency Task Force
            </p>
          </div>

          <div className="text-right">
            <div className="inline-block px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 text-[10px] font-extrabold border border-amber-500/40 uppercase">
              DEMO / SYNTHETIC DATA — FOR HACKATHON PROTOTYPE
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1.5">
              Ref: <strong className="text-cyan-400">{activeCase.case_id}</strong> / {activeCase.fir_number || 'FIR-782/2026'}
            </p>
          </div>
        </div>

        {/* Case Metadata Table */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Case Subject</span>
            <p className="font-bold text-white mt-0.5">{activeCase.title}</p>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Investigating Officer</span>
            <p className="font-semibold text-slate-200 mt-0.5">{investigatorName} ({investigatorBadge})</p>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Assessed Priority & Status</span>
            <p className="font-bold text-rose-400 font-mono mt-0.5">{activeCase.priority.toUpperCase()} ({activeCase.status})</p>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Est. Seizure Target</span>
            <p className="font-bold text-emerald-400 font-mono mt-0.5">{formatINR(activeCase.estimated_seizure_inr || 187000000)}</p>
          </div>
        </div>

        {/* Section 1: Executive Summary */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <span>1. Executive Forensic Summary & Modus Operandi</span>
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed font-sans bg-slate-950/50 p-4 rounded-xl border border-slate-800/80">
            {aiReportData?.executive_summary || (
              `This intelligence dossier documents an on-chain blockchain forensic investigation into an automated peeling and multi-tier laundering scheme for Case ${activeCase.case_id}. Analysis of root address ${activeCase.suspected_wallet} revealed structured disbursements across linked wallet nodes totaling ${formatINR(activeCase.estimated_seizure_inr || 187000000)}. The inter-transaction interval of under 45 seconds points directly to programmatic execution designed to avoid FIU-IND Suspicious Transaction Report (STR) thresholds.`
            )}
          </p>
        </div>

        {/* Section 2: Key Findings */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <span>2. Key Investigative Findings & Anomaly Indicators</span>
          </h3>
          <div className="space-y-2">
            {(aiReportData?.key_findings || [
              `Target address ${activeCase.suspected_wallet} shows rapid multi-tier peel chain dispersal.`,
              'Short-window velocity (<45s) matches known automated crypto mule routing scripts.',
              'Interaction with high-risk mixer gateway detected across intermediate hops.',
              'Transaction amounts closely structured beneath customary fiat threshold limits.'
            ]).map((f: string, i: number) => (
              <div key={i} className="flex items-start gap-2 text-xs text-slate-300 p-2.5 rounded-lg bg-slate-950/40 border border-slate-800/60">
                <span className="text-cyan-400 shrink-0 font-bold">•</span>
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Registered Suspect & Linked Mule Wallets */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <span>3. Suspect & Mule Wallet Registry ({linkedWallets.length} Nodes)</span>
          </h3>
          <div className="space-y-1.5">
            {linkedWallets.map((addr, idx) => (
              <div key={addr} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-bold">#{idx + 1}</span>
                  <span className="text-cyan-300">{addr}</span>
                  {addr.toLowerCase() === activeCase.suspected_wallet.toLowerCase() && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 text-[9px] font-bold">PRIMARY TARGET</span>
                  )}
                </div>
                <span className="text-slate-400 text-[10px]">High Velocity Node</span>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Chronological Timeline */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>4. Chronological Evidence & Action Timeline ({timelineEvents.length} Entries)</span>
          </h3>
          <div className="space-y-2">
            {timelineEvents.map((item, idx) => (
              <div key={item.id || idx} className="p-3 rounded-xl bg-slate-950/50 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-cyan-400 font-bold">{item.timestamp || item.date}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[9px] uppercase font-semibold">
                      {item.type || 'case_update'}
                    </span>
                  </div>
                  <p className="font-bold text-white mt-1">{item.title}</p>
                  <p className="text-slate-400 text-[11px]">{item.description}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-500 italic block">Actor: {item.actor || investigatorName}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: Statutory Provisions & Evidence Certificate */}
        <div className="space-y-3 pt-4 border-t border-slate-800">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
            <Gavel className="w-4 h-4" />
            <span>5. Digital Evidence Certificate (Sec 65B IT Act / Sec 63 BSA 2023)</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-400 leading-relaxed font-serif italic">
            "I, {investigatorName}, Lead Investigator at Cyber Crime Cell, hereby state that the digital artifacts, blockchain hashes, and network flow paths represented herein were generated via authenticated RPC node calls and forensic heuristic algorithms during active official inquiry. The hashing integrity and cryptographic immutability of the underlying distributed ledger records have been preserved without alteration."
          </div>
        </div>

        {/* Signature Box */}
        <div className="pt-8 border-t border-slate-800 flex justify-between items-end text-xs text-slate-400">
          <div>
            <p className="font-semibold text-slate-300">Generated by CryptoFlow Intelligence</p>
            <p className="text-[10px] text-slate-500">Chandigarh Police Hackathon 2026 Evaluation Prototype</p>
          </div>

          <div className="text-right">
            <p className="font-bold text-slate-200 uppercase">{investigatorName}</p>
            <p className="text-[11px] text-slate-400">Badge ID: {investigatorBadge}</p>
            <p className="text-[10px] text-cyan-400 mt-1">Cryptographically Sealed</p>
          </div>
        </div>
      </div>
    </div>
  );
};
