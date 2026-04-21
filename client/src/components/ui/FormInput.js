import React from 'react';
import { motion } from 'framer-motion';

const FormInput = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  touched,
  placeholder,
  disabled = false,
  required = false,
  icon: Icon,
  className = '',
  ...props
}) => {
  const hasError = touched && error;
  const isValid = touched && !error && value;

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
            <Icon size={18} />
          </div>
        )}
        
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          className={`
            w-full px-4 py-3 rounded-xl outline-none transition-all
            ${Icon ? 'pl-12' : ''}
            ${hasError 
              ? 'border-2 border-red-500 bg-red-500/10 text-white focus:border-red-400' 
              : isValid 
                ? 'border-2 border-emerald-500 bg-emerald-500/10 text-white focus:border-emerald-400'
                : 'border-2 border-gray-700 bg-gray-800/50 text-white focus:border-brand-violet'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          {...props}
        />
        
        {/* Validation icons */}
        {touched && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            {hasError && (
              <motion.span 
                initial={{ scale: 0 }} 
                animate={{ scale: 1 }}
                className="text-red-500 text-lg"
              >
                ✕
              </motion.span>
            )}
            {isValid && (
              <motion.span 
                initial={{ scale: 0 }} 
                animate={{ scale: 1 }}
                className="text-emerald-500"
              >
                ✓
              </motion.span>
            )}
          </div>
        )}
      </div>
      
      {/* Error message */}
      {hasError && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 text-sm text-red-400"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
};

export default FormInput;