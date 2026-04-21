import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const BookingsChart = ({ data = [], className = '' }) => {
  const defaultData = [
    { month: 'Jan', bookings: 400 },
    { month: 'Feb', bookings: 300 },
    { month: 'Mar', bookings: 500 },
    { month: 'Apr', bookings: 450 },
    { month: 'May', bookings: 600 },
    { month: 'Jun', bookings: 550 },
    { month: 'Jul', bookings: 700 },
    { month: 'Aug', bookings: 650 },
    { month: 'Sep', bookings: 800 },
    { month: 'Oct', bookings: 750 },
    { month: 'Nov', bookings: 900 },
    { month: 'Dec', bookings: 850 },
  ];

  const chartData = data.length > 0 ? data : defaultData;

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-card ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Bookings Over Time</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="bookingsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
              </linearGradient>
            </defs>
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
            <Area 
              type="monotone" 
              dataKey="bookings" 
              stroke="#4F46E5" 
              strokeWidth={2}
              fill="url(#bookingsGradient)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default BookingsChart;