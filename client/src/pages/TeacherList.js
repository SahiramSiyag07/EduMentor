import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiSearch, FiBook, FiStar, FiMapPin, FiClock } from 'react-icons/fi';
import { FaRupeeSign } from 'react-icons/fa';

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

const TeacherList = () => {
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    subject: '',
    page: 1,
    limit: 12
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0
  });

  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;
    if (avatarPath.startsWith('http')) return avatarPath;
    return `${API_URL}${avatarPath}`;
  };

  useEffect(() => {
    fetchTeachers();
    fetchSubjects();
  }, [filters]);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('search', filters.search);
      params.append('subject', filters.subject);
      params.append('page', filters.page);
      params.append('limit', filters.limit);

      const response = await axios.get(`/api/teachers/public?${params}`);
      setTeachers(response.data.teachers || []);
      setPagination({
        currentPage: response.data.currentPage || 1,
        totalPages: response.data.totalPages || 1,
        total: response.data.total || 0
      });
    } catch (error) {
      console.error('Error fetching teachers:', error);
      // Set dummy data for demo
      setTeachers([
        {
          _id: '1',
          name: 'Dr. Sarah Johnson',
          email: 'sarah.j@example.com',
          subjects: ['Mathematics', 'Calculus', 'Algebra'],
          experience: 8,
          hourlyRate: 45,
          rating: 4.8,
          totalStudents: 156,
          bio: 'Experienced mathematics teacher with a passion for making complex concepts easy to understand.',
          location: 'New York, USA',
          availability: 'Weekdays, Evenings'
        },
        {
          _id: '2',
          name: 'Prof. Michael Chen',
          email: 'michael.c@example.com',
          subjects: ['Programming', 'JavaScript', 'React', 'Python'],
          experience: 12,
          hourlyRate: 60,
          rating: 4.9,
          totalStudents: 234,
          bio: 'Full-stack developer and programming instructor with industry experience.',
          location: 'San Francisco, USA',
          availability: 'Flexible'
        },
        {
          _id: '3',
          name: 'Emily Rodriguez',
          email: 'emily.r@example.com',
          subjects: ['English', 'Writing', 'IELTS Prep'],
          experience: 6,
          hourlyRate: 35,
          rating: 4.7,
          totalStudents: 89,
          bio: 'Certified English teacher specializing in academic writing and test preparation.',
          location: 'London, UK',
          availability: 'Weekends'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await axios.get('/api/teachers/subjects');
      const subjectsData = response.data?.subjects || [];
      setSubjects(Array.isArray(subjectsData) ? subjectsData : []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
      setSubjects([]);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page when filtering
    }));
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({
      ...prev,
      page
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-surface py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 text-dark-text font-display">
            Find Your Perfect Teacher
          </h1>
          <p className="text-lg text-dark-textMuted">
            Choose from our verified and experienced educators
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 p-6 rounded-lg bg-dark-card shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="relative">
                <FiSearch className="absolute left-3 top-3 text-dark-textMuted" />
                <input
                  type="text"
                  placeholder="Search by name or subject..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-dark-surface border-dark-border text-dark-text"
                />
              </div>
            </div>
            
            <div>
              <select
                value={filters.subject}
                onChange={(e) => handleFilterChange('subject', e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-dark-surface border-dark-border text-dark-text"
              >
                <option value="">All Subjects</option>
                {subjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-dark-textMuted">
                {pagination.total} teachers found
              </span>
              <button
                onClick={() => handleFilterChange('search', '')}
                className="text-primary-500 hover:text-primary-400 text-sm"
              >
                Clear filters
              </button>
            </div>
          </div>
        </div>

        {/* Teacher Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {teachers.map(teacher => (
            <div key={teacher._id} className="rounded-lg shadow-lg overflow-hidden bg-dark-card">
              <div className="p-6">
                <div className="flex items-center mb-4">
                  {teacher.avatar ? (
                    <img
                      src={getAvatarUrl(teacher.avatar)}
                      alt={teacher.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-primary-500"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white bg-primary-600">
                      {teacher.name.charAt(0)}
                    </div>
                  )}
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-dark-text">
                      {teacher.name}
                    </h3>
                    <div className="flex items-center">
                      <FiStar className="text-amber-400 fill-current" size={16} />
                      <span className="ml-1 text-sm text-dark-textMuted">
                        {teacher.rating} ({teacher.totalStudents} students)
                      </span>
                    </div>
                  </div>
                </div>

                <p className="mb-4 text-dark-textMuted">
                  {teacher.bio}
                </p>

                <div className="space-y-2 mb-4">
                  <div className="flex flex-wrap gap-1">
                    {teacher.subjects.map((subject, idx) => (
                      <span key={idx} className="text-xs px-2 py-1 rounded-full bg-primary-900/50 text-primary-200">
                        {subject}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex items-center text-sm text-dark-textMuted">
                    <FiMapPin className="mr-1" size={14} />
                    <span>{teacher.location}</span>
                  </div>
                  
                  <div className="flex items-center text-sm text-dark-textMuted">
                    <FiClock className="mr-1" size={14} />
                    <span>{teacher.availability}</span>
                  </div>
                  
                  <div className="flex items-center text-sm text-dark-textMuted">
                    <FiBook className="mr-1" size={14} />
                    <span>{teacher.experience} years experience</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-dark-border">
                  <div className="flex items-center">
                    <FaRupeeSign className="text-green-500" size={20} />
                    <span className="text-lg font-bold text-dark-text">
                      ₹{teacher.hourlyRate}/hr
                    </span>
                  </div>
                  
                  <Link
                    to={teacher._id ? `/dashboard/teachers/${teacher._id}` : '/register'}
                    className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors text-sm"
                  >
                    View Profile
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-center">
            <div className="flex space-x-2">
              <button
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 1}
                className={`px-4 py-2 rounded-lg ${
                  pagination.currentPage === 1
                    ? 'bg-dark-border text-dark-textMuted cursor-not-allowed'
                    : 'bg-primary-600 text-white hover:bg-primary-700'
                }`}
              >
                Previous
              </button>
              
              {[...Array(pagination.totalPages)].map((_, i) => (
                <button
                  key={i + 1}
                  onClick={() => handlePageChange(i + 1)}
                  className={`px-4 py-2 rounded-lg ${
                    pagination.currentPage === i + 1
                      ? 'bg-primary-600 text-white'
                      : 'bg-dark-border text-dark-text hover:bg-dark-textMuted'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              
              <button
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={pagination.currentPage === pagination.totalPages}
                className={`px-4 py-2 rounded-lg ${
                  pagination.currentPage === pagination.totalPages
                    ? 'bg-dark-border text-dark-textMuted cursor-not-allowed'
                    : 'bg-primary-600 text-white hover:bg-primary-700'
                }`}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* CTA for non-logged in users */}
        <div className="mt-12 p-8 rounded-lg bg-dark-card shadow-lg text-center">
          <h2 className="text-2xl font-bold mb-4 text-dark-text font-display">
            Ready to Start Learning?
          </h2>
          <p className="mb-6 text-dark-textMuted">
            Sign up now to book sessions with our expert teachers
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors"
            >
              Sign Up Free
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 rounded-lg transition-colors bg-dark-border text-dark-textMuted hover:bg-dark-textMuted hover:text-dark-text"
            >
              Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherList;
