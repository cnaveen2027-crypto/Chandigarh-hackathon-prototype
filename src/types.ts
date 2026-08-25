export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AlertSeverity = 'Critical' | 'High' | 'Medium' | 'Low';
export type AlertStatus = 'New' | 'Under Investigation' | 'Resolved' | 'False Positive';

export type CaseStatus = 'Open' | 'Under Investigation' | 'Escalated' | 'Closed';
export type CasePriority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface Wallet {
  wallet_id: string;
  address: string;
  label?: string;
  entity_type?: 'User' | 'Exchange' | 'Mixer' | 'Smart Contract' | 'Unknown';
  risk_score: number;
  risk_level: RiskLevel;
  wallet_age: number; // in days
  transaction_count: number;
  incoming_value: number; // in INR
  outgoing_value: number; // in INR
  balance: number;
  first_seen: string;
  last_seen: string;
  risk_factors: string[];
  risk_contributions: {
    velocity: number;
    counterparty: number;
    amountAnomaly: number;
    networkConnectivity: number;
    behavioralAnomaly: number;
  };
  cluster_id?: string;
  is_flagged?: boolean;
}

export interface Transaction {
  transaction_id: string;
  hash: string;
  from_wallet: string;
  to_wallet: string;
  amount: number; // numeric value
  asset: 'USDT' | 'ETH' | 'BTC' | 'MATIC' | 'TRX';
  amount_inr: number;
  timestamp: string;
  risk_score: number;
  risk_level: RiskLevel;
  transaction_type: 'Direct Transfer' | 'Layering Hop' | 'Mixer Dispersal' | 'Peel Chain' | 'Consolidation' | 'DEX Swap';
  status: 'Confirmed' | 'Flagged' | 'Under Review';
  hops_count: number;
  risk_indicators: string[];
}

export interface Alert {
  alert_id: string;
  wallet_id: string;
  wallet_address: string;
  transaction_id?: string;
  transaction_hash?: string;
  risk_score: number;
  severity: AlertSeverity;
  reason: string;
  details?: string;
  status: AlertStatus;
  timestamp: string;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  actor: string;
  type: 'alert' | 'analysis' | 'case_update' | 'action' | 'evidence';
  date?: string;
}

export interface Case {
  case_id: string;
  title: string;
  priority: CasePriority;
  suspected_wallet: string;
  wallets: string[]; // wallet addresses
  transactions: string[]; // transaction hashes
  status: CaseStatus;
  investigator: string;
  investigator_badge?: string;
  created_at: string;
  updated_at: string;
  notes: string;
  timeline: TimelineEvent[];
  tags: string[];
  fir_number?: string;
  description?: string;
  evidence_notes?: string[];
  estimated_seizure_inr?: number;
  linked_wallets?: string[];
  linked_transactions?: string[];
}

export interface GraphNode {
  id: string;
  address: string;
  label?: string;
  entity_type?: string;
  risk_score: number;
  risk_level: RiskLevel;
  tx_count: number;
  in_flow: number;
  out_flow: number;
  cluster_id?: string;
  hop_distance?: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface GraphEdge {
  source: string | GraphNode;
  target: string | GraphNode;
  hash?: string;
  tx_hash?: string;
  amount_inr: number;
  asset: string;
  risk_score: number;
  timestamp?: string;
  is_mixer?: boolean;
  label?: string;
}

export type GraphLink = GraphEdge;

export interface AIAnalysisResult {
  risk_score: number;
  classification: RiskLevel;
  confidence: number;
  detected_indicators: string[];
  explanation: string;
  investigator_notes: string[];
  recommended_actions: string[];
  statutory_provisions?: string[];
}

export interface DemoScenario {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  target_wallet: string;
  target_tx_hash?: string;
  initial_tab: NavigationTab;
  highlights: string[];
}

export type NavigationTab = 
  | 'dashboard'
  | 'wallet-investigation'
  | 'transaction-explorer'
  | 'network-analysis'
  | 'alerts'
  | 'cases'
  | 'analytics'
  | 'reports'
  | 'settings';
