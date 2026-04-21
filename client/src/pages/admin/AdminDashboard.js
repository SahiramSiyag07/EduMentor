import { FaRupeeSign } from 'react-icons/fa';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';
import { 
  FiUsers, FiCalendar, FiActivity, FiServer, FiDatabase, FiClock, 
  FiCheckCircle, FiArrowRight, FiTrendingUp, FiUserCheck, FiBookOpen, FiMessageSquare
} from 'react-icons/fi';
import GlassCard from '../../components/common/GlassCard';
import StatusBadge from '../../components/common/StatusBadge';
import BookingsChart from '../../components/features/charts/BookingsChart';
import RevenueChart from '../../components/features/charts/RevenueChart';
import UserGrowthChart from '../../components/features/charts/UserGrowthChart';
import StatusPieChart from '../../components/features/charts/StatusPieChart';
import TopSubjectsChart from '../../components/features/charts/TopSubjectsChart';

const AnimatedStat = ({ value = 0, suffix = '', prefix = '', decimals = 0 }) => {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.5 });
  
  return (
    <span ref={ref} className="counter-wrapper">
      {inView ? <CountUp end={value || 0} prefix={prefix} suffix={suffix} decimals={decimals} duration={2} separator="," /> : prefix + '0' + suffix}
    </span>
  );
};

const StatCard = ({ icon: Icon, label, value = 0, suffix = '', prefix = '', color = 'indigo', trend, decimals = 0 }) => {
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
          <AnimatedStat value={value} suffix={suffix} prefix={prefix} decimals={decimals} />
        </h3>
      </div>
      <p className="text-gray-400 text-sm">{label}</p>
    </motion.div>
  );
};

const AdminDashboard = () => {
  const [data, setData] = useState({
    stats: {
      totalUsers: 0,
      totalStudents: 0,
      totalTeachers: 0,
      totalBookings: 0,
      totalRevenue: 0,
      pendingBookings: 0,
      completedBookings: 0,
      cancelledBookings: 0,
    },
    charts: {
      bookings: [],
      revenue: [],
      userGrowth: [],
      statusPie: [],
      topSubjects: []
    },
    recentBookings: [],
    recentUsers: []
  });
  
  const [systemHealth, setSystemHealth] = useState({
    serverStatus: 'online',
    databaseStatus: 'online',
    uptime: '0 days',
    memoryUsage: { used: 'N/A' }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    fetchSystemHealth();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const adminToken = localStorage.getItem('adminToken');
      const config = {
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      };

      const response = await axios.get('/api/admin/dashboard-stats', config);
      if (response.data && response.data.stats) {
        setData(response.data);
      } else {
        console.warn('Dashboard API returned unexpected data format:', response.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSystemHealth = async () => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      const config = {
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      };
      const response = await axios.get('/api/admin/system/health', config);
      if (response.data) {
        setSystemHealth(response.data);
      }
    } catch (error) {
      console.error('Error fetching system health:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-brand-indigo/30 border-t-brand-indigo rounded-full animate-spin" />
      </div>
    );
  }

  // Defensive destructuring
  const stats = data?.stats || {};
  const charts = data?.charts || {};
  const recentBookings = data?.recentBookings || [];
  const recentUsers = data?.recentUsers || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-end"
      >
        <div>
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-gray-400">Complete system overview and real-time analytics</p>
        </div>
        <button 
          onClick={fetchDashboardData}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors flex items-center gap-2 border border-white/10"
        >
          <FiActivity size={18} />
          Refresh Data
        </button>
      </motion.div>

      {/* System Health */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {[
          { icon: FiServer, label: 'Server', status: systemHealth.serverStatus, color: 'emerald' },
          { icon: FiDatabase, label: 'Database', status: systemHealth.databaseStatus, color: 'emerald' },
          { icon: FiClock, label: 'Uptime', status: systemHealth.uptime, color: 'sky' },
          { icon: FiActivity, label: 'Memory', status: systemHealth.memoryUsage?.used || 'N/A', color: 'violet' },
        ].map((item, idx) => (
          <GlassCard key={idx} variant="dark" className="p-4 flex items-center gap-4">
            <div className={`p-3 rounded-xl bg-gradient-to-br from-${item.color}-500 to-${item.color}-600 text-white shadow-lg shadow-${item.color}-500/20`}>
              <item.icon size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-400">{item.label}</p>
              <span className="font-semibold text-white">{item.status}</span>
            </div>
          </GlassCard>
        ))}
      </motion.div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiUsers} label="Total Users" value={stats.totalUsers || 0} color="indigo" trend="+12%" />
        <StatCard icon={FiBookOpen} label="Total Bookings" value={stats.totalBookings || 0} color="violet" trend="+5%" />
        <StatCard icon={FaRupeeSign} label="Revenue" value={stats.totalRevenue || 0} prefix="₹" color="emerald" trend="+18%" />
        <StatCard icon={FiCalendar} label="Pending Requests" value={stats.pendingBookings || 0} color="amber" />
      </div>

      {/* Primary Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <BookingsChart data={charts.bookings || []} />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <RevenueChart data={charts.revenue || []} />
        </motion.div>
      </div>

      {/* Secondary Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          <UserGrowthChart data={charts.userGrowth || []} />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <StatusPieChart data={charts.statusPie || []} />
        </motion.div>
      </div>

      {/* Top Subjects & Recent Users */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="lg:col-span-2"
        >
          <GlassCard variant="dark" className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Recent Users</h3>
              <Link to="/dashboard/admin/users" className="text-sm text-brand-violet hover:text-brand-indigo transition-colors flex items-center gap-1">
                Manage Users <FiArrowRight size={14} />
              </Link>
            </div>
            <div className="space-y-4">
              {recentUsers.length > 0 ? (
                recentUsers.map((user) => (
                  <div key={user._id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-indigo to-brand-violet flex items-center justify-center text-white font-semibold">
                        {user.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-white">{user.name}</p>
                        <p className="text-sm text-gray-400">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-brand-indigo/20 text-brand-indigo capitalize">
                        {user.role}
                      </span>
                      <p className="text-xs text-gray-500 hidden md:block">
                        Joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">No users found</p>
              )}
            </div>
          </GlassCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <TopSubjectsChart data={charts.topSubjects || []} />
        </motion.div>
      </div>

      {/* Recent Bookings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <GlassCard variant="dark" className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white">Recent Bookings</h3>
            <Link to="/dashboard/admin/bookings" className="text-sm text-brand-violet hover:text-brand-indigo transition-colors flex items-center gap-1">
              View All Bookings <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-400 text-sm border-b border-white/10">
                  <th className="pb-4 font-medium">Subject</th>
                  <th className="pb-4 font-medium">Participants</th>
                  <th className="pb-4 font-medium">Date</th>
                  <th className="pb-4 font-medium">Amount</th>
                  <th className="pb-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="text-white">
                {recentBookings.length > 0 ? (
                  recentBookings.map((booking) => (
                    <tr key={booking._id} className="border-b border-white/5 last:border-0">
                      <td className="py-4">
                        <p className="font-medium">{booking.subject}</p>
                        <p className="text-xs text-gray-500">ID: {booking._id?.slice(-6)}</p>
                      </td>
                      <td className="py-4 text-sm">
                        <div className="flex flex-col">
                          <span>S: {booking.student?.name}</span>
                          <span className="text-gray-400 text-xs">T: {booking.teacher?.name}</span>
                        </div>
                      </td>
                      <td className="py-4 text-sm">
                        {booking.date ? new Date(booking.date).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-4 font-semibold text-emerald-400">
                        ₹{booking.price}
                      </td>
                      <td className="py-4 text-right">
                        <StatusBadge status={booking.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-gray-500 text-center py-8">No bookings found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;