import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiSearch, FiFilter, FiCalendar, FiUser, FiEye, FiCheckCircle, FiXCircle, FiClock } from 'react-icons/fi';
import { FaRupeeSign } from 'react-icons/fa';
import GlassCard from '../../components/common/GlassCard';
import StatusBadge from '../../components/common/StatusBadge';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    cancelled: 0,
    revenue: 0
  });

  const getAdminConfig = () => {
    const adminToken = localStorage.getItem('adminToken');
    return {
      headers: {
        Authorization: `Bearer ${adminToken}`
      }
    };
  };

  useEffect(() => {
    fetchBookings();
    fetchStats();
  }, [searchTerm, filterStatus]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/admin/bookings?search=${searchTerm}&status=${filterStatus}`, getAdminConfig());
      setBookings(response.data.bookings || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/admin/stats/bookings', getAdminConfig());
      setStats({
        total: response.data.totalBookings || 0,
        pending: response.data.pendingBookings || 0,
        completed: response.data.completedBookings || 0,
        cancelled: response.data.cancelledBookings || 0,
        revenue: response.data.totalRevenue || 0
      });
    } catch (error) {
      console.error('Error fetching booking stats:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Bookings', value: stats.total, icon: FiCalendar, color: 'indigo' },
          { label: 'Pending', value: stats.pending, icon: FiClock, color: 'amber' },
          { label: 'Completed', value: stats.completed, icon: FiCheckCircle, color: 'emerald' },
          { label: 'Cancelled', value: stats.cancelled, icon: FiXCircle, color: 'red' },
          { label: 'Total Revenue', value: `₹${stats.revenue}`, icon: FaRupeeSign, color: 'emerald' },
        ].map((stat, idx) => (
          <GlassCard key={idx} variant="dark" className="p-4 flex items-center gap-4">
            <div className={`p-3 rounded-xl bg-brand-${stat.color}/20 text-brand-${stat.color}`}>
              <stat.icon size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-400">{stat.label}</p>
              <p className="text-xl font-bold text-white">{stat.value}</p>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/10">
        <div className="relative w-full md:w-96">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:ring-2 focus:ring-brand-indigo"
          />
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:ring-2 focus:ring-brand-indigo"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      <GlassCard variant="dark" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 text-sm border-b border-white/10">
                <th className="p-4 font-medium">Booking ID</th>
                <th className="p-4 font-medium">Subject</th>
                <th className="p-4 font-medium">Student</th>
                <th className="p-4 font-medium">Teacher</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Amount</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-white">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-indigo mx-auto"></div>
                  </td>
                </tr>
              ) : (bookings && bookings.length > 0) ? (
                bookings.map((booking) => (
                  <tr key={booking._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 text-xs font-mono text-gray-400">
                      #{booking._id?.slice(-8)}
                    </td>
                    <td className="p-4 font-medium">
                      {booking.subject}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="text-sm">{booking.student?.name}</span>
                        <span className="text-xs text-gray-500">{booking.student?.email}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="text-sm">{booking.teacher?.name}</span>
                        <span className="text-xs text-gray-500">{booking.teacher?.email}</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm">
                      {booking.date ? new Date(booking.date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="p-4 font-semibold text-emerald-400">
                      ₹{booking.price}
                    </td>
                    <td className="p-4">
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedBooking(booking);
                          setShowDetailModal(true);
                        }}
                        className="p-2 hover:bg-brand-indigo/20 text-brand-indigo rounded-lg transition-colors"
                        title="View Details"
                      >
                        <FiEye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-gray-500">No bookings found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Detail Modal */}
      {showDetailModal && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-gray-800 border border-white/10 rounded-2xl p-6 w-full max-w-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">Booking Details</h3>
              <button onClick={() => setShowDetailModal(false)} className="text-gray-400 hover:text-white">
                <FiXCircle size={24} />
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-400 uppercase">Subject</p>
                  <p className="text-lg font-semibold text-white">{selectedBooking.subject}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase">Student</p>
                  <p className="text-white font-medium">{selectedBooking.student?.name}</p>
                  <p className="text-sm text-gray-500">{selectedBooking.student?.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase">Teacher</p>
                  <p className="text-white font-medium">{selectedBooking.teacher?.name}</p>
                  <p className="text-sm text-gray-500">{selectedBooking.teacher?.email}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-400 uppercase">Status</p>
                  <StatusBadge status={selectedBooking.status} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase">Payment Status</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${selectedBooking.paymentStatus === 'paid' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-amber-500/20 text-amber-500'}`}>
                    {selectedBooking.paymentStatus}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase">Price</p>
                  <p className="text-xl font-bold text-emerald-400">₹{selectedBooking.price}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase">Created At</p>
                  <p className="text-white text-sm">{selectedBooking.createdAt ? new Date(selectedBooking.createdAt).toLocaleString() : 'N/A'}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-6 py-2 bg-brand-indigo text-white rounded-xl hover:bg-brand-indigo/90 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;