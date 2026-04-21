import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import PremiumToastContainer from './components/common/PremiumToast';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Layout from './components/layout/Layout';
import ErrorBoundary from './components/common/ErrorBoundary';
import LoadingSkeleton from './components/common/LoadingSkeleton';
import ScrollToTop from './components/layout/ScrollToTop';
import Help from './pages/Help';
import Contact from './pages/Contact';

// Lazy load all route components for code splitting
const Welcome = lazy(() => import('./pages/Welcome'));
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const PublicTeacherList = lazy(() => import('./pages/TeacherList'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const StudentTeacherList = lazy(() => import('./pages/student/TeacherList'));
const TeacherProfile = lazy(() => import('./pages/student/TeacherProfile'));
const BookingForm = lazy(() => import('./pages/student/BookingForm'));
const StudentBookings = lazy(() => import('./pages/student/StudentBookings'));
const StudentChat = lazy(() => import('./pages/student/StudentChat'));
const StudentMeetings = lazy(() => import('./pages/student/StudentMeetings'));
const TeacherDashboard = lazy(() => import('./pages/teacher/TeacherDashboard'));
const TeacherBookings = lazy(() => import('./pages/teacher/TeacherBookings'));
const TeacherChat = lazy(() => import('./pages/teacher/TeacherChat'));
const TeacherMeetings = lazy(() => import('./pages/teacher/TeacherMeetings'));
const CreateMeeting = lazy(() => import('./pages/teacher/CreateMeeting'));
const TeacherProfileEdit = lazy(() => import('./pages/teacher/TeacherProfileEdit'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminSecurity = lazy(() => import('./pages/admin/AdminSecurity'));
const UserManagement = lazy(() => import('./pages/admin/UserManagement'));
const AdminBookings = lazy(() => import('./pages/admin/AdminBookings'));
const MeetingRoom = lazy(() => import('./pages/meeting/MeetingRoom'));
const Profile = lazy(() => import('./pages/Profile'));
const ChangePassword = lazy(() => import('./pages/ChangePassword'));

const FAQ = lazy(() => import('./pages/FAQ'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const Terms = lazy(() => import('./pages/Terms'));

// Premium loading fallback
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="text-center">
      <div className="w-12 h-12 border-4 border-brand-indigo/30 border-t-brand-indigo rounded-full animate-spin mx-auto mb-4" />
      <p className="text-gray-400">Loading...</p>
    </div>
  </div>
);

const LazyComponent = ({ component: Component }) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <ErrorBoundary>
            <Router>
              <ScrollToTop />
              <div className="App">
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<LazyComponent component={Welcome} />} />
                    <Route path="/teachers" element={<LazyComponent component={PublicTeacherList} />} />
                    <Route path="/login" element={<LazyComponent component={Login} />} />
                    <Route path="/register" element={<LazyComponent component={Register} />} />
                    <Route path="/forgot-password" element={<LazyComponent component={ForgotPassword} />} />
                    <Route path="/reset-password" element={<LazyComponent component={ResetPassword} />} />
                    <Route path="/admin/login" element={<LazyComponent component={AdminLogin} />} />
                    <Route path="/admin/security" element={<LazyComponent component={AdminSecurity} />} />
                    <Route path="/contact" element={<LazyComponent component={Contact} />} />
                    <Route path="/help" element={<LazyComponent component={Help} />} />
                    <Route path="/faq" element={<LazyComponent component={FAQ} />} />
                    <Route path="/privacy" element={<LazyComponent component={PrivacyPolicy} />} />
                    <Route path="/terms" element={<LazyComponent component={Terms} />} />
                    
                    {/* Protected Routes */}
                    <Route path="/dashboard" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                      <Route index element={<LazyComponent component={Dashboard} />} />
                      <Route path="profile" element={<LazyComponent component={Profile} />} />
                      <Route path="change-password" element={<LazyComponent component={ChangePassword} />} />
                      
                      {/* Student Routes */}
                      <Route path="teachers" element={<LazyComponent component={StudentTeacherList} />} />
                      <Route path="teachers/:id" element={<LazyComponent component={TeacherProfile} />} />
                      <Route path="booking/:teacherId" element={<LazyComponent component={BookingForm} />} />
                      <Route path="my-bookings" element={<LazyComponent component={StudentBookings} />} />
                      <Route path="chat" element={<LazyComponent component={StudentChat} />} />
                      <Route path="meetings" element={<LazyComponent component={StudentMeetings} />} />
                      
                      {/* Teacher Routes */}
                      <Route path="teacher/dashboard" element={<LazyComponent component={TeacherDashboard} />} />
                      <Route path="teacher/bookings" element={<LazyComponent component={TeacherBookings} />} />
                      <Route path="teacher/chat" element={<LazyComponent component={TeacherChat} />} />
                      <Route path="teacher/meetings" element={<LazyComponent component={TeacherMeetings} />} />
                      <Route path="teacher/create-meeting" element={<LazyComponent component={CreateMeeting} />} />
                      <Route path="teacher/profile" element={<LazyComponent component={TeacherProfileEdit} />} />
                      
                      {/* Admin Routes */}
                      <Route path="admin/dashboard" element={<LazyComponent component={AdminDashboard} />} />
                      <Route path="admin/users" element={<LazyComponent component={UserManagement} />} />
                      <Route path="admin/bookings" element={<LazyComponent component={AdminBookings} />} />
                      <Route path="admin/settings" element={<LazyComponent component={AdminSettings} />} />
                      <Route path="admin/security" element={<LazyComponent component={AdminSecurity} />} />
                      
                      {/* Meeting Routes */}
                      <Route path="meeting/:meetingId" element={<LazyComponent component={MeetingRoom} />} />
                    </Route>
                    
                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                  
                  <PremiumToastContainer />
                </Suspense>
              </div>
            </Router>
          </ErrorBoundary>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;