import React from 'react';

const targets = [
  { label: 'Leads / Month', current: 98, target: 150 },
  { label: 'Appointments / Month', current: 26, target: 40 },
  { label: 'Blended CAC', current: 320, target: 200, isCost: true },
];

export function KPIGoals() {
  const currentMonthlyRevenue = 85000;
  const annualProjectedRevenue = currentMonthlyRevenue * 12;
  const goal = 1200000;
  
  const runRate = `$${(annualProjectedRevenue / 1000000).toFixed(1)}M`;
  const formattedGoal = `$${(goal / 1000000).toFixed(1)}M`;
  
  return (
    <div className="bg-slate-900 text-white p-6 rounded-xl shadow-lg">
      <h2 className="text-xl font-semibold mb-6">Annual KPI Goals</h2>
      <div className="space-y-6">
        {targets.map(t => {
          const percent = Math.min(100, (t.current / t.target) * 100);
          return (
            <div key={t.label}>
              <div className="flex justify-between text-sm mb-2">
                <span>{t.label}</span>
                <span>{t.current} / {t.target}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div 
                  className="bg-emerald-500 h-2 rounded-full" 
                  style={{ width: `${percent}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-8 pt-6 border-t border-slate-700 relative group">
        <p className="text-slate-400 text-sm cursor-help">Real-time Run Rate vs Goal</p>
        <p className="text-3xl font-bold">{runRate} <span className="text-lg font-normal text-slate-400">/ {formattedGoal}</span></p>
        <div className="absolute z-10 bottom-full left-0 mb-2 w-full max-w-[250px] p-2 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          Projected annual revenue based on current monthly velocity of ${currentMonthlyRevenue.toLocaleString()}. Extrapolated linearly to reach the $1.2M annual target.
        </div>
      </div>
    </div>
  );
}
