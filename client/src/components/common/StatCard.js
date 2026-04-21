import React from 'react';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';

const StatCard = ({ icon: Icon, label, value, prefix = '', suffix = '', trend, trendUp = true, color = 'indigo', className = '' }) => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const colorClasses = {
    indigo: 'from-indigo-500 to-indigo-600',
    violet: 'from-violet-500 to-violet-600',
    sky: 'from-sky-500 to-sky-600',
    emerald: 'from-emerald-500 to-emerald-600',
    amber: 'from-amber-500 to-amber-600',
  };

  return (
    <div 
      ref={ref}
      className={`stat-card group ${className}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color]} text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <Icon size={24} />
        </div>
        {trend && (
          <span className={`flex items-center text-sm font-medium ${trendUp ? 'text-emerald-500' : 'text-red-500'}`}>
            <span className="mr-1">{trendUp ? '↑' : '↓'}</span>
            {trend}
          </span>
        )}
      </div>
      <div className="counter-wrapper">
        <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
          {inView ? (
            <CountUp end={value} prefix={prefix} suffix={suffix} duration={2} separator="," />
          ) : (
            <span>{prefix}0{suffix}</span>
          )}
        </h3>
      </div>
      <p className="text-gray-500 dark:text-gray-400 text-sm">{label}</p>
    </div>
  );
};

export default StatCard;