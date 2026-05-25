import React, { useState } from 'react';
import { Target, Zap, Brain, Award, Sparkles, Activity, Cpu, Server, CheckCircle, Flame, ShieldCheck } from 'lucide-react';
import { getFranchiseRevenueDrivers, getFranchiseLeadDensity } from '../data/franchiseData';

export function AgentImpactSection({ 
  agents, 
  geoFilter = [], 
  selectedFranchise 
}: { 
  agents: any[]; 
  geoFilter?: string[]; 
  selectedFranchise: string;
}) {
  const { zipData } = getFranchiseLeadDensity(selectedFranchise);
  const zipLeadsMap = Object.fromEntries(zipData.map(d => [d.zip, d.val]));
  const zipRevenueDrivers = getFranchiseRevenueDrivers(selectedFranchise);

  const [adkOptimised, setAdkOptimised] = useState(false);
  const [simulationsRun, setSimulationsRun] = useState(4);

  const adkMultiplier = adkOptimised ? 1.125 : 1.0;

  // 1. Resolve active zip codes
  const activeZips = geoFilter.length > 0 ? geoFilter : Object.keys(zipLeadsMap);
  const totalLeadsVolume = activeZips.reduce((sum, zip) => sum + (zipLeadsMap[zip] || 0), 0);

  // 2. Aggregate Agent contributions dynamically based on zip codes
  const agentRevenueSums: Record<string, number> = {
    'Acquisition Agent': 0,
    'Analytics Agent': 0,
    'Lead Response Agent': 0,
    'Review & Advocacy Agent': 0,
  };

  activeZips.forEach(zip => {
    const drivers = zipRevenueDrivers[zip] || {};
    Object.values(drivers).forEach(driverVal => {
      driverVal.agents.forEach(ag => {
        if (ag.name in agentRevenueSums) {
          agentRevenueSums[ag.name] += ag.contribution * adkMultiplier;
        }
      });
    });
  });

  // Calculate overall dynamic AI Generated Revenue Lift
  const totalAIEstLift = Object.values(agentRevenueSums).reduce((sum, v) => sum + v, 0);

  // 3. Define agent types / categories with their dynamic volumetric values
  const agentCategorySpecs = [
    {
      type: 'Demand & Acquisition AI',
      icon: <Target className="w-5 h-5 text-indigo-500" />,
      themeColor: 'indigo',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-100',
      description: 'Audience targeting, local marketing bids, and initial intent ingestion.',
      volumeRate: 1.0, // Processes 100% of leads
      agentNamePattern: 'Acquisition',
      baseRev: agentRevenueSums['Acquisition Agent']
    },
    {
      type: 'Conversational Response AI',
      icon: <Zap className="w-5 h-5 text-sky-500" />,
      themeColor: 'sky',
      badgeColor: 'bg-sky-50 text-sky-700 border-sky-100',
      description: 'Instant response playbooks, text schedules, and conversion engagement.',
      volumeRate: 0.8, // Processes 80% of leads
      agentNamePattern: 'Response',
      baseRev: agentRevenueSums['Lead Response Agent']
    },
    {
      type: 'Operations & Intelligence AI',
      icon: <Brain className="w-5 h-5 text-emerald-500" />,
      themeColor: 'emerald',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      description: 'Anomalies screening, performance tracking, and live telemetry reports.',
      volumeRate: 1.0, // Processes 100% of leads
      agentNamePattern: 'Analytics',
      baseRev: agentRevenueSums['Analytics Agent']
    },
    {
      type: 'Reputation & Loyalty AI',
      icon: <Award className="w-5 h-5 text-violet-500" />,
      themeColor: 'violet',
      badgeColor: 'bg-violet-50 text-violet-700 border-violet-100',
      description: 'Customer review generation loops, advocacy scoring, and closed-loop feedback.',
      volumeRate: 0.4, // Processes 40% of leads (closed deals only)
      agentNamePattern: 'Review',
      baseRev: agentRevenueSums['Review & Advocacy Agent']
    }
  ];

  // Helper to dynamically calculate customized grades
  const getPerformanceGrade = (successRate: number, totalRevenueContrib: number) => {
    // Normalizing a healthy lift boundary
    const normalizedRevScore = Math.min((totalRevenueContrib / 4000) * 100, 100);
    const score = (successRate * 0.55) + (normalizedRevScore * 0.45);

    if (score >= 90) {
      return { grade: 'A+', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    } else if (score >= 82) {
      return { grade: 'A', color: 'bg-emerald-50/70 text-emerald-600 border-emerald-100' };
    } else if (score >= 72) {
      return { grade: 'B', color: 'bg-sky-50 text-sky-700 border-sky-200' };
    } else if (score >= 58) {
      return { grade: 'C', color: 'bg-amber-50 text-amber-700 border-amber-200' };
    } else {
      return { grade: 'D', color: 'bg-rose-50 text-rose-700 border-rose-200' };
    }
  };

  return (
    <div id="agent-impact-section" className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mt-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-5 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-500 animate-pulse" />
            AI Agent Impact Profile
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Dynamic estimation of incremental revenue attributed to specific AI agent layers in operating zipcodes.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-xl self-start shrink-0">
          <div className="text-left">
            <span className="text-[10px] text-slate-400 font-semibold uppercase font-mono block">Dynamic AI Lift</span>
            <span className="text-base font-bold text-slate-800">${totalAIEstLift.toLocaleString()} EST</span>
          </div>
          <div className="border-l border-slate-200 h-8 mx-1"></div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 font-semibold uppercase font-mono block">Scope</span>
            <span className="text-xs font-semibold text-slate-600 bg-sky-50 px-2 py-0.5 rounded border border-sky-100">
              {geoFilter.length > 0 ? `${geoFilter.length} Selected Regions` : 'All Regions'}
            </span>
          </div>
        </div>
      </div>

      {/* 1. ADK Performance Controller Simulator Bar */}
      <div className="mb-6 p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all duration-300 shadow-3xs bg-slate-50/70 border-slate-100">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-600 shrink-0 mt-0.5">
            <Cpu size={18} className={adkOptimised ? 'animate-spin' : ''} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">ADK Pipeline Orchestrator</h4>
              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold border ${adkOptimised ? 'bg-emerald-55 text-emerald-700 border-emerald-100' : 'bg-slate-150 text-slate-500 border-slate-205'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${adkOptimised ? 'bg-emerald-500 animate-ping' : 'bg-slate-400'}`}></span>
                {adkOptimised ? 'ADK.dev Active (Stateful Live Mode)' : 'Standard Mock Blueprint'}
              </span>
            </div>
            <p className="text-[11.5px] text-slate-500 leading-relaxed mt-1">
              Test how transitioning from template heuristics to genuine autonomous state loops at <a href="https://adk.dev/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-500 underline font-semibold">adk.dev</a> impacts active regional conversions.
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            setAdkOptimised(!adkOptimised);
            if (!adkOptimised) setSimulationsRun(prev => prev + 1);
          }}
          className={`px-3.5 py-2 rounded-xl text-xs font-extrabold select-none flex items-center gap-2 border cursor-pointer transition-all outline-none shrink-0 ${
            adkOptimised 
              ? 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-505 shadow-sm' 
              : 'bg-white text-indigo-600 border-indigo-200 hover:bg-slate-50'
          }`}
        >
          {adkOptimised ? <CheckCircle size={14} /> : <Activity size={14} className="animate-pulse" />}
          {adkOptimised ? 'Reset Optimization' : 'Optimize via ADK.dev'}
        </button>
      </div>

      {/* 2. Live Telemetry Pipeline Stat grid (Visible when optimized) */}
      {adkOptimised && (
        <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 bg-indigo-50/20 border border-indigo-100/40 rounded-xl">
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold block">Autonomy Level</span>
            <span className="text-sm font-extrabold text-slate-800 tracking-tight flex items-center gap-1 mt-0.5">
              <ShieldCheck size={14} className="text-indigo-500" />
              98.4% (Autonomous)
            </span>
          </div>
          <div className="p-3 bg-indigo-50/20 border border-indigo-100/40 rounded-xl">
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold block">Latency Index</span>
            <span className="text-sm font-extrabold text-slate-800 tracking-tight flex items-center gap-1 mt-0.5">
              <Activity size={14} className="text-indigo-500" />
              42ms Avg Latency
            </span>
          </div>
          <div className="p-3 bg-indigo-50/20 border border-indigo-100/40 rounded-xl">
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold block">ADK Tool Connections</span>
            <span className="text-sm font-extrabold text-slate-800 tracking-tight flex items-center gap-1 mt-0.5">
              <Server size={14} className="text-indigo-500" />
              {simulationsRun * 14} Executed/Min
            </span>
          </div>
          <div className="p-3 bg-rose-50/40 border border-rose-100/45 rounded-xl">
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold block">Estimated Revenue Lift</span>
            <span className="text-sm font-extrabold text-emerald-650 tracking-tight flex items-center gap-0.5 mt-0.5 animate-pulse">
              <Flame size={14} className="text-rose-500" />
              +12.5% Conversion Boost
            </span>
          </div>
        </div>
      )}

      {/* 3. Categorized Bento Grid (Type overview) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {agentCategorySpecs.map(cat => {
          const matchingAgents = agents.filter(a => a && a.name && typeof a.name === 'string' && a.name.includes(cat.agentNamePattern));
          // Weighted success rate based on DB or standard defaults
          const avgSuccessRate = matchingAgents.length > 0
            ? Math.round(matchingAgents.reduce((sum, a) => sum + (a.successRate || 0), 0) / matchingAgents.length)
            : 85;

          const processedLeads = Math.round(totalLeadsVolume * cat.volumeRate);
          const currentBaseRev = cat.baseRev * adkMultiplier;
          const revSharePercent = totalAIEstLift > 0 ? Math.round((currentBaseRev / totalAIEstLift) * 100) : 0;

          return (
            <div 
              key={cat.type} 
              className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl hover:shadow-sm hover:border-slate-200/80 transition-all duration-200 duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className="p-2 bg-white border border-slate-100 rounded-lg group-hover:scale-105 transition-transform">
                    {cat.icon}
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${cat.badgeColor}`}>
                    {revSharePercent}% Revenue Share
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-sm">{cat.type}</h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                  {cat.description}
                </p>
              </div>

              <div className="border-t border-slate-100/80 pt-3 mt-4 grid grid-cols-2 gap-2 text-center">
                <div>
                  <span className="text-[10px] text-slate-400 block">Active Vol.</span>
                  <span className="text-xs font-bold text-slate-700">{processedLeads} leads</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Est. Revenue Lift</span>
                  <span className="text-xs font-extrabold text-emerald-600">${Math.round(currentBaseRev).toLocaleString()}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Grouped Detailed Table split by Type */}
      <div className="overflow-x-auto border border-slate-100 rounded-xl">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-100 text-left text-slate-500 text-xs font-bold font-mono">
              <th className="py-3 px-4">AI Agent Name</th>
              <th className="py-3 px-4">Category / Core Agent Cluster</th>
              <th className="py-3 px-4 text-center">Active Regional Vol</th>
              <th className="py-3 px-4 text-center">Success Rate</th>
              <th className="py-3 px-4 text-right">Est. Dynamic Incremental Revenue</th>
              <th className="py-3 px-4 text-right">Performance Grade</th>
            </tr>
          </thead>
          <tbody>
            {agentCategorySpecs.map(cat => {
              // Find matching live agents
              const matchingAgents = agents.filter(a => a && a.name && typeof a.name === 'string' && a.name.includes(cat.agentNamePattern) && a.status === 'Active');
              const successBoost = adkOptimised ? 4.5 : 0;

              if (matchingAgents.length === 0) {
                // Render fallback agent row if DB does not have it loaded yet, keeping it interactive
                const baseSuccess = cat.agentNamePattern === 'Acquisition' ? 86 : cat.agentNamePattern === 'Response' ? 91 : cat.agentNamePattern === 'Analytics' ? 95 : 88;
                const fallbackSuccess = Math.min(99, Math.round(baseSuccess + successBoost));
                const gradeInfo = getPerformanceGrade(fallbackSuccess, cat.baseRev);
                const leadVolume = Math.round(totalLeadsVolume * cat.volumeRate);
                return (
                  <tr key={cat.type} className="border-b border-slate-100 hover:bg-slate-50/40 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-800 flex items-center gap-2 flex-wrap">
                      <span className={`w-1.5 h-1.5 rounded-full ${adkOptimised ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                      <span>{cat.agentNamePattern} Agent</span>
                      {adkOptimised && (
                        <span className="text-[8px] font-bold bg-emerald-100/70 text-emerald-800 px-1.5 py-0.5 rounded uppercase border border-emerald-200 shadow-4xs">
                          ADK.dev Active
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-505 text-xs font-medium">
                      {cat.type}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-slate-605">{leadVolume}</td>
                    <td className="py-3.5 px-4 text-center font-mono text-slate-605">{fallbackSuccess}%</td>
                    <td className="py-3.5 px-4 text-right font-extrabold text-emerald-650 font-mono">${cat.baseRev.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-right">
                      <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-bold border ${gradeInfo.color}`}>
                        {gradeInfo.grade}
                      </span>
                    </td>
                  </tr>
                );
              }

              return matchingAgents.map((agent) => {
                const liveSuccess = Math.min(99, Math.round((agent.successRate || 85) + successBoost));
                const gradeInfo = getPerformanceGrade(liveSuccess, cat.baseRev);
                const leadVolume = Math.round(totalLeadsVolume * cat.volumeRate);

                return (
                  <tr key={agent.id || agent.name} className="border-b border-slate-100 hover:bg-slate-50/40 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-800 flex items-center gap-2 flex-wrap">
                      <span className={`w-1.5 h-1.5 rounded-full ${adkOptimised ? 'bg-emerald-500 animate-pulse' : 'bg-sky-500'}`}></span>
                      <span>{agent.name}</span>
                      {adkOptimised && (
                        <span className="text-[8px] font-bold bg-emerald-100/70 text-emerald-800 px-1.5 py-0.5 rounded uppercase border border-emerald-200 shadow-4xs">
                          ADK.dev Active
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-505 text-xs font-medium">
                      {cat.type}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-slate-605">{leadVolume}</td>
                    <td className="py-3.5 px-4 text-center font-mono text-slate-605">{liveSuccess}%</td>
                    <td className="py-3.5 px-4 text-right font-extrabold text-emerald-650 font-mono">${cat.baseRev.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-right">
                      <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-bold border ${gradeInfo.color}`}>
                        {gradeInfo.grade}
                      </span>
                    </td>
                  </tr>
                );
              });
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
