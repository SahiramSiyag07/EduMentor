import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const UserGrowthChart = ({ data = [], className = '' }) => {
  const defaultData = [
    { month: 'Jan', students: 200, teachers: 50 },
    { month: 'Feb', students: 350, teachers: 80 },
    { month: 'Mar', students: 500, teachers: 120 },
    { month: 'Apr', students: 650, teachers: 150 },
    { month: 'May', students: 800, teachers: 180 },
    { month: 'Jun', students: 950, teachers: 210 },
    { month: 'Jul', students: 1100, teachers: 240 },
    { month: 'Aug', students: 1250, teachers: 270 },
    { month: 'Sep', students: 1400, teachers: 300 },
    { month: 'Oct', students: 1550, teachers: 330 },
    { month: 'Nov', students: 1700, teachers: 360 },
    { month: 'Dec', students: 1850, teachers: 390 },
  ];

  const chartData = data.length > 0 ? data : defaultData;

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-card ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">User Growth</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1F2937', 
                border: 'none', 
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="students" 
              stroke="#4F46E5" 
              strokeWidth={2}
              dot={{ fill: '#4F46E5', r: 4 }}
              activeDot={{ r: 6 }}
              name="Students"
            />
            <Line 
              type="monotone" 
              dataKey="teachers" 
              stroke="#10B981" 
              strokeWidth={2}
              dot={{ fill: '#10B981', r: 4 }}
              activeDot={{ r: 6 }}
              name="Teachers"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default UserGrowthChart;