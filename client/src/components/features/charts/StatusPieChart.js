import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const StatusPieChart = ({ data = [], className = '' }) => {
  const defaultData = [
    { name: 'Pending', value: 120, color: '#F59E0B' },
    { name: 'Accepted', value: 380, color: '#10B981' },
    { name: 'Completed', value: 520, color: '#4F46E5' },
    { name: 'Cancelled', value: 80, color: '#EF4444' },
  ];

  const chartData = data.length > 0 ? data : defaultData;

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-card ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Booking Status Distribution</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1F2937', 
                border: 'none', 
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Legend 
              verticalAlign="bottom"
              iconType="circle"
              formatter={(value) => <span className="text-gray-600 dark:text-gray-400">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default StatusPieChart;