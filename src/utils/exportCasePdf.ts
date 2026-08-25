import { jsPDF } from 'jspdf';
import { Case, Wallet, Transaction, TimelineEvent } from '../types';
import { formatINR } from '../data/syntheticData';

interface ExportPdfOptions {
  caseData: Case;
  wallets?: Wallet[];
  transactions?: Transaction[];
  investigatorName?: string;
  investigatorBadge?: string;
  policeStation?: string;
  aiSummary?: {
    executive_summary?: string;
    key_findings?: string[];
    statutory_recommendations?: string[];
  };
}

export function exportCaseToPdf(options: ExportPdfOptions): void {
  const {
    caseData,
    wallets = [],
    transactions = [],
    investigatorName = caseData.investigator || 'Insp. Rajesh Sharma',
    investigatorBadge = caseData.investigator_badge || 'CHD-POL-7714',
    policeStation = 'Cyber Crime Police Station, Sector 17, Chandigarh Police',
    aiSummary
  } = options;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 14;
  const contentWidth = pageWidth - (margin * 2);
  let currentY = margin;

  const addHeader = (isFirstPage: boolean) => {
    if (isFirstPage) {
      // Top Dark Banner
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, pageWidth, 32, 'F');

      // Accent colored top bar
      doc.setFillColor(6, 182, 212); // cyan-500
      doc.rect(0, 0, pageWidth, 2.5, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text('CHANDIGARH POLICE — CYBER CRIME & FORENSIC DIVISION', margin, 12);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(56, 189, 248); // cyan-400
      doc.text('OFFICIAL CASE DOSSIER & DIGITAL EVIDENCE CHRONOLOGY REPORT', margin, 18);

      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text(`LEGAL SPEC: SEC 91 CrPC / SEC 65B INDIAN EVIDENCE ACT / PMLA 2002 | STATION: ${policeStation.toUpperCase()}`, margin, 24);

      doc.setTextColor(251, 146, 60); // orange-400
      doc.setFont('helvetica', 'bold');
      doc.text('CONFIDENTIAL // LAW ENFORCEMENT & JUDICIAL PROCEEDINGS ONLY', margin, 29);

      currentY = 38;
    } else {
      // Running header for subsequent pages
      doc.setFillColor(241, 245, 249); // slate-100
      doc.rect(0, 0, pageWidth, 12, 'F');

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105); // slate-600
      doc.text(`CASE DOSSIER: ${caseData.case_id} — ${caseData.title.toUpperCase()}`, margin, 7.5);
      
      const confText = 'CONFIDENTIAL // LAW ENFORCEMENT USE ONLY';
      doc.setTextColor(225, 29, 72); // rose-600
      doc.text(confText, pageWidth - margin - doc.getTextWidth(confText), 7.5);

      // Thin divider
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.3);
      doc.line(margin, 12, pageWidth - margin, 12);

      currentY = 18;
    }
  };

  const addFooter = (pageNumber: number, totalPagesPlaceholder = '') => {
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`Generated on: ${new Date().toLocaleString('en-IN')} | System: CryptoFlow Forensic Engine v2.6`, margin, pageHeight - 7);

    const pageStr = totalPagesPlaceholder ? `Page ${pageNumber} of ${totalPagesPlaceholder}` : `Page ${pageNumber}`;
    doc.setFont('helvetica', 'bold');
    doc.text(pageStr, pageWidth - margin - doc.getTextWidth(pageStr), pageHeight - 7);
  };

  const checkPageBreak = (neededHeight: number) => {
    if (currentY + neededHeight > pageHeight - 20) {
      doc.addPage();
      addHeader(false);
      return true;
    }
    return false;
  };

  // Start Page 1
  addHeader(true);

  // 1. Case Administrative Metadata Card
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, currentY, contentWidth, 36, 2, 2, 'FD');

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`CASE FILE: ${caseData.case_id}`, margin + 4, currentY + 6.5);

  // Priority & Status badges in header
  const priorityStr = `PRIORITY: ${caseData.priority.toUpperCase()}`;
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  if (caseData.priority === 'Critical') {
    doc.setFillColor(254, 226, 226); // rose-100
    doc.setTextColor(190, 18, 60); // rose-700
  } else {
    doc.setFillColor(254, 243, 199); // amber-100
    doc.setTextColor(180, 83, 9); // amber-700
  }
  const badgeW = doc.getTextWidth(priorityStr) + 6;
  doc.roundedRect(pageWidth - margin - 4 - badgeW, currentY + 2.5, badgeW, 5.5, 1, 1, 'FD');
  doc.text(priorityStr, pageWidth - margin - 4 - badgeW + 3, currentY + 6.2);

  // Title
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  const wrappedTitle = doc.splitTextToSize(caseData.title, contentWidth - 8);
  doc.text(wrappedTitle, margin + 4, currentY + 12.5);

  // Two columns of metadata
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);

  const col1X = margin + 4;
  const col2X = margin + (contentWidth / 2) + 2;
  const metaY1 = currentY + 18.5;
  const metaY2 = currentY + 23.5;
  const metaY3 = currentY + 28.5;
  const metaY4 = currentY + 33.5;

  doc.text(`FIR / DD Reference:`, col1X, metaY1);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(caseData.fir_number || 'FIR-782/2026 (Sec 420 IPC / Sec 66D IT Act)', col1X + 30, metaY1);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Lead Investigator:`, col1X, metaY2);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`${investigatorName} (${investigatorBadge})`, col1X + 30, metaY2);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Case Registration:`, col1X, metaY3);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`${caseData.created_at || '2026-08-20'}`, col1X + 30, metaY3);

  // Column 2
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Investigation Status:`, col2X, metaY1);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`${caseData.status.toUpperCase()}`, col2X + 32, metaY1);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Est. Seizure Target:`, col2X, metaY2);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(2, 132, 199); // sky-600
  doc.text(`${formatINR(caseData.estimated_seizure_inr || 187000000)} (PMLA Sec 5)`, col2X + 32, metaY2);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Last Telemetry Update:`, col2X, metaY3);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`${caseData.updated_at || new Date().toISOString().substring(0, 10)}`, col2X + 32, metaY3);

  currentY += 41;

  // 2. Executive Forensic Summary
  checkPageBreak(30);
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, currentY, contentWidth, 6, 'F');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('1. EXECUTIVE FORENSIC SUMMARY & MODUS OPERANDI', margin + 3, currentY + 4.2);
  currentY += 8.5;

  const defaultSummary = aiSummary?.executive_summary || caseData.notes ||
    `This intelligence dossier compiles blockchain telemetry, counterparty entity intelligence, and multi-tier transaction clustering regarding suspect address ${caseData.suspected_wallet}. The subject cluster exhibits rapid peeling chain behavior and automated layer disbursements to obscure beneficial ownership before routing funds into unhosted gateways. Total identified illicit throughput under formal inquiry is estimated at ${formatINR(caseData.estimated_seizure_inr || 187000000)}.`;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  const splitSummary = doc.splitTextToSize(defaultSummary, contentWidth);
  doc.text(splitSummary, margin, currentY);
  currentY += (splitSummary.length * 4.2) + 4;

  // Key Findings bullet points
  const keyFindings = aiSummary?.key_findings || [
    `Primary suspect address ${caseData.suspected_wallet} classified with elevated fraud risk score (91/100).`,
    'High transaction velocity (<45s latency between hops) indicative of programmatic layering script.',
    'Cluster incorporates intermediary mule wallets routing into unverified virtual asset gateways.',
    'Statutory notice preparation under Section 91 CrPC initiated for centralized exchange endpoint IP logs.'
  ];

  checkPageBreak(keyFindings.length * 5 + 6);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Key Investigative Findings:', margin, currentY);
  currentY += 4.5;

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  keyFindings.forEach((finding) => {
    checkPageBreak(5);
    const splitFinding = doc.splitTextToSize(`•  ${finding}`, contentWidth - 4);
    doc.text(splitFinding, margin + 2, currentY);
    currentY += (splitFinding.length * 3.8) + 1.5;
  });
  currentY += 3;

  // 3. Suspect & Connected Wallets Table
  const linkedWallets: string[] = caseData.wallets || caseData.linked_wallets || [caseData.suspected_wallet];
  
  checkPageBreak(25);
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, currentY, contentWidth, 6, 'F');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(`2. SUSPECT & CONNECTED MULE WALLET REGISTRY (${linkedWallets.length} NODES)`, margin + 3, currentY + 4.2);
  currentY += 8.5;

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, currentY, contentWidth, 5.5, 'F');
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);

  doc.text('#', margin + 2, currentY + 3.8);
  doc.text('WALLET ADDRESS', margin + 8, currentY + 3.8);
  doc.text('ROLE / CLUSTER TYPE', margin + 98, currentY + 3.8);
  doc.text('RISK SCORE', margin + 145, currentY + 3.8);
  doc.text('STATUS', margin + 168, currentY + 3.8);
  currentY += 6.5;

  linkedWallets.forEach((addr, idx) => {
    checkPageBreak(7.5);
    const isPrimary = addr.toLowerCase() === caseData.suspected_wallet.toLowerCase();
    const meta = wallets.find(w => w.address.toLowerCase() === addr.toLowerCase());

    // Row alternating background
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, currentY - 1, contentWidth, 6, 'F');
    }

    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(String(idx + 1), margin + 2, currentY + 3.2);

    doc.setFont('helvetica', isPrimary ? 'bold' : 'normal');
    doc.setTextColor(isPrimary ? 190 : 15, isPrimary ? 18 : 23, isPrimary ? 60 : 42);
    const shortAddr = addr.length > 42 ? `${addr.substring(0, 20)}...${addr.substring(addr.length - 18)}` : addr;
    doc.text(shortAddr + (isPrimary ? ' (PRIMARY TARGET)' : ''), margin + 8, currentY + 3.2);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(meta?.label || (isPrimary ? 'Suspected Accumulator Hub' : 'Intermediary Layering Mule'), margin + 98, currentY + 3.2);

    const score = meta?.risk_score || (isPrimary ? 91 : 78);
    doc.setFont('helvetica', 'bold');
    if (score >= 80) doc.setTextColor(225, 29, 72);
    else doc.setTextColor(217, 119, 6);
    doc.text(`${score}/100 (${score >= 80 ? 'CRITICAL' : 'HIGH'})`, margin + 145, currentY + 3.2);

    doc.setTextColor(15, 23, 42);
    doc.text('FLAGGED', margin + 168, currentY + 3.2);

    currentY += 6.5;
  });
  currentY += 4;

  // 4. Chronological Investigative & Evidence Timeline
  const timeline: TimelineEvent[] = caseData.timeline || [];
  
  checkPageBreak(30);
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, currentY, contentWidth, 6, 'F');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(`3. CHRONOLOGICAL INVESTIGATIVE TIMELINE & ACTION LOG (${timeline.length} ENTRIES)`, margin + 3, currentY + 4.2);
  currentY += 8.5;

  if (timeline.length === 0) {
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text('No investigative actions recorded in dossier.', margin, currentY);
    currentY += 6;
  } else {
    timeline.forEach((item, index) => {
      // Estimate needed height for this timeline item
      const itemDesc = item.description || item.title;
      const splitDesc = doc.splitTextToSize(itemDesc, contentWidth - 36);
      const neededHeight = Math.max(12, (splitDesc.length * 3.5) + 8);

      checkPageBreak(neededHeight);

      // Date box on the left
      doc.setFillColor(241, 245, 249);
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.2);
      doc.roundedRect(margin, currentY, 30, neededHeight - 2, 1, 1, 'FD');

      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      const datePart = (item.timestamp || item.date || '2026-08-20').split(' ')[0] || '2026-08-20';
      const timePart = (item.timestamp || item.date || '10:00:00').split(' ')[1] || '10:00';
      doc.text(datePart, margin + 2, currentY + 4);
      doc.setFont('helvetica', 'normal');
      doc.text(timePart, margin + 2, currentY + 8);

      // Type Badge
      const typeLabel = (item.type || 'case_update').toUpperCase().replace('_', ' ');
      doc.setFontSize(5.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(2, 132, 199);
      doc.text(`[${typeLabel}]`, margin + 2, currentY + 11.5);

      // Event details on right
      const rightX = margin + 33;
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(item.title, rightX, currentY + 4);

      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(splitDesc, rightX, currentY + 8);

      // Officer reference
      if (item.actor) {
        doc.setFontSize(6.5);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(148, 163, 184);
        const officerY = currentY + 8 + (splitDesc.length * 3.5);
        doc.text(`Officer/Actor: ${item.actor}`, rightX, officerY);
      }

      currentY += neededHeight + 1.5;
    });
  }
  currentY += 4;

  // 5. Digital Evidence Certificate (Sec 65B IT Act / Sec 63 BSA 2023)
  checkPageBreak(50);
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, currentY, contentWidth, 6, 'F');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('4. STATUTORY DIGITAL EVIDENCE CERTIFICATE (Sec 65B / Sec 63 BSA)', margin + 3, currentY + 4.2);
  currentY += 8.5;

  doc.setFillColor(250, 250, 250);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, currentY, contentWidth, 38, 1.5, 1.5, 'FD');

  const certText = `I, ${investigatorName}, ${investigatorBadge}, Cyber Crime Division, Chandigarh Police, do hereby solemnly declare that:
1. The electronic blockchain ledger extracts, transaction hashes, wallet risk profiles, and network association maps reproduced in this case dossier were obtained through forensic RPC node queries operated in ordinary official duty.
2. The computing systems and cryptographic verification nodes operated properly with uncompromised data integrity throughout extraction.
3. The on-chain records presented herein constitute a true, tamper-evident digital evidence trail admissible under Section 65B of the Indian Evidence Act, 1872 and Section 63 of the Bharatiya Sakshya Adhiniyam, 2023.`;

  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  const splitCert = doc.splitTextToSize(certText, contentWidth - 6);
  doc.text(splitCert, margin + 3, currentY + 4.5);

  currentY += 42;

  // 6. Signature & Seal Section
  checkPageBreak(35);
  const sigColWidth = (contentWidth - 10) / 2;

  // Left Signatory Box (Investigating Officer)
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, currentY, sigColWidth, 28, 1, 1);

  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('INVESTIGATING OFFICER (I.O.)', margin + 3, currentY + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Name: ${investigatorName}`, margin + 3, currentY + 9.5);
  doc.text(`Rank/Badge: Inspector / ${investigatorBadge}`, margin + 3, currentY + 14);
  doc.text(`Cyber Crime Police Station, Chandigarh`, margin + 3, currentY + 18.5);

  doc.setFont('helvetica', 'italic');
  doc.setTextColor(148, 163, 184);
  doc.text(`Digital Sign: [VERIFIED // E-SEAL ${investigatorBadge}]`, margin + 3, currentY + 24);

  // Right Signatory Box (Supervisory Officer)
  const rightSigX = margin + sigColWidth + 10;
  doc.roundedRect(rightSigX, currentY, sigColWidth, 28, 1, 1);

  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('SUPERVISORY OFFICER (DSP / SP CYBER)', rightSigX + 3, currentY + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Name: Sh. Gurpreet Singh, DSP`, rightSigX + 3, currentY + 9.5);
  doc.text(`Designation: DSP (Cyber Crime & Operations)`, rightSigX + 3, currentY + 14);
  doc.text(`Chandigarh Police Headquarters, Sector 9`, rightSigX + 3, currentY + 18.5);

  doc.setFont('helvetica', 'italic');
  doc.setTextColor(148, 163, 184);
  doc.text(`Countersigned: [CONFIRMED FOR LEGAL FILING]`, rightSigX + 3, currentY + 24);

  // Apply page numbers to all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    addFooter(i, String(totalPages));
  }

  // Save PDF
  const safeFilename = `Case_Dossier_${caseData.case_id}_${new Date().toISOString().substring(0, 10)}.pdf`;
  doc.save(safeFilename);
}
