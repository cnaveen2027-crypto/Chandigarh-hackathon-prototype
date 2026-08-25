import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Copy, 
  Check, 
  ShieldAlert, 
  Share2, 
  FolderPlus, 
  FileText, 
  Sparkles, 
  ArrowRight, 
  Calendar, 
  IndianRupee, 
  ExternalLink,
  Layers,
  Network,
  Info
} from 'lucide-react';
import { Transaction, RiskLevel } from '../types';
import { formatINR, formatCrypto } from '../data/syntheticData';

interface TransactionDetailsModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onTraceFunds: (walletAddress: string) => void;
  onViewNetwork: (walletAddress: string) => void;
  onCreateCase: (tx: Transaction) => void;
  onRunAIAnalysis: (tx: Transaction) => void;
  onGenerateReport: (tx: Transaction) => void;
}

export const TransactionDetailsModal: React.FC<TransactionDetailsModalProps> = ({
  transaction,
  onClose,
  onTraceFunds,
  onViewNetwork,
  onCreateCase,
  onRunAIAnalysis,
  onGenerateReport
}) => {
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedFrom, setCopiedFrom] = useState(false);
  const [copiedTo, setCopiedTo] = useState(false);

  if (!transaction) return null;

  const copyToClipboard = (text: string, type: 'hash' | 'from' | 'to') => {
    navigator.clipboard.writeText(text);
    if (type === 'hash') { setCopiedHash(true); setTimeout(() => setCopiedHash(false), 1500); }
    if (type === 'from') { setCopiedFrom(true); setTimeout(() => setCopiedFrom(false), 1500); }
    if (type === 'to') { setCopiedTo(true); setTimeout(() => setCopiedTo(false), 1500); }
  };

  const isHighRisk = transaction.risk_score >= 71;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl shadow-black/80 overflow-hidden my-8"
        >
          {/* Top highlight gradient */}
          <div className="h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500" />

          {/* Modal Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white tracking-tight">Transaction Forensic Overview</h2>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  isHighRisk ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}>
                  {transaction.risk_level} RISK
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">ID: {transaction.transaction_id}</p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Transaction Hash Box */}
            <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Transaction Hash</span>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-cyan-300 break-all">{transaction.hash}</span>
                <button
                  onClick={() => copyToClipboard(transaction.hash, 'hash')}
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors shrink-0 cursor-pointer"
                  title="Copy Hash"
                >
                  {copiedHash ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* From -> To Flow Box */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Sender Address (From)</span>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-slate-200 truncate">{transaction.from_wallet}</span>
                  <button
                    onClick={() => copyToClipboard(transaction.from_wallet, 'from')}
                    className="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer"
                  >
                    {copiedFrom ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Recipient Address (To)</span>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-slate-200 truncate">{transaction.to_wallet}</span>
                  <button
                    onClick={() => copyToClipboard(transaction.to_wallet, 'to')}
                    className="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer"
                  >
                    {copiedTo ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Numerical Values Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <span className="text-[11px] text-slate-400 block">Amount (Crypto)</span>
                <p className="text-sm font-bold text-white font-mono mt-0.5">{formatCrypto(transaction.amount, transaction.asset)}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <span className="text-[11px] text-slate-400 block">Fiat Value (INR)</span>
                <p className="text-sm font-bold text-emerald-400 font-mono mt-0.5">{formatINR(transaction.amount_inr)}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <span className="text-[11px] text-slate-400 block">Timestamp</span>
                <p className="text-xs font-semibold text-slate-200 font-mono mt-0.5 truncate">{transaction.timestamp}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <span className="text-[11px] text-slate-400 block">Risk Score</span>
                <p className="text-sm font-bold text-rose-400 font-mono mt-0.5">{transaction.risk_score} / 100</p>
              </div>
            </div>

            {/* Risk Indicators (Requirement Section 6) */}
            <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2.5">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Detected Risk Indicators</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {transaction.risk_indicators.map((ind, idx) => (
                  <div key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-slate-900/90 border border-slate-800">
                    <span className="text-rose-400 shrink-0">🔴</span>
                    <span className="text-slate-300 text-[11px] font-medium">{ind}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons (Requirement Section 6) */}
            <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onTraceFunds(transaction.from_wallet);
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-950 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Trace Funds</span>
                </button>

                <button
                  onClick={() => {
                    onViewNetwork(transaction.from_wallet);
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Network className="w-3.5 h-3.5 text-cyan-400" />
                  <span>View Network</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onCreateCase(transaction);
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <FolderPlus className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Create Case</span>
                </button>

                <button
                  onClick={() => {
                    onRunAIAnalysis(transaction);
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-md shadow-cyan-950 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Forensic Audit</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
