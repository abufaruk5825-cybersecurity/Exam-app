import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ProtectedRoute } from './ProtectedRoute';
import AdminLayout from '../components/layout/AdminLayout';
import StudentLayout from '../components/layout/StudentLayout';

// Public pages
import Login      from '../pages/public/Login';
import Register   from '../pages/public/Register';
import Home       from '../pages/public/Home';

// Super Admin pages
import SuperAdminDashboard    from '../pages/super-admin/Dashboard';
import Administrators         from '../pages/super-admin/Administrators';
import Institutions           from '../pages/super-admin/Institutions';
import SuperAdminSettings     from '../pages/super-admin/Settings';
import UserManagement         from '../pages/super-admin/UserManagement';
import RolePermissions        from '../pages/super-admin/RolePermissions';
import SubscriptionManagement from '../pages/super-admin/SubscriptionManagement';
import SuperAdminProfile      from '../pages/super-admin/SuperAdminProfile';
import SuperAdminNotifications from '../pages/super-admin/SuperAdminNotifications';
import SuperAdminDepartments  from '../pages/super-admin/Departments';
import SuperAdminCourses      from '../pages/super-admin/Courses';
import SuperAdminExaminations  from '../pages/super-admin/Examinations';
import SuperAdminQuestionBank  from '../pages/super-admin/QuestionBank';
import SuperAdminResultsReports from '../pages/super-admin/ResultsReports';
import SuperAdminSystemSettings from '../pages/super-admin/SystemSettings';
import SuperAdminAuditLogs    from '../pages/super-admin/AuditLogs';

// Admin pages
import AdminDashboard from '../pages/admin/Dashboard';
import Courses        from '../pages/admin/Courses';
import Departments    from '../pages/admin/Departments';
import Examinations   from '../pages/admin/Examinations';
import Instructors    from '../pages/admin/Instructors';
import Students       from '../pages/admin/Students';
import Results        from '../pages/admin/Results';
import Reports        from '../pages/admin/Reports';
import Enrollments    from '../pages/admin/Enrollments';
import AdminQuestions from '../pages/admin/Questions';
import Announcements  from '../pages/admin/Announcements';
import AdminSettings  from '../pages/admin/Settings';
import AdminProfile   from '../pages/admin/Profile';
import Security       from '../pages/admin/Security';

// Instructor pages
import InstructorDashboard    from '../pages/instructor/Dashboard';
import CreateExam             from '../pages/instructor/CreateExam';
import ManageExams            from '../pages/instructor/ManageExams';
import QuestionBank           from '../pages/instructor/QuestionBank';
import Grading                from '../pages/instructor/Grading';
import ExamSchedule           from '../pages/instructor/ExamSchedule';
import Submissions            from '../pages/instructor/Submissions';
import MyCourses              from '../pages/instructor/MyCourses';
import MyStudents             from '../pages/instructor/MyStudents';
import InstructorResults      from '../pages/instructor/Results';
import InstructorReports      from '../pages/instructor/Reports';
import InstructorAnnouncements from '../pages/instructor/Announcements';
import InstructorProfile      from '../pages/instructor/Profile';
import Analytics              from '../pages/instructor/Analytics';
import Messages               from '../pages/instructor/Messages';
import Notifications          from '../pages/instructor/Notifications';
import InstructorSettings     from '../pages/instructor/Settings';

// Student pages
import StudentDashboard     from '../pages/student/Dashboard';
import StudentCourses       from '../pages/student/MyCourses';
import MyExam               from '../pages/student/MyExam';
import UpcomingExams        from '../pages/student/UpcomingExams';
import TakeExam             from '../pages/student/TakeExam';
import ExamInstructions     from '../pages/student/ExamInstructions';
import MyResults            from '../pages/student/MyResults';
import ExamHistory          from '../pages/student/ExamHistory';
import PerformanceAnalytics from '../pages/student/PerformanceAnalytics';
import StudentNotifications from '../pages/student/Notifications';
import StudentAnnouncements from '../pages/student/Announcements';
import StudentProfile       from '../pages/student/Profile';
import StudentSupport       from '../pages/student/Support';

// 404
const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="text-center px-6">
      <div className="text-9xl font-black text-slate-100 select-none leading-none">404</div>
      <div className="relative -mt-6">
        <h1 className="text-2xl font-bold text-slate-800">Page Not Found</h1>
        <p className="text-slate-500 mt-2 text-sm max-w-sm mx-auto">
          The page you're looking for doesn't exist or you don't have permission to access it.
        </p>
        <a href="/"
          className="btn btn-primary mt-6 inline-flex">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          Back to Home
        </a>
      </div>
    </div>
  </div>
);

export const AppRoutes: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="relative mx-auto mb-4 w-12 h-12">
            <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
            <div className="absolute inset-0 rounded-full border-4 border-t-primary-600 animate-spin" />
          </div>
          <p className="text-sm text-slate-500 font-medium">Loading…</p>
        </div>
      </div>
    );
  }

  const defaultPath =
    user?.role === 'SUPER_ADMIN' ? '/super-admin' :
    user?.role === 'ADMIN'       ? '/admin' :
    user?.role === 'INSTRUCTOR'  ? '/instructor' :
    user?.role === 'STUDENT'     ? '/student' : '/login';

  return (
    <Routes>
      {/* Public */}
      <Route path="/"         element={<Home />} />
      <Route path="/login"    element={!user ? <Login /> : <Navigate to={defaultPath} />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to={defaultPath} />} />

      {/* Super Admin — uses AdminLayout */}
      <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
        <Route path="/super-admin"                element={<AdminLayout><SuperAdminDashboard /></AdminLayout>} />
        <Route path="/super-admin/users"          element={<AdminLayout><UserManagement /></AdminLayout>} />
        <Route path="/super-admin/roles"          element={<AdminLayout><RolePermissions /></AdminLayout>} />
        <Route path="/super-admin/institutions"   element={<AdminLayout><Institutions /></AdminLayout>} />
        <Route path="/super-admin/departments"    element={<AdminLayout><SuperAdminDepartments /></AdminLayout>} />
        <Route path="/super-admin/courses"        element={<AdminLayout><SuperAdminCourses /></AdminLayout>} />
        <Route path="/super-admin/exams"          element={<AdminLayout><SuperAdminExaminations /></AdminLayout>} />
        <Route path="/super-admin/questions"      element={<AdminLayout><SuperAdminQuestionBank /></AdminLayout>} />
        <Route path="/super-admin/results"        element={<AdminLayout><SuperAdminResultsReports /></AdminLayout>} />
        <Route path="/super-admin/subscriptions"  element={<AdminLayout><SubscriptionManagement /></AdminLayout>} />
        <Route path="/super-admin/settings"       element={<AdminLayout><SuperAdminSystemSettings /></AdminLayout>} />
        <Route path="/super-admin/audit-logs"     element={<AdminLayout><SuperAdminAuditLogs /></AdminLayout>} />
        <Route path="/super-admin/notifications"  element={<AdminLayout><SuperAdminNotifications /></AdminLayout>} />
        <Route path="/super-admin/profile"        element={<AdminLayout><SuperAdminProfile /></AdminLayout>} />
        <Route path="/super-admin/administrators" element={<AdminLayout><Administrators /></AdminLayout>} />
        
        {/* Support underscore URLs (/super_admin/...) */}
        <Route path="/super_admin" element={<Navigate to="/super-admin" replace />} />
        <Route path="/super_admin/users" element={<Navigate to="/super-admin/users" replace />} />
        <Route path="/super_admin/roles" element={<Navigate to="/super-admin/roles" replace />} />
        <Route path="/super_admin/institutions" element={<Navigate to="/super-admin/institutions" replace />} />
        <Route path="/super_admin/departments" element={<Navigate to="/super-admin/departments" replace />} />
        <Route path="/super_admin/courses" element={<Navigate to="/super-admin/courses" replace />} />
        <Route path="/super_admin/exams" element={<Navigate to="/super-admin/exams" replace />} />
        <Route path="/super_admin/questions" element={<Navigate to="/super-admin/questions" replace />} />
        <Route path="/super_admin/results" element={<Navigate to="/super-admin/results" replace />} />
        <Route path="/super_admin/subscriptions" element={<Navigate to="/super-admin/subscriptions" replace />} />
        <Route path="/super_admin/settings" element={<Navigate to="/super-admin/settings" replace />} />
        <Route path="/super_admin/audit-logs" element={<Navigate to="/super-admin/audit-logs" replace />} />
        <Route path="/super_admin/notifications" element={<Navigate to="/super-admin/notifications" replace />} />
        <Route path="/super_admin/profile" element={<Navigate to="/super-admin/profile" replace />} />
        <Route path="/super_admin/administrators" element={<Navigate to="/super-admin/administrators" replace />} />
      </Route>

      {/* Admin */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']} />}>
        <Route path="/admin"               element={<AdminLayout><AdminDashboard /></AdminLayout>} />
        <Route path="/admin/students"      element={<AdminLayout><Students /></AdminLayout>} />
        <Route path="/admin/instructors"   element={<AdminLayout><Instructors /></AdminLayout>} />
        <Route path="/admin/departments"   element={<AdminLayout><Departments /></AdminLayout>} />
        <Route path="/admin/courses"       element={<AdminLayout><Courses /></AdminLayout>} />
        <Route path="/admin/enrollments"   element={<AdminLayout><Enrollments /></AdminLayout>} />
        <Route path="/admin/examinations"  element={<AdminLayout><Examinations /></AdminLayout>} />
        <Route path="/admin/questions"     element={<AdminLayout><AdminQuestions /></AdminLayout>} />
        <Route path="/admin/results"       element={<AdminLayout><Results /></AdminLayout>} />
        <Route path="/admin/reports"       element={<AdminLayout><Reports /></AdminLayout>} />
        <Route path="/admin/announcements" element={<AdminLayout><Announcements /></AdminLayout>} />
        <Route path="/admin/settings"      element={<AdminLayout><AdminSettings /></AdminLayout>} />
        <Route path="/admin/profile"       element={<AdminLayout><AdminProfile /></AdminLayout>} />
        <Route path="/admin/security"      element={<AdminLayout><Security /></AdminLayout>} />
      </Route>

      {/* Instructor */}
      <Route element={<ProtectedRoute allowedRoles={['INSTRUCTOR', 'ADMIN', 'SUPER_ADMIN']} />}>
        <Route path="/instructor"                    element={<AdminLayout><InstructorDashboard /></AdminLayout>} />
        <Route path="/instructor/courses"            element={<AdminLayout><MyCourses /></AdminLayout>} />
        <Route path="/instructor/students"           element={<AdminLayout><MyStudents /></AdminLayout>} />
        <Route path="/instructor/exams"              element={<AdminLayout><ManageExams /></AdminLayout>} />
        <Route path="/instructor/exams/create"       element={<AdminLayout><CreateExam /></AdminLayout>} />
        <Route path="/instructor/questions"          element={<AdminLayout><QuestionBank /></AdminLayout>} />
        <Route path="/instructor/schedule"           element={<AdminLayout><ExamSchedule /></AdminLayout>} />
        <Route path="/instructor/submissions"        element={<AdminLayout><Submissions /></AdminLayout>} />
        <Route path="/instructor/grading"            element={<AdminLayout><Grading /></AdminLayout>} />
        <Route path="/instructor/results"            element={<AdminLayout><InstructorResults /></AdminLayout>} />
        <Route path="/instructor/reports"            element={<AdminLayout><InstructorReports /></AdminLayout>} />
        <Route path="/instructor/announcements"      element={<AdminLayout><InstructorAnnouncements /></AdminLayout>} />
        <Route path="/instructor/profile"            element={<AdminLayout><InstructorProfile /></AdminLayout>} />
        <Route path="/instructor/analytics"          element={<AdminLayout><Analytics /></AdminLayout>} />
        <Route path="/instructor/messages"           element={<AdminLayout><Messages /></AdminLayout>} />
        <Route path="/instructor/notifications"      element={<AdminLayout><Notifications /></AdminLayout>} />
        <Route path="/instructor/settings"           element={<AdminLayout><InstructorSettings /></AdminLayout>} />
      </Route>

      {/* Student — uses StudentLayout (same layout, can be customized later) */}
      <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
        <Route path="/student"                              element={<StudentLayout><StudentDashboard /></StudentLayout>} />
        <Route path="/student/courses"                      element={<StudentLayout><StudentCourses /></StudentLayout>} />
        <Route path="/student/exams"                        element={<StudentLayout><MyExam /></StudentLayout>} />
        <Route path="/student/upcoming"                     element={<StudentLayout><UpcomingExams /></StudentLayout>} />
        <Route path="/student/history"                      element={<StudentLayout><ExamHistory /></StudentLayout>} />
        <Route path="/student/results"                      element={<StudentLayout><MyResults /></StudentLayout>} />
        <Route path="/student/analytics"                    element={<StudentLayout><PerformanceAnalytics /></StudentLayout>} />
        <Route path="/student/notifications"                element={<StudentLayout><StudentNotifications /></StudentLayout>} />
        <Route path="/student/announcements"                element={<StudentLayout><StudentAnnouncements /></StudentLayout>} />
        <Route path="/student/profile"                      element={<StudentLayout><StudentProfile /></StudentLayout>} />
        <Route path="/student/support"                      element={<StudentLayout><StudentSupport /></StudentLayout>} />
        <Route path="/student/exam/:examId/instructions"    element={<StudentLayout><ExamInstructions /></StudentLayout>} />
        <Route path="/student/exam/:examId/take"            element={<TakeExam />} />
      </Route>

      {/* Fallbacks */}
      <Route path="/dashboard" element={<Navigate to={defaultPath} />} />
      <Route path="*"          element={<NotFound />} />
    </Routes>
  );
};
