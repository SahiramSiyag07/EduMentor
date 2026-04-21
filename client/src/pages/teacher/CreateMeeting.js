import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiCalendar, FiClock, FiVideo, FiUsers, FiArrowLeft, FiSave } from 'react-icons/fi';

const CreateMeeting = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    booking: ''
  });

  useEffect(() => {
    fetchAcceptedBookings();
  }, []);

  const fetchAcceptedBookings = async () => {
    try {
      const response = await axios.get('/api/bookings/my-bookings?status=accepted');
      setBookings(response.data.bookings || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (name === 'booking') {
      setSelectedBooking(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log('Creating meeting with data:', formData);
      console.log('Selected booking:', selectedBooking);
      
      const response = await axios.post('/api/meetings/create', formData);
      
      console.log('Meeting created successfully:', response.data);
      
      // Navigate to the newly created meeting
      navigate(`/dashboard/meeting/${response.data.meeting._id}`);
    } catch (error) {
      console.error('Error creating meeting:', error);
      console.error('Error response:', error.response?.data);
      
      if (error.response?.data?.errors) {
        const errorMessages = error.response.data.errors.map(err => err.msg).join(', ');
        alert(`Failed to create meeting: ${errorMessages}`);
      } else if (error.response?.data?.message) {
        const errorMsg = error.response.data.details 
          ? `${error.response.data.message}: ${error.response.data.details}`
          : error.response.data.message;
        alert(`Failed to create meeting: ${errorMsg}`);
      } else {
        alert('Failed to create meeting. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getSelectedBookingDetails = () => {
    if (!selectedBooking) return null;
    return bookings.find(booking => booking._id === selectedBooking);
  };

  const selectedBookingDetails = getSelectedBookingDetails();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/dashboard/teacher/meetings')}
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            <FiArrowLeft className="mr-2" size={20} />
            Back to Meetings
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Create Meeting</h1>
            <p className="text-gray-600">Schedule a new video session</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Meeting Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FiVideo className="inline mr-2" size={16} />
                Meeting Title
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Mathematics Tutoring Session"
                required
              />
            </div>

            {/* Select Booking */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FiCalendar className="inline mr-2" size={16} />
                Select Booking
              </label>
              <select
                name="booking"
                value={formData.booking}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Choose a booking...</option>
                {bookings.map(booking => (
                  <option key={booking._id} value={booking._id}>
                    {booking.subject} - {new Date(booking.date).toLocaleDateString()} at {booking.startTime}
                  </option>
                ))}
              </select>
              {bookings.length === 0 && (
                <p className="text-sm text-gray-500 mt-2">
                  No accepted bookings found. You need an accepted booking to create a meeting.
                </p>
              )}
            </div>

            {/* Booking Details */}
            {selectedBookingDetails && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Booking Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <FiUsers className="inline mr-2" size={16} />
                      Student
                    </label>
                    <p className="text-gray-900">{selectedBookingDetails.student?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <FiCalendar className="inline mr-2" size={16} />
                      Date
                    </label>
                    <p className="text-gray-900">
                      {new Date(selectedBookingDetails.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <FiClock className="inline mr-2" size={16} />
                      Start Time
                    </label>
                    <p className="text-gray-900">{selectedBookingDetails.startTime}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <FiClock className="inline mr-2" size={16} />
                      End Time
                    </label>
                    <p className="text-gray-900">{selectedBookingDetails.endTime}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading || !selectedBooking}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <FiSave className="mr-2" size={16} />
                    Create Meeting
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateMeeting;
