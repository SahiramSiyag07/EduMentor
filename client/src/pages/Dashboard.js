import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import axios from 'axios';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';
import GlassCard from '../components/common/GlassCard.js';
import StatusBadge from '../components/common/StatusBadge.js';
import Avatar from '../components/common/Avatar';
import { 
  FiUsers, 
  FiCalendar, 
  FiMessageSquare, 
  FiVideo, 
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiTrendingUp,
  FiSearch,
  FiArrowRight,
} from 'react-icons/fi';

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

const AnimatedStat = ({ value, suffix = '', prefix = '' }) => {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.5 });
  
  return (
    <span ref={ref} className="counter-wrapper">
      {inView ? <CountUp end={value} prefix={prefix} suffix={suffix} duration={2} separator="," /> : prefix + '0' + suffix}
    </span>
  );
};

const StatCard = ({ icon: Icon, label, value, suffix = '', prefix = '', color = 'indigo', trend }) => {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
  
  const colorClasses = {
    indigo: 'from-indigo-500 to-indigo-600',
    violet: 'from-violet-500 to-violet-600',
    sky: 'from-sky-500 to-sky-600',
    emerald: 'from-emerald-500 to-emerald-600',
    amber: 'from-amber-500 to-amber-600',
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -4 }}
      className="glass-dark rounded-2xl p-6 cursor-pointer transition-all hover:shadow-glow"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color]} text-white shadow-lg`}>
          <Icon size={24} />
        </div>
        {trend && (
          <span className="flex items-center text-sm font-medium text-emerald-500">
            <FiTrendingUp className="mr-1" size={14} />
            {trend}
          </span>
        )}
      </div>
      <div className="counter-wrapper">
        <h3 className="text-3xl font-bold text-white mb-1">
          <AnimatedStat value={value} suffix={suffix} prefix={prefix} />
        </h3>
      </div>
      <p className="text-gray-400 text-sm">{label}</p>
    </motion.div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const { isDarkMode } = useTheme();
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    acceptedBookings: 0,
    completedBookings: 0,
    totalMessages: 0,
    unreadMessages: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const [bookingsRes, messagesRes] = await Promise.all([
        axios.get('/api/bookings/my-bookings?limit=5'),
        axios.get('/api/chat/conversations')
      ]);

      const bookings = bookingsRes.data.bookings || [];
      setRecentBookings(bookings);

      const stats = {
        totalBookings: bookings.length,
        pendingBookings: bookings.filter(b => b.status === 'pending').length,
        acceptedBookings: bookings.filter(b => b.status === 'accepted').length,
        completedBookings: bookings.filter(b => b.status === 'completed').length,
        totalMessages: messagesRes.data.conversations?.length || 0,
        unreadMessages: messagesRes.data.conversations?.reduce((acc, conv) => acc + (conv.unreadCount || 0), 0) || 0
      };
      setStats(stats);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;
    if (avatarPath.startsWith('http')) return avatarPath;
    return `${API_URL}${avatarPath}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-brand-indigo/30 border-t-brand-indigo rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-dark rounded-2xl p-8"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              {getGreeting()}, {user?.name?.split(' ')[0]}!
            </h1>
            <p className="text-gray-400">
              {user?.role === 'student' 
                ? 'Ready to continue your learning journey?' 
                : 'Ready to inspire more students?'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to={user?.role === 'student' ? '/dashboard/teachers' : '/dashboard/teacher/bookings'}
              className="px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-indigo to-brand-violet hover:shadow-glow transition-all flex items-center justify-center gap-2"
            >
              {user?.role === 'student' ? 'Find Teachers' : 'View Bookings'}
              <FiArrowRight size={18} />
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {user?.role === 'student' ? (
          <>
            <StatCard icon={FiCalendar} label="Total Bookings" value={stats.totalBookings} color="indigo" />
            <StatCard icon={FiClock} label="Pending" value={stats.pendingBookings} color="amber" />
            <StatCard icon={FiCheckCircle} label="Completed" value={stats.completedBookings} color="emerald" />
            <StatCard icon={FiMessageSquare} label="Unread Messages" value={stats.unreadMessages} color="sky" />
          </>
        ) : (
          <>
            <StatCard icon={FiUsers} label="Total Sessions" value={stats.totalBookings} color="indigo" />
            <StatCard icon={FiAlertCircle} label="Pending Requests" value={stats.pendingBookings} color="amber" />
            <StatCard icon={FiCheckCircle} label="Completed" value={stats.completedBookings} color="emerald" />
            <StatCard icon={FiMessageSquare} label="New Messages" value={stats.unreadMessages} color="sky" />
          </>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Bookings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-dark rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">Recent Bookings</h2>
            <Link
              to={user?.role === 'student' ? '/dashboard/my-bookings' : '/dashboard/teacher/bookings'}
              className="text-sm text-brand-violet hover:text-brand-indigo transition-colors"
            >
              View All →
            </Link>
          </div>

          <div className="space-y-4">
            {recentBookings.length > 0 ? (
              recentBookings.map((booking, idx) => {
                const otherUser = user?.role === 'student' ? booking.teacher : booking.student;
                return (
                  <motion.div
                    key={booking._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {otherUser?.avatar ? (
                        <img
                          src={getAvatarUrl(otherUser.avatar)}
                          alt={otherUser.name}
                          className="w-12 h-12 rounded-xl object-cover border border-white/10"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-indigo to-brand-violet flex items-center justify-center text-white font-bold">
                          {otherUser?.name?.charAt(0)}
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-white">{booking.subject}</p>
                        <p className="text-sm text-gray-400">{otherUser?.name}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(booking.date).toLocaleDateString()} • {booking.startTime} - {booking.endTime}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-white mb-1">₹{booking.price}</p>
                      <StatusBadge status={booking.status} />
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="text-center py-12 text-gray-500">
                <FiCalendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No recent bookings found</p>
                <Link
                  to={user?.role === 'student' ? '/dashboard/teachers' : '/dashboard/teacher/bookings'}
                  className="inline-flex items-center mt-4 px-4 py-2 rounded-lg bg-brand-indigo text-white text-sm hover:bg-brand-violet transition-colors"
                >
                  {user?.role === 'student' ? 'Find a Teacher' : 'Check Bookings'}
                </Link>
              </div>
            )}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          {/* Quick Actions */}
          <GlassCard variant="dark" className="p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
            <div className="space-y-3">
              {user?.role === 'student' && (
                <Link
                  to="/dashboard/teachers"
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-gray-300 hover:text-white"
                >
                  <FiSearch size={20} />
                  <span>Find a Teacher</span>
                </Link>
              )}
              <Link
                to={user?.role === 'student' ? '/dashboard/my-bookings' : '/dashboard/teacher/bookings'}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-gray-300 hover:text-white"
              >
                <FiCalendar size={20} />
                <span>View Bookings</span>
              </Link>
              <Link
                to={user?.role === 'student' ? '/dashboard/chat' : '/dashboard/teacher/chat'}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-gray-300 hover:text-white"
              >
                <FiMessageSquare size={20} />
                <span>Messages</span>
              </Link>
              <Link
                to={user?.role === 'student' ? '/dashboard/meetings' : '/dashboard/teacher/meetings'}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-gray-300 hover:text-white"
              >
                <FiVideo size={20} />
                <span>Meetings</span>
              </Link>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
