import { Wallet, Transaction, Alert, Case, DemoScenario, RiskLevel } from '../types';

// Helper to format Indian Rupee currency nicely
export const formatINR = (val: number): string => {
  if (val >= 10000000) {
    return `₹${(val / 10000000).toFixed(2)} Cr`;
  } else if (val >= 100000) {
    return `₹${(val / 100000).toFixed(2)} L`;
  } else if (val >= 1000) {
    return `₹${(val / 1000).toFixed(1)} K`;
  }
  return `₹${val.toLocaleString('en-IN')}`;
};

export const formatCrypto = (amount: number, asset: string): string => {
  return `${amount.toLocaleString('en-US', { maximumFractionDigits: 4 })} ${asset}`;
};

// Initial Wallets (Key Featured & Synth Wallets)
export const initialWallets: Wallet[] = [
  {
    wallet_id: 'W-001',
    address: '0xA21F984B87d903C3f6d71b876E842189a42E891C',
    label: 'Suspected Peel Hub (Alpha)',
    entity_type: 'Unknown',
    risk_score: 91,
    risk_level: 'HIGH',
    wallet_age: 214,
    transaction_count: 342,
    incoming_value: 124000000, // ₹12.4 Cr
    outgoing_value: 118000000, // ₹11.8 Cr
    balance: 6000000,
    first_seen: '2026-01-18 09:22:14',
    last_seen: '2026-08-20 10:42:18',
    cluster_id: 'CLUSTER-ALPHA',
    is_flagged: true,
    risk_factors: [
      'High transaction velocity (14 txns in 90 seconds)',
      'Multiple-hop fund movement (4 sequential layering hops)',
      'Unusual transaction amount (>850% standard deviation)',
      'High-risk counterparty interaction with Tornado/Sinbad mixer proxy',
      'Abnormal transaction pattern matching known peel-chain typologies'
    ],
    risk_contributions: {
      velocity: 28,
      counterparty: 24,
      amountAnomaly: 20,
      networkConnectivity: 16,
      behavioralAnomaly: 12
    }
  },
  {
    wallet_id: 'W-002',
    address: '0xB72A3C44910287Ee019Cff2198031AA4789E518D',
    label: 'Layering Node #1',
    entity_type: 'Unknown',
    risk_score: 84,
    risk_level: 'HIGH',
    wallet_age: 182,
    transaction_count: 189,
    incoming_value: 85000000, // ₹8.5 Cr
    outgoing_value: 82500000, // ₹8.25 Cr
    balance: 2500000,
    first_seen: '2026-02-19 14:10:02',
    last_seen: '2026-08-20 10:45:00',
    cluster_id: 'CLUSTER-ALPHA',
    is_flagged: true,
    risk_factors: [
      'Immediate fund pass-through (retention time < 3 mins)',
      'Direct link to primary flagged hub 0xA21F...91C',
      'Sudden surge in transaction volume',
      'Repeated split-transaction routing'
    ],
    risk_contributions: {
      velocity: 26,
      counterparty: 25,
      amountAnomaly: 19,
      networkConnectivity: 18,
      behavioralAnomaly: 12
    }
  },
  {
    wallet_id: 'W-003',
    address: '0xC91B098ef324C41198A82b21764100EAA12B777A',
    label: 'Intermediate Smurfing Node',
    entity_type: 'Unknown',
    risk_score: 68,
    risk_level: 'MEDIUM',
    wallet_age: 95,
    transaction_count: 74,
    incoming_value: 38000000, // ₹3.8 Cr
    outgoing_value: 36500000,
    balance: 1500000,
    first_seen: '2026-05-17 11:00:29',
    last_seen: '2026-08-20 10:21:04',
    cluster_id: 'CLUSTER-ALPHA',
    is_flagged: true,
    risk_factors: [
      'Abnormal transaction amount',
      'Medium counterparty exposure',
      'Coordinated timing with Cluster Alpha nodes'
    ],
    risk_contributions: {
      velocity: 18,
      counterparty: 22,
      amountAnomaly: 24,
      networkConnectivity: 16,
      behavioralAnomaly: 20
    }
  },
  {
    wallet_id: 'W-004',
    address: '0xD83E1122aef90487B216Ac8240984920042fE42F',
    label: 'Dispersal Relay',
    entity_type: 'Unknown',
    risk_score: 79,
    risk_level: 'HIGH',
    wallet_age: 140,
    transaction_count: 112,
    incoming_value: 46000000,
    outgoing_value: 44000000,
    balance: 2000000,
    first_seen: '2026-04-02 08:30:19',
    last_seen: '2026-08-20 10:50:33',
    cluster_id: 'CLUSTER-ALPHA',
    is_flagged: true,
    risk_factors: [
      'High fan-out degree to unverified counterparties',
      'Rapid transfer execution via automated scripts',
      'Exposure to offshore non-compliant DEX'
    ],
    risk_contributions: {
      velocity: 25,
      counterparty: 23,
      amountAnomaly: 18,
      networkConnectivity: 22,
      behavioralAnomaly: 12
    }
  },
  {
    wallet_id: 'W-005',
    address: '0x9F4C3810237da8991209bca7165902194301131B',
    label: 'Suspected Darknet/Mixer Conduit',
    entity_type: 'Mixer',
    risk_score: 96,
    risk_level: 'CRITICAL',
    wallet_age: 410,
    transaction_count: 890,
    incoming_value: 290000000, // ₹29 Cr
    outgoing_value: 288000000,
    balance: 2000000,
    first_seen: '2025-07-06 18:41:00',
    last_seen: '2026-08-20 10:35:12',
    cluster_id: 'CLUSTER-MIXER-BETA',
    is_flagged: true,
    risk_factors: [
      'Identified interaction with OFAC-sanctioned tumbler contracts',
      'Obfuscated multi-input split transactions',
      'Massive inbound micro-deposits from multiple unlinked sources',
      'Near 0-balance sweep patterns within seconds of arrival'
    ],
    risk_contributions: {
      velocity: 24,
      counterparty: 30,
      amountAnomaly: 18,
      networkConnectivity: 16,
      behavioralAnomaly: 12
    }
  },
  {
    wallet_id: 'W-006',
    address: '0xE7109988164b38290234ca761048b9204123565C',
    label: 'Chandigarh Ponzi Syndicate Vault',
    entity_type: 'Unknown',
    risk_score: 94,
    risk_level: 'CRITICAL',
    wallet_age: 88,
    transaction_count: 420,
    incoming_value: 187000000, // ₹18.7 Cr
    outgoing_value: 142000000,
    balance: 45000000,
    first_seen: '2026-05-24 16:15:00',
    last_seen: '2026-08-20 11:15:40',
    cluster_id: 'CLUSTER-CHANDIGARH-FRAUD',
    is_flagged: true,
    risk_factors: [
      'Inbound fan-in from over 45 retail investor victim wallets in Tricity region',
      'Immediate conversion from INR P2P rails into USDT',
      'Rapid transfer toward offshore non-KYC exchanges',
      'Automated high-velocity batch transfers'
    ],
    risk_contributions: {
      velocity: 25,
      counterparty: 22,
      amountAnomaly: 22,
      networkConnectivity: 20,
      behavioralAnomaly: 11
    }
  },
  {
    wallet_id: 'W-007',
    address: '0x3A8B01928374628192a01928472910395729199F',
    label: 'Dormant Mule Awakened',
    entity_type: 'User',
    risk_score: 87,
    risk_level: 'HIGH',
    wallet_age: 512,
    transaction_count: 14,
    incoming_value: 8500000, // ₹85 Lakhs
    outgoing_value: 8500000,
    balance: 0,
    first_seen: '2025-03-27 10:11:00',
    last_seen: '2026-08-20 09:40:12',
    cluster_id: 'CLUSTER-DORMANT-SPURT',
    is_flagged: true,
    risk_factors: [
      'Zero activity for 380 consecutive days prior to sudden ₹85L inflow',
      '100% fund drain within 4 minutes to high-risk offshore address',
      'Abnormal transaction volume surge (+14,000%)',
      'No historical KYC footprint on compliant domestic exchanges'
    ],
    risk_contributions: {
      velocity: 22,
      counterparty: 22,
      amountAnomaly: 32,
      networkConnectivity: 12,
      behavioralAnomaly: 12
    }
  },
  {
    wallet_id: 'W-008',
    address: '0x109283746aBcDEf7810293847561928374615a11',
    label: 'Compliant Domestic VDA Exchange (FIU-IND Reg.)',
    entity_type: 'Exchange',
    risk_score: 14,
    risk_level: 'LOW',
    wallet_age: 1240,
    transaction_count: 14200,
    incoming_value: 940000000,
    outgoing_value: 920000000,
    balance: 20000000,
    first_seen: '2023-03-15 00:00:00',
    last_seen: '2026-08-20 11:20:00',
    risk_factors: ['Regulated FIU-IND registered entity', 'Strict KYC/AML compliance protocol active'],
    risk_contributions: {
      velocity: 4,
      counterparty: 3,
      amountAnomaly: 2,
      networkConnectivity: 3,
      behavioralAnomaly: 2
    }
  },
  {
    wallet_id: 'W-009',
    address: '0x2294817263541829038471625341092837462519',
    label: 'High-Liquidity DEX Pool',
    entity_type: 'Smart Contract',
    risk_score: 28,
    risk_level: 'LOW',
    wallet_age: 620,
    transaction_count: 8520,
    incoming_value: 510000000,
    outgoing_value: 498000000,
    balance: 12000000,
    first_seen: '2024-12-09 10:00:00',
    last_seen: '2026-08-20 11:18:22',
    risk_factors: ['Standard automated market maker liquidity pool', 'No sanction flag'],
    risk_contributions: {
      velocity: 8,
      counterparty: 6,
      amountAnomaly: 5,
      networkConnectivity: 5,
      behavioralAnomaly: 4
    }
  },
  {
    wallet_id: 'W-010',
    address: '0x5519827364510293847561928374615243516273',
    label: 'Verified Merchant Gateway',
    entity_type: 'User',
    risk_score: 19,
    risk_level: 'LOW',
    wallet_age: 440,
    transaction_count: 310,
    incoming_value: 15400000,
    outgoing_value: 14800000,
    balance: 600000,
    first_seen: '2025-06-06 14:20:10',
    last_seen: '2026-08-20 09:12:00',
    risk_factors: ['Verified business entity', 'Consistent transactional frequency'],
    risk_contributions: {
      velocity: 5,
      counterparty: 4,
      amountAnomaly: 3,
      networkConnectivity: 4,
      behavioralAnomaly: 3
    }
  }
];

// Generate 90+ additional realistic synthetic wallets to reach 100+ total
export const generateSyntheticWallets = (): Wallet[] => {
  const generated: Wallet[] = [...initialWallets];
  const hexChars = '0123456789abcdefABCDEF';
  
  for (let i = 11; i <= 105; i++) {
    let addr = '0x';
    for (let c = 0; c < 40; c++) {
      addr += hexChars[Math.floor(Math.random() * hexChars.length)];
    }
    
    // Distribute risk levels: ~70% Low, ~20% Med, ~10% High
    const rand = Math.random();
    let riskScore = 0;
    let riskLevel: RiskLevel = 'LOW';
    let entityType: Wallet['entity_type'] = 'User';
    let clusterId: string | undefined = undefined;
    const isFlagged = rand > 0.75;
    
    if (rand < 0.70) {
      riskScore = Math.floor(Math.random() * 28) + 3; // 3 - 30
      riskLevel = 'LOW';
    } else if (rand < 0.88) {
      riskScore = Math.floor(Math.random() * 35) + 33; // 33 - 68
      riskLevel = 'MEDIUM';
      if (Math.random() > 0.5) clusterId = 'CLUSTER-GAMMA';
    } else {
      riskScore = Math.floor(Math.random() * 26) + 72; // 72 - 97
      riskLevel = riskScore >= 90 ? 'CRITICAL' : 'HIGH';
      entityType = Math.random() > 0.4 ? 'Unknown' : 'Mixer';
      clusterId = Math.random() > 0.5 ? 'CLUSTER-ALPHA' : 'CLUSTER-CHANDIGARH-FRAUD';
    }

    const inVal = Math.floor(Math.random() * 80000000) + 500000;
    const outVal = Math.floor(inVal * (0.85 + Math.random() * 0.14));
    
    generated.push({
      wallet_id: `W-${String(i).padStart(3, '0')}`,
      address: addr,
      label: riskLevel === 'CRITICAL' || riskLevel === 'HIGH' ? `Flagged Node #${i}` : `Trader Node #${i}`,
      entity_type: entityType,
      risk_score: riskScore,
      risk_level: riskLevel,
      wallet_age: Math.floor(Math.random() * 600) + 15,
      transaction_count: Math.floor(Math.random() * 400) + 12,
      incoming_value: inVal,
      outgoing_value: outVal,
      balance: inVal - outVal,
      first_seen: `2025-11-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')} 10:00:00`,
      last_seen: `2026-08-${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')} 10:40:00`,
      cluster_id: clusterId,
      is_flagged: isFlagged,
      risk_factors: riskLevel === 'LOW' 
        ? ['Standard retail frequency', 'Low counterparty risk score']
        : [
            'Elevated multi-hop velocity',
            'Cross-network consolidation pattern',
            'Suspicious temporal clustering'
          ],
      risk_contributions: {
        velocity: Math.floor(riskScore * 0.28),
        counterparty: Math.floor(riskScore * 0.24),
        amountAnomaly: Math.floor(riskScore * 0.20),
        networkConnectivity: Math.floor(riskScore * 0.16),
        behavioralAnomaly: Math.floor(riskScore * 0.12)
      }
    });
  }

  return generated;
};

export const allSyntheticWallets: Wallet[] = generateSyntheticWallets();

// Pre-seeded Key Transactions
export const initialTransactions: Transaction[] = [
  {
    transaction_id: 'TX-1001',
    hash: '0x72819a4b87c09321e89b472819034871625341092837461524351627384950aa',
    from_wallet: '0xA21F984B87d903C3f6d71b876E842189a42E891C',
    to_wallet: '0xB72A3C44910287Ee019Cff2198031AA4789E518D',
    amount: 10000,
    asset: 'USDT',
    amount_inr: 850000,
    timestamp: '2026-08-20 10:42:18',
    risk_score: 91,
    risk_level: 'HIGH',
    transaction_type: 'Peel Chain',
    status: 'Flagged',
    hops_count: 1,
    risk_indicators: [
      'High transaction velocity (< 45s delta)',
      'Multiple wallet hops detected',
      'Unusual round transaction amount',
      'Suspicious network relationship with mixer proxy'
    ]
  },
  {
    transaction_id: 'TX-1002',
    hash: '0x88349102837461524351627384950aabcdf10293847561928374615243516273',
    from_wallet: '0xB72A3C44910287Ee019Cff2198031AA4789E518D',
    to_wallet: '0xC91B098ef324C41198A82b21764100EAA12B777A',
    amount: 9850,
    asset: 'USDT',
    amount_inr: 837250,
    timestamp: '2026-08-20 10:45:00',
    risk_score: 84,
    risk_level: 'HIGH',
    transaction_type: 'Layering Hop',
    status: 'Flagged',
    hops_count: 2,
    risk_indicators: [
      'Rapid pass-through layering hop',
      '1.5% peeling deduction retained in intermediary node',
      'Immediate re-routing execution'
    ]
  },
  {
    transaction_id: 'TX-1003',
    hash: '0x9920194857261543829104857261543829104857261543829104857261543829',
    from_wallet: '0xC91B098ef324C41198A82b21764100EAA12B777A',
    to_wallet: '0xD83E1122aef90487B216Ac8240984920042fE42F',
    amount: 9600,
    asset: 'USDT',
    amount_inr: 816000,
    timestamp: '2026-08-20 10:48:12',
    risk_score: 79,
    risk_level: 'HIGH',
    transaction_type: 'Peel Chain',
    status: 'Flagged',
    hops_count: 3,
    risk_indicators: [
      'Third consecutive peel-chain layer',
      'Automated smart contract relay involvement',
      'Divergence toward multiple exit endpoints'
    ]
  },
  {
    transaction_id: 'TX-1004',
    hash: '0xaa40192837461524351627384950aabcdf102938475619283746152435162734',
    from_wallet: '0xD83E1122aef90487B216Ac8240984920042fE42F',
    to_wallet: '0x9F4C3810237da8991209bca7165902194301131B',
    amount: 9200,
    asset: 'USDT',
    amount_inr: 782000,
    timestamp: '2026-08-20 10:50:33',
    risk_score: 96,
    risk_level: 'CRITICAL',
    transaction_type: 'Mixer Dispersal',
    status: 'Flagged',
    hops_count: 4,
    risk_indicators: [
      'Direct deposit into suspected Mixer / Obfuscation conduit',
      'High risk of funds concealment',
      'Cross-border destination pattern'
    ]
  },
  {
    transaction_id: 'TX-1005',
    hash: '0xbb50192837461524351627384950aabcdf102938475619283746152435162735',
    from_wallet: '0x3A8B01928374628192a01928472910395729199F',
    to_wallet: '0xA21F984B87d903C3f6d71b876E842189a42E891C',
    amount: 100000,
    asset: 'USDT',
    amount_inr: 8500000,
    timestamp: '2026-08-20 09:40:12',
    risk_score: 87,
    risk_level: 'HIGH',
    transaction_type: 'Consolidation',
    status: 'Flagged',
    hops_count: 1,
    risk_indicators: [
      'Sudden high-value transfer from dormant wallet (>380 days inactive)',
      '100% wallet balance drained in single transaction',
      'Abnormal transaction volume spike'
    ]
  },
  {
    transaction_id: 'TX-1006',
    hash: '0xcc60192837461524351627384950aabcdf102938475619283746152435162736',
    from_wallet: '0x109283746aBcDEf7810293847561928374615a11',
    to_wallet: '0x5519827364510293847561928374615243516273',
    amount: 2.5,
    asset: 'ETH',
    amount_inr: 650000,
    timestamp: '2026-08-20 09:12:00',
    risk_score: 14,
    risk_level: 'LOW',
    transaction_type: 'Direct Transfer',
    status: 'Confirmed',
    hops_count: 1,
    risk_indicators: [
      'Verified domestic exchange origin',
      'Compliant counterparty'
    ]
  }
];

// Generate 500+ realistic synthetic transactions
export const generateSyntheticTransactions = (wallets: Wallet[]): Transaction[] => {
  const txns: Transaction[] = [...initialTransactions];
  const assets: Transaction['asset'][] = ['USDT', 'ETH', 'BTC', 'MATIC', 'TRX'];
  const types: Transaction['transaction_type'][] = [
    'Direct Transfer',
    'Layering Hop',
    'Mixer Dispersal',
    'Peel Chain',
    'Consolidation',
    'DEX Swap'
  ];
  const hexChars = '0123456789abcdef';

  for (let i = 7; i <= 520; i++) {
    const fromIdx = Math.floor(Math.random() * wallets.length);
    let toIdx = Math.floor(Math.random() * wallets.length);
    while (toIdx === fromIdx) {
      toIdx = Math.floor(Math.random() * wallets.length);
    }

    const fromW = wallets[fromIdx];
    const toW = wallets[toIdx];

    let hash = '0x';
    for (let c = 0; c < 64; c++) {
      hash += hexChars[Math.floor(Math.random() * hexChars.length)];
    }

    const asset = assets[Math.floor(Math.random() * assets.length)];
    let amount = 0;
    let inrVal = 0;

    if (asset === 'USDT') {
      amount = Math.floor(Math.random() * 25000) + 100;
      inrVal = amount * 85;
    } else if (asset === 'ETH') {
      amount = +(Math.random() * 8 + 0.1).toFixed(3);
      inrVal = Math.round(amount * 260000);
    } else if (asset === 'BTC') {
      amount = +(Math.random() * 0.8 + 0.01).toFixed(4);
      inrVal = Math.round(amount * 5800000);
    } else if (asset === 'MATIC') {
      amount = Math.floor(Math.random() * 15000) + 200;
      inrVal = Math.round(amount * 55);
    } else {
      amount = Math.floor(Math.random() * 40000) + 500;
      inrVal = Math.round(amount * 12);
    }

    // Risk score derived from wallets
    const baseRisk = Math.round((fromW.risk_score * 0.55 + toW.risk_score * 0.45));
    const noise = Math.floor(Math.random() * 11) - 5;
    const finalRisk = Math.max(5, Math.min(99, baseRisk + noise));

    let riskLevel: RiskLevel = 'LOW';
    if (finalRisk >= 85) riskLevel = 'CRITICAL';
    else if (finalRisk >= 70) riskLevel = 'HIGH';
    else if (finalRisk >= 31) riskLevel = 'MEDIUM';

    const txType = finalRisk > 70 
      ? (Math.random() > 0.5 ? 'Peel Chain' : (Math.random() > 0.5 ? 'Mixer Dispersal' : 'Layering Hop'))
      : types[Math.floor(Math.random() * types.length)];

    const hour = Math.floor(Math.random() * 24);
    const minute = Math.floor(Math.random() * 60);
    const second = Math.floor(Math.random() * 60);
    const day = Math.floor(Math.random() * 20) + 1;
    const timeStr = `2026-08-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;

    const riskIndicators: string[] = [];
    if (finalRisk > 70) {
      if (fromW.risk_score > 75) riskIndicators.push('High-risk sender counterparty');
      if (toW.risk_score > 75) riskIndicators.push('High-risk recipient counterparty');
      if (inrVal > 1000000) riskIndicators.push('High transaction value anomaly (>₹10L)');
      if (txType === 'Peel Chain') riskIndicators.push('Peel chain signature matching structured layering');
      if (txType === 'Mixer Dispersal') riskIndicators.push('Mixer/tumbler conduit proximity');
      if (riskIndicators.length === 0) riskIndicators.push('High velocity automated transfer');
    } else if (finalRisk > 30) {
      riskIndicators.push('Moderate velocity transfer', 'Unverified recipient address');
    } else {
      riskIndicators.push('Standard transactional profile', 'Low risk counterparty');
    }

    txns.push({
      transaction_id: `TX-${i}`,
      hash,
      from_wallet: fromW.address,
      to_wallet: toW.address,
      amount,
      asset,
      amount_inr: inrVal,
      timestamp: timeStr,
      risk_score: finalRisk,
      risk_level: riskLevel,
      transaction_type: txType,
      status: riskLevel === 'CRITICAL' || riskLevel === 'HIGH' ? 'Flagged' : 'Confirmed',
      hops_count: Math.floor(Math.random() * 4) + 1,
      risk_indicators: riskIndicators
    });
  }

  // Sort descending by timestamp
  return txns.sort((a, b) => (a.timestamp > b.timestamp ? -1 : 1));
};

export const allSyntheticTransactions: Transaction[] = generateSyntheticTransactions(allSyntheticWallets);

// Pre-seeded Alerts
export const initialAlerts: Alert[] = [
  {
    alert_id: 'ALT-9041',
    wallet_id: 'W-001',
    wallet_address: '0xA21F984B87d903C3f6d71b876E842189a42E891C',
    transaction_id: 'TX-1001',
    transaction_hash: '0x72819a4b87c09321e89b472819034871625341092837461524351627384950aa',
    risk_score: 91,
    severity: 'Critical',
    reason: 'Rapid fund movement & Peel-chain layering',
    details: 'Wallet executed 14 consecutive split transactions totaling ₹8.5L within 90 seconds. Next-hop address flagged in fraud registry.',
    status: 'New',
    timestamp: '2026-08-20 10:42:18'
  },
  {
    alert_id: 'ALT-9042',
    wallet_id: 'W-002',
    wallet_address: '0xB72A3C44910287Ee019Cff2198031AA4789E518D',
    transaction_id: 'TX-1002',
    transaction_hash: '0x88349102837461524351627384950aabcdf10293847561928374615243516273',
    risk_score: 84,
    severity: 'High',
    reason: 'Suspicious network layering node',
    details: 'Pass-through retention time under 180 seconds. Total flow ₹8.25 Cr routed through intermediary cluster.',
    status: 'Under Investigation',
    timestamp: '2026-08-20 10:35:00'
  },
  {
    alert_id: 'ALT-9043',
    wallet_id: 'W-005',
    wallet_address: '0x9F4C3810237da8991209bca7165902194301131B',
    transaction_id: 'TX-1004',
    transaction_hash: '0xaa40192837461524351627384950aabcdf102938475619283746152435162734',
    risk_score: 96,
    severity: 'Critical',
    reason: 'Mixer conduit interaction detected',
    details: 'Inbound transfer routed into known obfuscation pool. Potential capital flight / layering under PMLA 2002.',
    status: 'New',
    timestamp: '2026-08-20 10:50:33'
  },
  {
    alert_id: 'ALT-9044',
    wallet_id: 'W-006',
    wallet_address: '0xE7109988164b38290234ca761048b9204123565C',
    risk_score: 94,
    severity: 'Critical',
    reason: 'Syndicate fan-in accumulation (>45 feeder addresses)',
    details: 'Central vault accumulating ₹18.7 Cr from multiple unverified retail source wallets in Chandigarh Tricity region.',
    status: 'Under Investigation',
    timestamp: '2026-08-20 09:55:00'
  },
  {
    alert_id: 'ALT-9045',
    wallet_id: 'W-007',
    wallet_address: '0x3A8B01928374628192a01928472910395729199F',
    transaction_id: 'TX-1005',
    transaction_hash: '0xbb50192837461524351627384950aabcdf102938475619283746152435162735',
    risk_score: 87,
    severity: 'High',
    reason: 'Sudden awakening of dormant mule wallet',
    details: 'Zero activity for 380 days followed by instant single transaction of ₹85,00,000 draining 100% balance.',
    status: 'New',
    timestamp: '2026-08-20 09:40:12'
  },
  {
    alert_id: 'ALT-9046',
    wallet_id: 'W-003',
    wallet_address: '0xC91B098ef324C41198A82b21764100EAA12B777A',
    risk_score: 68,
    severity: 'Medium',
    reason: 'Abnormal transaction amount & timing correlation',
    details: 'Unusual amount deviation detected. Transaction timing closely matches Cluster Alpha dispatch schedules.',
    status: 'Under Investigation',
    timestamp: '2026-08-20 10:21:04'
  },
  {
    alert_id: 'ALT-9047',
    wallet_id: 'W-015',
    wallet_address: '0x6B175474E89094C44Da98b954EedeAC495271d0F',
    risk_score: 72,
    severity: 'High',
    reason: 'High fan-out dispersal to foreign non-compliant endpoints',
    details: 'Splitting funds into 18 micro-transactions within 5 minutes.',
    status: 'New',
    timestamp: '2026-08-20 08:15:30'
  },
  {
    alert_id: 'ALT-9048',
    wallet_id: 'W-022',
    wallet_address: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D',
    risk_score: 55,
    severity: 'Medium',
    reason: 'High slippage DEX conversion',
    details: 'Large volume token conversion on decentralized exchange with non-standard routing.',
    status: 'Resolved',
    timestamp: '2026-08-19 19:40:00'
  },
  {
    alert_id: 'ALT-9049',
    wallet_id: 'W-031',
    wallet_address: '0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD',
    risk_score: 22,
    severity: 'Low',
    reason: 'Routine compliance audit ping',
    details: 'Periodic volume threshold exceeded; counterparty verified.',
    status: 'False Positive',
    timestamp: '2026-08-19 14:10:00'
  }
];

// Pre-configured Investigation Cases
export const initialCases: Case[] = [
  {
    case_id: 'CASE-CHD-2026-089',
    title: 'Operation Tricity Flow: Sector 17 Crypto Ponzi & Laundering Syndicate',
    priority: 'Critical',
    suspected_wallet: '0xA21F984B87d903C3f6d71b876E842189a42E891C',
    wallets: [
      '0xA21F984B87d903C3f6d71b876E842189a42E891C',
      '0xB72A3C44910287Ee019Cff2198031AA4789E518D',
      '0xC91B098ef324C41198A82b21764100EAA12B777A',
      '0xD83E1122aef90487B216Ac8240984920042fE42F',
      '0x9F4C3810237da8991209bca7165902194301131B'
    ],
    transactions: [
      '0x72819a4b87c09321e89b472819034871625341092837461524351627384950aa',
      '0x88349102837461524351627384950aabcdf10293847561928374615243516273',
      '0x9920194857261543829104857261543829104857261543829104857261543829',
      '0xaa40192837461524351627384950aabcdf102938475619283746152435162734'
    ],
    status: 'Under Investigation',
    investigator: 'Insp. Rajesh Sharma (Cyber Crime Cell, Chandigarh)',
    investigator_badge: 'CHD-POL-7714',
    created_at: '2026-08-20 10:52:00',
    updated_at: '2026-08-20 11:30:00',
    tags: ['Peel Chain', 'PMLA Section 3', 'Mixer Obfuscation', 'High Velocity', 'Sector 17'],
    notes: 'Preliminary blockchain analysis indicates multi-tier layering across 4 hops starting from suspected accumulator wallet 0xA21F...91C. Funds routed via automated smart contract relay and culminating in known mixer conduit 0x9F4C...31B. Total flow estimated at ₹18.7 Cr across 12 connected nodes. Preparing Section 91 CrPC notice for domestic gateway exchange logs.',
    timeline: [
      {
        id: 'TL-1',
        timestamp: '2026-08-20 10:42:18',
        title: 'High-Risk Alert Triggered',
        description: 'System flagged transaction TX-1001 with risk score 91/100 (Rapid fund movement & Peel chain pattern).',
        actor: 'AI Risk Engine',
        type: 'alert'
      },
      {
        id: 'TL-2',
        timestamp: '2026-08-20 10:45:00',
        title: 'Wallet Network Analyzed',
        description: 'Investigator mapped Cluster Alpha topology; identified 4 downstream layering nodes operating in tandem.',
        actor: 'Insp. Rajesh Sharma',
        type: 'analysis'
      },
      {
        id: 'TL-3',
        timestamp: '2026-08-20 10:48:30',
        title: 'Connected Wallets Identified',
        description: 'Three intermediate smurfing addresses (0xB72A, 0xC91B, 0xD83E) and one mixer entry point tagged.',
        actor: 'NetworkX Graph Analyzer',
        type: 'evidence'
      },
      {
        id: 'TL-4',
        timestamp: '2026-08-20 10:52:00',
        title: 'Formal Investigation Case Registered',
        description: 'Case CASE-CHD-2026-089 opened under priority CRITICAL. Evidence dossier generated.',
        actor: 'Insp. Rajesh Sharma',
        type: 'case_update'
      },
      {
        id: 'TL-5',
        timestamp: '2026-08-20 11:20:00',
        title: 'Section 91 CrPC Notice Drafted',
        description: 'Emergency freeze request and KYC subpoena prepared for domestic registered exchange 0x1092...5a11.',
        actor: 'Cyber Crime Cell',
        type: 'action'
      }
    ]
  },
  {
    case_id: 'CASE-CHD-2026-074',
    title: 'Operation SmurfNet: Fake P2P Merchant Infiltration Ring',
    priority: 'High',
    suspected_wallet: '0xE7109988164b38290234ca761048b9204123565C',
    wallets: [
      '0xE7109988164b38290234ca761048b9204123565C',
      '0x3A8B01928374628192a01928472910395729199F'
    ],
    transactions: [
      '0xbb50192837461524351627384950aabcdf102938475619283746152435162735'
    ],
    status: 'Open',
    investigator: 'SI Gurpreet Singh (Financial Intelligence Unit)',
    investigator_badge: 'CHD-POL-8422',
    created_at: '2026-08-19 15:30:00',
    updated_at: '2026-08-20 09:45:00',
    tags: ['P2P Fraud', 'Dormant Mule', 'UPI Smurfing'],
    notes: 'Syndicate funneling illicit fiat deposits through mule bank accounts into USDT via unverified P2P merchant accounts. Rapid aggregation into central vault.',
    timeline: [
      {
        id: 'TL-101',
        timestamp: '2026-08-19 15:30:00',
        title: 'Complaint Ingested via National Cyber Crime Portal',
        description: 'Multiple victim complaints regarding fake telegram high-yield crypto scheme in Punjab & Chandigarh.',
        actor: 'Cyber Cell Portal',
        type: 'alert'
      },
      {
        id: 'TL-102',
        timestamp: '2026-08-20 09:40:12',
        title: 'Awakened Mule Transaction Linked',
        description: 'Dormant wallet 0x3A8B transferred ₹85L into syndicate vault 0xE710 within 4 minutes.',
        actor: 'SI Gurpreet Singh',
        type: 'evidence'
      }
    ]
  }
];

// Pre-configured Demo Scenarios for 1-Click Presentation to Judges
export const demoScenarios: DemoScenario[] = [
  {
    id: 'SCENARIO-1',
    title: 'Scenario 1: Rapid Fund Movement (Peel Chain)',
    subtitle: 'High-Velocity Multi-Hop Layering Detection',
    description: 'Simulates a 4-hop rapid peel chain where ₹8.5 Lakhs is moved across 4 wallets in under 8 minutes to conceal audit trails.',
    target_wallet: '0xA21F984B87d903C3f6d71b876E842189a42E891C',
    target_tx_hash: '0x72819a4b87c09321e89b472819034871625341092837461524351627384950aa',
    initial_tab: 'wallet-investigation',
    highlights: [
      'Velocity score: 28% contribution',
      'Hop chain: A21F → B72A → C91B → D83E → Mixer',
      'Peel retention rate: ~1.5% per hop',
      'AI detection classification: HIGH RISK (91/100)'
    ]
  },
  {
    id: 'SCENARIO-2',
    title: 'Scenario 2: High-Risk Wallet (Darknet/Mixer Interaction)',
    subtitle: 'Direct OFAC/Sanctioned Obfuscator Conduit',
    description: 'Demonstrates automated flagging of a high-risk mixer gateway wallet with ₹29 Cr aggregate throughput and micro-deposit sweeps.',
    target_wallet: '0x9F4C3810237da8991209bca7165902194301131B',
    target_tx_hash: '0xaa40192837461524351627384950aabcdf102938475619283746152435162734',
    initial_tab: 'network-analysis',
    highlights: [
      'Risk score: 96/100 (CRITICAL RISK)',
      'Counterparty risk: 30% contribution',
      'Zero balance sweeping behavior',
      'Mixer topology visualizer in Network Graph'
    ]
  },
  {
    id: 'SCENARIO-3',
    title: 'Scenario 3: Suspicious Syndicate Cluster',
    subtitle: 'Tricity Fraud Syndicate Multi-Wallet Fan-In',
    description: 'Visualizes 12 interconnected wallets funneling victim funds from multiple source nodes into a central consolidation vault.',
    target_wallet: '0xE7109988164b38290234ca761048b9204123565C',
    initial_tab: 'network-analysis',
    highlights: [
      '12 Wallets, 27 Transactions mapped',
      'Total suspicious flow: ₹18.7 Cr',
      'Cluster Risk Index: 94 / 100',
      'Identifies smurfing nodes & exit gateways'
    ]
  },
  {
    id: 'SCENARIO-4',
    title: 'Scenario 4: Abnormal Transaction (Dormant Mule Awakened)',
    subtitle: 'Sudden Inactive Account Drain & Spike',
    description: 'Highlights an anomaly detection model detecting a 380-day dormant wallet suddenly routing ₹85 Lakhs in a single sweep.',
    target_wallet: '0x3A8B01928374628192a01928472910395729199F',
    target_tx_hash: '0xbb50192837461524351627384950aabcdf102938475619283746152435162735',
    initial_tab: 'wallet-investigation',
    highlights: [
      'Amount anomaly score: 32% contribution',
      'Dormancy interval: 380 days',
      '100% balance sweep in 4 minutes',
      'Isolation Forest anomaly detection trigger'
    ]
  }
];

// Graph Nodes & Links for Fund-Flow Visualization
export interface FundFlowGraphData {
  nodes: {
    id: string;
    address: string;
    label: string;
    entity_type: string;
    risk_score: number;
    risk_level: RiskLevel;
    tx_count: number;
    in_flow: number;
    out_flow: number;
    cluster_id?: string;
  }[];
  links: {
    source: string;
    target: string;
    amount_inr: number;
    asset: string;
    risk_score: number;
    tx_hash: string;
    label?: string;
  }[];
}

export const getDemoGraphData = (depth: number = 3): FundFlowGraphData => {
  const allNodes = [
    {
      id: '0xA21F984B87d903C3f6d71b876E842189a42E891C',
      address: '0xA21F...91C',
      label: 'Hub (0xA21F)',
      entity_type: 'Target Wallet',
      risk_score: 91,
      risk_level: 'HIGH' as RiskLevel,
      tx_count: 342,
      in_flow: 124000000,
      out_flow: 118000000,
      cluster_id: 'CLUSTER-ALPHA'
    },
    {
      id: '0xB72A3C44910287Ee019Cff2198031AA4789E518D',
      address: '0xB72A...18D',
      label: 'Hop 1 (0xB72A)',
      entity_type: 'Layering Node',
      risk_score: 84,
      risk_level: 'HIGH' as RiskLevel,
      tx_count: 189,
      in_flow: 85000000,
      out_flow: 82500000,
      cluster_id: 'CLUSTER-ALPHA'
    },
    {
      id: '0xC91B098ef324C41198A82b21764100EAA12B777A',
      address: '0xC91B...77A',
      label: 'Hop 2 (0xC91B)',
      entity_type: 'Smurfing Node',
      risk_score: 68,
      risk_level: 'MEDIUM' as RiskLevel,
      tx_count: 74,
      in_flow: 38000000,
      out_flow: 36500000,
      cluster_id: 'CLUSTER-ALPHA'
    },
    {
      id: '0xD83E1122aef90487B216Ac8240984920042fE42F',
      address: '0xD83E...42F',
      label: 'Hop 3 (0xD83E)',
      entity_type: 'Dispersal Relay',
      risk_score: 79,
      risk_level: 'HIGH' as RiskLevel,
      tx_count: 112,
      in_flow: 46000000,
      out_flow: 44000000,
      cluster_id: 'CLUSTER-ALPHA'
    },
    {
      id: '0x9F4C3810237da8991209bca7165902194301131B',
      address: '0x9F4C...31B',
      label: 'Mixer / Obfuscator',
      entity_type: 'Mixer',
      risk_score: 96,
      risk_level: 'CRITICAL' as RiskLevel,
      tx_count: 890,
      in_flow: 290000000,
      out_flow: 288000000,
      cluster_id: 'CLUSTER-MIXER-BETA'
    },
    {
      id: '0x3A8B01928374628192a01928472910395729199F',
      address: '0x3A8B...99F',
      label: 'Dormant Feeder (0x3A8B)',
      entity_type: 'Feeder',
      risk_score: 87,
      risk_level: 'HIGH' as RiskLevel,
      tx_count: 14,
      in_flow: 8500000,
      out_flow: 8500000,
      cluster_id: 'CLUSTER-ALPHA'
    },
    {
      id: '0x109283746aBcDEf7810293847561928374615a11',
      address: '0x1092...5a11',
      label: 'Exchange (FIU-IND)',
      entity_type: 'Exchange',
      risk_score: 14,
      risk_level: 'LOW' as RiskLevel,
      tx_count: 14200,
      in_flow: 940000000,
      out_flow: 920000000
    },
    {
      id: '0x5519827364510293847561928374615243516273',
      address: '0x5519...6273',
      label: 'Exit Endpoint D1',
      entity_type: 'Endpoint',
      risk_score: 35,
      risk_level: 'MEDIUM' as RiskLevel,
      tx_count: 42,
      in_flow: 12000000,
      out_flow: 11000000
    },
    {
      id: '0x6629182736451029384756192837461524351627',
      address: '0x6629...1627',
      label: 'Exit Endpoint D2',
      entity_type: 'Endpoint',
      risk_score: 42,
      risk_level: 'MEDIUM' as RiskLevel,
      tx_count: 56,
      in_flow: 14000000,
      out_flow: 13500000
    },
    {
      id: '0x7739182736451029384756192837461524351628',
      address: '0x7739...1628',
      label: 'Offshore Non-KYC DEX',
      entity_type: 'Exchange',
      risk_score: 88,
      risk_level: 'HIGH' as RiskLevel,
      tx_count: 230,
      in_flow: 58000000,
      out_flow: 57000000
    }
  ];

  const allLinks = [
    {
      source: '0x3A8B01928374628192a01928472910395729199F',
      target: '0xA21F984B87d903C3f6d71b876E842189a42E891C',
      amount_inr: 8500000,
      asset: 'USDT',
      risk_score: 87,
      tx_hash: '0xbb5019...2735',
      label: '₹85.0 L'
    },
    {
      source: '0xA21F984B87d903C3f6d71b876E842189a42E891C',
      target: '0xB72A3C44910287Ee019Cff2198031AA4789E518D',
      amount_inr: 850000,
      asset: 'USDT',
      risk_score: 91,
      tx_hash: '0x72819a...50aa',
      label: '₹8.5 L (Hop 1)'
    },
    {
      source: '0xB72A3C44910287Ee019Cff2198031AA4789E518D',
      target: '0xC91B098ef324C41198A82b21764100EAA12B777A',
      amount_inr: 837250,
      asset: 'USDT',
      risk_score: 84,
      tx_hash: '0x883491...6273',
      label: '₹8.37 L (Hop 2)'
    },
    {
      source: '0xC91B098ef324C41198A82b21764100EAA12B777A',
      target: '0xD83E1122aef90487B216Ac8240984920042fE42F',
      amount_inr: 816000,
      asset: 'USDT',
      risk_score: 79,
      tx_hash: '0x992019...3829',
      label: '₹8.16 L (Hop 3)'
    },
    {
      source: '0xD83E1122aef90487B216Ac8240984920042fE42F',
      target: '0x9F4C3810237da8991209bca7165902194301131B',
      amount_inr: 782000,
      asset: 'USDT',
      risk_score: 96,
      tx_hash: '0xaa4019...2734',
      label: '₹7.82 L (Hop 4 Mixer)'
    },
    {
      source: '0xD83E1122aef90487B216Ac8240984920042fE42F',
      target: '0x5519827364510293847561928374615243516273',
      amount_inr: 34000,
      asset: 'USDT',
      risk_score: 45,
      tx_hash: '0xee9102...3312',
      label: '₹34 K (Peel Exit)'
    },
    {
      source: '0x9F4C3810237da8991209bca7165902194301131B',
      target: '0x7739182736451029384756192837461524351628',
      amount_inr: 750000,
      asset: 'USDT',
      risk_score: 92,
      tx_hash: '0xff1029...9944',
      label: '₹7.5 L (Hop 5 Offshore)'
    },
    {
      source: '0x9F4C3810237da8991209bca7165902194301131B',
      target: '0x6629182736451029384756192837461524351627',
      amount_inr: 32000,
      asset: 'USDT',
      risk_score: 52,
      tx_hash: '0xdd1029...7711',
      label: '₹32 K (Split)'
    },
    {
      source: '0xA21F984B87d903C3f6d71b876E842189a42E891C',
      target: '0x109283746aBcDEf7810293847561928374615a11',
      amount_inr: 2500000,
      asset: 'USDT',
      risk_score: 35,
      tx_hash: '0x112233...4455',
      label: '₹25.0 L (KYC Gateway)'
    }
  ];

  // Slice nodes and links based on depth
  let maxNodes = 4;
  if (depth === 2) maxNodes = 5;
  if (depth === 3) maxNodes = 6;
  if (depth === 4) maxNodes = 8;
  if (depth >= 5) maxNodes = 10;

  const activeNodes = allNodes.slice(0, maxNodes);
  const activeNodeIds = new Set(activeNodes.map(n => n.id));
  const activeLinks = allLinks.filter(l => activeNodeIds.has(l.source) && activeNodeIds.has(l.target));

  return {
    nodes: activeNodes,
    links: activeLinks
  };
};

// Calculate Risk Score with transparent formula:
// Risk Score = Velocity * 0.25 + Amount Anomaly * 0.20 + Counterparty * 0.20 + Network * 0.15 + Behavioral * 0.20
export const calculateRiskScore = (params: {
  velocity: number; // 0-100
  amountAnomaly: number; // 0-100
  counterparty: number; // 0-100
  networkConnectivity: number; // 0-100
  behavioralAnomaly: number; // 0-100
  weights?: {
    velocity: number;
    amountAnomaly: number;
    counterparty: number;
    networkConnectivity: number;
    behavioralAnomaly: number;
  };
}): {
  score: number;
  level: RiskLevel;
  breakdown: { factor: string; score: number; weight: number; contribution: number }[];
} => {
  const w = params.weights || {
    velocity: 0.25,
    amountAnomaly: 0.20,
    counterparty: 0.20,
    networkConnectivity: 0.15,
    behavioralAnomaly: 0.20
  };

  const cVelocity = params.velocity * w.velocity;
  const cAmount = params.amountAnomaly * w.amountAnomaly;
  const cCounterparty = params.counterparty * w.counterparty;
  const cNetwork = params.networkConnectivity * w.networkConnectivity;
  const cBehavioral = params.behavioralAnomaly * w.behavioralAnomaly;

  const total = Math.round(cVelocity + cAmount + cCounterparty + cNetwork + cBehavioral);
  const clamped = Math.max(0, Math.min(100, total));

  let level: RiskLevel = 'LOW';
  if (clamped >= 85) level = 'CRITICAL';
  else if (clamped >= 71) level = 'HIGH';
  else if (clamped >= 31) level = 'MEDIUM';

  return {
    score: clamped,
    level,
    breakdown: [
      { factor: 'Transaction Velocity', score: params.velocity, weight: w.velocity, contribution: Math.round(cVelocity) },
      { factor: 'Amount Anomaly', score: params.amountAnomaly, weight: w.amountAnomaly, contribution: Math.round(cAmount) },
      { factor: 'Counterparty Risk', score: params.counterparty, weight: w.counterparty, contribution: Math.round(cCounterparty) },
      { factor: 'Network Connectivity', score: params.networkConnectivity, weight: w.networkConnectivity, contribution: Math.round(cNetwork) },
      { factor: 'Behavioral Anomaly', score: params.behavioralAnomaly, weight: w.behavioralAnomaly, contribution: Math.round(cBehavioral) }
    ]
  };
};
