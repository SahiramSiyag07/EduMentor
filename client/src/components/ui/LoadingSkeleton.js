import React from 'react';

const LoadingSkeleton = ({ variant = 'text', width, height, className = '', count = 1 }) => {
  const variants = {
    text: 'h-4 w-full rounded',
    title: 'h-6 w-3/4 rounded',
    avatar: 'h-12 w-12 rounded-full',
    card: 'h-48 w-full rounded-xl',
    button: 'h-10 w-24 rounded-lg',
    input: 'h-10 w-full rounded-lg',
    image: 'h-64 w-full rounded-xl',
  };

  const elements = [...Array(count)].map((_, idx) => (
    <div 
      key={idx}
      className={`skeleton ${variants[variant]} ${className}`}
      style={{ width, height }}
    />
  ));

  return count > 1 ? <div className="space-y-2">{elements}</div> : elements;
};

export default LoadingSkeleton;