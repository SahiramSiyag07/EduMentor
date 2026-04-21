import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiBook, FiClock, FiStar, FiCalendar, FiMail, FiAward, FiArrowLeft, FiMessageSquare } from 'react-icons/fi';
import { FaRupeeSign } from 'react-icons/fa';

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

const TeacherProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTeacherProfile();
  }, [id]);

  const fetchTeacherProfile = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/teachers/${id}`);
      setTeacher(response.data);
    } catch (error) {
      setError('Teacher not found');
    } finally {
      setLoading(false);
    }
  };

  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;
    if (avatarPath.startsWith('http')) return avatarPath;
    return `${API_URL}${avatarPath}`;
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const getAvatarColor = (name) => {
    if (!name) return 'bg-primary-600';
    const colors = ['bg-primary-600', 'bg-accent-600', 'bg-green-600', 'bg-amber-600', 'bg-rose-600'];
    return colors[name.charCodeAt(0) % colors.length];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-subtle dark:bg-dark-surface flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !teacher) {
    return (
      <div className="min-h-screen bg-surface-subtle dark:bg-dark-surface flex items-center justify-center">
        <div className="text-center">
          <h3 className="font-display text-heading-3 text-surface-text dark:text-dark-text mb-4">
            Teacher not found
          </h3>
          <Link to="/dashboard/teachers" className="btn btn-primary">
            Browse Teachers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-subtle dark:bg-dark-surface">
      {/* Back Button */}
      <div className="max-w-5xl mx-auto px-6 py-6">
        <Link 
          to="/dashboard/teachers" 
          className="inline-flex items-center gap-2 text-surface-textMuted dark:text-dark-textMuted hover:text-surface-text dark:hover:text-dark-text transition-colors"
        >
          <FiArrowLeft size={18} />
          <span>Back to Teachers</span>
        </Link>
      </div>

      {/* Profile Header */}
      <div className="max-w-5xl mx-auto px-6 pb-8">
        <div className="card overflow-hidden">
          {/* Cover Area */}
          <div className="h-32 bg-gradient-to-r from-primary-600 to-primary-800 dark:from-primary-800 dark:to-primary-900" />
          
          <div className="px-8 pb-8">
            <div className="flex flex-col md:flex-row gap-6 -mt-16">
              {/* Avatar */}
              <div className="flex-shrink-0">
                {teacher.avatar ? (
                  <img
                    src={getAvatarUrl(teacher.avatar)}
                    alt={teacher.name}
                    className="w-32 h-32 rounded-full object-cover border-4 border-white dark:border-dark-card shadow-elevated"
                  />
                ) : (
                  <div className={`w-32 h-32 rounded-full flex items-center justify-center text-white text-4xl font-semibold shadow-elevated ${getAvatarColor(teacher.name)}`}>
                    {getInitials(teacher.name)}
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div>
                    <h1 className="font-display text-heading-1 text-surface-text dark:text-dark-text mb-1">
                      {teacher.name}
                    </h1>
                    <p className="text-surface-textMuted dark:text-dark-textMuted mb-3 capitalize">
                      {teacher.role || 'Teacher'}
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map(i => (
                          <FiStar 
                            key={i} 
                            size={18} 
                            className={i <= (teacher.rating || 4) ? 'text-amber-400 fill-current' : 'text-surface-border dark:text-dark-border'} 
                          />
                        ))}
                        <span className="ml-2 text-surface-text dark:text-dark-text font-medium">
                          {teacher.rating || '4.0'}
                        </span>
                      </div>
                      <span className="text-surface-textMuted dark:text-dark-textMuted">
                        ({teacher.reviewCount || 0} reviews)
                      </span>
                    </div>
                  </div>

                  {/* Rate & Actions */}
                  <div className="text-right">
                    <div className="mb-4">
                      <span className="text-heading-2 font-semibold text-surface-text dark:text-dark-text">
                        ₹{teacher.hourlyRate || 25}
                      </span>
                      <span className="text-surface-textMuted dark:text-dark-textMuted">/hour</span>
                    </div>
                    <div className="flex gap-3">
                      <Link
                        to={`/dashboard/booking/${teacher._id}`}
                        className="btn btn-primary"
                      >
                        Book Session
                      </Link>
                      <button 
                        onClick={() => navigate('/dashboard/chat')}
                        className="btn btn-secondary"
                      >
                        <FiMessageSquare size={18} className="mr-2" />
                        Message
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="max-w-5xl mx-auto px-6 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            <div className="card p-6">
              <h2 className="font-display text-heading-3 text-surface-text dark:text-dark-text mb-4">
                About
              </h2>
              <p className="text-surface-text dark:text-dark-text leading-relaxed">
                {teacher.bio || 'No bio available yet. Please check back later for more information about this teacher.'}
              </p>
            </div>

            {/* Subjects */}
            <div className="card p-6">
              <h2 className="font-display text-heading-3 text-surface-text dark:text-dark-text mb-4">
                Subjects
              </h2>
              <div className="flex flex-wrap gap-2">
                {(teacher.subjects || ['General']).map((subject, idx) => (
                  <span key={idx} className="badge badge-primary">
                    {subject}
                  </span>
                ))}
              </div>
            </div>

            {/* Experience */}
            <div className="card p-6">
              <h2 className="font-display text-heading-3 text-surface-text dark:text-dark-text mb-4">
                Experience
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <FiAward className="text-primary-600" size={20} />
                  </div>
                  <div>
                    <p className="text-small text-surface-textMuted dark:text-dark-textMuted">Experience</p>
                    <p className="font-semibold text-surface-text dark:text-dark-text">
                      {teacher.experience || 2} years
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <FiBook className="text-green-600" size={20} />
                  </div>
                  <div>
                    <p className="text-small text-surface-textMuted dark:text-dark-textMuted">Sessions</p>
                    <p className="font-semibold text-surface-text dark:text-dark-text">
                      {teacher.sessionCount || 0} completed
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Info */}
            <div className="card p-6">
              <h3 className="font-semibold text-surface-text dark:text-dark-text mb-4">
                Quick Info
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <FiClock size={18} className="text-surface-textMuted" />
                  <span className="text-surface-text dark:text-dark-text">
                    Responds within 24 hours
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <FiCalendar size={18} className="text-surface-textMuted" />
                  <span className="text-surface-text dark:text-dark-text">
                    Usually books within 1 week
                  </span>
                </div>
              </div>
            </div>

            {/* Availability */}
            <div className="card p-6">
              <h3 className="font-semibold text-surface-text dark:text-dark-text mb-4">
                Availability
              </h3>
              <div className="space-y-2">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                  <div key={day} className="flex items-center justify-between py-2 border-b border-surface-border dark:border-dark-border last:border-0">
                    <span className="text-surface-text dark:text-dark-text">{day}</span>
                    <span className="text-small text-green-600 font-medium">Available</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherProfile;
