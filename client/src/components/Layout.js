import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import Avatar from './ui/Avatar';
import { 
  FiHome, 
  FiUsers, 
  FiCalendar, 
  FiMessageSquare, 
  FiVideo, 
  FiSettings, 
  FiLogOut,
  FiMenu,
  FiX,
  FiBook,
  FiUser,
  FiShield,
  FiMoon,
  FiSun,
  FiChevronRight,
  FiBell,
} from 'react-icons/fi';

const Layout = () => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const getNavItems = () => {
    const baseItems = [
      { path: '/dashboard', label: 'Dashboard', icon: FiHome },
      { path: '/dashboard/profile', label: 'Profile', icon: FiUser },
      { path: '/dashboard/change-password', label: 'Change Password', icon: FiSettings },
    ];

    if (user?.role === 'student') {
      return [
        ...baseItems,
        { path: '/dashboard/teachers', label: 'Find Teachers', icon: FiBook },
        { path: '/dashboard/my-bookings', label: 'My Bookings', icon: FiCalendar },
        { path: '/dashboard/chat', label: 'Chat', icon: FiMessageSquare },
        { path: '/dashboard/meetings', label: 'Meetings', icon: FiVideo },
      ];
    } else if (user?.role === 'teacher') {
      return [
        { path: '/dashboard', label: 'Dashboard', icon: FiHome },
        { path: '/dashboard/profile', label: 'Edit Profile', icon: FiSettings },
        { path: '/dashboard/teacher/bookings', label: 'Bookings', icon: FiCalendar },
        { path: '/dashboard/teacher/chat', label: 'Chat', icon: FiMessageSquare },
        { path: '/dashboard/teacher/meetings', label: 'Meetings', icon: FiVideo },
        { path: '/dashboard/change-password', label: 'Change Password', icon: FiSettings },
      ];
    } else if (user?.role === 'admin') {
      return [
        { path: '/dashboard/admin/dashboard', label: 'Dashboard', icon: FiHome },
        { path: '/dashboard/admin/users', label: 'Users', icon: FiUsers },
        { path: '/dashboard/admin/bookings', label: 'Bookings', icon: FiCalendar },
        { path: '/dashboard/admin/settings', label: 'Settings', icon: FiSettings },
        { path: '/dashboard/admin/security', label: 'Security', icon: FiShield },
        { path: '/dashboard/profile', label: 'Profile', icon: FiUser },
        { path: '/dashboard/change-password', label: 'Change Password', icon: FiShield }
      ];
    }

    return baseItems;
  };

  const getPageName = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard';
    if (path.includes('profile')) return 'Profile';
    if (path.includes('teachers')) return 'Find Teachers';
    if (path.includes('bookings') || path.includes('my-bookings')) return 'Bookings';
    if (path.includes('chat')) return 'Chat';
    if (path.includes('meetings')) return 'Meetings';
    if (path.includes('admin')) {
      if (path.includes('users')) return 'User Management';
      if (path.includes('settings')) return 'Settings';
      if (path.includes('security')) return 'Security';
      return 'Admin Dashboard';
    }
    return 'Dashboard';
  };

  const navItems = getNavItems();

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-bg-dark">
      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          width: sidebarCollapsed ? 80 : 260,
          x: sidebarOpen ? 0 : (window.innerWidth >= 1024 ? 0 : -280)
        }}
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-gradient-to-b from-gray-900 to-gray-800 dark:from-gray-900 dark:to-gray-900 shadow-xl lg:shadow-none transition-all duration-300`}
      >
        {/* Logo */}
        <div className={`flex items-center justify-between h-20 px-4 border-b border-white/10 ${sidebarCollapsed ? 'justify-center' : ''}`}>
          <Link to="/" className={`flex items-center gap-3 ${sidebarCollapsed ? 'justify-center w-full' : ''}`}>
            <img src="/logo.jpg" alt="EduMentor" className="w-10 h-10 rounded-xl object-cover shadow-glow" />
            {!sidebarCollapsed && (
              <span className="text-white font-bold text-xl font-display">EduMentor</span>
            )}
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-400 hover:text-white"
          >
            <FiX size={24} />
          </button>
        </div>

        {/* User info */}
        <div className={`p-4 border-b border-white/10 ${sidebarCollapsed ? 'px-2' : ''}`}>
          <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : ''}`}>
            <Avatar 
              src={user?.avatar} 
              name={user?.name} 
              size={sidebarCollapsed ? "sm" : "md"}
            />
            {!sidebarCollapsed && (
              <div className="ml-3">
                <p className="text-sm font-medium text-white">{user?.name}</p>
                <span className="text-xs px-2 py-0.5 rounded-full bg-brand-indigo/20 text-brand-indigo capitalize">
                  {user?.role}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`
                flex items-center rounded-xl transition-all duration-200 group
                ${isActive(item.path)
                  ? 'bg-gradient-to-r from-brand-indigo/20 to-brand-violet/10 text-white border-l-2 border-brand-violet'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }
                ${sidebarCollapsed ? 'justify-center px-2 py-3' : 'px-4 py-3'}
              `}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon className={`flex-shrink-0 ${isActive(item.path) ? 'text-brand-violet' : ''} ${sidebarCollapsed ? '' : 'mr-3'}`} size={20} />
              {!sidebarCollapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          ))}
        </nav>

        {/* Bottom section */}
        <div className={`p-4 border-t border-white/10 space-y-2 ${sidebarCollapsed ? 'px-2' : ''}`}>
          <button
            onClick={handleLogout}
            className={`flex items-center w-full rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all ${sidebarCollapsed ? 'justify-center px-2 py-3' : 'px-4 py-3'}`}
          >
            <FiLogOut size={20} />
            {!sidebarCollapsed && <span className="ml-3 font-medium">Logout</span>}
          </button>

          {!sidebarCollapsed && (
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:flex items-center justify-center w-full py-2 text-gray-500 hover:text-white transition-colors"
            >
              <FiChevronRight className={`transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} size={20} />
            </button>
          )}
        </div>
      </motion.aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 px-4 lg:px-6 flex items-center justify-between glass border-b border-white/5">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-white/5 transition-colors text-gray-600 dark:text-gray-300"
            >
              <FiMenu size={24} />
            </button>

            <div className="hidden lg:flex items-center gap-2 text-sm">
              <span className="text-gray-500">Pages</span>
              <FiChevronRight className="text-gray-400" size={14} />
              <span className="font-medium text-gray-900 dark:text-white">{getPageName()}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <button className="relative p-2 rounded-lg hover:bg-white/5 transition-colors text-gray-600 dark:text-gray-300">
              <FiBell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand-violet" />
            </button>

            {/* Theme toggle (mobile) */}
            <button
              onClick={toggleTheme}
              className="lg:hidden p-2 rounded-lg hover:bg-white/5 transition-colors text-gray-600 dark:text-gray-300"
            >
              {isDarkMode ? <FiSun size={20} /> : <FiMoon size={20} />}
            </button>

            {/* User dropdown */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-white/5 transition-colors"
              >
                <Avatar 
                  src={user?.avatar} 
                  name={user?.name} 
                  size="sm" 
                />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-10"
                      onClick={() => setDropdownOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 top-full mt-2 w-56 py-2 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-20"
                    >
                      <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                        <p className="font-medium text-gray-900 dark:text-white">{user?.name}</p>
                        <p className="text-sm text-gray-500">{user?.email}</p>
                      </div>
                      <Link
                        to="/dashboard/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <FiUser size={18} />
                        <span>Profile</span>
                      </Link>
                      <Link
                        to="/dashboard/change-password"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <FiSettings size={18} />
                        <span>Settings</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <FiLogOut size={18} />
                        <span>Logout</span>
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-4 lg:p-6 bg-gray-50 dark:bg-bg-dark">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;