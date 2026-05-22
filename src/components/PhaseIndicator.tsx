import React from 'react';
import {CheckCircle, Clock, AlertCircle} from 'lucide-react';

const phases = ['Discovery', 'Prototyping', 'Testing', 'Hardening'];
const currentPhaseIndex = 3; // Based on current date ~3 weeks in

export function PhaseIndicator() {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-8">
      <div className="flex justify-between items-center">
        {phases.map((phase, i) => (
          <div key={phase} className="flex flex-col items-center flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${i <= currentPhaseIndex ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
              {i < currentPhaseIndex ? <CheckCircle size={16} /> : i === currentPhaseIndex ? <Clock size={16} /> : <AlertCircle size={16} />}
            </div>
            <span className={`text-xs ${i <= currentPhaseIndex ? 'font-semibold text-slate-900' : 'text-slate-400'}`}>{phase}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
