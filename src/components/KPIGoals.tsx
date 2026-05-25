import React, { useState } from 'react';
import { getFranchiseProfile, getFranchiseKPIs } from '../data/franchiseData';
import { 
  Award, 
  Target, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Sliders, 
  CheckCircle2, 
  ArrowRight, 
  Zap,
  Gauge,
  Lightbulb,
  Sparkles,
  Percent,
  Compass
} from 'lucide-react';

type GrowthScenario = 'baseline' | 'accelerated' | 'autonomous';

export function KPIGoals({ selectedFranchise }: { selectedFranchise: string }) {
  const profile = getFranchiseProfile(selectedFranchise);
  const kpis = getFranchiseKPIs(selectedFranchise);
  
  // Interactive strategy scenarios
  const [scenario, setScenario] = useState<GrowthScenario>('accelerated');

  // Multipliers based on chosen growth trajectory
  const scenarioMultiplier = {
    baseline: 1.15,      // Standard historical growth (+15%)
    accelerated: 1.45,   // ADK.dev agent response optimized (+45%)
    autonomous: 1.80,    // Multi-regional City2Graph & fully autonomous (+80%)
  }[scenario];

  const scenarioLabel = {
    baseline: 'Steady Market Growth',
    accelerated: 'ADK Agent Accelerated',
    autonomous: 'Peak Autonomous Expansion',
  }[scenario];

  // Extract baseline metrics
  const leadsKpi = kpis.find(k => k && k.label && typeof k.label === 'string' && k.label.includes('Leads')) || { value: '120' };
  const convKpi = kpis.find(k => k && k.label && typeof k.label === 'string' && k.label.includes('Conversion')) || { value: '30%' };
  const cacKpi = kpis.find(k => k && k.label && typeof k.label === 'string' && k.label.includes('CAC')) || { value: '$320' };

  const currentLeads = parseInt(leadsKpi.value) || 120;
  const currentConv = parseFloat(convKpi.value.replace('%', '')) || 30;
  const currentCac = parseInt(cacKpi.value.replace('$', '')) || 320;

  // Calculate simulated targets
  const targetLeads = Math.round(currentLeads * scenarioMultiplier);
  const targetConv = Math.min(95, Math.round(currentConv * (1 + (scenarioMultiplier - 1) * 0.5)));
  
  // CAC decreases as optimization improves
  const targetCac = Math.round(currentCac * (1 - (scenarioMultiplier - 1) * 0.45));

  const currentAppts = Math.round(currentLeads * (currentConv / 100));
  const targetAppts = Math.round(targetLeads * (targetConv / 100));

  // Determine financial velocity parameters
  const currentMonthlyRevenue = profile.revBase * 1000;
  const annualProjectedRevenue = currentMonthlyRevenue * 12;

  // target annual run rate based on multiplier
  const annualTargetGoal = Math.round(annualProjectedRevenue * scenarioMultiplier / 50000) * 50000;

  const currentRunRateStr = `$${(annualProjectedRevenue / 1000000).toFixed(2)}M`;
  const targetGoalStr = `$${(annualTargetGoal / 1000000).toFixed(2)}M`;

  // Dynamic archetype advisory details
  const getArchetypeAdvice = (archetype: string) => {
    switch (archetype) {
      case 'Emergency High Ticket':
        return {
          priority: 'Lead Speed-To-Response',
          impact: 'Response under 90s directly protects the premium conversion. Booking emergency requests over weekends boosts gross volume.',
          badge: 'Critically Time-Sensitive'
        };
      case 'Recurring Cleaning':
        return {
          priority: 'LTV Margin Compounder',
          impact: 'Automated repeat dispatch scheduling saves customer churn. Optimizing frequency variables unlocks 3.2x higher customer value.',
          badge: 'Value Cycle Recurring'
        };
      case 'Outdoor Care':
        return {
          priority: 'Topological Density Routing',
          impact: 'City2Graph routing creates high-density service nodes. Packing localized zipcodes reduces transport overhead by 22%.',
          badge: 'Spatial Mesh Density'
        };
      case 'Long Term Care':
        return {
          priority: 'Deep Customer Consideration Care',
          impact: 'Nurture sequences built on transparent support maximize intake ratios. Fast scheduling matches localized nurses proactively.',
          badge: 'High Consideration Relationship'
        };
      default:
        return {
          priority: 'Standard Efficiency Scaling',
          impact: 'Automating multi-point lead routing channels stabilizes conversion across all digital and localized touchpoints.',
          badge: 'Standard Dispatch Route'
        };
    }
  };

  const adviceObj = getArchetypeAdvice(profile.archetype);

  return (
    <div className="bg-slate-900 border border-slate-800 text-white p-6 rounded-2xl shadow-xl mt-8">
      {/* Header and subtitle */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 px-1.5 rounded bg-emerald-500/10 text-emerald-400 text-[9px] font-mono font-bold tracking-widest uppercase border border-emerald-500/15">
              Annual Enterprise KPI Goals
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 mt-1">
            <Target size={18} className="text-emerald-400 animate-pulse" />
            Growth Trajectory & Target Matrix
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Modeling future performance targets for <span className="text-slate-200 font-semibold">{selectedFranchise}</span>.
          </p>
        </div>

        {/* Growth Scenario Switcher Tabs */}
        <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800/80 shrink-0">
          {(['baseline', 'accelerated', 'autonomous'] as GrowthScenario[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setScenario(mode)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider select-none transition-all cursor-pointer ${
                scenario === mode 
                  ? 'bg-emerald-600 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-905'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Main KPI metric cards container with hover animations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        
        {/* KPI Card 1: Lead Volume Target */}
        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-850 hover:bg-slate-950 hover:border-slate-800 transition-all group">
          <div className="flex justify-between items-start mb-2.5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-bold block">Lead Volume</span>
            <span className="p-1 px-1.5 rounded text-[9px] font-mono bg-indigo-900/10 text-indigo-400 border border-indigo-900/20">
              +{Math.round((scenarioMultiplier - 1) * 100)}% Boost
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-100 group-hover:text-emerald-400 transition-colors">
            {targetLeads} <span className="text-xs font-normal text-slate-500">leads/mo</span>
          </p>
          <div className="flex justify-between items-center text-[11px] text-slate-400 mt-3 pt-2.5 border-t border-slate-900">
            <span>Current: {currentLeads}</span>
            <div className="flex items-center gap-1 font-semibold text-emerald-400">
              <TrendingUp size={11} />
              <span>+{targetLeads - currentLeads}</span>
            </div>
          </div>
        </div>

        {/* KPI Card 2: Conversion Efficiency */}
        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-850 hover:bg-slate-950 hover:border-slate-800 transition-all group">
          <div className="flex justify-between items-start mb-2.5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-bold block">Conversion Ratio</span>
            <span className="p-1 px-1.5 rounded text-[9px] font-mono bg-blue-900/10 text-blue-400 border border-blue-900/20">
              AGENCY BACKED
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-100 group-hover:text-emerald-400 transition-colors">
            {targetConv}% <span className="text-xs font-normal text-slate-500">ratio</span>
          </p>
          <div className="flex justify-between items-center text-[11px] text-slate-400 mt-3 pt-2.5 border-t border-slate-900">
            <span>Current: {currentConv}%</span>
            <div className="flex items-center gap-1 font-semibold text-emerald-400 font-mono">
              <Percent size={11} className="scale-75" />
              <span>+{Math.round(targetConv - currentConv)}%</span>
            </div>
          </div>
        </div>

        {/* KPI Card 3: CAC Customer Acquisition Cost */}
        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-850 hover:bg-slate-950 hover:border-slate-800 transition-all group">
          <div className="flex justify-between items-start mb-2.5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-bold block">CAC Acquisition Cost</span>
            <span className="p-1 px-1.5 rounded text-[9px] font-mono bg-emerald-900/10 text-emerald-400 border border-emerald-900/20">
              {scenario === 'baseline' ? 'Normal' : 'optimized'}
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-100 group-hover:text-emerald-400 transition-colors">
            ${targetCac} <span className="text-xs font-normal text-slate-500">per client</span>
          </p>
          <div className="flex justify-between items-center text-[11px] text-slate-400 mt-3 pt-2.5 border-t border-slate-900">
            <span>Current: ${currentCac}</span>
            <div className="flex items-center gap-1 font-semibold text-emerald-400">
              <TrendingDown size={11} className="text-emerald-400" />
              <span>-${currentCac - targetCac}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Target progress meters comparison list */}
      <div className="space-y-4 bg-slate-950/40 p-5 rounded-xl border border-slate-850/80 mb-6">
        <h4 className="text-xs font-bold uppercase tracking-widest font-mono text-slate-400 flex items-center gap-1">
          <Gauge size={13} className="text-indigo-400" />
          <span>Metric Growth Estimator Tracker</span>
        </h4>
        
        {/* Metric 1 */}
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">Monthly Appointments Volume</span>
            <span className="font-mono text-slate-300">
              {currentAppts} booked / <span className="text-emerald-400 font-bold">{targetAppts} target</span>
            </span>
          </div>
          <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
            <div 
              className="h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${Math.min(100, (currentAppts / targetAppts) * 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Metric 2 */}
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">Customer Acquisition Cost Efficiency Gauge</span>
            <span className="font-mono text-slate-300">
              ${currentCac} CAC / <span className="text-emerald-400 font-bold">${targetCac} target</span>
            </span>
          </div>
          <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
            <div 
              className="h-1.5 rounded-full bg-gradient-to-r from-orange-400 to-emerald-500 transition-all duration-500"
              style={{ width: `${Math.min(100, (targetCac / currentCac) * 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Grid: Run Rate on left, Archetype dynamic advice on right */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-5 border-t border-slate-800">
        
        {/* Left column: Run rate visualization widget */}
        <div className="bg-slate-950/90 rounded-xl p-4 border border-indigo-950 flex flex-col justify-between relative group overflow-hidden">
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl"></div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-slate-400 font-semibold block">Extrapolated Run Rate vs Goal</span>
              <span className="font-sans font-bold text-[9px] uppercase px-1.5 py-0.5 rounded bg-emerald-900/20 text-emerald-400 border border-emerald-800/30">
                {scenarioLabel}
              </span>
            </div>
            <p className="text-3xl font-black text-slate-50 tracking-tight mt-1.5">
              {currentRunRateStr} <span className="text-sm font-semibold text-slate-500">/ {targetGoalStr} Target</span>
            </p>
            <p className="text-[10px] text-slate-400 leading-normal mt-2">
              Extrapolated linearly from active monthly performance triggers of ${currentMonthlyRevenue.toLocaleString()}. Dynamic agent modeling boosts performance velocity by <span className="text-indigo-400 font-semibold">+{Math.round((scenarioMultiplier - 1) * 100)}%</span>.
            </p>
          </div>
          
          <div className="mt-4 flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-950/15 border border-emerald-900/10 text-[10px] text-emerald-300">
            <CheckCircle2 size={11} className="shrink-0 text-emerald-400 animate-pulse" />
            <span>Meets financial break-even criteria under simulated growth thresholds.</span>
          </div>
        </div>

        {/* Right column: Dynamic Company Advisory details */}
        <div className="bg-slate-950/90 rounded-xl p-4 border border-rose-950 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-black text-slate-400 flex items-center gap-1 font-mono uppercase tracking-wider">
                <Lightbulb size={13} className="text-amber-400" />
                <span>Strategy Directive</span>
              </span>
              <span className="text-[9px] font-mono font-bold bg-rose-900/20 text-rose-300 border border-rose-900/30 px-2 py-0.5 rounded-full">
                {adviceObj.badge}
              </span>
            </div>
            <h5 className="text-xs font-extrabold text-slate-100 flex items-center gap-1.5">
              <Compass size={12} className="text-indigo-400" />
              <span>Priority: {adviceObj.priority}</span>
            </h5>
            <p className="text-[11px] text-slate-400 leading-relaxed mt-1.5">
              {adviceObj.impact}
            </p>
          </div>

          <div className="mt-4 flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-950/15 border border-indigo-900/10 text-[10.5px] text-indigo-300">
            <Sparkles size={11} className="shrink-0 text-indigo-400 animate-spin" />
            <span>AI recommendation optimized for <span className="font-bold text-slate-204 capitalize">{profile.archetype}</span> businesses.</span>
          </div>
        </div>

      </div>
    </div>
  );
}
