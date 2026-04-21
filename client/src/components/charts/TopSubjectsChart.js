import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const TopSubjectsChart = ({ data = [], className = '' }) => {
  const defaultData = [
    { subject: 'Mathematics', bookings: 450 },
    { subject: 'Programming', bookings: 380 },
    { subject: 'English', bookings: 320 },
    { subject: 'Physics', bookings: 280 },
    { subject: 'Chemistry', bookings: 220 },
    { subject: 'History', bookings: 180 },
  ];

  const colors = ['#4F46E5', '#7C3AED', '#0EA5E9', '#10B981', '#F59E0B', '#EC4899'];
  const chartData = data.length > 0 ? data : defaultData;

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-card ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top Subjects</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={chartData} 
            layout="vertical" 
            margin={{ top: 10, right: 10, left: 80, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} horizontal={false} />
            <XAxis 
              type="number"
              axisLine={false} 
              tickLine={false}
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
            />
            <YAxis 
              type="category"
              dataKey="subject" 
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
            <Bar dataKey="bookings" radius={[0, 4, 4, 0]} barSize={24}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TopSubjectsChart;