import React from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX, FiAlertTriangle } from 'react-icons/fi';

const ToastIcon = ({ type }) => {
  const icons = {
    success: <FiCheckCircle className="text-emerald-500" size={24} />,
    error: <FiAlertCircle className="text-red-500" size={24} />,
    warning: <FiAlertTriangle className="text-amber-500" size={24} />,
    info: <FiInfo className="text-blue-500" size={24} />
  };
  return icons[type] || icons.info;
};

const customToastStyle = {
  background: 'rgba(17, 24, 39, 0.95)',
  backdropFilter: 'blur(12px)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: '12px',
  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
  color: '#fff',
  padding: '12px 16px',
  fontFamily: 'Inter, sans-serif',
};

const customCloseButton = ({ closeToast }) => (
  <button 
    onClick={closeToast} 
    className="text-gray-400 hover:text-white transition-colors p-1"
  >
    <FiX size={18} />
  </button>
);

export const toastConfig = {
  style: customToastStyle,
  closeButton: customCloseButton,
  progressStyle: { background: 'linear-gradient(to right, #4F46E5, #7C3AED)' },
};

export const toastSuccess = (message) => toast.success(message, { ...toastConfig, icon: <FiCheckCircle className="text-emerald-500" /> });
export const toastError = (message) => toast.error(message, { ...toastConfig, icon: <FiAlertCircle className="text-red-500" /> });
export const toastWarning = (message) => toast.warn(message, { ...toastConfig, icon: <FiAlertTriangle className="text-amber-500" /> });
export const toastInfo = (message) => toast.info(message, { ...toastConfig, icon: <FiInfo className="text-blue-500" /> });

export const PremiumToastContainer = () => (
  <ToastContainer
    position="top-right"
    autoClose={4000}
    hideProgressBar={false}
    newestOnTop
    closeOnClick
    rtl={false}
    pauseOnFocusLoss
    draggable
    pauseOnHover
    theme="dark"
    style={customToastStyle}
    icon={ToastIcon}
    closeButton={customCloseButton}
  />
);

export default PremiumToastContainer;