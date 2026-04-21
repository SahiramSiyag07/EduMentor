import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheck } from 'react-icons/fi';

const Checkbox = ({
  label,
  name,
  checked,
  onChange,
  value,
  disabled = false,
  error,
  className = '',
}) => {
  const [isChecked, setIsChecked] = useState(checked || false);

  const handleChange = () => {
    if (disabled) return;
    const newValue = !isChecked;
    setIsChecked(newValue);
    onChange?.(newValue ? value : null);
  };

  return (
    <label className={`inline-flex items-center gap-3 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <button
        type="button"
        onClick={handleChange}
        disabled={disabled}
        className={`
          relative w-5 h-5 rounded-md transition-all flex items-center justify-center
          ${isChecked 
            ? 'bg-gradient-to-r from-brand-indigo to-brand-violet' 
            : 'border-2 border-gray-600 hover:border-gray-500'
          }
          ${error ? 'border-red-500' : ''}
        `}
      >
        <AnimatePresence>
          {isChecked && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
            >
              <FiCheck className="text-white" size={14} />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {label && (
        <span className="text-gray-300 text-sm">{label}</span>
      )}

      {/* Hidden input for form submission */}
      <input
        type="hidden"
        name={name}
        value={isChecked ? value : ''}
        onChange={() => {}}
      />
    </label>
  );
};

export default Checkbox;