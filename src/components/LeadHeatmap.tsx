import React from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Move, X, Bot, AlertTriangle, CheckCircle, ArrowRight, Zap } from 'lucide-react';
import { getFranchiseLeadDensity, getFranchiseFunnelData, getFranchiseRevenueDrivers } from '../data/franchiseData';

const agentColors: Record<string, { bgClass: string, textClass: string }> = {
  'Acquisition Agent': { bgClass: 'bg-indigo-500', textClass: 'text-indigo-400' },
  'Lead Response Agent': { bgClass: 'bg-emerald-500', textClass: 'text-emerald-400' },
  'Review & Advocacy Agent': { bgClass: 'bg-rose-500', textClass: 'text-rose-400' },
  'Analytics Agent': { bgClass: 'bg-amber-500', textClass: 'text-amber-400' },
};

function getAgentColors(name: string) {
  return agentColors[name] || { bgClass: 'bg-slate-500', textClass: 'text-slate-400' };
}

// Deterministic string hashing to ensure matching profiles across sections
function getHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

export function LeadHeatmap({ 
  geoFilter, 
  onZipClick, 
  selectedFranchise 
}: { 
  geoFilter: string[]; 
  onZipClick: (zip: string) => void; 
  selectedFranchise: string;
}) {
  const { zipData, zipDriverBreakdown } = getFranchiseLeadDensity(selectedFranchise);
  const { funnel, targets } = getFranchiseFunnelData(selectedFranchise);

  // Declare global risk analyzer
  const getZipRisk = (zip: string) => {
    const zipHash = getHash(zip + selectedFranchise);
    const zipFunnel = funnel[zip] || { lead: 1, visit: 0, quote: 0, sale: 0 };
    const zipTarget = targets[zip] || { lead: 1, visit: 1, quote: 1, sale: 1 };
    
    const salesRatio = zipTarget.sale > 0 ? (zipFunnel.sale / zipTarget.sale) : 1;
    const leadConv = zipFunnel.lead > 0 ? (zipFunnel.sale / zipFunnel.lead) : 0;
    
    const isHighRisk = salesRatio < 0.74 || leadConv < 0.22 || (zipHash % 4 === 0);
    
    let reason = "Sales baseline trailing goal criteria";
    if (leadConv < 0.22) {
      reason = "Severe funnel conversion drop-off alert";
    } else if (salesRatio < 0.72) {
      reason = "Regional baseline underperforming targeted metrics";
    } else if (zipHash % 4 === 0) {
      reason = "Decline in high-propensity client interactions";
    }
    
    return { isHighRisk, reason, salesRatio, leadConv };
  };

  const getRiskColorInfo = (salesRatio: number) => {
    const maxThreshold = 0.74;
    const ratio = Math.max(0, Math.min(maxThreshold, salesRatio));
    const severity = (maxThreshold - ratio) / maxThreshold;

    if (severity >= 0.75) {
      return {
        stroke: '#4c0519', // rose-950 deep blood red
        ping: '#9f1239',   // rose-800
        text: 'text-rose-400',
        bg: 'bg-rose-950/25 text-rose-300 border-rose-900',
        label: 'Peak Risk'
      };
    } else if (severity >= 0.50) {
      return {
        stroke: '#881337', // rose-900 rich burgundy
        ping: '#be123c',   // rose-700
        text: 'text-rose-450',
        bg: 'bg-rose-900/20 text-rose-400 border-rose-850',
        label: 'High Risk'
      };
    } else if (severity >= 0.25) {
      return {
        stroke: '#be123c', // rose-700 clear warning crimson
        ping: '#e11d48',   // rose-600
        text: 'text-rose-500',
        bg: 'bg-rose-50 text-rose-600 border-rose-200',
        label: 'Moderate Risk'
      };
    } else {
      return {
        stroke: '#f43f5e', // rose-500 soft warning red
        ping: '#fb7185',   // rose-400
        text: 'text-rose-500',
        bg: 'bg-rose-50/55 text-rose-500 border-rose-100',
        label: 'Mild Risk'
      };
    }
  };

  // Zooming and panning states
  const [scale, setScale] = React.useState(1);
  const [panX, setPanX] = React.useState(0);
  const [panY, setPanY] = React.useState(0);
  const [isDragging, setIsDragging] = React.useState(false);
  const [overlayZip, setOverlayZip] = React.useState<string | null>(null);
  const [showRiskHighlights, setShowRiskHighlights] = React.useState(true);
  const [routingModalZip, setRoutingModalZip] = React.useState<string | null>(null);
  const [reRoutedZips, setReRoutedZips] = React.useState<Record<string, boolean>>({});
  const [routedSuccessMsg, setRoutedSuccessMsg] = React.useState<string | null>(null);
  const [routingStep, setRoutingStep] = React.useState<1 | 2>(1);
  const [selectedAgentId, setSelectedAgentId] = React.useState<string>("");
  const [autoMatchByRevenue, setAutoMatchByRevenue] = React.useState<boolean>(false);
  const [hoveredZip, setHoveredZip] = React.useState<string | null>(null);
  const [showClearReRoutesModal, setShowClearReRoutesModal] = React.useState<boolean>(false);

  const getZipRevenueHistory = React.useCallback((zip: string) => {
    const hash = getHash(zip + selectedFranchise);
    const baseRev = 15 + (hash % 25); // 15-40k
    return [
      Math.round(baseRev * 0.82),
      Math.round(baseRev * 0.88),
      Math.round(baseRev * 0.85),
      Math.round(baseRev * 0.94),
      Math.round(baseRev * 0.91),
      Math.round(baseRev * 1.05)
    ];
  }, [selectedFranchise]);

  const getSparklineTrend = React.useCallback((zip: string) => {
    const history = getZipRevenueHistory(zip);
    const first = history[0];
    const last = history[history.length - 1];
    return Math.round(((last - first) / first) * 100);
  }, [getZipRevenueHistory]);

  const getSparklinePath = React.useCallback((history: number[], col: number, row: number) => {
    const minVal = Math.min(...history);
    const maxVal = Math.max(...history);
    const range = maxVal - minVal || 1;
    
    const width = 64;
    const height = 13;
    const startX = col * 100 + 18;
    const startY = row * 100 + 46;
    
    const points = history.map((val, idx) => {
      const x = startX + (idx / (history.length - 1)) * width;
      const y = startY + height - ((val - minVal) / range) * height;
      return `${x},${y}`;
    });
    
    return `M ${points.join(' L ')}`;
  }, []);

  const getSparklineAreaPath = React.useCallback((history: number[], col: number, row: number) => {
    const minVal = Math.min(...history);
    const maxVal = Math.max(...history);
    const range = maxVal - minVal || 1;
    
    const width = 64;
    const height = 13;
    const startX = col * 100 + 18;
    const startY = row * 100 + 46;
    
    const points = history.map((val, idx) => {
      const x = startX + (idx / (history.length - 1)) * width;
      const y = startY + height - ((val - minVal) / range) * height;
      return `${x},${y}`;
    });
    
    const brX = startX + width;
    const brY = startY + height + 3;
    const blX = startX;
    const blY = startY + height + 3;
    
    return `M ${points.join(' L ')} L ${brX},${brY} L ${blX},${blY} Z`;
  }, []);

  const sortedZipDataForRender = React.useMemo(() => {
    if (!hoveredZip) return zipData;
    const hoverIndex = zipData.findIndex(d => d.zip === hoveredZip);
    if (hoverIndex === -1) return zipData;
    const list = [...zipData];
    const [item] = list.splice(hoverIndex, 1);
    list.push(item);
    return list;
  }, [zipData, hoveredZip]);

  const acquisitionAgents = [
    { id: "Alpha Acquisition Lead Interceptor", name: "Alpha Acquisition Agent", accuracy: "94%" },
    { id: "Beta Smart Geo Bidder", name: "Beta Geo-Bidder", accuracy: "89%" },
    { id: "Gamma Local Outreach Dispatcher", name: "Gamma Outreach Dispatcher", accuracy: "91%" }
  ];

  const getHistoricalLiftForAgent = React.useCallback((agentId: string, zip: string) => {
    if (!zip) return 0;
    if (agentId === "Alpha Acquisition Lead Interceptor") return (getHash(zip + "Alpha") % 15) + 12;
    if (agentId === "Beta Smart Geo Bidder") return (getHash(zip + "Beta") % 12) + 10;
    if (agentId === "Gamma Local Outreach Dispatcher") return (getHash(zip + "Gamma") % 10) + 11;
    return 0;
  }, []);

  const getAgentMetrics = React.useCallback((agentId: string, zip: string) => {
    if (!zip) return { successRate: 0, incrementalRevenue: 0, lift: 0 };
    const lift = getHistoricalLiftForAgent(agentId, zip);
    const baseAccuracy = agentId === "Alpha Acquisition Lead Interceptor" ? 94
                         : agentId === "Beta Smart Geo Bidder" ? 89
                         : 91;
    const hash = getHash(zip + agentId + "Success");
    const successRate = baseAccuracy - (hash % 5); // Deduct between 0 and 4%
    
    // Revenue history has 6 entries, the last is the current month baseline in thousands (e.g. 15-40k)
    const revHistory = getZipRevenueHistory(zip);
    const lastMonthRev = revHistory[revHistory.length - 1]; // e.g. 24 (representing $24k)
    const incrementalRevenue = Math.round((lastMonthRev * lift / 100) * 1000); // 30-day impact in dollars
    
    return { successRate, incrementalRevenue, lift };
  }, [getHistoricalLiftForAgent, getZipRevenueHistory]);

  const handleQuickDispatch = React.useCallback((zip: string) => {
    let bestAgent = "";
    let maxLift = -1;
    for (const agent of acquisitionAgents) {
      const lift = getHistoricalLiftForAgent(agent.id, zip);
      if (lift > maxLift) {
        maxLift = lift;
        bestAgent = agent.id;
      }
    }
    setRoutingStep(2);
    setAutoMatchByRevenue(true);
    setSelectedAgentId(bestAgent);
    setRoutingModalZip(zip);
  }, [getHistoricalLiftForAgent, acquisitionAgents]);

  React.useEffect(() => {
    if (autoMatchByRevenue && routingModalZip) {
      let bestAgent = "";
      let maxLift = -1;
      for (const agent of acquisitionAgents) {
        const lift = getHistoricalLiftForAgent(agent.id, routingModalZip);
        if (lift > maxLift) {
          maxLift = lift;
          bestAgent = agent.id;
        }
      }
      setSelectedAgentId(bestAgent);
    }
  }, [autoMatchByRevenue, routingModalZip, getHistoricalLiftForAgent]);

  const dragStart = React.useRef({ x: 0, y: 0 });
  const clickStartPos = React.useRef({ x: 0, y: 0 });

  const zoomIn = () => {
    setScale(prev => {
      const next = Math.min(4, prev + 0.4);
      if (prev === 1) {
        setPanX(0);
        setPanY(0);
      } else {
        setPanX(p => p * (next / prev));
        setPanY(p => p * (next / prev));
      }
      return next;
    });
  };

  const zoomOut = () => {
    setScale(prev => {
      const next = Math.max(1, prev - 0.4);
      if (next === 1) {
        setPanX(0);
        setPanY(0);
      } else {
        setPanX(p => p * (next / prev));
        setPanY(p => p * (next / prev));
      }
      return next;
    });
  };

  const resetZoom = () => {
    setScale(1);
    setPanX(0);
    setPanY(0);
  };

  const centerOnZip = (zip: string) => {
    const index = zipData.findIndex(d => d.zip === zip);
    if (index === -1) return;
    
    const row = Math.floor(index / 4);
    const col = index % 4;
    
    const rectX = col * 100 + 50; // Middle center of target cell (100x100)
    const rectY = row * 100 + 50;

    const targetScale = 2.2;
    setScale(targetScale);
    setPanX(200 - rectX * targetScale);
    setPanY(150 - rectY * targetScale);
    setOverlayZip(zip);
  };

  const handleMouseDownOnGrid = (e: React.MouseEvent) => {
    clickStartPos.current = { x: e.clientX, y: e.clientY };
    if (scale > 1) {
      setIsDragging(true);
      dragStart.current = { x: e.clientX - panX, y: e.clientY - panY };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const newPanX = e.clientX - dragStart.current.x;
    const newPanY = e.clientY - dragStart.current.y;

    // Bounds depend on target scale expansion
    const maxPanX = Math.max(0, (400 * scale - 400) / 2);
    const minPanX = -maxPanX;
    const maxPanY = Math.max(0, (300 * scale - 300) / 2);
    const minPanY = -maxPanY;

    // Direct padding threshold buffer to prevent complete slide off
    setPanX(Math.max(minPanX - 60, Math.min(maxPanX + 60, newPanX)));
    setPanY(Math.max(minPanY - 60, Math.min(maxPanY + 60, newPanY)));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleZipClickWithDragGuard = (e: React.MouseEvent, zip: string) => {
    const dx = Math.abs(e.clientX - clickStartPos.current.x);
    const dy = Math.abs(e.clientY - clickStartPos.current.y);
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Only process selection toggle if click mouse variance was less than 5px
    if (distance < 5) {
      const zipRisk = getZipRisk(zip);
      if (showRiskHighlights && zipRisk.isHighRisk && !reRoutedZips[zip]) {
        setRoutingStep(1);
        setSelectedAgentId("");
        setRoutingModalZip(zip);
      } else {
        onZipClick(zip);
      }
    }
  };

  // Aggregate data based on geoFilter
  const activeZips = geoFilter.length > 0 ? geoFilter : zipData.map(d => d.zip);
  
  const aggregatedBreakdown = { Meta: 0, TikTok: 0, Referral: 0, Direct: 0 };
  let totalVolume = 0;
  
  activeZips.forEach(zip => {
    const breakdown = zipDriverBreakdown[zip] || [];
    breakdown.forEach(item => {
      if (item.driver in aggregatedBreakdown) {
        aggregatedBreakdown[item.driver as keyof typeof aggregatedBreakdown] += item.count;
        totalVolume += item.count;
      }
    });
  });

  const driverStats = Object.entries(aggregatedBreakdown).map(([driver, count]) => {
    const percentage = totalVolume > 0 ? Math.round((count / totalVolume) * 100) : 0;
    return { driver, count, percentage };
  });

  const driverColors: Record<string, string> = {
    Meta: 'bg-sky-500',
    TikTok: 'bg-indigo-500',
    Referral: 'bg-emerald-500',
    Direct: 'bg-slate-400',
  };

  return (
    <div id="lead-heatmap-card" className="relative bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Lead Density (Zip Code)</h2>
          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
            {geoFilter.length > 0 ? `${geoFilter.length} Zip(s) Selected` : 'Showing All'}
          </span>
        </div>
        
        <p className="text-xs text-slate-400 mb-4">
          Click any grid area to filter target regions. The driver breakdown on the right adapts to your selection. Use control tools or Quick Focus below to inspect clusters.
        </p>

        {/* Quick Focus Selectors */}
        <div id="quick-zoom-chips" className="mb-4 flex flex-wrap gap-1.5 items-center bg-slate-50 p-2 rounded-lg border border-slate-100">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mr-1.5 select-none pl-1">
            Center & Zoom:
          </span>
          <div className="flex flex-wrap gap-1">
            {zipData.map(d => (
              <div key={d.zip} className="inline-flex items-center rounded bg-white border border-slate-200/80 shadow-2xs overflow-hidden hover:border-sky-300 transition-colors">
                <button
                  onClick={() => centerOnZip(d.zip)}
                  id={`focus-chip-${d.zip}`}
                  className="text-[10px] font-mono font-semibold px-2 py-0.5 text-slate-600 hover:bg-sky-50 hover:text-sky-600 transition-colors cursor-pointer"
                  title={`Focus & Zoom to ${d.zip}`}
                >
                  {d.zip}
                </button>
                <div className="w-px h-3.5 bg-slate-150"></div>
                <button
                  onClick={() => handleQuickDispatch(d.zip)}
                  id={`quick-dispatch-chip-${d.zip}`}
                  className="px-1.5 py-0.5 text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50/40 transition-all flex items-center justify-center cursor-pointer active:scale-90"
                  title={`Quick Dispatch agent to ${d.zip}`}
                >
                  <Zap size={10} className="fill-indigo-500/20" />
                </button>
              </div>
            ))}
          </div>
          {scale > 1 && (
            <button
              onClick={resetZoom}
              className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 border border-amber-100 text-amber-700 hover:bg-amber-100 hover:border-amber-200 transition-colors ml-auto flex items-center gap-1"
            >
              <RotateCcw size={10} />
              Reset Scale
            </button>
          )}
        </div>

        {/* Dynamic design-guided Risk diagnostic status overlay banner selector */}
        <div id="revenue-risk-banner" className="mb-4.5 p-3.5 bg-rose-50/70 border border-rose-100/90 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-3xs">
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 bg-rose-100 text-rose-500 rounded-lg shrink-0">
              <AlertTriangle size={15} className="animate-bounce" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">Revenue Risk Detection Scanner</h4>
              <p className="text-[11px] text-slate-500 leading-normal">Highlighted grids represent regions falling short of KPIs where urgent agent intervention is flagged.</p>
            </div>
          </div>
          <button
            onClick={() => setShowRiskHighlights(!showRiskHighlights)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold select-none flex items-center gap-2 transition-all outline-none border cursor-pointer ${
              showRiskHighlights 
                ? 'bg-rose-600 text-white border-rose-500 hover:bg-rose-500 shadow-sm' 
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${showRiskHighlights ? 'bg-white animate-ping' : 'bg-slate-400'}`}></span>
            {showRiskHighlights ? 'Hide Risk Indicators' : 'Analyze Revenue Risks'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* Heatmap Grid Visual */}
          <div className="md:col-span-3">
            <div className="relative border border-slate-150 rounded-xl bg-slate-50/50 overflow-hidden select-none shadow-inner">
              {/* Floating Toolbar controls */}
              <div id="zoom-toolbar" className="absolute top-3 right-3 flex items-center gap-1.5 bg-white/95 backdrop-blur-xs px-2.5 py-1.5 rounded-lg shadow-md border border-slate-200/80 z-20">
                <span className="text-[10px] font-mono font-bold text-slate-500 mr-1 select-none">
                  {scale.toFixed(1)}x
                </span>
                <button
                  onClick={zoomOut}
                  className="p-1 hover:bg-slate-100 rounded text-slate-600 transition-all border border-slate-100"
                  title="Zoom Out"
                  disabled={scale <= 1}
                >
                  <ZoomOut size={13} className={scale <= 1 ? 'opacity-30' : ''} />
                </button>
                <button
                  onClick={zoomIn}
                  className="p-1 hover:bg-slate-100 rounded text-slate-600 transition-all border border-slate-100"
                  title="Zoom In"
                  disabled={scale >= 4}
                >
                  <ZoomIn size={13} className={scale >= 4 ? 'opacity-30' : ''} />
                </button>
                <div className="w-px h-3 bg-slate-200 mx-0.5"></div>
                <button
                  onClick={resetZoom}
                  className="p-1 hover:bg-slate-100 rounded hover:text-slate-900 text-slate-500 transition-all border border-slate-100"
                  title="Reset viewport"
                >
                  <RotateCcw size={13} />
                </button>
              </div>

              {/* Pan tip when zoomed in */}
              {scale > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-slate-900/90 text-white text-[10px] px-2.5 py-1.5 rounded-full shadow-lg pointer-events-none z-10 font-medium">
                  <Move size={10} className="animate-pulse" />
                  Drag map directly to pan view
                </div>
              )}

              <svg 
                viewBox="0 0 400 300" 
                className={`w-full overflow-hidden select-none transition-all duration-100 ${scale > 1 ? (isDragging ? 'cursor-grabbing active:cursor-grabbing' : 'cursor-grab') : 'cursor-default'}`}
                onMouseDown={handleMouseDownOnGrid}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                <defs>
                  <linearGradient id="sparklineGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="sparklineRiskGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fb7185" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#fb7185" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="sparklineReRoutedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <g 
                  transform={`translate(${panX}, ${panY}) scale(${scale})`}
                  style={{ transition: isDragging ? 'none' : 'transform 250ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                >
                  {sortedZipDataForRender.map((d) => {
                    const originalIndex = zipData.findIndex(item => item.zip === d.zip);
                    const row = Math.floor(originalIndex / 4);
                    const col = originalIndex % 4;
                    const isSelected = (geoFilter || []).includes(d.zip);
                    const isHovered = hoveredZip === d.zip;

                    // Call the risk analyzer for this zip
                    const zipRisk = getZipRisk(d.zip);
                    const isRisk = showRiskHighlights && zipRisk.isHighRisk;

                    const riskColorInfo = getRiskColorInfo(zipRisk.salesRatio);

                    const isReRouted = reRoutedZips[d.zip];

                    const gridStroke = isSelected 
                      ? '#0369a1' 
                      : (isReRouted ? '#6366f1' : (isRisk ? riskColorInfo.stroke : 'none'));
                    const gridStrokeWidth = isSelected 
                      ? 3 
                      : (isReRouted ? 3.5 : (isRisk ? 2.5 : 0));
                    const animationClass = isSelected 
                      ? 'animate-pulse-selected' 
                      : (isReRouted ? 'animate-pulse' : (isRisk ? 'animate-pulse-risk' : ''));

                    const transformStyle = {
                      transform: isHovered ? 'scale(1.11)' : 'scale(1)',
                      transformOrigin: `${col * 100 + 50}px ${row * 100 + 45}px`,
                      transition: 'all 220ms cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    };

                    return (
                      <g 
                        key={d.zip} 
                        onClick={(e) => handleZipClickWithDragGuard(e, d.zip)} 
                        onMouseEnter={() => setHoveredZip(d.zip)}
                        onMouseLeave={() => setHoveredZip(null)}
                        className="cursor-pointer group"
                        style={transformStyle}
                      >
                        <title>{d.zip}{isRisk ? ` - Revenue Risk: ${zipRisk.reason} (${riskColorInfo.label})` : ''}</title>
                        <rect
                          x={col * 100 + 5}
                          y={row * 100 + 5}
                          width={90}
                          height={90}
                          fill={isSelected 
                            ? `rgba(14, 165, 233, 0.95)` 
                            : (isReRouted ? 'rgba(99, 102, 241, 0.35)' : `rgba(14, 165, 233, ${0.12 + (d.val / 100) * 0.7})`)}
                          rx={8}
                          stroke={gridStroke}
                          strokeWidth={gridStrokeWidth}
                          className={`transition-all duration-200 hover:opacity-90 ${animationClass}`}
                        />
                        <text
                          x={col * 100 + 50}
                          y={isHovered ? (row * 100 + 26) : (row * 100 + 40)}
                          textAnchor="middle"
                          className={`text-[12px] font-bold transition-all duration-200 ${isSelected ? 'fill-white' : 'fill-slate-800'}`}
                        >
                          {d.zip}
                        </text>
                        <text
                          x={col * 100 + 50}
                          y={isHovered ? (row * 100 + 41) : (row * 100 + 60)}
                          textAnchor="middle"
                          className={`text-[9.5px] transition-all duration-200 ${
                            isHovered 
                              ? (isSelected ? 'fill-sky-100 font-semibold' : 'fill-slate-650 font-semibold')
                              : (isSelected ? 'fill-sky-100 font-medium' : 'fill-slate-500')
                          }`}
                        >
                          {isHovered 
                            ? `${d.val} L • +${getSparklineTrend(d.zip)}% rev`
                            : `${d.val} leads`
                          }
                        </text>

                        {/* Expandable Sparkline visual overlay inside the grid tile on hover */}
                        {isHovered && (() => {
                          const history = getZipRevenueHistory(d.zip);
                          const sparkPath = getSparklinePath(history, col, row);
                          const areaPath = getSparklineAreaPath(history, col, row);
                          
                          let fillGrad = "url(#sparklineGrad)";
                          let strokeColor = "#38bdf8"; // sky-400
                          if (isReRouted) {
                            fillGrad = "url(#sparklineReRoutedGrad)";
                            strokeColor = "#818cf8"; // indigo-400
                          } else if (isRisk) {
                            fillGrad = "url(#sparklineRiskGrad)";
                            strokeColor = "#fb7185"; // rose-400
                          }
                          
                          return (
                            <g className="animate-in fade-in duration-300">
                              {/* Backdrop plate */}
                              <rect
                                x={col * 100 + 13}
                                y={row * 100 + 42}
                                width={74}
                                height={26}
                                fill="rgba(15, 23, 42, 0.55)"
                                rx={4}
                                stroke="rgba(255, 255, 255, 0.12)"
                                strokeWidth={0.5}
                                className="pointer-events-none"
                              />
                              {/* Area under the line */}
                              <path
                                  d={areaPath}
                                  fill={fillGrad}
                                  className="pointer-events-none"
                              />
                              {/* Sparkline pathway */}
                              <path
                                  d={sparkPath}
                                  fill="none"
                                  stroke={strokeColor}
                                  strokeWidth={1.5}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="pointer-events-none"
                              />
                              {/* End circle */}
                              {(() => {
                                const minVal = Math.min(...history);
                                const maxVal = Math.max(...history);
                                const range = maxVal - minVal || 1;
                                const lastVal = history[history.length - 1];
                                
                                const lastX = col * 100 + 18 + 64;
                                const lastY = row * 100 + 46 + 13 - ((lastVal - minVal) / range) * 13;
                                
                                return (
                                  <g className="pointer-events-none">
                                    <circle
                                      cx={lastX}
                                      cy={lastY}
                                      r={3}
                                      fill="#ffffff"
                                    />
                                    <circle
                                      cx={lastX}
                                      cy={lastY}
                                      r={1.5}
                                      fill={strokeColor}
                                    />
                                  </g>
                                );
                              })()}
                              {/* Sparkline Min/Max info footer */}
                              <text
                                x={col * 100 + 50}
                                y={row * 100 + 72}
                                textAnchor="middle"
                                className={`font-mono text-[6.5px] font-bold pointer-events-none ${isSelected ? 'fill-sky-100' : 'fill-slate-300'}`}
                              >
                                Rev: ${history[0]}k → ${history[history.length - 1]}k
                              </text>

                              {/* Quick Dispatch SVG button inside the cell on hover */}
                              <g 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleQuickDispatch(d.zip);
                                }}
                                className="cursor-pointer select-none group/dispatch"
                              >
                                <rect
                                  x={col * 100 + 13}
                                  y={row * 100 + 77}
                                  width={74}
                                  height={13}
                                  rx={3.5}
                                  fill="#4f46e5"
                                  stroke="rgba(255,255,255,0.15)"
                                  strokeWidth={0.5}
                                  className="transition-colors hover:fill-indigo-550 fill-indigo-600"
                                />
                                <text
                                  x={col * 100 + 50}
                                  y={row * 100 + 86}
                                  textAnchor="middle"
                                  className="fill-white font-sans text-[6.5px] font-extrabold tracking-wider"
                                >
                                  ⚡ DISPATCH
                                </text>
                              </g>
                            </g>
                          );
                        })()}

                        {/* Top right warning ping badge for high risk zones */}
                        {isRisk && (
                          <g className="pointer-events-none">
                            <circle
                              cx={col * 100 + 82}
                              cy={row * 100 + 18}
                              r={8}
                              fill={isReRouted ? 'rgba(99, 102, 241, 0.45)' : riskColorInfo.ping}
                              className="animate-ping opacity-35"
                            />
                            <circle
                              cx={col * 100 + 82}
                              cy={row * 100 + 18}
                              r={6}
                              fill={isReRouted ? '#6366f1' : riskColorInfo.stroke}
                            />
                            <text
                              x={col * 100 + 82}
                              y={row * 100 + 21}
                              textAnchor="middle"
                              className="fill-white font-sans text-[8px] font-bold select-none"
                            >
                              {isReRouted ? '✓' : '!'}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Overlay window detailing specific agent performance KPIs strictly for that zip code */}
              {overlayZip && (() => {
                const { funnel, targets } = getFranchiseFunnelData(selectedFranchise);
                const zipFunnel = funnel[overlayZip] || { lead: 0, visit: 0, quote: 0, sale: 0 };
                const zipTarget = targets[overlayZip] || { lead: 1, visit: 1, quote: 1, sale: 1 };
                const zipDrivers = getFranchiseRevenueDrivers(selectedFranchise)[overlayZip] || {};
                
                // Aggregate agent contributions for this zip code
                const agentContributions: Record<string, number> = {};
                const agentSources: Record<string, string[]> = {};
                Object.entries(zipDrivers).forEach(([source, driver]) => {
                  driver.agents.forEach(agent => {
                    agentContributions[agent.name] = (agentContributions[agent.name] || 0) + agent.contribution;
                    if (!agentSources[agent.name]) {
                      agentSources[agent.name] = [];
                    }
                    if (!agentSources[agent.name].includes(source)) {
                      agentSources[agent.name].push(source);
                    }
                  });
                });

                const totalRevLift = Object.values(zipDrivers).reduce((sum, d) => sum + d.revenueLift, 0);
                const avgRoi = Object.values(zipDrivers).length > 0 
                  ? (Object.values(zipDrivers).reduce((sum, d) => sum + d.roi, 0) / Object.values(zipDrivers).length).toFixed(1)
                  : '0';

                return (
                  <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-md text-white p-4.5 z-30 flex flex-col justify-between overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
                    <div>
                      {/* Overlay Header */}
                      <div className="flex justify-between items-start border-b border-slate-800 pb-2.5 mb-3.5">
                        <div>
                          <p className="text-[10px] font-semibold text-sky-400 uppercase tracking-wider font-mono">ZIP Performance Insights</p>
                          <h4 className="text-base font-bold flex items-center gap-1.5 mt-0.5">
                            <span className="font-mono text-white bg-slate-850 px-1.5 py-0.5 rounded text-xs border border-slate-700">
                              {overlayZip}
                            </span>
                            <span>Agent KPIs & Flow</span>
                          </h4>
                        </div>
                        <button 
                          onClick={() => setOverlayZip(null)}
                          className="hover:bg-slate-800 p-1.5 rounded-full text-slate-400 hover:text-white transition-colors border border-transparent hover:border-slate-700"
                        >
                          <X size={15} />
                        </button>
                      </div>

                      {/* Diagnostic alert banner inside overlay window */}
                      {(() => {
                        const overlayRisk = getZipRisk(overlayZip);
                        const overlayColorInfo = getRiskColorInfo(overlayRisk.salesRatio);
                        const isReRouted = reRoutedZips[overlayZip];
                        
                        if (isReRouted) {
                          return (
                            <div id="overlay-risk-alert" className="mb-3.5 p-2.5 rounded-lg flex items-start gap-2.5 text-xs bg-indigo-550/15 border border-indigo-505/30 text-indigo-200 shadow-3xs">
                              <Bot size={15} className="text-indigo-400 shrink-0 mt-0.5 animate-bounce" />
                              <div>
                                <p className="font-bold tracking-wide text-indigo-300">Acquisition Agent Active</p>
                                <p className="text-slate-300 text-[11px] mt-0.5">Continuous local geofence bidding & proactive routing dispatched. Risk averted.</p>
                              </div>
                            </div>
                          );
                        }

                        return overlayRisk.isHighRisk ? (
                          <div id="overlay-risk-alert" className={`mb-3.5 p-2.5 rounded-lg flex items-start gap-2.5 text-xs bg-rose-500/10 border ${overlayColorInfo.stroke.includes('4c') || overlayColorInfo.stroke.includes('88') ? 'border-rose-500/35' : 'border-rose-500/20'}`}>
                            <AlertTriangle size={15} className={`${overlayColorInfo.text} shrink-0 mt-0.5 animate-pulse`} />
                            <div>
                              <p className={`font-bold tracking-wide ${overlayColorInfo.text}`}>Critical Revenue Risk: {overlayColorInfo.label}</p>
                              <p className="text-slate-400 text-[11px] mt-0.5">{overlayRisk.reason}. Urgent agent intervention is suggested.</p>
                            </div>
                          </div>
                        ) : null;
                      })()}

                      {/* Short Quick Dispatch callout if not yet routed */}
                      {!reRoutedZips[overlayZip] && (
                        <div id="overlay-quick-dispatch-bar" className="mb-3.5 p-2.5 rounded-lg flex items-center justify-between text-xs bg-indigo-950/45 border border-indigo-900/35 shadow-sm">
                          <div className="flex items-center gap-2">
                            <Zap size={14} className="text-amber-400 animate-pulse fill-amber-400/20" />
                            <div>
                              <p className="font-extrabold text-slate-100 leading-none">Quick Dispatch Node</p>
                              <p className="text-[10px] text-slate-405 mt-1">Pre-selects highest lift agent automatically</p>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              handleQuickDispatch(overlayZip);
                              setOverlayZip(null);
                            }}
                            id="overlay-quick-dispatch-btn"
                            className="px-2.5 py-1 text-[10px] bg-indigo-600 hover:bg-indigo-500 font-bold text-white rounded transition-colors active:scale-95 cursor-pointer flex items-center gap-1"
                          >
                            ⚡ Dispatch Now
                          </button>
                        </div>
                      )}

                      {/* Funnel & Revenue Grid Stats */}
                      <div className="grid grid-cols-3 gap-2.5 mb-4">
                        <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-800/80">
                          <p className="text-[9px] text-slate-400 uppercase font-mono tracking-wider">Leads Ratio</p>
                          <p className="text-sm font-semibold font-mono mt-0.5">
                            {zipFunnel.lead} <span className="text-[10px] text-slate-500 font-normal">/ {zipTarget.lead}</span>
                          </p>
                          <div className="w-full bg-slate-750 h-1 rounded-full mt-2 overflow-hidden">
                            <div className="bg-sky-450 h-full rounded-full" style={{ width: `${Math.min(100, (zipFunnel.lead / zipTarget.lead) * 100)}%` }}></div>
                          </div>
                        </div>

                        <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-800/80">
                          <p className="text-[9px] text-slate-400 uppercase font-mono tracking-wider">Conversion</p>
                          <p className="text-sm font-semibold font-mono text-cyan-400 mt-0.5">
                            {Math.round((zipFunnel.sale / zipFunnel.lead) * 100)}%
                          </p>
                          <p className="text-[9px] text-slate-500 font-medium">Target: {Math.round((zipTarget.sale / zipTarget.lead) * 100)}%</p>
                        </div>

                        <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-800/80">
                          <p className="text-[9px] text-slate-400 uppercase font-mono tracking-wider">Lift Impact</p>
                          <p className="text-sm font-semibold font-mono text-emerald-400 mt-0.5">
                            +${totalRevLift.toLocaleString()}
                          </p>
                          <p className="text-[9px] text-slate-400 font-mono">ROI: {avgRoi}x</p>
                        </div>
                      </div>

                      {/* Agent Shares Breakdown */}
                      <div className="mt-4">
                        <h5 className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2.5 flex items-center gap-1.5">
                          <Bot size={12} className="text-sky-400" />
                          <span>Active Agent Contributions</span>
                        </h5>
                        <div className="space-y-3 max-h-[110px] overflow-y-auto pr-1">
                          {Object.entries(agentContributions).map(([agentName, contribution]) => {
                            const maxContrib = Math.max(...Object.values(agentContributions), 1);
                            const percent = Math.min(100, (contribution / maxContrib) * 100);
                            const ac = getAgentColors(agentName);
                            return (
                              <div key={agentName} className="text-xs">
                                <div className="flex justify-between items-center text-[11px] mb-1">
                                  <span className="font-semibold text-slate-200 truncate pr-2 flex items-center gap-1.5">
                                    <span className={`w-1.5 h-1.5 rounded-full ${ac.bgClass}`}></span>
                                    {agentName}
                                  </span>
                                  <span className="font-mono text-emerald-400 font-medium">${contribution.toLocaleString()}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 bg-slate-800/90 h-1.5 border border-slate-800 rounded-full overflow-hidden">
                                    <div 
                                      className={`h-full rounded-full ${ac.bgClass}`} 
                                      style={{ width: `${percent}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-[9px] text-slate-500 font-mono shrink-0">
                                    {agentSources[agentName]?.map(s => s[0]).join('/')}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Footer region actions hint */}
                    <div className="mt-3 pt-3 border-t border-slate-800/80 flex justify-between items-center text-[10px] text-slate-500">
                      <span className="font-mono">DB Mode: Real-time</span>
                      <button 
                        onClick={() => {
                          onZipClick(overlayZip);
                          setOverlayZip(null);
                        }}
                        className="text-sky-400 hover:text-sky-300 hover:underline font-bold transition-all"
                      >
                        {(geoFilter || []).includes(overlayZip) ? 'Deselect region filter' : 'Filter map by this region'}
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Breakdown per Driver & Risk Watchlist */}
          <div className="md:col-span-2 flex flex-col justify-between border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-slate-800 mb-3">
                {geoFilter.length > 0 ? 'Selected' : 'Aggregated'} Driver Mix
              </h3>
              <p className="text-xs text-slate-400 mb-4 font-mono">Total Volume: {totalVolume} leads</p>
              <div className="space-y-4">
                {driverStats.map(({ driver, count, percentage }) => (
                  <div key={driver} className="space-y-1">
                    <div className="flex justify-between items-center text-xs text-slate-600">
                      <span className="font-medium flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${driverColors[driver]}`}></span>
                        {driver}
                      </span>
                      <span className="font-semibold text-slate-800">{count} ({percentage}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${driverColors[driver]}`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
              {geoFilter.length > 0 && (
                <button 
                  onClick={() => geoFilter.forEach(zip => onZipClick(zip))}
                  className="mt-4 text-xs text-slate-500 hover:text-slate-800 underline block cursor-pointer"
                >
                  Reset Selection Filter
                </button>
              )}
            </div>

            {/* Premium Revenue Risk watchlist of region list needing urgent agent intervention */}
            {showRiskHighlights && (
              <div className="mt-6 pt-5 border-t border-slate-100">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle size={13} className="text-rose-500 animate-pulse" />
                    <span>Risk Watchlist</span>
                  </h4>
                  <div className="flex items-center gap-2">
                    {Object.values(reRoutedZips).some(Boolean) && (
                      <button
                        onClick={() => setShowClearReRoutesModal(true)}
                        id="clear-all-reroutes-trigger-btn"
                        className="text-[9px] font-bold bg-slate-100 hover:bg-rose-50/70 text-slate-600 hover:text-rose-600 px-2 py-0.5 rounded border border-slate-200/60 transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                      >
                        <RotateCcw size={9.5} />
                        Reset All Re-routes
                      </button>
                    )}
                    <span className="text-[10px] bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded font-mono font-bold">
                      Action Required
                    </span>
                  </div>
                </div>
                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {zipData
                    .map(d => ({ zip: d.zip, ...getZipRisk(d.zip) }))
                    .filter(r => r.isHighRisk)
                    .map(riskItem => {
                      const colorInfo = getRiskColorInfo(riskItem.salesRatio);
                      return (
                        <div 
                          key={riskItem.zip} 
                          className={`p-2 rounded-lg bg-rose-50/20 border hover:bg-rose-50/40 hover:border-rose-300 transition-all flex justify-between items-center gap-2 ${colorInfo.stroke.includes('4c') || colorInfo.stroke.includes('88') ? 'border-rose-305 bg-rose-50/30' : 'border-rose-100/70'}`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-mono text-[10px] font-bold bg-white text-slate-705 px-1.5 py-0.5 rounded border border-rose-200 shadow-3xs shrink-0">
                                {riskItem.zip}
                              </span>
                              <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md font-mono border shadow-4xs ${colorInfo.bg}`}>
                                {colorInfo.label} (-{Math.round((1 - riskItem.salesRatio) * 105)}%)
                              </span>
                            </div>
                            <p className="text-[9px] text-slate-400 truncate mt-1">
                              {riskItem.reason}
                            </p>
                          </div>
                          <div className="flex flex-col gap-1 shrink-0">
                            <button
                              onClick={() => {
                                const isReRouted = reRoutedZips[riskItem.zip];
                                if (!isReRouted) {
                                  setRoutingStep(1);
                                  setSelectedAgentId("");
                                  setRoutingModalZip(riskItem.zip);
                                } else {
                                  centerOnZip(riskItem.zip);
                                }
                              }}
                              className={`text-[10px] text-white font-extrabold px-2 py-1 rounded transition-colors shadow-2xs cursor-pointer text-center ${reRoutedZips[riskItem.zip] ? 'bg-indigo-600 hover:bg-indigo-550' : 'bg-rose-600 hover:bg-rose-550'}`}
                            >
                              {reRoutedZips[riskItem.zip] ? 'Inspect Node' : 'Intervene'}
                            </button>
                            {!reRoutedZips[riskItem.zip] && (
                              <button
                                onClick={() => handleQuickDispatch(riskItem.zip)}
                                id={`quick-dispatch-watchlist-${riskItem.zip}`}
                                className="text-[8.5px] bg-slate-100 hover:bg-indigo-50/80 text-indigo-600 hover:text-indigo-700 font-extrabold px-1.5 py-0.5 rounded border border-indigo-100/30 transition-all cursor-pointer text-center hover:scale-102 active:scale-95"
                              >
                                ⚡ Quick Dispatch
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. HIGH SEVERITY REVENUE RISK RE-ROUTING ACTION MODAL PROMPT */}
      {routingModalZip && (() => {
        const zipRiskDetails = getZipRisk(routingModalZip);
        const colorDetails = getRiskColorInfo(zipRiskDetails.salesRatio);
        
        // Calculate all agents' performance metrics inside the modal scope
        const agentsWithMetrics = acquisitionAgents.map(ag => {
          const metrics = getAgentMetrics(ag.id, routingModalZip);
          return { ...ag, ...metrics };
        });
        const highestLiftVal = Math.max(...agentsWithMetrics.map(a => a.lift));
        const bestAgentId = agentsWithMetrics.find(a => a.lift === highestLiftVal)?.id || "";

        return (
          <div id="re-routing-modal-backdrop" className="absolute inset-0 bg-slate-900/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div id="re-routing-modal-card" className="bg-slate-950 border border-slate-800 rounded-2xl max-w-md w-full p-5 text-white shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200">
              {/* Ambient decorative warning radial shine */}
              <div className="absolute -top-16 -right-16 w-32 h-32 bg-rose-500/10 rounded-full blur-2xl pointer-events-none"></div>

              {/* Success Animation Notification Layer */}
              {routedSuccessMsg ? (
                <div className="flex flex-col items-center justify-center py-6 text-center animate-in fade-in duration-300">
                  <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center justify-center mb-3.5 shadow-lg animate-bounce">
                    <CheckCircle size={22} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-100">Re-routing Approved Successfully</h3>
                  <p className="text-[10.5px] text-slate-400 leading-normal mt-1.5 px-2">
                    {routedSuccessMsg}
                  </p>
                  <button
                    onClick={() => {
                      const savedZip = routingModalZip;
                      setRoutingModalZip(null);
                      setRoutedSuccessMsg(null);
                      // Center map on target selected ZIP
                      centerOnZip(savedZip);
                    }}
                    id="success-dismiss-btn"
                    className="mt-4 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-lg transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    Inspect Area Nodes
                  </button>
                </div>
              ) : (
                <div>
                  {/* Header */}
                  <div className="flex justify-between items-start mb-3.5">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-rose-950/40 text-rose-400 border border-rose-900/30 rounded-lg shrink-0">
                        <AlertTriangle size={15} className="animate-pulse" />
                      </div>
                      <div>
                        <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-rose-400 block">System Diagnostic Alert</span>
                        <h3 className="text-xs font-black text-slate-150 mt-0.5">Autonomous Re-Routing Suggester</h3>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setRoutingModalZip(null);
                        setRoutedSuccessMsg(null);
                      }}
                      id="close-routing-modal-btn"
                      className="p-1 hover:bg-slate-900 rounded-full text-slate-500 hover:text-white transition-colors border border-transparent hover:border-slate-800"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {/* Real-time Agent Performance Mini-Dashboard */}
                  <div id="agent-performance-mini-dashboard" className="mb-4.5 p-3.5 bg-slate-900/40 border border-slate-850/80 rounded-xl space-y-2.5">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-800/30">
                      <span className="text-[9.5px] font-mono font-extrabold uppercase tracking-wider text-slate-350 flex items-center gap-1.5">
                        <Zap size={11} className="text-amber-400 animate-pulse fill-amber-400/20" />
                        Real-Time Agent Performance (30D Impact)
                      </span>
                      <span className="text-[8px] bg-indigo-500/10 text-indigo-450 px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-wide">
                        Live Monitor
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      {agentsWithMetrics.map((agent) => {
                        const isSelected = selectedAgentId === agent.id;
                        const isBest = agent.id === bestAgentId;
                        
                        return (
                          <div 
                            key={agent.id}
                            className={`p-2 rounded-lg border transition-all duration-200 flex items-center justify-between text-[11px] ${
                              isSelected 
                                ? 'bg-indigo-950/20 border-indigo-505/50 shadow-sm shadow-indigo-950/20' 
                                : 'bg-slate-950/35 border-slate-900/60'
                            }`}
                          >
                            {/* Info & Success Rate Bar */}
                            <div className="flex-1 min-w-0 pr-3">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-indigo-400 animate-ping' : isBest ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
                                <span className={`font-semibold truncate ${isSelected ? 'text-indigo-200' : 'text-slate-200'}`}>
                                  {agent.name}
                                </span>
                                {isBest && (
                                  <span className="text-[7.5px] font-mono font-bold bg-emerald-500/15 text-emerald-400 px-1.5 py-0.2 rounded border border-emerald-505/10 uppercase tracking-tight shrink-0">
                                    Best Lift
                                  </span>
                                )}
                                {isSelected && (
                                  <span className="text-[7.5px] font-mono font-bold bg-indigo-500/15 text-indigo-400 px-1.5 py-0.2 rounded border border-indigo-505/10 uppercase tracking-tight shrink-0 animate-pulse">
                                    Selected
                                  </span>
                                )}
                              </div>
                              
                              {/* Success Rate progress bar */}
                              <div className="flex items-center gap-2 mt-1.5">
                                <div className="flex-1 bg-slate-900 h-1 rounded-full overflow-hidden border border-slate-850/30">
                                  <div 
                                    className={`h-full rounded-full transition-all duration-300 ${isSelected ? 'bg-indigo-500' : isBest ? 'bg-emerald-550' : 'bg-slate-500'}`}
                                    style={{ width: `${agent.successRate}%` }}
                                  />
                                </div>
                                <span className="text-[9px] font-mono text-slate-400 shrink-0">
                                  Success: <strong className="text-slate-200 font-extrabold">{agent.successRate}%</strong>
                                </span>
                              </div>
                            </div>
                            
                            {/* Revenue Impact stats */}
                            <div className="text-right shrink-0">
                              <span className="text-[8px] uppercase font-mono tracking-wider text-slate-500 block leading-none">30D Incremental</span>
                              <span className="font-mono text-xs font-bold text-emerald-400 inline-flex items-center gap-0.5 mt-0.5">
                                +${agent.incrementalRevenue.toLocaleString()}
                              </span>
                              <span className="text-[8.5px] font-mono text-slate-450 block">
                                (+{agent.lift}% lift)
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {routingStep === 1 ? (
                    <div>
                      {/* Summary card */}
                      <div className="p-3 bg-slate-900/50 border border-slate-850 rounded-xl space-y-1.5 text-[10.5px]">
                        <div className="flex justify-between font-mono">
                          <span className="text-slate-400">Target Segment:</span>
                          <span className="text-slate-100 font-bold">{routingModalZip}</span>
                        </div>
                        <div className="flex justify-between items-center font-mono">
                          <span className="text-slate-400">Severity Metric:</span>
                          <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded uppercase border ${colorDetails?.bg}`}>
                            {colorDetails?.label}
                          </span>
                        </div>
                        <p className="text-slate-400 text-[10px] leading-relaxed mt-1 pt-1 border-t border-slate-850">
                          <strong className="text-rose-400">Reason:</strong> {zipRiskDetails.reason}. Severe underperformance registered against baseline benchmarks.
                        </p>
                      </div>

                      {/* Suggester Action */}
                      <div className="mt-4 bg-slate-900/20 border border-slate-850 p-3 rounded-xl space-y-2">
                        <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-indigo-400 block">Recommended Intervention</span>
                        <p className="text-[10px] text-slate-350 leading-relaxed">
                          Deploy an <strong className="text-indigo-305 font-bold">Acquisition Agent</strong> node directly on <strong className="text-slate-100">{routingModalZip}</strong> to initiate localized, continuous real-time bidding on neighboring coordinates.
                        </p>
                        <div className="flex items-center gap-1.5 text-[9.5px] text-emerald-400 font-bold bg-emerald-950/20 p-1.5 rounded border border-emerald-900/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0"></span>
                          <span>Target: +14.5% Conversion Recovery Lift</span>
                        </div>
                      </div>

                      {/* Interactive Option Controls */}
                      <div className="flex items-center gap-2 mt-4.5 pt-3 border-t border-slate-900">
                        <button
                          onClick={() => {
                            setRoutingModalZip(null);
                            setRoutedSuccessMsg(null);
                          }}
                          id="cancel-reroute-btn"
                          className="flex-1 px-3 py-1.5 bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer text-center"
                        >
                          Dismiss
                        </button>
                        <button
                          onClick={() => {
                            setRoutingStep(2);
                          }}
                          id="proceed-reroute-btn"
                          className="flex-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-550 text-white rounded-lg text-[10.5px] font-bold transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
                        >
                          <span>Assign Agent</span>
                          <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      {/* STEP 2: MULTI-STEP VERIFICATION & SELECT DROPDOWN */}
                      <div className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl mb-3 text-[10.5px] space-y-1">
                        <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-indigo-400 block">Double Confirmation Node Selection</span>
                        <p className="text-slate-305 leading-normal">
                          Authorize re-routing protocol for ZIP <strong className="text-white">{routingModalZip}</strong>. Select an Acquisition Agent replacement to lock scheduling parameters.
                        </p>
                      </div>

                      {/* Auto-Match by Revenue Toggle Option */}
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-indigo-950/25 border border-indigo-900/30 mb-3 text-[10.5px]">
                        <div className="flex items-center gap-2">
                          <Bot size={15} className={`text-indigo-400 ${autoMatchByRevenue ? 'animate-bounce' : ''}`} />
                          <div>
                            <p className="font-bold text-slate-100 flex items-center gap-1.5 leading-none">
                              <span>Auto-Match by Revenue</span>
                              <span className="p-0.5 px-1 bg-emerald-500/10 text-emerald-400 text-[8px] font-mono font-bold rounded uppercase border border-emerald-500/15">
                                Recommender
                              </span>
                            </p>
                            <p className="text-slate-400 text-[9px] mt-0.5 select-none">Highest historical performance lift for {routingModalZip}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          id="auto-match-toggle-btn"
                          onClick={() => setAutoMatchByRevenue(prev => !prev)}
                          className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 relative cursor-pointer outline-none ${
                            autoMatchByRevenue ? 'bg-indigo-600' : 'bg-slate-800'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                              autoMatchByRevenue ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Dropdown Selector */}
                      {(() => {
                        const modalZip = routingModalZip || "";
                        const agentsWithLift = acquisitionAgents.map(ag => {
                          const lift = getHistoricalLiftForAgent(ag.id, modalZip);
                          return { ...ag, lift };
                        });
                        const maxLiftVal = agentsWithLift.length > 0 ? Math.max(...agentsWithLift.map(a => a.lift)) : 0;
                        const bestAgentObj = agentsWithLift.find(a => a.lift === maxLiftVal);

                        return (
                          <>
                            <div className="space-y-2 mb-3">
                              <label htmlFor="agent-selector-dropdown" className="text-[9px] font-mono font-bold text-slate-400 block uppercase tracking-wide">
                                Acquisition Agent Dropdown
                              </label>
                              <select
                                id="agent-selector-dropdown"
                                value={selectedAgentId}
                                onChange={(e) => {
                                  const newVal = e.target.value;
                                  setSelectedAgentId(newVal);
                                  if (autoMatchByRevenue && newVal !== (bestAgentObj?.id || "")) {
                                    setAutoMatchByRevenue(false);
                                  }
                                }}
                                className="w-full bg-slate-900 border border-slate-800 text-slate-100 text-[11px] rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                              >
                                <option value="">-- Choose Replacement Agent --</option>
                                {agentsWithLift.map((agent) => {
                                  const isHighest = agent.lift === maxLiftVal;
                                  return (
                                    <option key={agent.id} value={agent.id}>
                                      {agent.name} ({agent.accuracy} Acc) - Lift: +{agent.lift}% {isHighest ? "⭐ [Highest]" : ""}
                                    </option>
                                  );
                                })}
                              </select>
                            </div>

                            {/* Info warning / agent select status bar */}
                            {selectedAgentId ? (
                              <div className={`p-2.5 rounded-lg border text-[10px] flex items-start gap-2.5 mt-3 ${
                                selectedAgentId === bestAgentObj?.id
                                  ? 'bg-emerald-950/15 border-emerald-900/35 text-emerald-300'
                                  : 'bg-indigo-950/15 border-indigo-900/25 text-indigo-300'
                              }`}>
                                <Bot size={15} className={`shrink-0 mt-0.5 ${selectedAgentId === bestAgentObj?.id ? 'text-emerald-400 animate-pulse' : 'text-indigo-400'}`} />
                                <div>
                                  <span className="font-bold block text-slate-150">
                                    {agentsWithLift.find(a => a.id === selectedAgentId)?.name || selectedAgentId}
                                  </span>
                                  <div className="flex gap-2.5 text-[9px] text-slate-400 mt-0.5 font-mono">
                                    <span>Accuracy: <strong className="text-slate-200">{agentsWithLift.find(a => a.id === selectedAgentId)?.accuracy || "91%"}</strong></span>
                                    <span>Historical Lift: <strong className={selectedAgentId === bestAgentObj?.id ? "text-emerald-400 font-extrabold" : "text-indigo-400 font-extrabold"}>+{agentsWithLift.find(a => a.id === selectedAgentId)?.lift || 0}%</strong></span>
                                    {selectedAgentId === bestAgentObj?.id && <span className="text-emerald-400 font-bold">★ Highest Revenue Lift</span>}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="p-2.5 rounded-lg bg-yellow-950/10 border border-yellow-905/15 text-[10px] text-yellow-300 flex items-center gap-2 mt-3">
                                <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-ping shrink-0" />
                                <span>Choose an agent node to authorize the deployment trigger.</span>
                              </div>
                            )}
                          </>
                        );
                      })()}

                      {/* Double Confirmation Controls */}
                      <div className="flex items-center gap-2 mt-4.5 pt-3 border-t border-slate-900">
                        <button
                          onClick={() => {
                            setRoutingStep(1);
                          }}
                          id="back-reroute-btn"
                          className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer text-center"
                        >
                          Back
                        </button>
                        <button
                          disabled={!selectedAgentId}
                          onClick={() => {
                            setReRoutedZips(prev => ({ ...prev, [routingModalZip]: true }));
                            onZipClick(routingModalZip);
                            setRoutedSuccessMsg(`${selectedAgentId} successfully deployed. Dynamic spatial bidding loops mapped for ZIP ${routingModalZip}.`);
                          }}
                          id="approve-reroute-btn"
                          className={`flex-1 px-3 py-1.5 rounded-lg text-[10.5px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95 ${
                            selectedAgentId 
                              ? 'bg-indigo-600 hover:bg-indigo-555 text-white shadow-sm' 
                              : 'bg-slate-800 text-slate-500 border border-slate-850 cursor-not-allowed'
                          }`}
                        >
                          <CheckCircle size={12} />
                          Trigger Re-routing API
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* 5. BATCH RESET CLEAR RE-ROUTES CONFIRMATION MODAL */}
      {showClearReRoutesModal && (
        <div id="clear-re-routes-modal-backdrop" className="absolute inset-0 bg-slate-900/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div id="clear-re-routes-modal-card" className="bg-slate-950 border border-slate-800 rounded-2xl max-w-sm w-full p-5 text-white shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Ambient background decoration */}
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-rose-500/10 rounded-full blur-2xl pointer-events-none"></div>

            {/* Header */}
            <div className="flex justify-between items-start mb-3.5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-rose-950/40 text-rose-400 border border-rose-900/30 rounded-lg shrink-0">
                  <RotateCcw size={15} className="animate-spin" />
                </div>
                <div>
                  <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-rose-400 block">Database Override Alert</span>
                  <h3 className="text-xs font-black text-slate-150 mt-0.5">Reset Spatial Routing Configurations</h3>
                </div>
              </div>
              <button
                onClick={() => setShowClearReRoutesModal(false)}
                id="close-clear-reroutes-modal-btn"
                className="p-1 hover:bg-slate-900 rounded-full text-slate-500 hover:text-white transition-colors border border-transparent hover:border-slate-800"
              >
                <X size={14} />
              </button>
            </div>

            {/* Explanatory Body */}
            <div className="space-y-3">
              <div className="p-3 bg-slate-900/50 border border-slate-850 rounded-xl text-[10.5px] leading-relaxed">
                <p className="text-slate-300">
                  You are about to initiate a batch reset of <strong className="text-rose-400">{Object.keys(reRoutedZips).filter(k => reRoutedZips[k]).length} active geofenced acquisition nodes</strong>.
                </p>
                <p className="text-slate-400 text-[10px] mt-2 border-t border-slate-850/50 pt-2">
                  This overrides all local geofence bidding protocols and reverts the associated traffic distribution to the factory fallback default.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-yellow-950/10 border border-yellow-905/15 text-[10px] text-yellow-300 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-ping shrink-0" />
                <span>Warning: Reverted nodes will immediately flag as High Risk if the historical conversion metrics remain sub-par.</span>
              </div>
            </div>

            {/* CTA Option Buttons */}
            <div className="flex items-center gap-2 mt-4.5 pt-3 border-t border-slate-900">
              <button
                onClick={() => setShowClearReRoutesModal(false)}
                id="cancel-clear-reroutes-btn"
                className="flex-1 px-3 py-1.5 bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer text-center"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setReRoutedZips({});
                  setShowClearReRoutesModal(false);
                }}
                id="confirm-clear-reroutes-btn"
                className="flex-1 px-3 py-1.5 bg-rose-600 hover:bg-rose-550 text-white rounded-lg text-[10.5px] font-bold transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer shadow-md shadow-rose-950/20"
              >
                <RotateCcw size={12} />
                Reset All Nodes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
