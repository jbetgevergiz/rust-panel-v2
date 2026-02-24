'use client';

import { ChartDataPoint } from '@/types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface ChartProps {
  data: ChartDataPoint[];
  title?: string;
  metrics?: ('cpu' | 'ram' | 'players')[];
  height?: number;
}

const metricConfig = {
  cpu: { color: '#f97316', name: 'CPU %' },
  ram: { color: '#3b82f6', name: 'RAM %' },
  players: { color: '#10b981', name: 'Players' },
};

export function Chart({
  data,
  title,
  metrics = ['cpu', 'ram', 'players'],
  height = 300,
}: ChartProps) {
  return (
    <div className="card">
      {title && <h3 className="text-lg font-bold mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart
          data={data}
          margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="timestamp"
            stroke="#9ca3af"
            style={{ fontSize: '12px' }}
          />
          <YAxis stroke="#9ca3af" style={{ fontSize: '12px' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#e5e7eb' }}
          />
          <Legend />
          {metrics.includes('cpu') && (
            <Line
              type="monotone"
              dataKey="cpu"
              stroke={metricConfig.cpu.color}
              name={metricConfig.cpu.name}
              dot={false}
              strokeWidth={2}
            />
          )}
          {metrics.includes('ram') && (
            <Line
              type="monotone"
              dataKey="ram"
              stroke={metricConfig.ram.color}
              name={metricConfig.ram.name}
              dot={false}
              strokeWidth={2}
            />
          )}
          {metrics.includes('players') && (
            <Line
              type="monotone"
              dataKey="players"
              stroke={metricConfig.players.color}
              name={metricConfig.players.name}
              dot={false}
              strokeWidth={2}
              yAxisId="right"
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
