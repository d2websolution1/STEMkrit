import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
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
import LiveClasses from './pages/public/LiveClasses';
import TestSeries from './pages/public/TestSeries';
import VerifyCertificate from './pages/public/VerifyCertificate';
import Admission from './pages/public/Admission';
import ParentPortal from './pages/public/ParentPortal';
import {
  EventsPage,
  BlogPage,
  CareersPage,
  GalleryPage,
  ShowcasePage,
  MentorsPage,
} from './pages/public/AcademyHub';
import AIAssistantWidget from './components/AIAssistantWidget';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCourses from './pages/admin/AdminCourses';
import AdminStore from './pages/admin/AdminStore';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';
import AdminLiveClasses from './pages/admin/AdminLiveClasses';
import AdminTestSeries from './pages/admin/AdminTestSeries';
import AdminExamResults from './pages/admin/AdminExamResults';
import AdminAdmissions from './pages/admin/AdminAdmissions';
import AdminAttendance from './pages/admin/AdminAttendance';
import AdminPayroll from './pages/admin/AdminPayroll';
import { AdminLeaves, AdminStaffManagement, AdminERPOperations } from './pages/admin/AdminERPModules';
import {
  AdminEvents,
  AdminMarketing,
  AdminProjectsModeration,
  AdminAssignments,
  AdminSettingsLogs,
} from './pages/admin/AdminAcademyHub';
import {
  AdminLocations,
  AdminLabs,
  AdminCertificates,
  AdminEnquiries,
} from './pages/admin/AdminCentersLabs';

import StudentLayout from './pages/student/StudentLayout';
import StudentDashboard from './pages/student/StudentDashboard';
import VideoLearning from './pages/student/VideoLearning';
import StudentLiveClasses from './pages/student/StudentLiveClasses';
import StudentExams from './pages/student/StudentExams';
import ExamRunner from './pages/student/ExamRunner';
import StudentFees from './pages/student/StudentFees';
import VirtualClassroom from './pages/student/VirtualClassroom';
import { StudentAssignments, StudentNotifications } from './pages/student/StudentExtras';
import { StaffAttendanceHistory, StaffDashboard, StaffLibraryDesk } from './pages/staff/StaffPortal';
import StaffLayout from './pages/staff/StaffLayout';
import TeacherLayout from './pages/teacher/TeacherLayout';
import {
  TeacherDashboard,
  TeacherAttendance,
  TeacherCourses,
  TeacherSchedule,
  EmployeeSalaryPage,
  EmployeeLeavesPage,
} from './pages/teacher/TeacherPortal';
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
      <AIAssistantWidget />
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <ToastProvider>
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
              <Route path="/live-classes" element={<LiveClasses />} />
              <Route path="/test-series" element={<TestSeries />} />
              <Route path="/locations" element={<Locations />} />
              <Route path="/verify" element={<VerifyCertificate />} />
              <Route path="/verify/:certId" element={<VerifyCertificate />} />
              <Route path="/admission" element={<Admission />} />
              <Route path="/parent-portal" element={<ParentPortal />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/careers" element={<CareersPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/showcase" element={<ShowcasePage />} />
              <Route path="/mentors" element={<MentorsPage />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/auth" element={<Auth />} />
            </Route>

            {/* Admin Panel Module */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['admin', 'branch_admin', 'hr_manager', 'accountant']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="live-classes" element={<AdminLiveClasses />} />
              <Route path="test-series" element={<AdminTestSeries />} />
              <Route path="exam-results" element={<AdminExamResults />} />
              <Route path="store" element={<AdminStore />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="admissions" element={<AdminAdmissions />} />
              <Route path="attendance" element={<AdminAttendance />} />
              <Route path="payroll" element={<AdminPayroll />} />
              <Route path="leaves" element={<AdminLeaves />} />
              <Route path="staff" element={<AdminStaffManagement />} />
              <Route path="erp" element={<AdminERPOperations />} />
              <Route path="events" element={<AdminEvents />} />
              <Route path="assignments" element={<AdminAssignments />} />
              <Route path="projects" element={<AdminProjectsModeration />} />
              <Route path="marketing" element={<AdminMarketing />} />
              <Route path="settings" element={<AdminSettingsLogs />} />
              <Route path="students" element={<AdminUsers role="student" />} />
              <Route path="instructors" element={<AdminUsers role="instructor" />} />
              <Route path="labs" element={<AdminLabs />} />
              <Route path="locations" element={<AdminLocations />} />
              <Route path="certificates" element={<AdminCertificates />} />
              <Route path="enquiries" element={<AdminEnquiries />} />
            </Route>

            {/* Teacher Panel Module */}
            <Route
              path="/teacher"
              element={
                <ProtectedRoute roles={['teacher', 'instructor', 'admin']}>
                  <TeacherLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<TeacherDashboard />} />
              <Route path="courses" element={<TeacherCourses />} />
              <Route path="attendance" element={<TeacherAttendance />} />
              <Route path="schedule" element={<TeacherSchedule />} />
              <Route path="live-classes" element={<StudentLiveClasses />} />
              <Route path="salary" element={<EmployeeSalaryPage />} />
              <Route path="leaves" element={<EmployeeLeavesPage />} />
            </Route>

            {/* Staff & HR Panel Module */}
            <Route
              path="/staff"
              element={
                <ProtectedRoute roles={['staff', 'hr_manager', 'accountant', 'admin']}>
                  <StaffLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StaffDashboard />} />
              <Route path="attendance" element={<StaffAttendanceHistory />} />
              <Route path="tasks" element={<StaffDashboard />} />
              <Route path="leaves" element={<EmployeeLeavesPage />} />
              <Route path="schedule" element={<TeacherSchedule />} />
              <Route path="library" element={<StaffLibraryDesk />} />
              <Route path="salary" element={<EmployeeSalaryPage />} />
            </Route>

            {/* Student Panel Module */}
            <Route
              path="/student"
              element={
                <ProtectedRoute roles={['student', 'admin']}>
                  <StudentLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="courses" element={<StudentCourses />} />
              <Route path="live-classes" element={<StudentLiveClasses />} />
              <Route path="attendance" element={<StaffAttendanceHistory />} />
              <Route path="classroom/:classId" element={<VirtualClassroom />} />
              <Route path="assignments" element={<StudentAssignments />} />
              <Route path="notifications" element={<StudentNotifications />} />
              <Route path="exams" element={<StudentExams />} />
              <Route path="exam/:paperId" element={<ExamRunner />} />
              <Route path="learn/:courseId" element={<VideoLearning />} />
              <Route path="orders" element={<StudentOrders />} />
              <Route path="fees" element={<StudentFees />} />
              <Route path="wishlist" element={<StudentWishlist />} />
              <Route path="certificates" element={<StudentCertificates />} />
              <Route path="profile" element={<StudentProfile />} />
              <Route path="support" element={<StudentSupport />} />
            </Route>
          </Routes>
          </BrowserRouter>
        </ToastProvider>
      </CartProvider>
    </AuthProvider>
  );
}
