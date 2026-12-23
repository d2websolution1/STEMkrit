import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/public/Home';
import About from './pages/public/About';
import Courses from './pages/public/Courses';
import CourseDetail from './pages/public/CourseDetail';
import Store from './pages/public/Store';
import Labs from './pages/public/Labs';
import Locations from './pages/public/Locations';
import Contact from './pages/public/Contact';
import Cart from './pages/public/Cart';
import Auth from './pages/public/Auth';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCourses from './pages/admin/AdminCourses';
import AdminStore from './pages/admin/AdminStore';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';
import {
  AdminLocations,
  AdminLabs,
  AdminCertificates,
  AdminEnquiries,
} from './pages/admin/AdminCentersLabs';

import StudentLayout from './pages/student/StudentLayout';
import StudentDashboard from './pages/student/StudentDashboard';
import VideoLearning from './pages/student/VideoLearning';
import {
  StudentCourses,
  StudentOrders,
  StudentWishlist,
  StudentCertificates,
  StudentProfile,
  StudentSupport,
} from './pages/student/StudentPages';

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Website Module */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/:slug" element={<CourseDetail />} />
              <Route path="/store" element={<Store />} />
              <Route path="/labs" element={<Labs />} />
              <Route path="/locations" element={<Locations />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/auth" element={<Auth />} />
            </Route>

            {/* Admin Panel Module */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="store" element={<AdminStore />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="students" element={<AdminUsers role="student" />} />
              <Route path="instructors" element={<AdminUsers role="instructor" />} />
              <Route path="labs" element={<AdminLabs />} />
              <Route path="locations" element={<AdminLocations />} />
              <Route path="certificates" element={<AdminCertificates />} />
              <Route path="enquiries" element={<AdminEnquiries />} />
            </Route>

            {/* Student Panel Module */}
            <Route
              path="/student"
              element={
                <ProtectedRoute role="student">
                  <StudentLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="courses" element={<StudentCourses />} />
              <Route path="learn/:courseId" element={<VideoLearning />} />
              <Route path="orders" element={<StudentOrders />} />
              <Route path="wishlist" element={<StudentWishlist />} />
              <Route path="certificates" element={<StudentCertificates />} />
              <Route path="profile" element={<StudentProfile />} />
              <Route path="support" element={<StudentSupport />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
