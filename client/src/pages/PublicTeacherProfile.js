import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiBook, FiClock, FiMapPin, FiStar, FiCalendar, FiMail, FiPhone, FiUser, FiAward, FiArrowLeft } from 'react-icons/fi';
import { FaRupeeSign } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

const PublicTeacherProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDarkMode } = useTheme();
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getAvatarUrl = (path) => {
    if (!path) return null;
    return path.startsWith('http') ? path : `${API_URL}${path}`;
  };

  const fetchTeacherProfile = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/teachers/public/${id}`);
      setTeacher(response.data);
    } catch (error) {
      console.error('Error fetching teacher profile:', error);
      setError('Teacher not found');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTeacherProfile();
  }, [id, fetchTeacherProfile]);

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <FiStar
          key={i}
          className={`${i <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
          size={16}
        />
      );
    }
    return stars;
  };

  const handleBookSession = () => {
    if (!user) {
      // Redirect to login with teacher info to come back after login
      navigate('/login', { state: { from: `/teachers/${id}`, teacherId: id } });
    } else {
      // Redirect to booking form
      navigate(`/dashboard/booking/${id}`);
    }
  };

  const handleSendMessage = () => {
    if (!user) {
      navigate('/login', { state: { from: `/teachers/${id}`, teacherId: id } });
    } else {
      navigate('/dashboard/chat', { state: { teacherId: teacher._id } });
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} flex items-center justify-center`}>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !teacher) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} flex items-center justify-center`}>
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Teacher not found</h3>
          <Link to="/teachers" className="text-blue-600 hover:text-blue-700">
            Back to teacher list
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} py-8`}>
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate('/teachers')}
          className={`mb-6 flex items-center ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}
        >
          <FiArrowLeft className="mr-2" size={20} />
          Back to Teachers
        </button>

        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className={`rounded-lg shadow-lg overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="p-6">
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0">
                  {teacher.avatar ? (
                    <img
                      src={getAvatarUrl(teacher.avatar)}
                      alt={teacher.name}
                      className="w-24 h-24 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-3xl">
                      {teacher.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {teacher.name}
                      </h1>
                      <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} capitalize`}>
                        {teacher.role || 'Teacher'}
                      </p>
                      <div className="flex items-center mt-2">
                        {renderStars(teacher.rating || 4)}
                        <span className={`ml-2 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          ({teacher.rating || 4.0} rating)
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                        {teacher.hourlyRate ? `₹${teacher.hourlyRate}` : 'Contact'}
                      </div>
                      <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {teacher.hourlyRate ? 'per hour' : 'for rates'}
                      </div>
                    </div>
                  </div>

                  <div className={`mt-4 flex flex-wrap gap-4 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    <div className="flex items-center">
                      <FiMapPin className="mr-2" size={16} />
                      <span>{teacher.location || 'Location not specified'}</span>
                    </div>
                    <div className="flex items-center">
                      <FiClock className="mr-2" size={16} />
                      <span>{teacher.experience ? `${teacher.experience} years experience` : 'Experience not specified'}</span>
                    </div>
                    <div className="flex items-center">
                      <FiAward className="mr-2" size={16} />
                      <span>{teacher.isVerified ? 'Verified Teacher' : 'Teacher'}</span>
                    </div>
                    <div className="flex items-center">
                      <FiUser className="mr-2" size={16} />
                      <span>{teacher.totalStudents || 0} students</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* About */}
          <div className={`rounded-lg shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <h2 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              About
            </h2>
            <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} leading-relaxed`}>
              {teacher.bio || 'No bio available'}
            </p>
          </div>

          {/* Subjects */}
          <div className={`rounded-lg shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <h2 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Subjects Taught
            </h2>
            <div className="flex flex-wrap gap-2">
              {teacher.subjects && teacher.subjects.length > 0 ? (
                teacher.subjects.map((subject, index) => (
                  <span
                    key={index}
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      isDarkMode ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    <FiBook className="mr-1" size={14} />
                    {subject}
                  </span>
                ))
              ) : (
                <span className={isDarkMode ? 'text-gray-500' : 'text-gray-500'}>
                  No subjects specified
                </span>
              )}
            </div>
          </div>

          {/* Education */}
          {teacher.education && (
            <div className={`rounded-lg shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <h2 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Education
              </h2>
              <p className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>
                {teacher.education}
              </p>
            </div>
          )}

          {/* Availability */}
          <div className={`rounded-lg shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <h2 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Availability
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`border rounded-lg p-4 ${
                isDarkMode ? 'bg-green-900 border-green-700 text-green-300' : 'bg-green-50 border-green-200 text-green-800'
              }`}>
                <div className="flex items-center">
                  <FiCalendar className="mr-2" size={18} />
                  <span className="font-medium">Available for bookings</span>
                </div>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>
                  {teacher.availability || 'Flexible scheduling available'}
                </p>
              </div>
              <div className={`border rounded-lg p-4 ${
                isDarkMode ? 'bg-blue-900 border-blue-700 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-800'
              }`}>
                <div className="flex items-center">
                  <FiClock className="mr-2" size={18} />
                  <span className="font-medium">Response Time</span>
                </div>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                  Usually responds within 2 hours
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleBookSession}
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              {user ? 'Book a Session' : 'Login to Book Session'}
            </button>
            <button
              onClick={handleSendMessage}
              className={`flex-1 border px-6 py-3 rounded-lg transition-colors font-medium ${
                isDarkMode 
                  ? 'border-blue-600 text-blue-400 hover:bg-blue-900' 
                  : 'border-blue-600 text-blue-600 hover:bg-blue-50'
              }`}
            >
              {user ? 'Send Message' : 'Login to Send Message'}
            </button>
          </div>

          {/* Login Prompt for non-logged in users */}
          {!user && (
            <div className={`rounded-lg shadow-lg p-6 text-center ${
              isDarkMode ? 'bg-gray-800' : 'bg-white'
            }`}>
              <h3 className={`text-lg font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Want to book a session?
              </h3>
              <p className={`mb-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                Create a free account to start learning with {teacher.name}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/register"
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Sign Up Free
                </Link>
                <Link
                  to="/login"
                  state={{ from: `/teachers/${id}`, teacherId: id }}
                  className={`px-6 py-3 rounded-lg transition-colors font-medium ${
                    isDarkMode 
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Login
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicTeacherProfile;
