import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Play, 
  Pause, 
  Layers, 
  ShieldAlert, 
  ArrowUpRight, 
  Share2, 
  Copy, 
  Check, 
  ExternalLink, 
  Info,
  Maximize2,
  Sparkles,
  Search
} from 'lucide-react';
import { GraphNode, GraphEdge, Wallet, NavigationTab } from '../types';
import { formatINR } from '../data/syntheticData';

interface NetworkAnalysisViewProps {
  initialTargetAddress?: string;
  graphData: { nodes: GraphNode[]; edges: GraphEdge[] };
  wallets: Wallet[];
  onInvestigateWallet: (address: string) => void;
  onRunAIScan: (walletAddress: string) => void;
}

export const NetworkAnalysisView: React.FC<NetworkAnalysisViewProps> = ({
  initialTargetAddress,
  graphData,
  wallets,
  onInvestigateWallet,
  onRunAIScan
}) => {
  const [selectedHopDepth, setSelectedHopDepth] = useState<number>(3);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [isPhysicsRunning, setIsPhysicsRunning] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [targetAddress, setTargetAddress] = useState<string>(
    initialTargetAddress || '0xA21F984B87d903C3f6d71b876E842189a42E891C'
  );

  const svgRef = useRef<SVGSVGElement | null>(null);
  const simulationRef = useRef<d3.Simulation<d3.SimulationNodeDatum, undefined> | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  useEffect(() => {
    if (initialTargetAddress) {
      setTargetAddress(initialTargetAddress);
    }
  }, [initialTargetAddress]);

  // Filter nodes & edges based on hop depth from target
  const filteredData = React.useMemo(() => {
    const nodes = graphData.nodes.filter(n => (n.hop_distance || 0) <= selectedHopDepth);
    const nodeIds = new Set(nodes.map(n => n.id));
    const edges = graphData.edges.filter(
      e => nodeIds.has(typeof e.source === 'object' ? (e.source as any).id : e.source) &&
           nodeIds.has(typeof e.target === 'object' ? (e.target as any).id : e.target)
    );
    return { nodes, edges };
  }, [graphData, selectedHopDepth]);

  // Initialize and update D3 Force Simulation
  useEffect(() => {
    if (!svgRef.current) return;

    const width = svgRef.current.clientWidth || 800;
    const height = svgRef.current.clientHeight || 580;

    // Clear previous SVG contents
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Defs for arrow markers and glow filters
    const defs = svg.append('defs');

    // Arrow markers for normal, high-risk, and mixer edges
    const createMarker = (id: string, color: string) => {
      defs.append('marker')
        .attr('id', id)
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 22)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', color);
    };

    createMarker('arrow-default', '#38bdf8');
    createMarker('arrow-high', '#f43f5e');
    createMarker('arrow-mixer', '#a855f7');

    // Container group for zooming & panning
    const g = svg.append('g').attr('class', 'network-graph-container');

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    // Clone data for D3 mutation
    const nodes: any[] = filteredData.nodes.map(d => ({ ...d }));
    const links: any[] = filteredData.edges.map(d => ({ ...d }));

    // Create D3 Force Simulation
    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((d: any) => d.id).distance(120))
      .force('charge', d3.forceManyBody().strength(-380))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(36));

    simulationRef.current = simulation;

    // Draw Links
    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', (d: any) => d.risk_score >= 80 ? '#f43f5e' : d.is_mixer ? '#a855f7' : '#0284c7')
      .attr('stroke-width', (d: any) => Math.max(1.8, Math.min(4.5, (d.amount_inr / 5000000) * 2)))
      .attr('stroke-opacity', 0.8)
      .attr('stroke-dasharray', '5, 4')
      .attr('marker-end', (d: any) => d.risk_score >= 80 ? 'url(#arrow-high)' : d.is_mixer ? 'url(#arrow-mixer)' : 'url(#arrow-default)');

    // Draw Link Labels (Amounts in INR)
    const linkText = g.append('g')
      .attr('class', 'link-labels')
      .selectAll('text')
      .data(links)
      .enter()
      .append('text')
      .attr('font-size', '9px')
      .attr('font-family', 'monospace')
      .attr('fill', '#94a3b8')
      .attr('text-anchor', 'middle')
      .attr('dy', -4)
      .text((d: any) => `₹${(d.amount_inr / 100000).toFixed(1)}L`);

    // Draw Nodes Group
    const node = g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('cursor', 'pointer')
      .call(
        d3.drag<SVGGElement, any>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      )
      .on('click', (event, d) => {
        setSelectedNode(d);
      });

    // Node Outer Pulse Ring (if Target or Critical)
    node.filter((d: any) => d.risk_score >= 85 || d.id === targetAddress)
      .append('circle')
      .attr('r', (d: any) => (d.id === targetAddress ? 26 : 22))
      .attr('fill', 'none')
      .attr('stroke', (d: any) => (d.id === targetAddress ? '#38bdf8' : '#f43f5e'))
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '3, 3')
      .attr('opacity', 0.8)
      .attr('class', 'animate-spin');

    // Node Main Circle
    node.append('circle')
      .attr('r', (d: any) => (d.id === targetAddress ? 18 : 14))
      .attr('fill', (d: any) => {
        if (d.id === targetAddress) return '#0284c7'; // Target blue
        if (d.entity_type === 'Mixer' || d.entity_type === 'Sanctioned') return '#9333ea'; // Mixer Purple
        if (d.risk_level === 'CRITICAL' || d.risk_level === 'HIGH') return '#ef4444'; // Red
        if (d.risk_level === 'MEDIUM') return '#f59e0b'; // Amber
        return '#10b981'; // Green
      })
      .attr('stroke', '#0f172a')
      .attr('stroke-width', 2.5);

    // Node Labels
    node.append('text')
      .attr('dy', 26)
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .attr('font-weight', 'bold')
      .attr('fill', '#f1f5f9')
      .text((d: any) => d.label || `${d.id.substring(0, 4)}...${d.id.substring(d.id.length - 3)}`);

    // Node Score Badge
    node.append('text')
      .attr('dy', 4)
      .attr('text-anchor', 'middle')
      .attr('font-size', '9px')
      .attr('font-weight', 'bold')
      .attr('fill', '#ffffff')
      .text((d: any) => d.risk_score);

    // Tick Handler
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      linkText
        .attr('x', (d: any) => (d.source.x + d.target.x) / 2)
        .attr('y', (d: any) => (d.source.y + d.target.y) / 2);

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    // Default select target node if none selected
    const initialNode = nodes.find((n: any) => n.id === targetAddress) || nodes[0];
    if (initialNode && !selectedNode) {
      setSelectedNode(initialNode);
    }

    return () => {
      simulation.stop();
    };
  }, [filteredData, targetAddress]);

  // Controls Handlers
  const handleZoomIn = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().call(zoomBehaviorRef.current.scaleBy, 1.3);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().call(zoomBehaviorRef.current.scaleBy, 0.7);
    }
  };

  const handleResetZoom = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
    }
  };

  const togglePhysics = () => {
    if (!simulationRef.current) return;
    if (isPhysicsRunning) {
      simulationRef.current.stop();
      setIsPhysicsRunning(false);
    } else {
      simulationRef.current.alpha(0.3).restart();
      setIsPhysicsRunning(true);
    }
  };

  const handleCopyNodeAddress = (addr: string) => {
    navigator.clipboard.writeText(addr);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Suspicious Network Summary Banner (Requirement Section 7) */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/40 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <ShieldAlert className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-base font-bold text-white tracking-tight">
                Suspicious Syndicate Flow Graph: Cluster #CL-9082
              </h1>
              <p className="text-xs text-slate-400">
                Multi-Hop Automated Tracing & Anonymization Mixer Gateway Detection
              </p>
            </div>
          </div>
        </div>

        {/* Cluster Stats */}
        <div className="flex items-center gap-4 flex-wrap bg-slate-950/80 px-4 py-2.5 rounded-xl border border-slate-800">
          <div className="text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Wallets</span>
            <span className="text-sm font-bold font-mono text-white">12 Nodes</span>
          </div>
          <div className="w-px h-6 bg-slate-800" />
          <div className="text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Transactions</span>
            <span className="text-sm font-bold font-mono text-cyan-400">27 Hops</span>
          </div>
          <div className="w-px h-6 bg-slate-800" />
          <div className="text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Flow</span>
            <span className="text-sm font-bold font-mono text-emerald-400">₹18.7 Cr</span>
          </div>
          <div className="w-px h-6 bg-slate-800" />
          <div className="text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Cluster Risk</span>
            <span className="text-sm font-extrabold font-mono text-rose-400">94 / 100</span>
          </div>
        </div>
      </div>

      {/* Main Visualizer Stage + Details Sidepanel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Canvas Left 2 Cols */}
        <div className="lg:col-span-2 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl overflow-hidden flex flex-col relative">
          {/* Top Controls Toolbar */}
          <div className="p-3.5 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            {/* Hop Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-400 mr-1">Trace Depth:</span>
              {[1, 2, 3, 4, 5].map((hop) => (
                <button
                  key={hop}
                  onClick={() => setSelectedHopDepth(hop)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    selectedHopDepth === hop
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {hop} {hop === 1 ? 'Hop' : 'Hops'}
                </button>
              ))}
            </div>

            {/* Canvas Action Controls */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleZoomIn}
                title="Zoom In"
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={handleZoomOut}
                title="Zoom Out"
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={handleResetZoom}
                title="Reset View"
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={togglePhysics}
                title={isPhysicsRunning ? 'Freeze Physics' : 'Resume Physics'}
                className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                  isPhysicsRunning
                    ? 'bg-cyan-950 text-cyan-400 border-cyan-500/30'
                    : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
              >
                {isPhysicsRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPhysicsRunning ? 'Active' : 'Paused'}</span>
              </button>
            </div>
          </div>

          {/* D3 Graph SVG Canvas */}
          <div className="relative flex-1 min-h-[520px] bg-slate-950/60">
            {/* Background Grid Accent */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:2.5rem_2.5rem]" />

            <svg ref={svgRef} className="w-full h-full min-h-[520px] select-none" />

            {/* Graph Legend Overlay */}
            <div className="absolute bottom-3 left-3 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 backdrop-blur-md text-[10px] space-y-1.5 pointer-events-none shadow-lg">
              <div className="font-bold text-slate-300 mb-1">Color Legend:</div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
                <span className="text-slate-300">Target Root Node</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="text-slate-300">Flagged High-Risk (≥71)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                <span className="text-slate-300">Mixer / Tumbler Node</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-slate-300">Medium Risk Intermediary</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-slate-300">Low Risk Terminal Node</span>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Node Details Side Panel (Requirement Section 7) */}
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl p-5 flex flex-col justify-between space-y-4">
          {selectedNode ? (
            <div className="space-y-5">
              {/* Header */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Selected Graph Node
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    selectedNode.risk_score >= 85 ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                    selectedNode.risk_score >= 71 ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                    'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  }`}>
                    {selectedNode.risk_level || 'HIGH'} RISK
                  </span>
                </div>

                <div className="mt-2 p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-xs text-white truncate">{selectedNode.label || 'Target Wallet'}</p>
                      <p className="font-mono text-[11px] text-cyan-300 break-all mt-0.5">{selectedNode.id}</p>
                    </div>
                    <button
                      onClick={() => handleCopyNodeAddress(selectedNode.id)}
                      className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 cursor-pointer shrink-0"
                      title="Copy Address"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Node Score & Hop Depth */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Risk Score</span>
                  <p className="text-xl font-bold font-mono text-rose-400 mt-0.5">{selectedNode.risk_score} / 100</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Hop Distance</span>
                  <p className="text-xl font-bold font-mono text-cyan-400 mt-0.5">Hop {selectedNode.hop_distance || 0}</p>
                </div>
              </div>

              {/* Node In / Out Values */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80">
                  <span className="text-slate-400">Total Inbound Flow</span>
                  <span className="font-mono font-bold text-emerald-400">{formatINR(selectedNode.incoming_value || 124000000)}</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80">
                  <span className="text-slate-400">Total Outbound Flow</span>
                  <span className="font-mono font-bold text-rose-400">{formatINR(selectedNode.outgoing_value || 118000000)}</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80">
                  <span className="text-slate-400">Total Transactions</span>
                  <span className="font-mono font-bold text-white">{selectedNode.transaction_count || 48} txns</span>
                </div>
              </div>

              {/* Risk Indicators */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase text-slate-400 block">Flagged Characteristics</span>
                <div className="space-y-1.5 text-[11px]">
                  {(selectedNode.risk_factors || [
                    'Multi-hop rapid disbursement',
                    'Direct connection to mixer pool',
                    'Abnormal volume concentration'
                  ]).map((rf, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-slate-300">
                      <span className="text-rose-400 shrink-0">⚠️</span>
                      <span>{rf}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 space-y-2 my-auto">
              <Info className="w-8 h-8 mx-auto text-slate-600" />
              <p className="text-xs">Click on any graph node to inspect forensic metadata and connected routes.</p>
            </div>
          )}

          {/* Action Buttons for Selected Node */}
          {selectedNode && (
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <button
                onClick={() => onInvestigateWallet(selectedNode.id)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-md shadow-cyan-950 transition-all cursor-pointer"
              >
                <span>Investigate This Node</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onRunAIScan(selectedNode.id)}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>AI Forensic Report</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
