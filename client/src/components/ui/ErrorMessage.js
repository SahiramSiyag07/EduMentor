import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiAlertCircle, FiX } from 'react-icons/fi';

const ErrorMessage = ({ 
  message, 
  onDismiss, 
  variant = 'error', // error, warning, info
  className = '' 
}) => {
  const variants = {
    error: {
      bg: 'bg-red-500/10 border-red-500/20',
      icon: 'text-red-500',
      text: 'text-red-400'
    },
    warning: {
      bg: 'bg-amber-500/10 border-amber-500/20',
      icon: 'text-amber-500',
      text: 'text-amber-400'
    },
    info: {
      bg: 'bg-blue-500/10 border-blue-500/20',
      icon: 'text-blue-500',
      text: 'text-blue-400'
    }
  };

  const config = variants[variant];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10, height: 0 }}
        animate={{ opacity: 1, y: 0, height: 'auto' }}
        exit={{ opacity: 0, y: -10, height: 0 }}
        className={`rounded-xl border p-4 ${config.bg} ${className}`}
      >
        <div className="flex items-start gap-3">
          <FiAlertCircle className={`flex-shrink-0 mt-0.5 ${config.icon}`} size={20} />
          <p className={`flex-1 text-sm ${config.text}`}>{message}</p>
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="flex-shrink-0 text-gray-500 hover:text-gray-300 transition-colors"
            >
              <FiX size={18} />
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ErrorMessage;