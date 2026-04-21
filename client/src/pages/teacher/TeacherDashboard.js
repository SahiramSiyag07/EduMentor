import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiCalendar, FiClock, FiUsers, FiTrendingUp, FiVideo, FiMessageSquare, FiArrowRight } from 'react-icons/fi';
import { FaRupeeSign } from 'react-icons/fa';

const TeacherDashboard = () => {
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    acceptedBookings: 0,
    completedBookings: 0,
    totalEarnings: 0,
    upcomingSessions: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [bookingsRes] = await Promise.all([axios.get('/api/bookings/my-bookings?limit=5')]);
      const bookings = bookingsRes.data.bookings || [];
      setRecentBookings(bookings);

      const bookingStats = bookings.reduce((acc, booking) => {
        acc.totalBookings++;
        if (booking.status === 'pending') acc.pendingBookings++;
        if (booking.status === 'accepted') acc.acceptedBookings++;
        if (booking.status === 'completed') {
          acc.completedBookings++;
          acc.totalEarnings += booking.price || 0;
        }
        if (booking.status === 'accepted' && new Date(booking.date) >= new Date().setHours(0,0,0,0)) {
          acc.upcomingSessions++;
        }
        return acc;
      }, { totalBookings: 0, pendingBookings: 0, acceptedBookings: 0, completedBookings: 0, totalEarnings: 0, upcomingSessions: 0 });

      setStats(bookingStats);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptBooking = async (bookingId) => {
    try {
      await axios.put(`/api/bookings/${bookingId}/status`, { status: 'accepted' });
      fetchDashboardData();
    } catch (error) {
      console.error('Error accepting booking:', error);
    }
  };

  const handleRejectBooking = async (bookingId) => {
    try {
      await axios.put(`/api/bookings/${bookingId}/status`, { status: 'rejected' });
      fetchDashboardData();
    } catch (error) {
      console.error('Error rejecting booking:', error);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-warning',
      accepted: 'badge-success',
      rejected: 'badge-danger',
      completed: 'badge-primary',
    };
    return badges[status] || 'badge-primary';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-subtle flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-subtle dark:bg-dark-surface">
      {/* Header */}
      <div className="bg-white dark:bg-dark-card border-b border-surface-border">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h1 className="font-display text-heading-1 text-surface-text dark:text-dark-text mb-2">
            Welcome back
          </h1>
          <p className="text-surface-textMuted dark:text-dark-textMuted">
            Here's what's happening with your teaching sessions.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <FiClock className="text-amber-600" size={20} />
              </div>
              <span className="text-small text-surface-textMuted">Pending</span>
            </div>
            <p className="text-heading-2 font-semibold text-surface-text dark:text-dark-text">
              {stats.pendingBookings}
            </p>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <FiCalendar className="text-green-600" size={20} />
              </div>
              <span className="text-small text-surface-textMuted">Upcoming</span>
            </div>
            <p className="text-heading-2 font-semibold text-surface-text dark:text-dark-text">
              {stats.upcomingSessions}
            </p>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                <FiUsers className="text-primary-600" size={20} />
              </div>
              <span className="text-small text-surface-textMuted">Completed</span>
            </div>
            <p className="text-heading-2 font-semibold text-surface-text dark:text-dark-text">
              {stats.completedBookings}
            </p>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <FaRupeeSign className="text-green-600" size={20} />
              </div>
              <span className="text-small text-surface-textMuted">Earnings</span>
            </div>
            <p className="text-heading-2 font-semibold text-surface-text dark:text-dark-text">
              ₹{stats.totalEarnings}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Link to="/dashboard/teacher/bookings" className="card card-hover p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                <FiCalendar className="text-primary-600" size={24} />
              </div>
              <div>
                <p className="font-semibold text-surface-text dark:text-dark-text">Bookings</p>
                <p className="text-small text-surface-textMuted">Manage your sessions</p>
              </div>
            </div>
            <FiArrowRight className="text-surface-textMuted" />
          </Link>
          <Link to="/dashboard/teacher/chat" className="card card-hover p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-accent-100 dark:bg-accent-900/30 flex items-center justify-center">
                <FiMessageSquare className="text-accent-600" size={24} />
              </div>
              <div>
                <p className="font-semibold text-surface-text dark:text-dark-text">Messages</p>
                <p className="text-small text-surface-textMuted">Chat with students</p>
              </div>
            </div>
            <FiArrowRight className="text-surface-textMuted" />
          </Link>
          <Link to="/dashboard/teacher/meetings" className="card card-hover p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <FiVideo className="text-green-600" size={24} />
              </div>
              <div>
                <p className="font-semibold text-surface-text dark:text-dark-text">Meetings</p>
                <p className="text-small text-surface-textMuted">Start a session</p>
              </div>
            </div>
            <FiArrowRight className="text-surface-textMuted" />
          </Link>
        </div>

        {/* Recent Bookings */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-surface-border dark:border-dark-border flex items-center justify-between">
            <h2 className="font-display text-heading-3 text-surface-text dark:text-dark-text">
              Recent Booking Requests
            </h2>
            <Link to="/dashboard/teacher/bookings" className="text-small text-primary-600 hover:text-primary-700">
              View all
            </Link>
          </div>

          {recentBookings.length > 0 ? (
            <div className="divide-y divide-surface-border dark:divide-dark-border">
              {recentBookings.slice(0, 5).map((booking) => (
                <div key={booking._id} className="p-6 flex items-center justify-between hover:bg-surface-subtle dark:hover:bg-dark-border/30">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center text-white font-semibold">
                      {booking.student?.name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="font-medium text-surface-text dark:text-dark-text">
                        {booking.student?.name || 'Student'}
                      </p>
                      <p className="text-small text-surface-textMuted">
                        {booking.subject} • {new Date(booking.date).toLocaleDateString()} • {booking.startTime}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`booking-status ${getStatusBadge(booking.status)}`}>
                      {booking.status}
                    </span>
                    {booking.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAcceptBooking(booking._id)}
                          className="btn btn-primary text-small py-2"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleRejectBooking(booking._id)}
                          className="btn btn-secondary text-small py-2"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                    {booking.status === 'accepted' && (
                      <Link to={`/dashboard/meeting/${booking.meetingLink}`} className="btn btn-primary text-small py-2">
                        Join Meeting
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <p className="text-surface-textMuted">No booking requests yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;