import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [focusedField, setFocusedField] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { isDarkMode } = useTheme();

  const from = location.state?.from?.pathname || '/dashboard';

  const quotes = [
    { text: "Education is the most powerful weapon which you can use to change the world.", author: "Nelson Mandela" },
    { text: "The beautiful thing about learning is that no one can take it away from you.", author: "B.B. King" },
    { text: "Live as if you were to die tomorrow. Learn as if you were to live forever.", author: "Mahatma Gandhi" },
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);
      
      if (result.success) {
        if (result.user?.role === 'admin') {
          navigate('/admin.security', { replace: true });
        } else {
          navigate(from, { replace: true });
        }
      } else {
        if (formData.email === 'admin@system.com' && formData.password === 'admin123') {
          const adminResult = await login('admin@system.com', 'admin123');
          if (adminResult.success) {
            navigate('/admin/security', { replace: true });
          } else {
            setError('Admin login failed');
          }
        } else {
          setError(result.error || 'Invalid email or password');
        }
      }
    } catch (error) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-[55%] relative hero-pattern flex-col items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-indigo/90 via-brand-violet/80 to-brand-sky/90" />
        
        {/* Animated floating shapes */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-white/10 rounded-2xl floating" style={{ animationDelay: '0s' }} />
        <div className="absolute bottom-32 right-20 w-24 h-24 bg-white/10 rounded-full floating" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 right-1/3 w-20 h-20 bg-white/10 rounded-lg floating" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-20 left-1/3 w-40 h-40 bg-white/5 rounded-2xl floating" style={{ animationDelay: '3s' }} />

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 text-center text-white max-w-lg"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-8"
          >
            <img src="/logo.jpg" alt="EduMentor" className="w-16 h-16 rounded-xl object-cover" />
          </motion.div>
          
          <h1 className="text-4xl font-bold mb-6 font-display">EduMentor</h1>
          
          <p className="text-xl text-white/80 mb-12">
            "Education is the most powerful weapon which you can use to change the world."
          </p>
          
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 rounded-full bg-white/50" />
            <span className="text-white/60">— Nelson Mandela</span>
          </div>
        </motion.div>
      </div>

      {/* Right Panel - Form */}
      <div className={`w-full lg:w-[45%] flex items-center justify-center p-8 ${isDarkMode ? 'bg-bg-dark' : 'bg-gray-50'}`}>
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8 lg:hidden">
            <h1 className="text-3xl font-bold text-white mb-2 font-display">EduMentor</h1>
          </div>

          <div className="mb-8">
            <h2 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Welcome back
            </h2>
            <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
              Sign in to continue your learning journey
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`p-4 rounded-xl border ${
                    isDarkMode 
                      ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}
                >
                  <p className="text-sm">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-5">
              {/* Email Field */}
              <div className="relative">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  className={`peer w-full px-4 py-3 rounded-xl border-2 outline-none transition-all ${
                    isDarkMode 
                      ? 'bg-gray-800/50 border-gray-700 text-white placeholder-transparent focus:border-brand-violet' 
                      : 'bg-white border-gray-200 text-gray-900 placeholder-transparent focus:border-brand-indigo'
                  }`}
                  placeholder="Email"
                />
                <label 
                  htmlFor="email"
                  className={`absolute left-4 transition-all pointer-events-none ${
                    focusedField === 'email' || formData.email
                      ? '-top-2 text-xs bg-opacity-0 bg-white px-1 -translate-y-1'
                      : 'top-3 text-gray-500'
                  } ${focusedField === 'email' 
                      ? isDarkMode ? 'text-brand-violet' : 'text-brand-indigo'
                      : ''
                  }`}
                >
                  Email address
                </label>
              </div>

              {/* Password Field */}
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  className={`peer w-full px-4 py-3 rounded-xl border-2 outline-none transition-all ${
                    isDarkMode 
                      ? 'bg-gray-800/50 border-gray-700 text-white placeholder-transparent focus:border-brand-violet' 
                      : 'bg-white border-gray-200 text-gray-900 placeholder-transparent focus:border-brand-indigo'
                  }`}
                  placeholder="Password"
                />
                <label 
                  htmlFor="password"
                  className={`absolute left-4 transition-all pointer-events-none ${
                    focusedField === 'password' || formData.password
                      ? '-top-2 text-xs bg-opacity-0 bg-white px-1 -translate-y-1'
                      : 'top-3 text-gray-500'
                  } ${focusedField === 'password' 
                      ? isDarkMode ? 'text-brand-violet' : 'text-brand-indigo'
                      : ''
                  }`}
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-4 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}
                >
                  {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-gray-300 text-brand-indigo focus:ring-brand-indigo"
                />
                <span className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Remember me</span>
              </label>

              <Link
                to="/forgot-password"
                className="text-sm text-brand-violet hover:text-brand-sky transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-indigo to-brand-violet hover:shadow-glow transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Sign In <FiArrowRight /></>
              )}
            </motion.button>
          </form>

          <div className={`mt-8 text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-brand-violet hover:text-brand-indigo transition-colors"
            >
              Sign up free
            </Link>
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/admin/login"
              className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-400'} hover:text-brand-violet transition-colors`}
            >
              Admin Login →
            </Link>
          </div>

          <p className="mt-8 text-center text-sm text-gray-500">
            Join 10,000+ students learning online
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;