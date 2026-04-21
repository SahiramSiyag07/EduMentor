import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const RevenueChart = ({ data = [], className = '' }) => {
  const defaultData = [
    { month: 'Jan', revenue: 4000, target: 5000 },
    { month: 'Feb', revenue: 3000, target: 5000 },
    { month: 'Mar', revenue: 5500, target: 5500 },
    { month: 'Apr', revenue: 4800, target: 6000 },
    { month: 'May', revenue: 6200, target: 6000 },
    { month: 'Jun', revenue: 5800, target: 6500 },
    { month: 'Jul', revenue: 7500, target: 7000 },
    { month: 'Aug', revenue: 6800, target: 7000 },
    { month: 'Sep', revenue: 8200, target: 8000 },
    { month: 'Oct', revenue: 7800, target: 8000 },
    { month: 'Nov', revenue: 9500, target: 9000 },
    { month: 'Dec', revenue: 8800, target: 9000 },
  ];

  const chartData = data.length > 0 ? data : defaultData;

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-card ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Revenue by Month</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
            <XAxis 
              dataKey="month" 
              axisLine={false} 
              tickLine={false}
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false}
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
              tickFormatter={(value) => `₹${value/1000}k`}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1F2937', 
                border: 'none', 
                borderRadius: '8px',
                color: '#fff'
              }}
              formatter={(value) => `₹${value.toLocaleString()}`}
            />
            <Legend />
            <Bar dataKey="revenue" fill="#7C3AED" radius={[4, 4, 0, 0]} name="Revenue" />
            <Bar dataKey="target" fill="#0EA5E9" radius={[4, 4, 0, 0]} name="Target" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default RevenueChart;