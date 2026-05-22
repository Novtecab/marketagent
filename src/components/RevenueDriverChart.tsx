import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const data = [
  { source: 'Meta', revenueLift: 4500, agents: [{ name: 'Acquisition Agent', contribution: 3000 }, { name: 'Analytics Agent', contribution: 1500 }] },
  { source: 'TikTok', revenueLift: 2800, agents: [{ name: 'Lead Response Agent', contribution: 2000 }, { name: 'Acquisition Agent', contribution: 800 }] },
  { source: 'Referral', revenueLift: 6200, agents: [{ name: 'Review & Advocacy Agent', contribution: 5000 }, { name: 'Lead Response Agent', contribution: 1200 }] },
  { source: 'Direct', revenueLift: 1500, agents: [{ name: 'Lead Response Agent', contribution: 1000 }, { name: 'Analytics Agent', contribution: 500 }] },
];

export function RevenueDriverChart({ leadSource }: { leadSource: string }) {
  const [selectedSource, setSelectedSource] = useState<any>(null);
  
  const filteredData = leadSource === 'All' ? data : data.filter(d => d.source === leadSource);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mt-8">
      <h2 className="text-xl font-semibold mb-6">Revenue Driver Attribution</h2>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={filteredData}>
            <XAxis dataKey="source" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="revenueLift" fill="#0ea5e9" cursor="pointer" onClick={(data) => setSelectedSource(data)}>
              {filteredData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={selectedSource?.source === entry.source ? '#0369a1' : '#0ea5e9'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      {selectedSource && (
        <div className="mt-6 p-4 bg-slate-50 rounded-lg">
          <h3 className="font-semibold text-slate-800 mb-3">Agent Contribution: {selectedSource.source}</h3>
          <ul className="space-y-2">
            {selectedSource.agents.map((agent: any) => (
              <li key={agent.name} className="flex justify-between text-sm">
                <span className="text-slate-600">{agent.name}</span>
                <span className="font-semibold text-emerald-600">+${agent.contribution.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
