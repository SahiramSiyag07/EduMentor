import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiSearch, FiBook, FiStar, FiClock, FiArrowRight } from 'react-icons/fi';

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

  const getAvatarUrl = (path) => {
    if (!path) return null;
    return path.startsWith('http') ? path : `${API_URL}${path}`;
  };

  useEffect(() => {
    fetchTeachers();
    fetchSubjects();
  }, [filters]);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.subject) params.append('subject', filters.subject);
      params.append('page', filters.page);
      params.append('limit', filters.limit);
      const response = await axios.get(`/api/teachers?${params}`);
      setTeachers(response.data.teachers || []);
      setPagination({
        currentPage: response.data.currentPage,
        totalPages: response.data.totalPages,
        total: response.data.total
      });
    } catch (error) {
      console.error('Error fetching teachers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await axios.get('/api/teachers/subjects');
      setSubjects(response.data.subjects || []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: key === 'page' ? value : 1 }));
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

  return (
    <div className="min-h-screen bg-surface-subtle dark:bg-dark-surface">
      {/* Hero Section */}
      <div className="bg-dark-card border-b border-surface-border dark:border-dark-border">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="max-w-2xl">
            <h1 className="font-display text-heading-1 text-surface-text dark:text-dark-text mb-4">
              Find Your Perfect Teacher
            </h1>
            <p className="text-body-lg text-surface-textMuted dark:text-dark-textMuted">
              Connect with expert educators who'll help you achieve your learning goals. 
              Browse our verified teachers and book your first session.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Search & Filters */}
        <div className="bg-dark-card p-6 mb-8 rounded-lg shadow-lg border border-dark-border">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-6">
              <div className="relative">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-textMuted pointer-events-none" size={20} />
                <input
                  type="text"
                  placeholder="Search by name or subject..."
                  className="input pl-12 pr-4"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>
            </div>
            <div className="md:col-span-4">
              <select
                className="input"
                value={filters.subject}
                onChange={(e) => handleFilterChange('subject', e.target.value)}
              >
                <option value="">All Subjects</option>
                {subjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2 text-right">
              <span className="text-small text-surface-textMuted dark:text-dark-textMuted">
                {pagination.total} teachers
              </span>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-dark-card p-6 animate-pulse rounded-lg border border-dark-border">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-surface-muted dark:bg-dark-border" />
                  <div className="flex-1">
                    <div className="h-5 w-32 bg-surface-muted dark:bg-dark-border rounded mb-2" />
                    <div className="h-4 w-24 bg-surface-muted dark:bg-dark-border rounded" />
                  </div>
                </div>
                <div className="h-4 w-full bg-surface-muted dark:bg-dark-border rounded mb-2" />
                <div className="h-4 w-3/4 bg-surface-muted dark:bg-dark-border rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Teachers Grid */}
        {!loading && teachers.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teachers.map((teacher, idx) => (
              <div 
                key={teacher._id} 
                className="bg-dark-card card-hover p-6 group rounded-lg border border-dark-border"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="flex items-start gap-4 mb-4">
                  {teacher.avatar ? (
                    <img
                      src={getAvatarUrl(teacher.avatar)}
                      alt={teacher.name}
                      className="w-16 h-16 rounded-full object-cover avatar-ring"
                    />
                  ) : (
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white font-semibold text-lg ${getAvatarColor(teacher.name)}`}>
                      {getInitials(teacher.name)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-surface-text dark:text-dark-text truncate">
                      {teacher.name}
                    </h3>
                    <p className="text-small text-surface-textMuted dark:text-dark-textMuted truncate">
                      {teacher.subjects?.join(', ') || 'General'}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      {[1, 2, 3, 4, 5].map(i => (
                        <FiStar 
                          key={i} 
                          size={14} 
                          className={i <= (teacher.rating || 0) ? 'text-amber-400 fill-current' : 'text-surface-border dark:text-dark-border'} 
                        />
                      ))}
                      <span className="text-small text-surface-textMuted dark:text-dark-textMuted ml-1">
                        ({teacher.reviewCount || 0})
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-small text-surface-textMuted dark:text-dark-textMuted mb-4 line-clamp-2">
                  {teacher.bio || 'No bio available'}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-surface-border dark:border-dark-border">
                  <div>
                    <span className="text-lg font-semibold text-surface-text dark:text-dark-text">
                      ₹{teacher.hourlyRate || 25}
                    </span>
                    <span className="text-small text-surface-textMuted dark:text-dark-textMuted">/hour</span>
                  </div>
                  <Link
                    to={`/dashboard/teachers/${teacher._id}`}
                    className="btn btn-primary text-small"
                  >
                    View Profile
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && teachers.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-surface-muted dark:bg-dark-border rounded-full flex items-center justify-center mx-auto mb-4">
              <FiBook size={32} className="text-surface-textMuted" />
            </div>
            <h3 className="font-display text-heading-3 text-surface-text dark:text-dark-text mb-2">
              No teachers found
            </h3>
            <p className="text-surface-textMuted dark:text-dark-textMuted">
              Try adjusting your search or filters to find more teachers.
            </p>
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <button
              onClick={() => handleFilterChange('page', pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="btn btn-secondary disabled:opacity-50"
            >
              Previous
            </button>
            <span className="px-4 text-small text-surface-textMuted dark:text-dark-textMuted">
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>
            <button
              onClick={() => handleFilterChange('page', pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
              className="btn btn-secondary disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherList;