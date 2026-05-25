import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getFranchiseRevenueDrivers } from '../data/franchiseData';

const agentColors: Record<string, { bgClass: string, textClass: string, hex: string }> = {
  'Acquisition Agent': { bgClass: 'bg-indigo-500', textClass: 'text-indigo-600', hex: '#6366f1' },
  'Analytics Agent': { bgClass: 'bg-emerald-500', textClass: 'text-emerald-600', hex: '#10b981' },
  'Lead Response Agent': { bgClass: 'bg-sky-500', textClass: 'text-sky-600', hex: '#0ea5e9' },
  'Review & Advocacy Agent': { bgClass: 'bg-violet-500', textClass: 'text-violet-600', hex: '#8b5cf6' },
};

function getAgentColor(name: string) {
  return agentColors[name] || { bgClass: 'bg-slate-500', textClass: 'text-slate-600', hex: '#64748b' };
}

export function RevenueDriverChart({ 
  leadSource, 
  geoFilter = [], 
  selectedFranchise 
}: { 
  leadSource: string; 
  geoFilter?: string[]; 
  selectedFranchise: string;
}) {
  const [selectedSource, setSelectedSource] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'Revenue Lift' | 'ROI %'>('Revenue Lift');
  
  const zipRevenueDrivers = getFranchiseRevenueDrivers(selectedFranchise);
  const activeZips = geoFilter.length > 0 ? geoFilter : Object.keys(zipRevenueDrivers);
  const sources = ['Meta', 'TikTok', 'Referral', 'Direct'] as const;

  const aggregatedData = sources.map(source => {
    let totalRevenueLift = 0;
    let totalWeightedRoi = 0;
    const agentContributions: Record<string, number> = {};

    activeZips.forEach(zip => {
      const zipDataForSource = zipRevenueDrivers[zip]?.[source];
      if (zipDataForSource) {
        totalRevenueLift += zipDataForSource.revenueLift;
        totalWeightedRoi += zipDataForSource.roi * zipDataForSource.revenueLift;
        zipDataForSource.agents.forEach(agent => {
          agentContributions[agent.name] = (agentContributions[agent.name] || 0) + agent.contribution;
        });
      }
    });

    const averageRoi = totalRevenueLift > 0 ? Number((totalWeightedRoi / totalRevenueLift).toFixed(1)) : 0;
    const agentsList = Object.entries(agentContributions).map(([name, contribution]) => ({
      name,
      contribution
    }));
    agentsList.sort((a, b) => b.contribution - a.contribution);

    return {
      source,
      revenueLift: totalRevenueLift,
      roi: averageRoi,
      agents: agentsList
    };
  });

  const sourceNormalizedMap: Record<string, string> = {
    'Meta': 'Meta',
    'TikTok': 'TikTok',
    'Referrals': 'Referral',
    'Referral': 'Referral',
    'Direct': 'Direct',
  };

  const mappedSourceVal = sourceNormalizedMap[leadSource] || 'All';
  const filteredData = leadSource === 'All' || mappedSourceVal === 'All'
    ? aggregatedData 
    : aggregatedData.filter(d => d.source === mappedSourceVal);

  // Safely resolve the selected item (whether parsed natively or wrapped in payload)
  const activeItem = selectedSource?.payload || selectedSource;
  const isSelectedActive = activeItem && filteredData.some(d => d.source === activeItem.source);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mt-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold">Revenue Driver Attribution</h2>
          <p className="text-xs text-slate-400 mt-1">
            Click any bar to dissect individual AI agent contributions.
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setViewMode('Revenue Lift')}
            className={`px-3 py-1 text-sm rounded transition-colors duration-150 ${viewMode === 'Revenue Lift' ? 'bg-sky-600 text-white font-medium' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            Revenue Lift
          </button>
          <button 
            onClick={() => setViewMode('ROI %')}
            className={`px-3 py-1 text-sm rounded transition-colors duration-150 ${viewMode === 'ROI %' ? 'bg-sky-600 text-white font-medium' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            ROI %
          </button>
        </div>
      </div>

      {/* Static/Global Agent Legend */}
      <div className="flex flex-wrap gap-x-6 gap-y-2 mb-6 text-xs border-b border-slate-100 pb-4">
        <span className="text-slate-400 uppercase tracking-wider font-semibold text-[10px]">Active Agents:</span>
        {Object.entries(agentColors).map(([name, col]) => (
          <span key={name} className="flex items-center gap-1.5 text-slate-600 font-medium">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: col.hex }}></span>
            {name}
          </span>
        ))}
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={filteredData}>
            <XAxis dataKey="source" />
            <YAxis />
            <Tooltip cursor={{ fill: 'rgba(241, 245, 249, 0.5)' }} />
            <Bar dataKey={viewMode === 'Revenue Lift' ? 'revenueLift' : 'roi'} fill="#0ea5e9" cursor="pointer" onClick={(data) => setSelectedSource(data)}>
              {filteredData.map((entry, index) => {
                const isSelected = activeItem?.source === entry.source;
                return (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={isSelected ? '#0284c7' : '#38bdf8'} 
                    className="transition-all duration-200"
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      {isSelectedActive && activeItem.agents && (
        <div className="mt-6 p-5 bg-slate-50 border border-slate-100/80 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-sky-600"></div>
          
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-4">
            <div>
              <h3 className="font-semibold text-slate-800 text-sm sm:text-base">
                Agent Contribution Breakdown: {activeItem.source}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Proportionate attribution of local marketing outcomes
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs bg-sky-100/70 text-sky-800 font-bold px-2.5 py-1 rounded-full border border-sky-200/50">
                Total {viewMode === 'Revenue Lift' ? 'Lift' : 'ROI'}: {viewMode === 'Revenue Lift' ? `$${activeItem.revenueLift?.toLocaleString()}` : `${activeItem.roi}%`}
              </span>
            </div>
          </div>

          {/* Visual continuous stacked attribution timeline bar */}
          <div className="w-full h-3.5 bg-slate-200/50 rounded-full flex overflow-hidden mb-5 border border-slate-200/20">
            {activeItem.agents.map((agent: any) => {
              const totalContribution = activeItem.agents.reduce((sum: number, a: any) => sum + (a.contribution || 0), 0);
              const percentage = totalContribution > 0 ? (agent.contribution / totalContribution) * 100 : 0;
              const col = getAgentColor(agent.name);
              return (
                <div 
                  key={agent.name}
                  style={{ width: `${percentage}%`, backgroundColor: col.hex }}
                  className="h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full"
                  title={`${agent.name}: ${percentage.toFixed(0)}%`}
                />
              );
            })}
          </div>

          {/* Agent detail grid with custom colored legend indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeItem.agents.map((agent: any) => {
              const totalContribution = activeItem.agents.reduce((sum: number, a: any) => sum + (a.contribution || 0), 0);
              const proportion = totalContribution > 0 ? (agent.contribution / totalContribution) : 0;
              const col = getAgentColor(agent.name);
              
              const valueDisplay = viewMode === 'Revenue Lift'
                ? `+$${agent.contribution.toLocaleString()}`
                : `+${(proportion * activeItem.roi).toFixed(2)}% ROI`;

              return (
                <div 
                  key={agent.name} 
                  className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-lg hover:border-slate-200 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: col.hex }}></span>
                    <span className="text-xs font-semibold text-slate-700 truncate">{agent.name}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`text-xs font-bold font-mono ${col.textClass}`}>
                      {valueDisplay}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-mono">
                      {Math.round(proportion * 100)}% contribution
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

