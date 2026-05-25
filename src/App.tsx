/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { onSnapshot, collection } from 'firebase/firestore';
import { db } from './lib/firebase';
import { TrendingUp, TrendingDown, Download, CheckCircle, Clock, AlertCircle, X, Target, MessageSquare, BarChart3, Bot } from 'lucide-react';
import { motion } from 'motion/react';
import { Sparkline } from './components/Sparkline';
import { AgentModal } from './components/AgentModal';
import { LeadHeatmap } from './components/LeadHeatmap';
import { KPIGoals } from './components/KPIGoals';
import { PhaseIndicator } from './components/PhaseIndicator';
import { AgentImpactSection } from './components/AgentImpactSection';
import { RevenueDriverChart } from './components/RevenueDriverChart';
import { City2GraphVisual } from './components/City2GraphVisual';
import { 
  getFranchiseKPIs, 
  getFranchiseFunnelData, 
  getFranchiseRecentActions,
  FRANCHISES
} from './data/franchiseData';

const getAgentIcon = (name: string) => {
  if (!name || typeof name !== 'string') return <Bot size={16} />;
  if (name.includes('Acquisition')) return <Target size={16} />;
  if (name.includes('Lead Response')) return <MessageSquare size={16} />;
  if (name.includes('Analytics')) return <BarChart3 size={16} />;
  return <Bot size={16} />;
};


export default function App() {
  const [showTarget, setShowTarget] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<any | null>(null);
  const [leadSource, setLeadSource] = useState('All');
  const [selectedFranchise, setSelectedFranchise] = useState('The Cleaning Authority');
  const franchises = FRANCHISES;
  const [actionFilter, setActionFilter] = useState('All');
  const [geoFilter, setGeoFilter] = useState<string[]>([]);
  const [lastSyncStatus, setLastSyncStatus] = useState<string>('Idle');
  const [agents, setAgents] = useState<any[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'agents'), (snapshot) => {
      setAgents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsub;
  }, []);

  const toggleGeoFilter = (zip: string) => {
    setGeoFilter(prev =>
      prev.includes(zip) ? prev.filter(z => z !== zip) : [...prev, zip]
    );
  };

  const updateAgent = (updatedAgent: any) => {
    setAgents(agents.map(a => a.id === updatedAgent.id ? updatedAgent : a));
  };

  const dynamicActionsRaw = getFranchiseRecentActions(selectedFranchise, geoFilter);
  const recentActions = dynamicActionsRaw.map(act => {
    let icon = <Clock size={14} className="text-slate-400" />;
    if (act.category === 'Lead') {
      icon = <CheckCircle size={14} className="text-emerald-500" />;
    } else if (act.category === 'Sales') {
      icon = <AlertCircle size={14} className="text-rose-500" />;
    }
    return {
      ...act,
      icon
    };
  });

  const filteredActions = (actionFilter === 'All' ? recentActions : recentActions.filter(a => a.category === actionFilter))
    .filter(a => !(geoFilter || []).length || (geoFilter || []).includes(a.zip));

  const acquisitionAgent = agents.find(a => a.name === 'Acquisition Agent' || a.name === 'Acquisition & Audience Agent');
  const recommendations = agents
    .filter(a => a.successRate < 60 && a.name !== acquisitionAgent?.name)
    .map(underperforming => ({
      message: `Success rate at ${underperforming.successRate}%. Propose 15% budget reallocation from ${underperforming.name} to ${acquisitionAgent?.name || 'Acquisition Agent'}.`,
      id: underperforming.id,
      actionNeeded: 'Reallocate'
    }));

  const kpis = getFranchiseKPIs(selectedFranchise);

  // Dynamic pipeline calculation
  const { funnel: zipBaseFunnel, targets: zipBaseTargets } = getFranchiseFunnelData(selectedFranchise);
  const activeZips = geoFilter.length > 0 ? geoFilter : Object.keys(zipBaseFunnel);
  const sourceFactors: Record<string, number> = {
    'All': 1.0,
    'Meta': 0.45,
    'TikTok': 0.30,
    'Referrals': 0.18,
    'Direct': 0.07,
  };
  const currentFactor = sourceFactors[leadSource] || 1.0;

  let totalActual = { lead: 0, visit: 0, quote: 0, sale: 0 };
  let totalTarget = { lead: 0, visit: 0, quote: 0, sale: 0 };

  activeZips.forEach(zip => {
    const act = zipBaseFunnel[zip] || { lead: 0, visit: 0, quote: 0, sale: 0 };
    const tgt = zipBaseTargets[zip] || { lead: 0, visit: 0, quote: 0, sale: 0 };

    totalActual.lead += Math.round(act.lead * currentFactor);
    totalActual.visit += Math.round(act.visit * currentFactor);
    totalActual.quote += Math.round(act.quote * currentFactor);
    totalActual.sale += Math.round(act.sale * currentFactor);

    totalTarget.lead += Math.round(tgt.lead * currentFactor);
    totalTarget.visit += Math.round(tgt.visit * currentFactor);
    totalTarget.quote += Math.round(tgt.quote * currentFactor);
    totalTarget.sale += Math.round(tgt.sale * currentFactor);
  });

  const maxJourneyVal = Math.max(
    totalActual.lead, totalActual.visit, totalActual.quote, totalActual.sale,
    totalTarget.lead, totalTarget.visit, totalTarget.quote, totalTarget.sale
  ) || 100;

  const dynamicJourneyItems = [
    { label: "Lead", actual: totalActual.lead, target: totalTarget.lead },
    { label: "Visit", actual: totalActual.visit, target: totalTarget.visit },
    { label: "Quote", actual: totalActual.quote, target: totalTarget.quote },
    { label: "Sale", actual: totalActual.sale, target: totalTarget.sale },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-8 font-sans">
      <PhaseIndicator />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <header className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Marketing Performance</h1>
                <p className="text-slate-500">Real-time funnel and KPI monitoring for {selectedFranchise}.</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-slate-400">Leads Sync Status: <span className="font-semibold text-emerald-600">{lastSyncStatus}</span></p>
                  <button onClick={async () => {
                    setLastSyncStatus('Syncing...');
                    await import('./lib/sync').then(s => s.syncLeadData({ name: 'Test Lead', email: 'test@example.com' }));
                    setLastSyncStatus('Idle');
                  }} className="text-xs text-sky-600 hover:text-sky-800 underline">Sync Now</button>
                </div>
              </div>
              <select 
                value={selectedFranchise}
                onChange={(e) => setSelectedFranchise(e.target.value)}
                className="text-sm border rounded-lg px-3 py-2 bg-white"
              >
                {franchises.map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <button 
              onClick={() => {
                const headers = ['Label', 'Value', 'Trend'];
                const rows = kpis.map(k => [k.label, k.value, k.trend]);
                const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
                const blob = new Blob([csv], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `kpis_${selectedFranchise.replace(/\s+/g, '_')}.csv`;
                a.click();
              }}
              className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800"
            >
              <Download size={16} />
              Download
            </button>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {kpis.map((tile, i) => (
              <motion.div 
                key={i} 
                whileHover={{ scale: 1.02, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)" }}
                className="group relative bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between"
              >
                <div className="absolute z-10 bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity">
                  Current: {tile.value} | {tile.raw}
                </div>
                <div>
                  <p className="text-sm text-slate-500 font-medium">{tile.label}</p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <p className="text-2xl font-semibold">{tile.value}</p>
                    <div className={`flex items-center gap-0.5 text-sm font-medium ${tile.isUp ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {tile.isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                      <span>{tile.trend}{tile.label === 'Monthly Revenue' ? ' MoM' : ''}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <Sparkline history={tile.history} projection={tile.projection} color={tile.isUp ? "#10b981" : "#e11d48"} />
                  <p className="text-xs text-slate-400 mt-2 italic">{tile.driver}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Journey Drop-off</h2>
              <div className="flex items-center gap-2">
                <select 
                  value={leadSource}
                  onChange={(e) => setLeadSource(e.target.value)}
                  className="text-sm border rounded-lg px-3 py-1"
                >
                  <option>All</option>
                  <option>Meta</option>
                  <option>TikTok</option>
                  <option>Referrals</option>
                </select>
                <button 
                  onClick={() => setShowTarget(!showTarget)}
                  className="text-sm px-3 py-1 bg-slate-100 rounded hover:bg-slate-200 transition"
                >
                  {showTarget ? 'Hide Targets' : 'Show Targets'}
                </button>
              </div>
            </div>
            {/* Visualization */}
            <div className="h-48 flex items-end gap-3 bg-slate-50 p-4 rounded-lg">
              {dynamicJourneyItems.map((item, i) => (
                <div key={i} className="flex flex-col items-center flex-1 gap-2">
                  <div className="w-full flex items-end gap-1.5 h-32">
                    <div 
                      className="flex-1 bg-sky-500/85 rounded-t relative group transition-all duration-300 hover:bg-sky-600 cursor-help" 
                      style={{ height: `${(item.actual / maxJourneyVal) * 100}%` }}
                    >
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block bg-slate-800 text-white text-[10px] px-2 py-1 rounded shadow whitespace-nowrap z-30 font-mono">
                        Actual: {item.actual}
                      </div>
                    </div>
                    {showTarget && (
                      <div 
                        className="flex-1 bg-slate-200 rounded-t relative group transition-all duration-300 hover:bg-slate-300 cursor-help" 
                        style={{ height: `${(item.target / maxJourneyVal) * 100}%` }}
                      >
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block bg-slate-600 text-white text-[10px] px-2 py-1 rounded shadow whitespace-nowrap z-30 font-mono">
                          Target: {item.target}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-600 font-semibold">{item.label}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{item.actual}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <table className="w-full text-sm mt-6 border-collapse">
              <thead>
                <tr className="border-b text-left text-slate-500">
                  <th className="py-2">Stage</th>
                  <th className="py-2">Actual</th>
                  <th className="py-2">Target</th>
                  <th className="py-2">Gap</th>
                </tr>
              </thead>
              <tbody>
                {dynamicJourneyItems.map(item => (
                  <tr key={item.label} className="border-b hover:bg-slate-50/50 transition-colors">
                    <td className="py-2.5 font-semibold text-slate-700">{item.label}</td>
                    <td className="py-2.5 font-mono text-slate-600">{item.actual}</td>
                    <td className="py-2.5 font-mono text-slate-600">{item.target}</td>
                    <td className="py-2.5 font-semibold font-mono">
                      {item.target - item.actual > 0 ? (
                        <span className="text-rose-600">
                          -{item.target - item.actual} ({Math.round(((item.target - item.actual) / item.target) * 100)}% gap)
                        </span>
                      ) : (
                        <span className="text-emerald-600">Goal Met</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
             <LeadHeatmap geoFilter={geoFilter} onZipClick={toggleGeoFilter} selectedFranchise={selectedFranchise} />
             <RevenueDriverChart leadSource={leadSource} geoFilter={geoFilter} selectedFranchise={selectedFranchise} />
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
               <h2 className="text-xl font-semibold mb-6">Agent Strategy & 90-Day Plan</h2>
               <div className="prose prose-slate max-w-none text-slate-700 text-sm">
                 <h3 className="text-base font-semibold text-slate-900">1. Core Agent Roles</h3>
                 <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-6">
                   {agents.map(agent => (
                     <li 
                       key={agent.name} 
                       className="cursor-pointer flex items-center justify-between bg-slate-50 p-2 rounded text-xs hover:bg-slate-100 transition"
                       onClick={() => setSelectedAgent(agent)}
                     >
                       <div className="flex items-center gap-2">
                          {getAgentIcon(agent.name)}
                          <span>{agent.name}</span>
                          {agent.successRate < (agent.threshold || 0) && <AlertCircle size={14} className="text-rose-500" />}
                       </div>
                       <span className={`px-2 py-0.5 rounded ${agent.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : agent.status === 'Pending' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600'}`}>
                         {agent.status}
                       </span>
                     </li>
                   ))}
                 </ul>
                 
                 {selectedAgent && <AgentModal agent={selectedAgent} onClose={() => setSelectedAgent(null)} onUpdate={updateAgent} />}
                 
                  <h3 className="text-base font-semibold text-slate-900 mt-6">Orchestration Recommendations</h3>
                  <div className="grid grid-cols-1 gap-3 mb-6 mt-3">
                      {recommendations.map((rec) => (
                          <div key={rec.id} className="bg-white p-4 rounded-lg shadow-sm border border-amber-200">
                              <p className="text-xs text-slate-700 mb-2">{rec.message}</p>
                              <button className="text-xs font-semibold bg-amber-500 text-white px-3 py-1 rounded hover:bg-amber-600 transition">
                                  {rec.actionNeeded}
                              </button>
                          </div>
                      ))}
                      {recommendations.length === 0 && <p className="text-xs text-slate-500 italic p-2">No recommendations at this time.</p>}
                  </div>

                   <h3 className="text-base font-semibold text-slate-900 mt-6">Recent Agent Actions</h3>
                  <div className="mb-4">
                      <select onChange={(e) => setActionFilter(e.target.value)} className="text-sm border rounded p-1">
                          <option>All</option>
                          <option>Lead</option>
                          <option>Sales</option>
                          <option>Analytics</option>
                      </select>
                  </div>

                 <ul className="space-y-2">
                   {filteredActions.map((action, i) => (
                     <li key={i} className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg text-xs">
                       {action.icon}
                       <span className="flex-1 text-slate-700">{action.text}</span>
                       <span className="font-semibold text-slate-500">Zip: {action.zip}</span>
                       <span className="text-slate-400">{action.time}</span>
                     </li>
                   ))}
                 </ul>
       
                 <h3 className="text-base font-semibold text-slate-900 mt-6">2. 90-Day Implementation Plan</h3>
                 <ul className="list-disc list-inside mb-4 ml-2">
                   <li><strong>Weeks 1–2: INITIALIZE:</strong> Boot autonomous Agent Development Kit nodes at <a href="https://adk.dev/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-550 underline font-semibold">adk.dev</a>. Set up secure state router coordinates, declare tool-calling schema interfaces, and map API pipeline triggers to inbound customer streams.</li>
                   <li><strong>Weeks 3–4: PROTOTYPE:</strong> Deploy ADK-powered Lead Interceptors. Embed real-time Gemini analysis pipelines to detect high-severity local revenue gaps and trigger proactive notifications.</li>
                   <li><strong>Weeks 5–8: ORCHESTRATE:</strong> Launch autonomous response chains. Setup secure human-in-the-loop escalation paths so agent-to-human hands-offs are smooth and context-preserved.</li>
                   <li><strong>Weeks 9–12: OPTIMIZE:</strong> Connect City2Graph spatial metrics directly to state variables inside <a href="https://adk.dev/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-550 underline font-semibold">adk.dev</a>. Scale marketing budgets across neighboring regions based on real-time conversions.</li>
                 </ul>
                 <h3 className="text-base font-semibold text-slate-900">3. Spatial Intelligence (City2Graph Support)</h3>
                 <p>Rather than operating on isolated zipcode cells, we employ <strong>City2Graph</strong> spatial network models. By determining topological graph paths, we find true spatial clusters, optimize bidding parameters on adjacent boundaries, and proactively coordinate our human and digital teams.
                  </p>
                  <p className="text-xs text-slate-500 italic mt-2.5">
                    See the interactive visual network diagram below for real-time mesh diagnostics.</p>
               </div>
             </div>
          </div>
          {/* Dynamic interactive Geospatial City2Graph Visual Support */}
          <div className="md:col-span-2">
            <City2GraphVisual selectedFranchise={selectedFranchise} />
          </div>
          <AgentImpactSection agents={agents} geoFilter={geoFilter} selectedFranchise={selectedFranchise} />
        </div>

        <div className="lg:col-span-1">
          <KPIGoals selectedFranchise={selectedFranchise} />
        </div>
      </div>
    </div>
  );
}

