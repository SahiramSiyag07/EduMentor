import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiSearch, FiFilter, FiEdit2, FiTrash2, FiUser, FiMail, FiCalendar, FiShield, FiCheck, FiX, FiUsers } from 'react-icons/fi';
import GlassCard from '../../components/common/GlassCard';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    students: 0,
    teachers: 0,
    admins: 0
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
    fetchUsers();
    fetchStats();
  }, [searchTerm, filterRole]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/admin/users?search=${searchTerm}&role=${filterRole}`, getAdminConfig());
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/admin/stats/users', getAdminConfig());
      setStats({
        total: response.data.totalUsers,
        students: response.data.totalStudents,
        teachers: response.data.totalTeachers,
        admins: response.data.totalAdmins
      });
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const handleBlockUser = async (userId, isBlocked) => {
    try {
      if (isBlocked) {
        await axios.post(`/api/admin/unblock-user/${userId}`, {}, getAdminConfig());
      } else {
        await axios.post(`/api/admin/block-user/${userId}`, { reason: 'Policy violation' }, getAdminConfig());
      }
      fetchUsers();
    } catch (error) {
      console.error('Error updating user block status:', error);
      alert('Failed to update user status');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await axios.delete(`/api/admin/users/${userId}`, getAdminConfig());
        fetchUsers();
        fetchStats();
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Failed to delete user');
      }
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      await axios.put(`/api/admin/users/${userId}/role`, { role: newRole }, getAdminConfig());
      fetchUsers();
      setShowEditModal(false);
    } catch (error) {
      console.error('Error updating role:', error);
      alert('Failed to update role');
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: stats.total, icon: FiUsers, color: 'indigo' },
          { label: 'Students', value: stats.students, icon: FiUser, color: 'sky' },
          { label: 'Teachers', value: stats.teachers, icon: FiShield, color: 'violet' },
          { label: 'Admins', value: stats.admins, icon: FiShield, color: 'emerald' },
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
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:ring-2 focus:ring-brand-indigo"
          />
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:ring-2 focus:ring-brand-indigo"
          >
            <option value="">All Roles</option>
            <option value="student">Students</option>
            <option value="teacher">Teachers</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <GlassCard variant="dark" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 text-sm border-b border-white/10">
                <th className="p-4 font-medium">User</th>
                <th className="p-4 font-medium">Role</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Joined Date</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-white">
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-indigo mx-auto"></div>
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map((user) => (
                  <tr key={user._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-indigo/20 flex items-center justify-center text-brand-indigo font-bold">
                          {user.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-xs text-gray-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium bg-brand-${user.role === 'admin' ? 'emerald' : user.role === 'teacher' ? 'violet' : 'sky'}/20 text-brand-${user.role === 'admin' ? 'emerald' : user.role === 'teacher' ? 'violet' : 'sky'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {user.isBlocked ? (
                          <span className="flex items-center gap-1 text-xs text-red-400">
                            <FiX size={12} /> Blocked
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs text-emerald-400">
                            <FiCheck size={12} /> Active
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-sm text-gray-400">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowEditModal(true);
                          }}
                          className="p-2 hover:bg-brand-indigo/20 text-brand-indigo rounded-lg transition-colors"
                          title="Change Role"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleBlockUser(user._id, user.isBlocked)}
                          className={`p-2 hover:bg-${user.isBlocked ? 'emerald' : 'amber'}/20 text-${user.isBlocked ? 'emerald' : 'amber'} rounded-lg transition-colors`}
                          title={user.isBlocked ? 'Unblock' : 'Block'}
                        >
                          <FiShield size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user._id)}
                          className="p-2 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors"
                          title="Delete User"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500">No users found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Edit Role Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-gray-800 border border-white/10 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-white mb-4">Edit User Role</h3>
            <p className="text-gray-400 mb-6">Change role for <span className="text-white">{selectedUser?.name}</span></p>
            
            <div className="space-y-4">
              {['student', 'teacher', 'admin'].map((role) => (
                <button
                  key={role}
                  onClick={() => handleUpdateRole(selectedUser._id, role)}
                  className={`w-full p-4 rounded-xl border transition-all text-left capitalize ${
                    selectedUser?.role === role
                      ? 'bg-brand-indigo/20 border-brand-indigo text-white'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;