import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import PortalLayout from '../layouts/PortalLayout';
import ProtectedRoute from '../components/ProtectedRoute';

// Public pages
import Home from '../pages/Home';
import About from '../pages/About';
import Programs from '../pages/Programs';
import ProgrammeDetails from '../pages/ProgrammeDetails';
import Staff from '../pages/Staff';
import Events from '../pages/Events';
import Gallery from '../pages/Gallery';
import Achievements from '../pages/Achievements';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Contact from '../pages/Contact';

// Protected portal pages
import StudentPortal from '../pages/portal/StudentPortal';
import CourseRepPortal from '../pages/portal/CourseRepPortal';
import LecturerPortal from '../pages/portal/LecturerPortal';
import HodPortal from '../pages/portal/HodPortal';
import AdminPortal from '../pages/portal/AdminPortal';

// Course Rep subpages
import CourseRepStudents from '../pages/portal/courserep/CourseRepStudents';
import CourseRepLecturers from '../pages/portal/courserep/CourseRepLecturers';
import CourseRepAttendance from '../pages/portal/courserep/CourseRepAttendance';
import CourseRepSettings from '../pages/portal/student/StudentSettings'; // Re-use student profile/settings
import CourseRepAnnouncements from '../pages/portal/courserep/CourseRepAnnouncements';
import AttendanceSubmit from '../pages/AttendanceSubmit';

// Student subpages
import StudentAcademics from '../pages/portal/student/StudentAcademics';
import StudentAnnouncements from '../pages/portal/student/StudentAnnouncements';
import StudentEvents from '../pages/portal/student/StudentEvents';
import StudentResources from '../pages/portal/student/StudentResources';
import StudentSettings from '../pages/portal/student/StudentSettings';
import StudentAttendance from '../pages/portal/student/StudentAttendance';
import StudentAssignments from '../pages/portal/student/StudentAssignments';

// Lecturer subpages
import LecturerCourses from '../pages/portal/lecturer/LecturerCourses';
import LecturerStudents from '../pages/portal/lecturer/LecturerStudents';
import LecturerAttendance from '../pages/portal/lecturer/LecturerAttendance';
import LecturerAssessments from '../pages/portal/lecturer/LecturerAssessments';
import LecturerAnnouncements from '../pages/portal/lecturer/LecturerAnnouncements';
import LecturerResources from '../pages/portal/lecturer/LecturerResources';
import LecturerCommunication from '../pages/portal/lecturer/LecturerCommunication';
import LecturerSettings from '../pages/portal/lecturer/LecturerSettings';
import LecturerAssignments from '../pages/portal/lecturer/LecturerAssignments';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/programmes/:id" element={<ProgrammeDetails />} />
        <Route path="/staff" element={<Staff />} />
        <Route path="/events" element={<Events />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Standalone Public Attendance Page */}
      <Route path="/attendance/check-in" element={<AttendanceSubmit />} />

      {/* Protected routes */}
      <Route element={<PortalLayout />}>
        {/* Student Portal & Subpages */}
        <Route
          path="/portal/student"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentPortal />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/student/academics"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentAcademics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/student/announcements"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentAnnouncements />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/student/events"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentEvents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/student/attendance"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentAttendance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/student/resources"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentResources />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/student/settings"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/student/assignments"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentAssignments />
            </ProtectedRoute>
          }
        />

        {/* Course Rep Portal & Subpages */}
        <Route
          path="/portal/course_rep"
          element={
            <ProtectedRoute allowedRoles={['course_rep']}>
              <CourseRepPortal />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/course_rep/students"
          element={
            <ProtectedRoute allowedRoles={['course_rep']}>
              <CourseRepStudents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/course_rep/lecturers"
          element={
            <ProtectedRoute allowedRoles={['course_rep']}>
              <CourseRepLecturers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/course_rep/attendance"
          element={
            <ProtectedRoute allowedRoles={['course_rep']}>
              <CourseRepAttendance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/course_rep/announcements"
          element={
            <ProtectedRoute allowedRoles={['course_rep']}>
              <CourseRepAnnouncements />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/course_rep/settings"
          element={
            <ProtectedRoute allowedRoles={['course_rep']}>
              <CourseRepSettings />
            </ProtectedRoute>
          }
        />

        {/* Lecturer Portal & Subpages */}
        <Route
          path="/portal/lecturer"
          element={
            <ProtectedRoute allowedRoles={['lecturer']}>
              <LecturerPortal />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/lecturer/courses"
          element={
            <ProtectedRoute allowedRoles={['lecturer']}>
              <LecturerCourses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/lecturer/students"
          element={
            <ProtectedRoute allowedRoles={['lecturer']}>
              <LecturerStudents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/lecturer/attendance"
          element={
            <ProtectedRoute allowedRoles={['lecturer']}>
              <LecturerAttendance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/lecturer/assessments"
          element={
            <ProtectedRoute allowedRoles={['lecturer']}>
              <LecturerAssessments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/lecturer/announcements"
          element={
            <ProtectedRoute allowedRoles={['lecturer']}>
              <LecturerAnnouncements />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/lecturer/resources"
          element={
            <ProtectedRoute allowedRoles={['lecturer']}>
              <LecturerResources />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/lecturer/assignments"
          element={
            <ProtectedRoute allowedRoles={['lecturer']}>
              <LecturerAssignments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/lecturer/communication"
          element={
            <ProtectedRoute allowedRoles={['lecturer']}>
              <LecturerCommunication />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/lecturer/settings"
          element={
            <ProtectedRoute allowedRoles={['lecturer']}>
              <LecturerSettings />
            </ProtectedRoute>
          }
        />
        
        {/* HOD Portal */}
        <Route
          path="/portal/hod"
          element={
            <ProtectedRoute allowedRoles={['hod']}>
              <HodPortal />
            </ProtectedRoute>
          }
        />

        {/* Admin Portal */}
        <Route
          path="/portal/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminPortal />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
