import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { updateDoc, doc } from 'firebase/firestore';
import { db, getAgentHistory } from '../lib/firebase';
import { AgentPerformanceChart } from './AgentPerformanceChart';

export function AgentModal({ agent, onClose, onUpdate }: { agent: any; onClose: () => void, onUpdate: (agent: any) => void }) {
  const [testEnabled, setTestEnabled] = useState(false);
  const [triggering, setTriggering] = useState(false);
  const [history, setHistory] = useState<number[]>([]);

  useEffect(() => {
    if (agent.id) {
        getAgentHistory(agent.id).then(data => {
            // Assuming data is { date, successRate }
            const sortedHistory = data.sort(
                (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
            );
            setHistory(sortedHistory.map(d => d.successRate));
        });
    }
  }, [agent.id]);

  const updateAgentField = async (field: string, value: any) => {
    if (agent.id) {
        await updateDoc(doc(db, 'agents', agent.id), { [field]: value });
        onUpdate({ ...agent, [field]: value });
    }
  }

  const handleTest = () => {
    setTriggering(true);
    console.log(`Triggering test SMS/Email for ${agent.name}`);
    setTimeout(() => {
        setTriggering(false);
        alert(`Test ${agent.trigger ? 'sequence' : 'action'} triggered successfully for ${agent.name}.`);
    }, 1000);
  };

  const exportCSV = () => {
    const data = agent.history || [];
    const csv = 'Day,SuccessRate\n' + data.map((val: number, i: number) => `${i + 1},${val}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${agent.name.replace(/\s+/g, '_')}_history.csv`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold">{agent.name}</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        <p className="text-sm text-slate-600 mb-2"><strong>Primary Trigger:</strong> {agent.trigger}</p>
        <p className="text-sm text-slate-600 mb-2"><strong>Last Execution:</strong> {agent.lastExec}</p>
        <p className="text-sm text-slate-600 mb-6"><strong>Success Rate:</strong> {agent.successRate}%</p>
        
        <div className="mb-4">
            <label className="text-sm text-slate-600 font-semibold mb-1 block">Alert Threshold (%)</label>
            <input 
                type="number" 
                value={agent.threshold || 90} 
                onChange={(e) => updateAgentField('threshold', parseInt(e.target.value))}
                className="w-full border rounded p-2 text-sm"
            />
        </div>

        <div className="mb-4">
            <label className="text-sm text-slate-600 font-semibold mb-1 block">Status</label>
            <select 
                value={agent.status} 
                onChange={(e) => updateAgentField('status', e.target.value)}
                className="w-full border rounded p-2 text-sm"
            >
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Inactive">Inactive</option>
            </select>
        </div>

        <h4 className="text-sm font-semibold mb-2">Performance History (30 Days)</h4>
        <AgentPerformanceChart data={history.length > 0 ? history : (agent.history || [90, 92, 91, 93, 95, 94, agent.successRate])} />
        
        <div className="flex justify-end gap-2 mt-4">
            <button onClick={exportCSV} className="text-sm px-3 py-1 border rounded hover:bg-slate-50">Export CSV</button>
        </div>
        
        <div className="flex items-center justify-between border-t mt-6 pt-4">
            <label className="text-sm text-slate-600 flex items-center gap-2">
                <input type="checkbox" checked={testEnabled} onChange={(e) => setTestEnabled(e.target.checked)} />
                Enable Test Mode
            </label>
            <button 
                disabled={!testEnabled || triggering}
                onClick={handleTest}
                className={`text-sm px-3 py-1 rounded transition ${testEnabled ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
            >
                {triggering ? 'Triggering...' : 'Trigger Test'}
            </button>
        </div>
      </div>
    </div>
  );
}
