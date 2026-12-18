import React, { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Footer from '../components/Footer';
import ForgotPassword from '../pages/ForgotPassword';
import Navbar from '../components/Navbar';
import ProtectedRoute from '../components/ProtectedRoute';
import About from '../pages/About';
import ApplicationPaths from '../pages/ApplicationPaths';
import HtmlCourse from '../pages/courses/HtmlCourse';
import AdminDashboard from '../pages/AdminDashboard';
import AdminStudentDetails from '../pages/AdminStudentDetails';
import ContactSupport from '../pages/ContactSupport';
import Security from '../pages/Security';
import AdminRegister from '../pages/AdminRegister';
import Home from '../pages/Home';
import InternshipApplication from '../pages/internships/InternshipApplication';
import InternshipDetail from '../pages/internships/InternshipDetail';
import Internships from '../pages/Internships';
import Login from '../pages/Login';
import NotFound from '../pages/NotFound';
import PrivacyPolicy from '../pages/PrivacyPolicy';
import Register from '../pages/Register';
import Services from '../pages/Services';
import StudentDashboard from '../pages/StudentDashboard';
import TermsOfService from '../pages/TermsOfService';
import VerifyCertificate from '../pages/VerifyCertificate';
import { SiteContentProvider } from '../content/SiteContentProvider';
import HomeChatbot from '../components/HomeChatbot';

export default function AppRoutes() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin-dashboard');
  const isCourseRoute = location.pathname.startsWith('/courses/');
  const isStudentDashboard = location.pathname === '/student-dashboard';

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    const routeTitles = {
      '/': 'Home',
      '/about': 'About',
      '/application-paths': 'Application Paths',
      '/services': 'Services',
      '/internships': 'Internships',
      '/terms-of-service': 'Terms of Service',
      '/privacy-policy': 'Privacy Policy',
      '/contact-support': 'Contact Support',
      '/security': 'Security',
      '/verify-certificate': 'Verify Certificate',
      '/not-found': 'Page Not Found',
      '/login': 'Login',
      '/forgot-password': 'Forgot Password',
      '/admin-login': 'Login',
      '/register': 'Register',
      '/student-dashboard': 'Dashboard',
      '/admin-dashboard': 'Admin Dashboard',
      '/admin-register': 'Admin Register',
    };
    const title = location.pathname.startsWith('/admin-dashboard')
      ? 'Admin Dashboard'
      : location.pathname.includes('/apply')
        ? 'Internship Application'
        : location.pathname.startsWith('/courses/')
          ? 'Education Course'
        : location.pathname.startsWith('/internships/')
          ? 'Internship Details'
          : routeTitles[location.pathname] || 'Page Not Found';

    document.title = `${title} | Nexus SDR`;
  }, [location.pathname]);

  return (
    <SiteContentProvider>
      {!isAdminRoute && !isCourseRoute && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/application-paths" element={<ApplicationPaths />} />
        <Route path="/courses/:slug" element={<HtmlCourse />} />
        <Route path="/services" element={<Services />} />
        <Route path="/internships" element={<Internships />} />
        <Route path="/internships/:slug" element={<InternshipDetail />} />
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/contact-support" element={<ContactSupport />} />
        <Route path="/security" element={<Security />} />
        <Route path="/verify-certificate" element={<VerifyCertificate />} />
        <Route path="/not-found" element={<NotFound />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/admin-login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute requiredRole="student" />}>
          <Route path="/internships/:slug/apply" element={<InternshipApplication />} />
          <Route path="/student-dashboard" element={<StudentDashboard />} />
        </Route>
        <Route element={<ProtectedRoute requiredRole="admin" />}>
          <Route path="/admin-register" element={<AdminRegister />} />
          <Route path="/admin-dashboard/users/:studentId" element={<AdminStudentDetails />} />
          <Route path="/admin-dashboard/user-assignments/:studentId" element={<AdminDashboard />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      {!isAdminRoute && <HomeChatbot />}
      {!isAdminRoute && !isStudentDashboard && !isCourseRoute && <Footer />}
    </SiteContentProvider>
  );
}
