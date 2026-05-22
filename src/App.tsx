/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { onSnapshot, collection } from 'firebase/firestore';
import { db } from './lib/firebase';
import { TrendingUp, TrendingDown, Download, CheckCircle, Clock, AlertCircle, X, Target, MessageSquare, BarChart3, Bot } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { motion } from 'motion/react';
import { Sparkline } from './components/Sparkline';
import { AgentModal } from './components/AgentModal';
import { LeadHeatmap } from './components/LeadHeatmap';
import { KPIGoals } from './components/KPIGoals';
import { PhaseIndicator } from './components/PhaseIndicator';
import { AgentImpactSection } from './components/AgentImpactSection';
import { RevenueDriverChart } from './components/RevenueDriverChart';

const getAgentIcon = (name: string) => {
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
  const franchises = [
    'The Cleaning Authority',
    'Junkluggers',
    'Homewatch CareGivers',
    'Mosquito Squad',
    'Lawn Squad',
    'DoodyCalls',
    'Woofies',
    'Monster Tree Service',
    'Screenmobile',
    'One Hour Heating & Air',
    'Benjamin Franklin Plumbing',
    'Mister Sparky',
    'DryMedic',
    'Stop Restoration',
    'ASP Pool Co'
  ];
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
  const [recentActions, setRecentActions] = useState([
      { text: "Lead Response Agent: Sent SMS to lead #1234", category: "Lead", source: "TikTok", zip: "75001", time: "2m ago", icon: <CheckCircle size={14} className="text-emerald-500" /> },
      { text: "Analytics Agent: Weekly report generated", category: "Analytics", source: "Meta", zip: "75002", time: "1h ago", icon: <Clock size={14} className="text-slate-400" /> },
      { text: "Acquisition Agent: Alert - Ad Spend pacing ahead on Meta", category: "Sales", source: "Meta", zip: "75003", time: "3h ago", icon: <AlertCircle size={14} className="text-rose-500" /> },
  ]);

  const filteredActions = (actionFilter === 'All' ? recentActions : recentActions.filter(a => a.category === actionFilter))
    .filter(a => geoFilter.length === 0 || geoFilter.includes(a.zip));

  const acquisitionAgent = agents.find(a => a.name === 'Acquisition Agent' || a.name === 'Acquisition & Audience Agent');
  const recommendations = agents
    .filter(a => a.successRate < 60 && a.name !== acquisitionAgent?.name)
    .map(underperforming => ({
      message: `Success rate at ${underperforming.successRate}%. Propose 15% budget reallocation from ${underperforming.name} to ${acquisitionAgent?.name || 'Acquisition Agent'}.`,
      id: underperforming.id,
      actionNeeded: 'Reallocate'
    }));

  const kpis = [
    { label: "Leads/Month", value: "98", trend: "+12%", isUp: true, raw: "Last Period: 87", history: [80, 85, 78, 90, 88, 92, 98], driver: "Driven by increased Meta ad efficiency", projection: [100, 102, 105, 107] },
    { label: "Appt. Conversion", value: "26%", trend: "-2%", isUp: false, raw: "Last Period: 28%", history: [30, 29, 28, 28, 27, 26, 26], driver: "Driven by improved lead scoring", projection: [25, 25, 24, 24] },
    { label: "New Clients", value: "17", trend: "+5%", isUp: true, raw: "Last Period: 16", history: [12, 13, 14, 15, 15, 16, 17], driver: "Driven by referral surge", projection: [17, 18, 18, 19] },
    { label: "Blended CAC", value: "$320", trend: "-8%", isUp: false, raw: "Last Period: $348", history: [380, 370, 360, 350, 340, 330, 320], driver: "Impacted by seasonal search volume dip", projection: [330, 325, 320, 315] },
    { label: "Monthly Revenue", value: "$85k", trend: "+15%", isUp: true, raw: "Last Period: $74k", history: [70, 72, 75, 78, 80, 82, 85], driver: "Driven by higher-ticket recurring packages", projection: [88, 92, 95, 100] },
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
                      <span>{tile.trend}</span>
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
            <div className="h-48 flex items-end gap-2 bg-slate-50 p-4 rounded-lg">
              {[
                { label: "Lead", actual: "40", target: "60" },
                { label: "Visit", actual: "60", target: "75" },
                { label: "Quote", actual: "80", target: "90" },
                { label: "Sale", actual: "100", target: "100" },
              ].map((item, i) => (
                <div key={i} className="flex flex-col items-center flex-1 gap-2">
                  <div className="w-full flex items-end gap-1 h-32">
                    <div className="flex-1 bg-slate-400 rounded-t" style={{ height: `${item.actual}%` }}></div>
                    {showTarget && <div className="flex-1 bg-slate-200 rounded-t" style={{ height: `${item.target}%` }}></div>}
                  </div>
                  <p className="text-xs text-slate-500 font-medium">{item.label}</p>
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
                {[
                  { label: "Lead", actual: 40, target: 60 },
                  { label: "Visit", actual: 60, target: 75 },
                  { label: "Quote", actual: 80, target: 90 },
                  { label: "Sale", actual: 100, target: 100 },
                ].map(item => (
                  <tr key={item.label} className="border-b">
                    <td className="py-2 font-medium">{item.label}</td>
                    <td className="py-2">{item.actual}</td>
                    <td className="py-2">{item.target}</td>
                    <td className="py-2 font-semibold text-rose-500">{(item.target - item.actual) > 0 ? `-${item.target - item.actual}` : '0'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
             <LeadHeatmap geoFilter={geoFilter} onZipClick={toggleGeoFilter} />
             <RevenueDriverChart leadSource={leadSource} />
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
                   <li><strong>Weeks 1–2:</strong> Discovery, data mapping, and tracking plumbing.</li>
                   <li><strong>Weeks 3–4:</strong> Lead Response/Content prototypes and Dashboard v1.</li>
                   <li><strong>Weeks 5–8:</strong> Test campaigns with agent-in-the-loop and iteration.</li>
                   <li><strong>Weeks 9–12:</strong> Workflow hardening, automation handoff, and audience optimization.</li>
                 </ul>
                 <h3 className="text-base font-semibold text-slate-900">3. Geospatial Support (City2Graph)</h3>
                 <p>City2Graph will be used as a specialized tool for spatial network analysis to identify micro-clusters for geofencing and lead scoring enhancements.</p>
               </div>
             </div>
          </div>
          <AgentImpactSection agents={agents} />
        </div>

        <div className="lg:col-span-1">
          <KPIGoals />
        </div>
      </div>
    </div>
  );
}

