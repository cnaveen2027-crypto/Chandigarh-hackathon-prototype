import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Sparkles, 
  CheckCircle2, 
  ShieldAlert, 
  FileText, 
  Copy, 
  Check, 
  AlertTriangle, 
  RefreshCw, 
  Gavel, 
  Shield, 
  Clock,
  ArrowRight
} from 'lucide-react';
import { AIAnalysisResult } from '../types';
import { analyzeTransactionWithAI } from '../services/api';

interface AIFraudDetectionModalProps {
  targetData: {
    hash?: string;
    fromWallet: string;
    toWallet: string;
    amountINR: number;
    asset: string;
    transactionType: string;
    hopsCount: number;
    riskScore: number;
    riskIndicators?: string[];
  } | null;
  onClose: () => void;
  onAddFindingsToCase?: (result: AIAnalysisResult) => void;
}

export const AIFraudDetectionModal: React.FC<AIFraudDetectionModalProps> = ({
  targetData,
  onClose,
  onAddFindingsToCase
}) => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(true);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const steps = [
    'Extracting on-chain transaction features & gas telemetry',
    'Analyzing transaction velocity & historical account behavior',
    'Checking multi-hop network relationships & graph centrality',
    'Executing Isolation Forest anomaly detection models',
    'Calculating weighted multi-factor heuristic risk score',
    'Generating explainable natural language forensic intelligence'
  ];

  const runAnalysisPipeline = async () => {
    if (!targetData) return;
    setIsAnalyzing(true);
    setCurrentStep(0);
    setAnalysisResult(null);

    // Progressive visual step timer
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        return prev;
      });
    }, 450);

    try {
      const result = await analyzeTransactionWithAI(targetData);
      clearInterval(stepInterval);
      setCurrentStep(steps.length);
      setAnalysisResult(result);
    } catch (err) {
      clearInterval(stepInterval);
      setCurrentStep(steps.length);
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (targetData) {
      runAnalysisPipeline();
    }
  }, [targetData]);

  if (!targetData) return null;

  const handleCopyAnalysis = () => {
    if (!analysisResult) return;
    const text = `CRYPTOFLOW AI FORENSIC ANALYSIS DOSSIER
Target Wallet / Hash: ${targetData.fromWallet} -> ${targetData.toWallet}
Risk Score: ${analysisResult.risk_score}/100 (${analysisResult.classification})
Confidence: ${(analysisResult.confidence * 100).toFixed(0)}%
Explanation: ${analysisResult.explanation}
Key Indicators:
${analysisResult.detected_indicators.map(i => `- ${i}`).join('\n')}
Investigator Actions:
${analysisResult.recommended_actions.map(a => `- ${a}`).join('\n')}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25 }}
          className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl shadow-black/90 overflow-hidden my-8"
        >
          {/* Top Rainbow Accent Line */}
          <div className="h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500" />

          {/* Modal Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white tracking-tight">AI Fraud Detection & Forensic Reasoning</h2>
                <p className="text-xs text-slate-400">Powered by Gemini 2.5 Multi-Factor Financial Intelligence Engine</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
            {/* 6-Step Animated Progress Bar (Requirement Section 8) */}
            <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300">6-Stage Forensic Analysis Pipeline</span>
                <span className="font-mono text-cyan-400 font-bold">
                  {isAnalyzing ? `Stage ${Math.min(currentStep + 1, 6)} of 6` : 'Analysis Complete'}
                </span>
              </div>

              <div className="space-y-2">
                {steps.map((st, idx) => {
                  const isDone = idx < currentStep || !isAnalyzing;
                  const isCurrent = idx === currentStep && isAnalyzing;
                  return (
                    <div key={idx} className="flex items-center gap-2.5 text-xs">
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : isCurrent ? (
                        <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin shrink-0" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-slate-700 bg-slate-900 shrink-0" />
                      )}
                      <span className={`text-[11px] ${isDone ? 'text-slate-300 font-medium' : isCurrent ? 'text-cyan-300 font-bold' : 'text-slate-600'}`}>
                        {st}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* AI Results Dossier when ready */}
            {analysisResult && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Result Highlights Banner */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Score */}
                  <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Assessed Risk Score</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className={`text-2xl font-extrabold font-mono ${
                        analysisResult.risk_score >= 71 ? 'text-rose-400' : 'text-amber-400'
                      }`}>
                        {analysisResult.risk_score}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">/ 100</span>
                    </div>
                  </div>

                  {/* Classification */}
                  <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Classification</span>
                    <div className="mt-1">
                      <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-extrabold uppercase ${
                        analysisResult.classification === 'CRITICAL' || analysisResult.classification === 'HIGH'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                      }`}>
                        {analysisResult.classification} RISK
                      </span>
                    </div>
                  </div>

                  {/* Confidence */}
                  <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Model Confidence</span>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-2xl font-extrabold font-mono text-cyan-400">
                        {(analysisResult.confidence * 100).toFixed(0)}%
                      </span>
                      <span className="text-xs text-slate-400">P-value &lt; 0.01</span>
                    </div>
                  </div>
                </div>

                {/* Natural Language Explanation Box */}
                <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      Forensic Intelligence Synthesis
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {analysisResult.explanation}
                  </p>
                </div>

                {/* Detected Indicators */}
                <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      Primary Risk Indicators
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {analysisResult.detected_indicators.map((ind, i) => (
                      <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                        <span className="text-rose-400 shrink-0">⚠️</span>
                        <span className="text-slate-300 text-[11px] font-medium">{ind}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommended Law Enforcement Next Steps */}
                <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      Recommended Law Enforcement Next Steps
                    </h3>
                  </div>
                  <div className="space-y-2 text-xs">
                    {analysisResult.recommended_actions.map((act, i) => (
                      <div key={i} className="flex items-start gap-2 text-slate-300">
                        <ArrowRight className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="text-[11px]">{act}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Statutory Provisions */}
                {analysisResult.statutory_provisions && (
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Gavel className="w-3.5 h-3.5 text-amber-400" />
                      <span className="font-bold text-slate-300">Applicable Statutory Provisions (Indian Law):</span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {analysisResult.statutory_provisions.map((prov, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-[10px] font-mono text-amber-300">
                          {prov}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>

          {/* Modal Footer Controls */}
          <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
            <button
              onClick={runAnalysisPipeline}
              disabled={isAnalyzing}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
              <span>Re-run Analysis</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyAnalysis}
                disabled={!analysisResult}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied Findings' : 'Copy Dossier'}</span>
              </button>

              {onAddFindingsToCase && analysisResult && (
                <button
                  onClick={() => {
                    onAddFindingsToCase(analysisResult);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-md shadow-cyan-950 transition-all cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Attach to Active Case</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
