import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiCalendar, FiClock, FiVideo, FiMessageSquare, FiFilter, FiCheck, FiX, FiLock, FiUnlock, FiAlertCircle } from 'react-icons/fi';
import { FaRupeeSign } from 'react-icons/fa';

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

const TeacherBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fetchBookings();
    
    // Update current time every minute
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    
    return () => clearInterval(timeInterval);
  }, [filter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = filter ? `?status=${filter}` : '';
      const response = await axios.get(`/api/bookings/my-bookings${params}`);
      setBookings(response.data.bookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptBooking = async (bookingId) => {
    try {
      await axios.put(`/api/bookings/${bookingId}/status`, { status: 'accepted' });
      fetchBookings();
    } catch (error) {
      console.error('Error accepting booking:', error);
    }
  };

  const handleRejectBooking = async (bookingId) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (!reason) return;

    try {
      await axios.put(`/api/bookings/${bookingId}/status`, { 
        status: 'rejected', 
        rejectionReason: reason 
      });
      fetchBookings();
    } catch (error) {
      console.error('Error rejecting booking:', error);
    }
  };

  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;
    if (avatarPath.startsWith('http')) return avatarPath;
    return `${API_URL}${avatarPath}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-orange-100 text-orange-800';
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'refunded':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Check meeting status based on booking time
  const getMeetingStatus = (booking) => {
    if (!booking.date || !booking.startTime) return { status: 'unknown', icon: FiClock, color: 'gray', text: 'Unknown' };
    
    const now = currentTime;
    const bookingDateTime = new Date(`${booking.date}T${booking.startTime}`);
    const endTime = new Date(bookingDateTime.getTime() + (booking.duration || 60) * 60 * 1000);
    
    // Allow joining 5 minutes before start time
    const joinTime = new Date(bookingDateTime.getTime() - 5 * 60 * 1000);
    
    if (now < joinTime) {
      return {
        status: 'not-started',
        icon: FiLock,
        color: 'orange',
        text: 'Not Started',
        description: `Starts at ${bookingDateTime.toLocaleTimeString()}`
      };
    } else if (now >= joinTime && now < endTime) {
      return {
        status: 'active',
        icon: FiUnlock,
        color: 'green',
        text: 'Start Meeting',
        description: 'Meeting is ready to start'
      };
    } else {
      return {
        status: 'expired',
        icon: FiAlertCircle,
        color: 'red',
        text: 'Expired',
        description: 'Meeting has ended'
      };
    }
  };

  const canStartMeeting = (booking) => {
    const meetingStatus = getMeetingStatus(booking);
    return meetingStatus.status === 'active';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
          <p className="text-gray-600">Manage your session requests</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Bookings</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {bookings.length > 0 ? (
          bookings.map((booking) => {
            const meetingStatus = getMeetingStatus(booking);
            const canStart = canStartMeeting(booking);
            const StatusIcon = meetingStatus.icon;

            return (
              <div key={booking._id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{booking.subject}</h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPaymentStatusColor(booking.paymentStatus)}`}>
                          {booking.paymentStatus}
                        </span>
                        {booking.status === 'accepted' && booking.paymentStatus === 'paid' && (
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            meetingStatus.color === 'green' ? 'bg-green-100 text-green-800' :
                            meetingStatus.color === 'orange' ? 'bg-orange-100 text-orange-800' :
                            meetingStatus.color === 'red' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            <StatusIcon className="mr-1" size={12} />
                            {meetingStatus.text}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                        <div className="flex items-center">
                          <FiCalendar className="mr-2" size={16} />
                          <span>{new Date(booking.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center">
                          <FiClock className="mr-2" size={16} />
                          <span>{booking.startTime} - {booking.endTime}</span>
                        </div>
                        <div className="flex items-center">
                          <FaRupeeSign className="mr-2" size={16} />
                          <span className="font-medium">₹{booking.price}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 mb-3">
                        <div className="flex items-center">
                          {booking.student.avatar ? (
                            <img
                              src={getAvatarUrl(booking.student.avatar)}
                              alt={booking.student.name}
                              className="w-8 h-8 rounded-full object-cover mr-2"
                            />
                          ) : (
                            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-sm mr-2">
                              {booking.student.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900">{booking.student.name}</p>
                            <p className="text-xs text-gray-500">Student</p>
                          </div>
                        </div>
                      </div>

                      {booking.notes && (
                        <div className="text-sm text-gray-600 mb-3">
                          <p className="font-medium mb-1">Student Notes:</p>
                          <p>{booking.notes}</p>
                        </div>
                      )}

                      {booking.rejectionReason && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
                          <p className="text-sm text-red-800">
                            <span className="font-medium">Rejection Reason:</span> {booking.rejectionReason}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-3 mt-4 pt-4 border-t border-gray-200">
                    {booking.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleAcceptBooking(booking._id)}
                          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium inline-flex items-center"
                        >
                          <FiCheck className="mr-2" size={16} />
                          Accept
                        </button>
                        <button
                          onClick={() => handleRejectBooking(booking._id)}
                          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium inline-flex items-center"
                        >
                          <FiX className="mr-2" size={16} />
                          Reject
                        </button>
                      </>
                    )}
                    
                    {booking.status === 'accepted' && booking.paymentStatus === 'paid' && (
                      <Link
                        to={`/dashboard/meeting/${booking._id}`}
                        className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium inline-flex items-center ${
                          canStart 
                            ? 'bg-green-600 text-white hover:bg-green-700' 
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                        onClick={(e) => !canStart && e.preventDefault()}
                      >
                        <StatusIcon className="mr-2" size={16} />
                        {meetingStatus.text}
                      </Link>
                    )}

                    {booking.status === 'accepted' && booking.paymentStatus === 'paid' && !canStart && (
                      <div className="text-xs text-gray-500">
                        {meetingStatus.description}
                      </div>
                    )}

                    {booking.status === 'accepted' && booking.paymentStatus === 'pending' && (
                      <div className="text-sm text-orange-600">
                        Waiting for payment confirmation
                      </div>
                    )}

                    <Link
                      to="/dashboard/teacher/chat"
                      state={{ studentId: booking.student._id }}
                      className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium inline-flex items-center"
                    >
                      <FiMessageSquare className="mr-2" size={16} />
                      Message Student
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <FiCalendar size={48} className="mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
            <p className="text-gray-600">
              {filter ? 'Try changing the filter or' : 'You haven\'t received any booking requests yet'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherBookings;
