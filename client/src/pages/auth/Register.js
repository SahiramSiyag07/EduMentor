import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff, FiUserCheck, FiBookOpen, FiArrowRight } from 'react-icons/fi';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [focusedField, setFocusedField] = useState(null);
  const { register } = useAuth();
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getPasswordStrength = () => {
    if (!formData.password) return { strength: 0, label: '', color: '' };
    
    let strength = 0;
    if (formData.password.length >= 6) strength += 25;
    if (formData.password.length >= 10) strength += 25;
    if (/[A-Z]/.test(formData.password)) strength += 25;
    if (/[0-9]/.test(formData.password)) strength += 25;
    
    const labels = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-emerald-500'];
    
    return { strength, label: labels[Math.floor(strength / 25)], color: colors[Math.floor(strength / 25)] };
  };

  const passwordStrength = useMemo(() => getPasswordStrength(), [formData.password]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';

    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);

    console.log('Registering with:', { name: formData.name, email: formData.email, role: formData.role });
    const result = await register({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role
    });

    if (result.success) {
      navigate('/dashboard');
    } else {
      setLoading(false);
      if (result.error) {
        setErrors({ email: result.error });
        alert(result.error);
      }
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-[55%] relative hero-pattern flex-col items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-indigo/90 via-brand-violet/80 to-brand-sky/90" />
        
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="grid grid-cols-2 gap-6 relative z-10"
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            className={`p-8 rounded-2xl text-center cursor-pointer transition-all ${
              formData.role === 'student' 
                ? 'bg-white/20 border-2 border-white shadow-lg' 
                : 'bg-white/5 border-2 border-transparent'
            }`}
            onClick={() => setFormData({ ...formData, role: 'student' })}
          >
            <FiBookOpen className="w-16 h-16 mx-auto mb-4 text-white" />
            <h3 className="text-xl font-semibold text-white mb-2">Students</h3>
            <p className="text-white/60 text-sm">Learn from expert teachers</p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className={`p-8 rounded-2xl text-center cursor-pointer transition-all ${
              formData.role === 'teacher' 
                ? 'bg-white/20 border-2 border-white shadow-lg' 
                : 'bg-white/5 border-2 border-transparent'
            }`}
            onClick={() => setFormData({ ...formData, role: 'teacher' })}
          >
            <FiUserCheck className="w-16 h-16 mx-auto mb-4 text-white" />
            <h3 className="text-xl font-semibold text-white mb-2">Teachers</h3>
            <p className="text-white/60 text-sm">Share your expertise</p>
          </motion.div>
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
              Create your account
            </h2>
            <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
              Join our learning community
            </p>
          </div>

          {/* Mobile role selector */}
          <div className="lg:hidden grid grid-cols-2 gap-4 mb-6">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'student' })}
              className={`p-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
                formData.role === 'student'
                  ? 'bg-brand-indigo text-white'
                  : isDarkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-200 text-gray-600'
              }`}
            >
              <FiBookOpen />
              <span className="font-medium">Student</span>
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: 'teacher' })}
              className={`p-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
                formData.role === 'teacher'
                  ? 'bg-brand-indigo text-white'
                  : isDarkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-200 text-gray-600'
              }`}
            >
              <FiUserCheck />
              <span className="font-medium">Teacher</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name Field */}
            <div className="relative">
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                onFocus={() => setFocusedField('name')}
                onBlur={() => setFocusedField(null)}
                className={`peer w-full px-4 py-3 rounded-xl border-2 outline-none transition-all ${
                  errors.name 
                    ? 'border-red-500' 
                    : isDarkMode 
                      ? 'bg-gray-800/50 border-gray-700 text-white placeholder-transparent focus:border-brand-violet' 
                      : 'bg-white border-gray-200 text-gray-900 placeholder-transparent focus:border-brand-indigo'
                }`}
                placeholder="Name"
              />
              <label 
                htmlFor="name"
                className={`absolute left-4 transition-all pointer-events-none ${
                  focusedField === 'name' || formData.name
                    ? '-top-2 text-xs bg-opacity-0 bg-white px-1 -translate-y-1'
                    : 'top-3 text-gray-500'
                } ${errors.name ? 'text-red-500' : focusedField === 'name' ? isDarkMode ? 'text-brand-violet' : 'text-brand-indigo' : ''}`}
              >
                Full Name
              </label>
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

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
                  errors.email 
                    ? 'border-red-500' 
                    : isDarkMode 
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
                } ${errors.email ? 'text-red-500' : focusedField === 'email' ? isDarkMode ? 'text-brand-violet' : 'text-brand-indigo' : ''}`}
              >
                Email address
              </label>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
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
                  errors.password 
                    ? 'border-red-500' 
                    : isDarkMode 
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
                } ${errors.password ? 'text-red-500' : focusedField === 'password' ? isDarkMode ? 'text-brand-violet' : 'text-brand-indigo' : ''}`}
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

            {/* Password Strength Meter */}
            {formData.password && (
              <div className="space-y-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`h-1 flex-1 rounded-full transition-all ${
                        passwordStrength.strength >= level * 25 ? passwordStrength.color : 'bg-gray-700'
                      }`}
                    />
                  ))}
                </div>
                <p className={`text-xs ${passwordStrength.color.replace('bg-', 'text-')}`}>
                  Password strength: {passwordStrength.label}
                </p>
              </div>
            )}

            {/* Confirm Password Field */}
            <div className="relative">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                onFocus={() => setFocusedField('confirmPassword')}
                onBlur={() => setFocusedField(null)}
                className={`peer w-full px-4 py-3 rounded-xl border-2 outline-none transition-all ${
                  errors.confirmPassword 
                    ? 'border-red-500' 
                    : isDarkMode 
                      ? 'bg-gray-800/50 border-gray-700 text-white placeholder-transparent focus:border-brand-violet' 
                      : 'bg-white border-gray-200 text-gray-900 placeholder-transparent focus:border-brand-indigo'
                }`}
                placeholder="Confirm Password"
              />
              <label 
                htmlFor="confirmPassword"
                className={`absolute left-4 transition-all pointer-events-none ${
                  focusedField === 'confirmPassword' || formData.confirmPassword
                    ? '-top-2 text-xs bg-opacity-0 bg-white px-1 -translate-y-1'
                    : 'top-3 text-gray-500'
                } ${errors.confirmPassword ? 'text-red-500' : focusedField === 'confirmPassword' ? isDarkMode ? 'text-brand-violet' : 'text-brand-indigo' : ''}`}
              >
                Confirm Password
              </label>
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className={`absolute right-4 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}
              >
                {showConfirmPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
              </button>
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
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
                <>Create Account <FiArrowRight /></>
              )}
            </motion.button>
          </form>

          <div className={`mt-8 text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-brand-violet hover:text-brand-indigo transition-colors"
            >
              Sign in
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;