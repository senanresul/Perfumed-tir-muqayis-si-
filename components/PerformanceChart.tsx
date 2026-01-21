
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface PerformanceChartProps {
  data: any[];
}

const PerformanceChart: React.FC<PerformanceChartProps> = ({ data }) => {
  return (
    <div className="h-64 w-full mt-6 bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
      <h4 className="text-amber-500 font-semibold mb-4 text-sm uppercase tracking-wider">Müqayisəli Analiz</h4>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 30, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#333" />
          <XAxis dataKey="name" stroke="#888" fontSize={12} />
          <YAxis domain={[0, 10]} stroke="#888" fontSize={12} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', color: '#fff', borderRadius: '8px' }}
            itemStyle={{ color: '#fbbf24' }}
            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
          />
          <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px' }} />
          <Bar dataKey="P1" name="Ətir 1" fill="#d97706" radius={[4, 4, 0, 0]} />
          <Bar dataKey="P2" name="Ətir 2" fill="#71717a" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PerformanceChart;
