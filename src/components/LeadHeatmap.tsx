import React from 'react';

const zipData = [
  { zip: '75093', val: 85 },
  { zip: '75025', val: 70 },
  { zip: '75024', val: 95 },
  { zip: '75033', val: 60 },
  { zip: '75034', val: 80 },
  { zip: '75035', val: 55 },
  { zip: '75019', val: 40 },
  { zip: '75022', val: 50 },
  { zip: '75028', val: 45 },
  { zip: '75063', val: 65 },
  { zip: '75007', val: 30 },
  { zip: '75010', val: 35 },
];

export function LeadHeatmap({ geoFilter, onZipClick }: { geoFilter: string[]; onZipClick: (zip: string) => void }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
      <h2 className="text-xl font-semibold mb-4">Lead Density (Zip Code)</h2>
      <svg viewBox="0 0 400 300" className="w-full">
        {zipData.map((d, i) => {
          const row = Math.floor(i / 4);
          const col = i % 4;
          return (
            <rect
              key={d.zip}
              x={col * 100 + 5}
              y={row * 100 + 5}
              width={90}
              height={90}
              fill={`rgba(16, 185, 129, ${d.val / 100})`}
              rx={8}
              stroke={geoFilter.includes(d.zip) ? '#1e293b' : 'none'}
              strokeWidth={geoFilter.includes(d.zip) ? 4 : 0}
              onClick={() => onZipClick(d.zip)}
              className="cursor-pointer"
            />
          );
        })}
      </svg>
    </div>
  );
}
