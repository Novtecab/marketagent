import React from 'react';

export function AgentImpactSection({ agents }: { agents: any[] }) {
  const calculateLift = (agent: any) => {
    // Simulated calculation
    const volume = 200; // Mock volume
    const conversion = 0.05; // 5%
    const lift = agent.successRate * 0.01;
    const avgTicket = 200;
    return Math.floor(volume * conversion * lift * avgTicket);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mt-8">
      <h2 className="text-xl font-semibold mb-6">Agent Impact (Incremental Revenue Est.)</h2>
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b text-left text-slate-500">
            <th className="py-2">Agent</th>
            <th className="py-2">Volume</th>
            <th className="py-2">Success Rate</th>
            <th className="py-2">Est. Incremental Rev</th>
          </tr>
        </thead>
        <tbody>
          {agents.filter(a => a.status === 'Active').map(agent => (
            <tr key={agent.name} className="border-b">
              <td className="py-3 font-medium">{agent.name}</td>
              <td className="py-3 text-slate-600">200</td>
              <td className="py-3 text-slate-600">{agent.successRate}%</td>
              <td className="py-3 font-semibold text-emerald-600">${calculateLift(agent).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
