import React from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

export function Sparkline({ history, projection = [], color }: { history: number[], projection?: number[], color: string }) {
  // Data for history and projection to be rendered as separate lines
  const historyData = history.map((value, i) => ({ i, value }));
  const projectionData = [
    { i: history.length - 1, value: history[history.length - 1] },
    ...projection.map((value, i) => ({ i: history.length + i, value }))
  ];

  return (
    <div className="h-10 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={[...historyData, ...projectionData.slice(1)]}>
          <Line type="monotone" data={historyData} dataKey="value" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
          {projection.length > 0 && (
            <Line 
              type="monotone" 
              data={projectionData} 
              dataKey="value" 
              stroke={color} 
              strokeWidth={2} 
              strokeDasharray="4 4"
              dot={false} 
              isAnimationActive={false} 
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
