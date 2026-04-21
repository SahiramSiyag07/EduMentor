import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiArrowLeft, FiCheck, FiKey, FiLock, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('/api/auth/forgot-password', { email });
      setOtpSent(true);
      toast.success('OTP sent to your email');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/verify-otp', { email, otp });
      setResetToken(response.data.resetToken);
      toast.success('OTP verified successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await axios.post('/api/auth/reset-password', {
        token: resetToken,
        password: newPassword
      });
      setSuccess(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-bg-dark' : 'bg-gray-50'}`}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-emerald to-brand-sky flex items-center justify-center mx-auto mb-6"
          >
            <FiCheckCircle className="w-12 h-12 text-white" />
          </motion.div>
          <h2 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Password Reset Successful!
          </h2>
          <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'} className="mb-8">
            Your password has been reset successfully
          </p>
          <Link
            to="/login"
            className="inline-flex items-center px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-indigo to-brand-violet"
          >
            Go to Login
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-bg-dark' : 'bg-gray-50'}`}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8"
      >
        <Link
          to="/login"
          className={`inline-flex items-center mb-6 ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}
        >
          <FiArrowLeft className="mr-2" />
          Back to Login
        </Link>

        <div className="text-center mb-8">
          <div className={`w-16 h-16 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} flex items-center justify-center mx-auto mb-4`}>
            <FiKey className={`w-8 h-8 ${isDarkMode ? 'text-brand-violet' : 'text-brand-indigo'}`} />
          </div>
          <h2 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Reset Password
          </h2>
          <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
            Enter your email to receive a verification code
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!otpSent ? (
            <motion.form
              key="email-form"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onSubmit={handleSendOTP}
              className="space-y-6"
            >
              <div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border-2 outline-none transition-all ${
                    isDarkMode 
                      ? 'bg-gray-800/50 border-gray-700 text-white focus:border-brand-violet' 
                      : 'bg-white border-gray-200 text-gray-900 focus:border-brand-indigo'
                  }`}
                  placeholder="Enter your email"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-indigo to-brand-violet hover:shadow-glow transition-all flex items-center justify-center"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Send OTP'
                )}
              </motion.button>
            </motion.form>
          ) : !resetToken ? (
            <motion.form
              key="otp-form"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onSubmit={handleVerifyOTP}
              className="space-y-6"
            >
              <div>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className={`w-full px-4 py-3 rounded-xl border-2 outline-none transition-all text-center text-2xl tracking-widest ${
                    isDarkMode 
                      ? 'bg-gray-800/50 border-gray-700 text-white focus:border-brand-violet' 
                      : 'bg-white border-gray-200 text-gray-900 focus:border-brand-indigo'
                  }`}
                  placeholder="000000"
                />
                <p className={`text-sm text-center mt-3 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                  Enter the 6-digit code sent to your email
                </p>
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-indigo to-brand-violet hover:shadow-glow transition-all flex items-center justify-center"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Verify OTP'
                )}
              </motion.button>
            </motion.form>
          ) : (
            <motion.form
              key="reset-form"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onSubmit={handleResetPassword}
              className="space-y-5"
            >
              <div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border-2 outline-none transition-all ${
                    isDarkMode 
                      ? 'bg-gray-800/50 border-gray-700 text-white focus:border-brand-violet' 
                      : 'bg-white border-gray-200 text-gray-900 focus:border-brand-indigo'
                  }`}
                  placeholder="New password"
                />
              </div>

              <div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border-2 outline-none transition-all ${
                    isDarkMode 
                      ? 'bg-gray-800/50 border-gray-700 text-white focus:border-brand-violet' 
                      : 'bg-white border-gray-200 text-gray-900 focus:border-brand-indigo'
                  }`}
                  placeholder="Confirm password"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-indigo to-brand-violet hover:shadow-glow transition-all flex items-center justify-center"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Reset Password'
                )}
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;