import React from 'react';
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip } from 'recharts';

export function AgentPerformanceChart({ data }: { data: number[] }) {
  const chartData = data.map((val, i) => ({ day: i + 1, val }));
  return (
    <div className="h-32 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData}>
          <XAxis dataKey="day" hide />
          <Tooltip cursor={{fill: '#f1f5f9'}} />
          <Bar dataKey="val" fill="#6366f1" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
