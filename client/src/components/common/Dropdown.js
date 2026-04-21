import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown, FiCheck, FiSearch } from 'react-icons/fi';

const Dropdown = ({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Select...',
  error,
  touched,
  disabled = false,
  searchable = false,
  multiple = false,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef(null);

  const filteredOptions = searchable 
    ? options.filter(opt => 
        opt.label.toLowerCase().includes(search.toLowerCase())
      )
    : options;

  const selectedLabels = multiple && Array.isArray(value)
    ? value.map(v => options.find(o => o.value === v)?.label).filter(Boolean).join(', ')
    : options.find(o => o.value === value)?.label;

  const handleSelect = (option) => {
    if (multiple) {
      const newValue = value?.includes(option.value)
        ? value.filter(v => v !== option.value)
        : [...(value || []), option.value];
      onChange(newValue);
    } else {
      onChange(option.value);
      setIsOpen(false);
      setSearch('');
    }
  };

  const isSelected = (optionValue) => {
    return multiple 
      ? value?.includes(optionValue)
      : value === optionValue;
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full px-4 py-3 rounded-xl text-left transition-all
          flex items-center justify-between gap-2
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${error && touched
            ? 'border-2 border-red-500 bg-red-500/10 text-white'
            : 'border-2 border-gray-700 bg-gray-800/50 text-white hover:border-gray-600'
          }
        `}
      >
        <span className={value ? 'text-white' : 'text-gray-500'}>
          {multiple && value?.length > 0 
            ? `${value.length} selected`
            : selectedLabels || placeholder
          }
        </span>
        <FiChevronDown className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} size={18} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-2 py-2 glass-dark rounded-xl shadow-xl max-h-60 overflow-hidden"
          >
            {searchable && (
              <div className="px-3 pb-2 border-b border-white/10">
                <div className="flex items-center gap-2 bg-gray-800/50 rounded-lg px-3 py-2">
                  <FiSearch size={16} className="text-gray-500" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search..."
                    className="bg-transparent text-white outline-none flex-1 text-sm"
                    autoFocus
                  />
                </div>
              </div>
            )}

            <div className="overflow-y-auto max-h-40">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option)}
                    className={`
                      w-full px-4 py-2.5 text-left flex items-center justify-between
                      hover:bg-white/5 transition-colors
                      ${isSelected(option.value) ? 'text-brand-violet' : 'text-gray-300'}
                    `}
                  >
                    <span>{option.label}</span>
                    {isSelected(option.value) && (
                      <FiCheck size={16} className="text-brand-violet" />
                    )}
                  </button>
                ))
              ) : (
                <p className="px-4 py-3 text-gray-500 text-sm">No options found</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Click outside to close */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)} 
        />
      )}

      {error && touched && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-2 text-sm text-red-400"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
};

export default Dropdown;