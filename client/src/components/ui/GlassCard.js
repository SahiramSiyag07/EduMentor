import React from 'react';

const GlassCard = ({ children, variant = 'dark', className = '', ...props }) => {
  const variants = {
    light: 'bg-white/80 backdrop-blur-xl border border-white/20',
    dark: 'glass-dark',
    colored: 'glass-border',
    gradient: 'bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/10',
  };

  return (
    <div className={`rounded-2xl p-6 ${variants[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
};

export default GlassCard;