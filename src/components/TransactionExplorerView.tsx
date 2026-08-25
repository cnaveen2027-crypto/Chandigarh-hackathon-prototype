import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ChevronLeft, 
  ChevronRight, 
  ExternalLink,
  ShieldAlert,
  Sparkles,
  Layers,
  Clock,
  ArrowRight
} from 'lucide-react';
import { Transaction, RiskLevel } from '../types';
import { formatINR, formatCrypto } from '../data/syntheticData';

interface TransactionExplorerViewProps {
  transactions: Transaction[];
  onSelectTransaction: (tx: Transaction) => void;
  onTraceFunds: (fromOrTo: string) => void;
}

export const TransactionExplorerView: React.FC<TransactionExplorerViewProps> = ({
  transactions,
  onSelectTransaction,
  onTraceFunds
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState<'ALL' | RiskLevel>('ALL');
  const [assetFilter, setAssetFilter] = useState<'ALL' | string>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | string>('ALL');
  const [sortBy, setSortBy] = useState<'timestamp' | 'amount' | 'risk_score'>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Filtering & Sorting
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesSearch = 
        tx.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.from_wallet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.to_wallet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.transaction_id.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesRisk = riskFilter === 'ALL' || tx.risk_level === riskFilter;
      const matchesAsset = assetFilter === 'ALL' || tx.asset === assetFilter;
      const matchesType = typeFilter === 'ALL' || tx.transaction_type === typeFilter;

      return matchesSearch && matchesRisk && matchesAsset && matchesType;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'timestamp') {
        comparison = a.timestamp.localeCompare(b.timestamp);
      } else if (sortBy === 'amount') {
        comparison = a.amount_inr - b.amount_inr;
      } else if (sortBy === 'risk_score') {
        comparison = a.risk_score - b.risk_score;
      }
      return sortOrder === 'desc' ? -comparison : comparison;
    });
  }, [transactions, searchTerm, riskFilter, assetFilter, typeFilter, sortBy, sortOrder]);

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage) || 1;
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleSort = (field: 'timestamp' | 'amount' | 'risk_score') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Header & Search Filters Bar */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
        <div>
          <h1 className="text-base font-bold text-white tracking-tight">On-Chain Transaction Explorer</h1>
          <p className="text-xs text-slate-400">Search, filter, and analyze individual blockchain transactions across monitored networks.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search Bar */}
          <div className="relative md:col-span-2">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <Search className="w-4 h-4 text-cyan-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              placeholder="Search by hash (0x...), sender, recipient..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
            />
          </div>

          {/* Risk Filter */}
          <div>
            <select
              value={riskFilter}
              onChange={(e) => { setRiskFilter(e.target.value as any); setCurrentPage(1); }}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="CRITICAL">🔴 Critical Risk (85-100)</option>
              <option value="HIGH">🔴 High Risk (71-84)</option>
              <option value="MEDIUM">🟡 Medium Risk (31-70)</option>
              <option value="LOW">🟢 Low Risk (0-30)</option>
            </select>
          </div>

          {/* Asset Filter */}
          <div>
            <select
              value={assetFilter}
              onChange={(e) => { setAssetFilter(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="ALL">All Assets (USDT, ETH, BTC...)</option>
              <option value="USDT">USDT (Tether USD)</option>
              <option value="ETH">ETH (Ethereum)</option>
              <option value="BTC">BTC (Bitcoin)</option>
              <option value="MATIC">MATIC (Polygon)</option>
              <option value="TRX">TRX (Tron)</option>
            </select>
          </div>
        </div>

        {/* Second Row: Typology Filter & Quick Count */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-800/80 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-semibold text-slate-400">Typology:</span>
            {['ALL', 'Peel Chain', 'Mixer Dispersal', 'Layering Hop', 'Consolidation', 'Direct Transfer'].map((typ) => (
              <button
                key={typ}
                onClick={() => { setTypeFilter(typ); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                  typeFilter === typ
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 font-bold'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border-slate-800'
                }`}
              >
                {typ}
              </button>
            ))}
          </div>

          <span className="text-[11px] text-slate-400 font-mono self-end sm:self-auto">
            Showing <strong className="text-white">{filteredTransactions.length}</strong> matched transactions
          </span>
        </div>
      </div>

      {/* Main Transactions Table */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/90 text-slate-400 border-b border-slate-800 uppercase text-[10px] font-semibold tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Transaction Hash</th>
                <th 
                  className="py-3.5 px-4 cursor-pointer hover:text-slate-200"
                  onClick={() => toggleSort('timestamp')}
                >
                  <div className="flex items-center gap-1">
                    <span>Timestamp</span>
                    <ArrowUpDown className="w-3 h-3 text-cyan-400" />
                  </div>
                </th>
                <th className="py-3.5 px-4">From Wallet</th>
                <th className="py-3.5 px-4">To Wallet</th>
                <th className="py-3.5 px-4">Asset</th>
                <th 
                  className="py-3.5 px-4 text-right cursor-pointer hover:text-slate-200"
                  onClick={() => toggleSort('amount')}
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Amount (INR)</span>
                    <ArrowUpDown className="w-3 h-3 text-cyan-400" />
                  </div>
                </th>
                <th className="py-3.5 px-4">Type</th>
                <th 
                  className="py-3.5 px-4 text-right cursor-pointer hover:text-slate-200"
                  onClick={() => toggleSort('risk_score')}
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Risk Score</span>
                    <ArrowUpDown className="w-3 h-3 text-cyan-400" />
                  </div>
                </th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {paginatedTransactions.map((tx) => {
                const isHigh = tx.risk_score >= 71;
                return (
                  <tr 
                    key={tx.transaction_id}
                    onClick={() => onSelectTransaction(tx)}
                    className="hover:bg-slate-800/50 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-4 font-mono font-semibold text-cyan-400 group-hover:underline">
                      {tx.hash.substring(0, 10)}...{tx.hash.substring(tx.hash.length - 6)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono whitespace-nowrap">
                      {tx.timestamp}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      {tx.from_wallet.substring(0, 6)}...{tx.from_wallet.substring(tx.from_wallet.length - 4)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      {tx.to_wallet.substring(0, 6)}...{tx.to_wallet.substring(tx.to_wallet.length - 4)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-200">
                      {tx.asset}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-white whitespace-nowrap">
                      <div>{formatINR(tx.amount_inr)}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{formatCrypto(tx.amount, tx.asset)}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium text-[10px] whitespace-nowrap">
                        {tx.transaction_type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold">
                      <span className={`inline-flex items-center gap-1 ${isHigh ? 'text-rose-400' : 'text-amber-400'}`}>
                        {tx.risk_score}
                        <span className="text-slate-500 text-[10px]">/100</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        tx.status === 'Flagged' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                        tx.status === 'Under Review' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                        'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectTransaction(tx);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 group-hover:bg-cyan-600 text-slate-300 group-hover:text-white transition-colors cursor-pointer"
                        title="View Detailed Transaction Dossier"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
          <span>
            Page <strong className="text-white">{currentPage}</strong> of <strong className="text-white">{totalPages}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none text-slate-200 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none text-slate-200 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
