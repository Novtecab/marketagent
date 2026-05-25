import React, { useState } from 'react';
import { Network, Map, Cpu, Zap, Radio, Globe, RefreshCcw, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GraphNode {
  id: string;
  label: string;
  zip: string;
  x: number;
  y: number;
  type: 'hub' | 'satellite' | 'perimeter';
  metric: string;
  riskSeverity: 'none' | 'moderate' | 'peak';
}

interface GraphEdge {
  from: string;
  to: string;
  weight: string;
  latency: string;
  active: boolean;
}

const NODES_DATA: Record<string, GraphNode[]> = {
  'The Cleaning Authority': [
    { id: 'n1', label: 'Primary Dispatch Hub', zip: '75024', x: 200, y: 150, type: 'hub', metric: '1.2s Dispatch', riskSeverity: 'none' },
    { id: 'n2', label: 'West Plano Cluster', zip: '75093', x: 80, y: 80, type: 'satellite', metric: '1.8s Routing', riskSeverity: 'moderate' },
    { id: 'n3', label: 'Legacy Business Park', zip: '75025', x: 320, y: 90, type: 'satellite', metric: '1.4s Routing', riskSeverity: 'none' },
    { id: 'n4', label: 'Frisco South Perimeter', zip: '75034', x: 120, y: 240, type: 'perimeter', metric: '2.4s Propagation', riskSeverity: 'peak' },
    { id: 'n5', label: 'Allen West Gateway', zip: '75035', x: 280, y: 230, type: 'perimeter', metric: '2.1s Propagation', riskSeverity: 'none' },
  ],
  'Mister Sparky': [
    { id: 'n1', label: 'Central Grid Controller', zip: '75024', x: 200, y: 150, type: 'hub', metric: '0.8s Dispatch', riskSeverity: 'none' },
    { id: 'n2', label: 'Industrial Grid A', zip: '75093', x: 100, y: 90, type: 'satellite', metric: '1.1s Routing', riskSeverity: 'none' },
    { id: 'n3', label: 'Commercial Parkway', zip: '75025', x: 300, y: 100, type: 'satellite', metric: '1.2s Routing', riskSeverity: 'none' },
    { id: 'n4', label: 'Residential Sector 4', zip: '75034', x: 110, y: 230, type: 'perimeter', metric: '1.9s Propagation', riskSeverity: 'peak' },
    { id: 'n5', label: 'Substation Outer Bounds', zip: '75035', x: 290, y: 220, type: 'perimeter', metric: '2.3s Propagation', riskSeverity: 'moderate' },
  ]
};

const EDGES_DATA: Record<string, GraphEdge[]> = {
  'The Cleaning Authority': [
    { from: 'n1', to: 'n2', weight: '1.4 miles', latency: '40ms', active: true },
    { from: 'n1', to: 'n3', weight: '2.1 miles', latency: '65ms', active: true },
    { from: 'n1', to: 'n4', weight: '4.7 miles', latency: '120ms', active: true },
    { from: 'n1', to: 'n5', weight: '3.9 miles', latency: '95ms', active: false },
    { from: 'n2', to: 'n4', weight: '1.8 miles', latency: '35ms', active: false },
    { from: 'n3', to: 'n5', weight: '2.2 miles', latency: '50ms', active: true },
  ],
  'Mister Sparky': [
    { from: 'n1', to: 'n2', weight: '1.1 miles', latency: '25ms', active: true },
    { from: 'n1', to: 'n3', weight: '2.4 miles', latency: '55ms', active: true },
    { from: 'n1', to: 'n4', weight: '3.8 miles', latency: '90ms', active: true },
    { from: 'n1', to: 'n5', weight: '4.2 miles', latency: '110ms', active: false },
    { from: 'n2', to: 'n4', weight: '1.9 miles', latency: '42ms', active: true },
    { from: 'n3', to: 'n5', weight: '2.0 miles', latency: '48ms', active: false },
  ]
};

export function City2GraphVisual({ selectedFranchise }: { selectedFranchise: string }) {
  const [activeAlgorithm, setActiveAlgorithm] = useState<'propagation' | 'spanning' | 'cluster'>('propagation');
  const [selectedNode, setSelectedNode] = useState<string | null>('n1');

  // Fallback to 'The Cleaning Authority' if franchise details are not direct in mock object
  const nodes = NODES_DATA[selectedFranchise] || NODES_DATA['The Cleaning Authority'];
  const edges = EDGES_DATA[selectedFranchise] || EDGES_DATA['The Cleaning Authority'];

  const currentNodeObj = nodes.find(n => n.id === selectedNode) || nodes[0];

  // Dynamically modify edge rendering based on algorithm for interactive flavor
  const getVisibleEdges = () => {
    if (activeAlgorithm === 'spanning') {
      // Return edges forming a tree (no cycles/inactive pruned)
      return edges.filter(e => e.from === 'n1' || e.to === 'n5');
    }
    if (activeAlgorithm === 'cluster') {
      // Focus on local satellite nodes
      return edges.filter(e => e.from !== 'n1' || e.active);
    }
    return edges;
  };

  const visibleEdges = getVisibleEdges();

  return (
    <div id="city2graph-spatial-support" className="bg-slate-900 border border-slate-800 text-white p-6 rounded-2xl shadow-xl mt-8 relative overflow-hidden">
      {/* Wave decor in corner */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-505/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header Title Grid */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5 pb-4 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 px-2 rounded bg-indigo-500/15 text-indigo-400 text-[10px] font-mono font-bold tracking-wider uppercase border border-indigo-500/20">
              City2Graph v2.1
            </span>
            <span className="text-xs text-slate-450 font-mono flex items-center gap-1">
              <Radio size={12} className="text-emerald-400 animate-pulse" />
              Real-time Geospatial Adjacency Network
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-1.5 flex items-center gap-2">
            <Globe size={18} className="text-indigo-400" />
            Geospatial Network Analyzer
          </h3>
        </div>

        {/* Algorithm selection drawer tabs */}
        <div className="flex flex-wrap gap-1 bg-slate-950 p-1 rounded-xl border border-slate-805 shrink-0">
          <button
            onClick={() => setActiveAlgorithm('propagation')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold select-none transition-all cursor-pointer ${
              activeAlgorithm === 'propagation' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Propagation Vectors
          </button>
          <button
            onClick={() => setActiveAlgorithm('spanning')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold select-none transition-all cursor-pointer ${
              activeAlgorithm === 'spanning' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Minimum Spanning
          </button>
          <button
            onClick={() => setActiveAlgorithm('cluster')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold select-none transition-all cursor-pointer ${
              activeAlgorithm === 'cluster' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Cluster Mesh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Interactive Topology Canvas */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div className="bg-slate-950/90 rounded-xl border border-slate-850 p-4 relative flex-1 flex flex-col justify-center min-h-[340px]">
            {/* Legend overlays */}
            <div className="absolute top-3 left-3 bg-slate-900/90 border border-slate-800 p-2.5 rounded-lg text-[10px] space-y-1.5 z-10 select-none shadow-md backdrop-blur-xs">
              <span className="font-bold text-slate-400 uppercase tracking-widest block font-mono">Legend Matrix</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-550 border border-white"></span>
                <span className="text-slate-300">Central Hub Node</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                <span className="text-slate-300">Satellite Region Grid</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
                <span className="text-rose-400">Active Risk Cluster</span>
              </div>
            </div>

            {/* Canvas Coordinates SVG */}
            <svg 
              viewBox="0 0 400 300"
              className="w-full h-auto max-h-[290px] select-none scale-100 overflow-visible transition-transform duration-300"
            >
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="15" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#4338ca" />
                </marker>
                <marker id="arrow-active" viewBox="0 0 10 10" refX="16" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#0ea5e9" />
                </marker>
              </defs>

              {/* Draw Edges Connection Lines */}
              {visibleEdges.map((edge, i) => {
                const fromNode = nodes.find(n => n.id === edge.from);
                const toNode = nodes.find(n => n.id === edge.to);
                if (!fromNode || !toNode) return null;

                const isEdgeHighlighted = selectedNode === edge.from || selectedNode === edge.to;
                
                return (
                  <g key={`${edge.from}-${edge.to}-${i}`}>
                    <line
                      x1={fromNode.x}
                      y1={fromNode.y}
                      x2={toNode.x}
                      y2={toNode.y}
                      stroke={isEdgeHighlighted ? '#3b82f6' : edge.active ? '#312e81' : '#1e293b'}
                      strokeWidth={isEdgeHighlighted ? 2.5 : edge.active ? 1.5 : 1}
                      strokeDasharray={edge.active ? 'none' : '4,4'}
                      markerEnd={edge.active ? 'url(#arrow-active)' : 'url(#arrow)'}
                      className="transition-all duration-300"
                    />
                    {/* Weight Label text */}
                    {isEdgeHighlighted && (
                      <g>
                        <rect
                          x={(fromNode.x + toNode.x) / 2 - 24}
                          y={(fromNode.y + toNode.y) / 2 - 8}
                          width={48}
                          height={12}
                          rx={3}
                          fill="#0f172a"
                          stroke="#1e293b"
                          strokeWidth={1}
                        />
                        <text
                          x={(fromNode.x + toNode.x) / 2}
                          y={(fromNode.y + toNode.y) / 2}
                          dy={1}
                          textAnchor="middle"
                          fill="#cbd5e1"
                          className="font-mono text-[7px]"
                        >
                          {edge.weight}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Draw Nodes circles */}
              {nodes.map(node => {
                const isSelected = selectedNode === node.id;
                const isHub = node.type === 'hub';
                const hasRisk = node.riskSeverity !== 'none';

                let strokeColor = '#312e81';
                if (isSelected) strokeColor = '#6366f1';
                else if (hasRisk) strokeColor = '#be123c';

                return (
                  <g 
                    key={node.id}
                    onClick={() => setSelectedNode(node.id)}
                    className="cursor-pointer"
                  >
                    {/* Ring glow for selected or risk points */}
                    {(isSelected || hasRisk) && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isHub ? 18 : 14}
                        fill="none"
                        stroke={hasRisk ? '#be123c' : '#4f46e5'}
                        strokeWidth={1.5}
                        className="animate-ping opacity-35"
                      />
                    )}

                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isHub ? 12 : 9}
                      fill={isHub ? '#4f46e5' : hasRisk ? '#e11d48' : '#1e1b4b'}
                      stroke={strokeColor}
                      strokeWidth={2}
                      className="transition-all duration-200 hover:scale-110"
                    />

                    {/* Short visual ZIP text inside satellite nodes */}
                    <text
                      x={node.x}
                      y={node.y}
                      dy={3}
                      textAnchor="middle"
                      fill="#ffffff"
                      className="font-mono text-[8px] font-bold pointer-events-none select-none"
                    >
                      {node.zip.substring(2)}
                    </text>

                    {/* Hover tooltip tag or active indicator label */}
                    <text
                      x={node.x}
                      y={node.y - (isHub ? 16 : 13)}
                      textAnchor="middle"
                      fill={isSelected ? '#a5b4fc' : node.riskSeverity === 'peak' ? '#fda4af' : '#94a3b8'}
                      className="font-sans text-[8.5px] font-bold pointer-events-none select-none transition-colors"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Synchronized indicator */}
            <div className="absolute bottom-3 right-3 flex items-center gap-1.5 text-[9px] font-mono text-slate-500 font-semibold select-none bg-slate-900 border border-slate-800 p-1.5 rounded">
              <RefreshCcw size={10} className="animate-spin text-indigo-400" />
              <span>State Mesh Sync Complete</span>
            </div>
          </div>
        </div>

        {/* Right Column: Diagnostic Summary and ADK Connection */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="bg-slate-950/70 p-4.5 rounded-xl border border-slate-850 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center border-b border-slate-800/80 pb-2.5 mb-3.5">
                <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase font-mono tracking-wider">
                  <Network size={14} className="text-indigo-400" />
                  <span>Node Diagnostics</span>
                </h4>
                <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-900/20 border border-indigo-800/30 px-1.5 py-0.5 rounded">
                  Zip {currentNodeObj.zip}
                </span>
              </div>

              {/* Node Metrics Cards */}
              <div className="space-y-3">
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Placement:</span>
                    <span className="font-semibold text-slate-200 capitalise">{currentNodeObj.type} Point</span>
                  </div>
                  <div className="flex justify-between items-center text-xs mt-1.5">
                    <span className="text-slate-400 font-medium">Internal Label:</span>
                    <span className="font-mono text-[11px] text-indigo-300 font-bold">{currentNodeObj.label}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs mt-1.5">
                    <span className="text-slate-400 font-medium">ADK Metric:</span>
                    <span className="font-mono text-slate-100 font-bold text-[11px]">{currentNodeObj.metric}</span>
                  </div>
                </div>

                {/* Risk profile alert embedded */}
                {currentNodeObj.riskSeverity !== 'none' && (
                  <div className="p-3 bg-rose-950/25 border border-rose-900/35 rounded-lg text-xs leading-normal">
                    <p className="font-bold text-rose-400 flex items-center gap-1">
                      <Zap size={12} className="text-rose-400 animate-bounce" />
                      Critical Geospatial Threat Alert
                    </p>
                    <p className="text-[11px] text-slate-300 mt-1">
                      This zone falls short of revenue conversion thresholds. Routing pipelines managed on <span className="text-indigo-300 underline font-semibold">adk.dev</span> are flagging a dispatch disconnect.
                    </p>
                  </div>
                )}
              </div>

              {/* Real Agent Integration via adk.dev explanation */}
              <div className="mt-4 pt-3.5 border-t border-slate-800">
                <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1 mb-2">
                  <Cpu size={12} className="text-indigo-400" />
                  <span>ADK.dev Integration Pipeline</span>
                </h5>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Real autonomous routing is managed on the <span className="font-bold text-slate-200">adk.dev</span> platform. Instead of simple static thresholds, City2Graph generates a stateful spatial tree, enabling ADK agents to choose the best dispatch path.
                </p>
              </div>
            </div>

            {/* Quick action simulation trigger */}
            <div className="mt-4 pt-3 border-t border-slate-800/80">
              <div className="bg-indigo-950/20 border border-indigo-900/20 p-2.5 rounded-lg flex items-start gap-2 text-xs text-indigo-200">
                <Info size={14} className="shrink-0 mt-0.5 text-indigo-400" />
                <p className="text-[10.5px] leading-relaxed">
                  <strong>How to use:</strong> Hover or click various nodes in the network topology map to inspect geographical dispatch latencies and trigger edge actions dynamically.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
