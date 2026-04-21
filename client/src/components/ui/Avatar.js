import React from 'react';

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

const Avatar = ({
  src,
  name,
  size = 'md', // xs, sm, md, lg, xl
  className = '',
  onClick,
}) => {
  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const getAvatarUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    // Ensure absolute URL to backend
    return `${API_URL}${path}`;
  };

  const getBgColor = (name) => {
    if (!name) return 'bg-primary-800';
    // Use the theme's brown colors for initials
    const colors = [
      'bg-primary-900',
      'bg-primary-800',
      'bg-primary-700',
      'bg-dark-900',
      'bg-dark-800',
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const Component = onClick ? 'button' : 'div';
  const finalSrc = getAvatarUrl(src);

  return (
    <Component
      onClick={onClick}
      className={`relative inline-block flex-shrink-0 ${className}`}
      type={onClick ? 'button' : undefined}
    >
      {finalSrc ? (
        <img
          src={finalSrc}
          alt={name || 'User'}
          className={`${sizes[size]} rounded-full object-cover border-2 border-white/10 shadow-sm`}
          onError={(e) => {
            e.target.onerror = null;
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
      ) : null}

      <div 
        className={`${sizes[size]} rounded-full ${getBgColor(name)} flex items-center justify-center text-white font-bold shadow-sm ${finalSrc ? 'hidden' : 'flex'}`}
        style={finalSrc ? { display: 'none' } : {}}
      >
        {getInitials(name)}
      </div>
    </Component>
  );
};

export default Avatar;