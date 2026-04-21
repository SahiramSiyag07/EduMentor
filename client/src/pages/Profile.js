import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FiUser, FiMail, FiPhone, FiCalendar, FiEdit2, FiBook, FiAward, FiCamera, FiActivity } from 'react-icons/fi';
import { FaRupeeSign } from 'react-icons/fa';
import axios from 'axios';
import Avatar from '../components/common/Avatar';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewAvatar, setPreviewAvatar] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    education: '',
    experience: '',
    subjects: [],
    hourlyRate: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        bio: user.bio || '',
        education: user.education || '',
        experience: user.experience?.toString() || '',
        subjects: user.subjects || [],
        hourlyRate: user.hourlyRate?.toString() || ''
      });
      setPreviewAvatar(user.avatar || null);
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size too large (max 5MB)');
        return;
      }
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewAvatar(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubjectChange = (e) => {
    const { value, checked } = e.target;
    if (checked) {
      setFormData(prev => ({
        ...prev,
        subjects: [...prev.subjects, value]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        subjects: prev.subjects.filter(subject => subject !== value)
      }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Upload avatar if changed
      let avatarUrl = user.avatar;
      if (avatarFile) {
        const formDataAvatar = new FormData();
        formDataAvatar.append('avatar', avatarFile);
        const avatarRes = await axios.post('/api/users/avatar', formDataAvatar, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        avatarUrl = avatarRes.data.avatar;
      }

      // 2. Update profile data
      const profileData = {
        name: formData.name,
        phone: formData.phone,
        bio: formData.bio,
        education: formData.education,
        experience: formData.experience ? parseInt(formData.experience) : 0,
        subjects: formData.subjects,
        hourlyRate: formData.hourlyRate ? parseFloat(formData.hourlyRate) : 0
      };

      const response = await axios.put('/api/users/profile', profileData);
      updateUser({ ...response.data.user, avatar: avatarUrl });
      
      setEditing(false);
      setAvatarFile(null);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      const message = error.response?.data?.message || 'Update failed. Please try again.';
      alert(message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setPreviewAvatar(user.avatar || null);
    setAvatarFile(null);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      bio: user.bio || '',
      education: user.education || '',
      experience: user.experience?.toString() || '',
      subjects: user.subjects || [],
      hourlyRate: user.hourlyRate?.toString() || ''
    });
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-indigo"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Profile</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your personal information</p>
        </div>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="bg-brand-indigo text-white px-4 py-2 rounded-lg hover:bg-brand-indigo/90 transition-all shadow-glow flex items-center gap-2"
          >
            <FiEdit2 size={16} />
            Edit Profile
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-8">
          {editing ? (
            <form onSubmit={handleSave} className="space-y-8">
              {/* Avatar Upload */}
              <div className="flex flex-col items-center">
                <div className="relative group cursor-pointer">
                  <Avatar 
                    src={previewAvatar} 
                    name={formData.name} 
                    size="xl" 
                    className="w-32 h-32 text-4xl"
                  />
                  <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <FiCamera className="text-white text-2xl" />
                    <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                  </label>
                </div>
                <p className="text-sm text-gray-500 mt-2">Click to change photo</p>
              </div>

              {/* Basic Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 border-b dark:border-gray-700 pb-2">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-brand-indigo outline-none transition-all dark:text-white"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="email"
                        value={formData.email}
                        className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 cursor-not-allowed"
                        disabled
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-brand-indigo outline-none transition-all dark:text-white"
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Role
                    </label>
                    <input
                      type="text"
                      value={user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 cursor-not-allowed"
                      disabled
                    />
                  </div>
                </div>
              </div>

              {/* Bio */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 border-b dark:border-gray-700 pb-2">Biography</h3>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows={4}
                  maxLength={500}
                  className="w-full p-4 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-brand-indigo outline-none transition-all dark:text-white"
                  placeholder="Share a bit about yourself, your background, and teaching philosophy..."
                />
                <p className="text-right text-xs text-gray-500 mt-1">{formData.bio.length}/500</p>
              </div>

              {/* Teacher Specific */}
              {user.role === 'teacher' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 border-b dark:border-gray-700 pb-2">Teaching Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Hourly Rate (₹)
                      </label>
                      <div className="relative">
                        <FaRupeeSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="number"
                          name="hourlyRate"
                          value={formData.hourlyRate}
                          onChange={handleChange}
                          min="0"
                          step="0.01"
                          className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-brand-indigo outline-none transition-all dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Years of Experience
                      </label>
                      <div className="relative">
                        <FiAward className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="number"
                          name="experience"
                          value={formData.experience}
                          onChange={handleChange}
                          min="0"
                          className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-brand-indigo outline-none transition-all dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Education / Certifications
                      </label>
                      <div className="relative">
                        <FiBook className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          name="education"
                          value={formData.education}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-brand-indigo outline-none transition-all dark:text-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Subjects</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Computer Science', 'Programming'].map((subject) => (
                        <label key={subject} className="flex items-center gap-2 p-3 rounded-xl border border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                          <input
                            type="checkbox"
                            value={subject}
                            checked={formData.subjects.includes(subject)}
                            onChange={handleSubjectChange}
                            className="w-4 h-4 rounded text-brand-indigo focus:ring-brand-indigo"
                          />
                          <span className="text-sm dark:text-gray-300">{subject}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-4 pt-6 border-t dark:border-gray-700">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-6 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-2 bg-brand-indigo text-white rounded-xl hover:bg-brand-indigo/90 transition-all shadow-glow flex items-center gap-2 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-10">
              {/* View Mode Header */}
              <div className="flex flex-col md:flex-row items-center gap-8">
                <Avatar 
                  src={user.avatar} 
                  name={user.name} 
                  size="xl" 
                  className="w-32 h-32 text-4xl shadow-2xl" 
                />
                <div className="text-center md:text-left space-y-2">
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white font-display">{user.name}</h2>
                  <div className="flex flex-wrap justify-center md:justify-start gap-3">
                    <span className="px-3 py-1 bg-brand-indigo/10 text-brand-indigo text-sm font-semibold rounded-full capitalize">
                      {user.role}
                    </span>
                    <span className={`px-3 py-1 text-sm font-semibold rounded-full ${user.isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                      {user.isVerified ? 'Verified' : 'Pending Verification'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Grid Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <FiUser className="text-brand-indigo" /> Contact Information
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 text-gray-600 dark:text-gray-400">
                      <FiMail className="flex-shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Email Address</p>
                        <p className="text-gray-900 dark:text-white">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-gray-600 dark:text-gray-400">
                      <FiPhone className="flex-shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Phone Number</p>
                        <p className="text-gray-900 dark:text-white">{user.phone || 'Not provided'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-gray-600 dark:text-gray-400">
                      <FiCalendar className="flex-shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Member Since</p>
                        <p className="text-gray-900 dark:text-white">{new Date(user.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <FiActivity className="text-brand-indigo" /> About Me
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {user.bio || "No biography provided yet. Edit your profile to add some information about yourself."}
                  </p>
                </div>
              </div>

              {/* Teacher Info */}
              {user.role === 'teacher' && (
                <div className="pt-10 border-t dark:border-gray-700">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 font-display">Teaching Profile</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-gray-100 dark:border-gray-700">
                      <p className="text-xs font-bold text-gray-400 uppercase mb-1">Hourly Rate</p>
                      <p className="text-2xl font-bold text-emerald-500">₹{user.hourlyRate}/hr</p>
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-gray-100 dark:border-gray-700">
                      <p className="text-xs font-bold text-gray-400 uppercase mb-1">Experience</p>
                      <p className="text-2xl font-bold text-brand-indigo">{user.experience} Years</p>
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-2xl border border-gray-100 dark:border-gray-700">
                      <p className="text-xs font-bold text-gray-400 uppercase mb-1">Education</p>
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{user.education || 'N/A'}</p>
                    </div>
                  </div>

                  <div className="mt-8">
                    <p className="text-sm font-bold text-gray-400 uppercase mb-3">Expertise</p>
                    <div className="flex flex-wrap gap-2">
                      {user.subjects?.map((s) => (
                        <span key={s} className="px-4 py-1.5 bg-brand-violet/10 text-brand-violet text-sm font-medium rounded-xl border border-brand-violet/20">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;