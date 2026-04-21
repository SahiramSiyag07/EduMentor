import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import { FiCalendar, FiClock, FiBook } from 'react-icons/fi';
import { FaRupeeSign } from 'react-icons/fa';
import 'react-datepicker/dist/react-datepicker.css';

// Handle potential default export issues in some environments
const DatePickerComponent = DatePicker && (DatePicker.default || DatePicker);

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

const BookingForm = () => {
  const { teacherId } = useParams();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    date: new Date(),
    startTime: '',
    endTime: '',
    notes: ''
  });
  const [errors, setErrors] = useState({});
  const [calculatedPrice, setCalculatedPrice] = useState(0);

  const getAvatarUrl = (path) => {
    if (!path) return null;
    return path.startsWith('http') ? path : `${API_URL}${path}`;
  };

  useEffect(() => {
    fetchTeacherInfo();
  }, [teacherId]);

  useEffect(() => {
    calculatePrice();
  }, [formData.startTime, formData.endTime, teacher]);

  const fetchTeacherInfo = async () => {
    try {
      const response = await axios.get(`/api/teachers/${teacherId}`);
      setTeacher(response.data);
      if (response.data.subjects && response.data.subjects.length > 0) {
        setFormData(prev => ({
          ...prev,
          subject: response.data.subjects[0]
        }));
      }
    } catch (error) {
      console.error('Error fetching teacher info:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculatePrice = () => {
    if (formData.startTime && formData.endTime && teacher) {
      const start = new Date(`2000-01-01 ${formData.startTime}`);
      const end = new Date(`2000-01-01 ${formData.endTime}`);
      const hours = (end - start) / (1000 * 60 * 60);
      if (hours > 0) {
        setCalculatedPrice(hours * teacher.hourlyRate);
      } else {
        setCalculatedPrice(0);
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      date
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.subject) {
      newErrors.subject = 'Please select a subject';
    }

    if (!formData.startTime) {
      newErrors.startTime = 'Please select a start time';
    }

    if (!formData.endTime) {
      newErrors.endTime = 'Please select an end time';
    }

    if (formData.startTime && formData.endTime) {
      const start = new Date(`2000-01-01 ${formData.startTime}`);
      const end = new Date(`2000-01-01 ${formData.endTime}`);
      
      if (end <= start) {
        newErrors.endTime = 'End time must be after start time';
      }
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const bookingDate = new Date(formData.date);
    bookingDate.setHours(0, 0, 0, 0);

    if (bookingDate < today) {
      newErrors.date = 'Cannot book sessions in the past';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const bookingData = {
        teacher: teacherId,
        subject: formData.subject,
        date: formData.date.toISOString().split('T')[0],
        startTime: formData.startTime,
        endTime: formData.endTime,
        notes: formData.notes
      };

      await axios.post('/api/bookings', bookingData);
      
      navigate('/dashboard/my-bookings', {
        state: { message: 'Booking created successfully!' }
      });
    } catch (error) {
      console.error('Error creating booking:', error);
      setErrors({
        submit: error.response?.data?.message || 'Failed to create booking'
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-dark-text mb-2">Teacher not found</h3>
        <button
          onClick={() => navigate('/dashboard/teachers')}
          className="text-primary-600 hover:text-primary-700"
        >
          Back to teacher list
        </button>
      </div>
    );
  }

  const timeSlots = [];
  for (let hour = 8; hour <= 20; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      timeSlots.push(time);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark-text">Book a Session</h1>
        <p className="text-dark-textMuted">Schedule a learning session with {teacher.name}</p>
      </div>

      {/* Teacher Info */}
      <div className="card p-6">
        <div className="flex items-center space-x-4">
          {teacher.avatar ? (
            <img
              src={getAvatarUrl(teacher.avatar)}
              alt={teacher.name}
              className="w-16 h-16 rounded-full object-cover"
            />
          ) : (
            <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center text-white font-semibold text-xl">
              {teacher.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h3 className="text-lg font-semibold text-dark-text">{teacher.name}</h3>
            <div className="flex items-center text-dark-textMuted">
              <FaRupeeSign className="mr-1" size={16} />
              <span>₹{teacher.hourlyRate}/hour</span>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Form */}
      <div className="card">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Subject */}
          <div>
            <label className="block text-sm font-medium text-dark-text mb-2">
              {FiBook && <FiBook className="inline mr-2" size={16} />}
              Subject
            </label>
            <select
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className="input"
            >
              <option value="">Select a subject</option>
              {teacher.subjects && teacher.subjects.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
            {errors.subject && (
              <p className="mt-1 text-sm text-red-600">{errors.subject}</p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-dark-text mb-2">
              {FiCalendar && <FiCalendar className="inline mr-2" size={16} />}
              Date
            </label>
            {DatePickerComponent ? (
              <DatePickerComponent
                selected={formData.date}
                onChange={handleDateChange}
                minDate={new Date()}
                className="input"
                dateFormat="MMMM d, yyyy"
              />
            ) : (
              <input 
                type="date" 
                value={formData.date.toISOString().split('T')[0]} 
                onChange={(e) => handleDateChange(new Date(e.target.value))}
                className="input"
              />
            )}
            {errors.date && (
              <p className="mt-1 text-sm text-red-600">{errors.date}</p>
            )}
          </div>

          {/* Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-text mb-2">
                {FiClock && <FiClock className="inline mr-2" size={16} />}
                Start Time
              </label>
              <select
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                className="input"
              >
                <option value="">Select start time</option>
                {timeSlots.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
              {errors.startTime && (
                <p className="mt-1 text-sm text-red-600">{errors.startTime}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-text mb-2">
                {FiClock && <FiClock className="inline mr-2" size={16} />}
                End Time
              </label>
              <select
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                className="input"
              >
                <option value="">Select end time</option>
                {timeSlots.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
              {errors.endTime && (
                <p className="mt-1 text-sm text-red-600">{errors.endTime}</p>
              )}
            </div>
          </div>

          {/* Price Calculation */}
          {calculatedPrice > 0 && (
            <div className="bg-primary-900/30 border border-primary-500/30 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-primary-200 font-medium">Estimated Price:</span>
                <span className="text-2xl font-bold text-primary-100">₹{calculatedPrice}</span>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-dark-text mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={4}
              maxLength={500}
              className="input"
              placeholder="Any specific topics or requirements for this session..."
            />
            <p className="mt-1 text-sm text-dark-textMuted">
              {formData.notes.length}/500 characters
            </p>
          </div>

          {/* Error Message */}
          {errors.submit && (
            <div className="bg-red-900/30 border border-red-500/30 rounded-lg p-4">
              <p className="text-red-400">{errors.submit}</p>
            </div>
          )}

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mx-auto"></div>
              ) : (
                'Create Booking'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingForm;
