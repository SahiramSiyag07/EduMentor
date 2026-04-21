import React from 'react';

const StatusBadge = ({ status, className = '' }) => {
  const statusConfig = {
    pending: { label: 'Pending', class: 'pending' },
    accepted: { label: 'Accepted', class: 'accepted' },
    completed: { label: 'Completed', class: 'completed' },
    cancelled: { label: 'Cancelled', class: 'cancelled' },
    rejected: { label: 'Rejected', class: 'rejected' },
  };

  const config = statusConfig[status?.toLowerCase()] || { label: status, class: '' };

  return (
    <span className={`status-badge ${config.class} ${className}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;