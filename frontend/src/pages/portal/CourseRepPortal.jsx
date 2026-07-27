import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { courseRepService } from '../../services/courseRepService';
import { attendanceService } from '../../services/attendanceService';
import {
  Users,
  BookOpen,
  Calendar,
  Clock,
  PlusCircle,
  Link2,
  CheckCircle,
  AlertCircle,
  Activity,
  ArrowRight
} from 'lucide-react';
import Button from '../../components/Button';

const CourseRepPortal = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [coursesCount, setCoursesCount] = useState(0);
  const [studentsCount, setStudentsCount] = useState(0);
  const [timetableCount, setTimetableCount] = useState(0);
  const [lecturersCount, setLecturersCount] = useState(0);
  const [recentSessions, setRecentSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Run fetches in parallel
        const [courses, students, timetable, lecturers, sessions] = await Promise.all([
          courseRepService.getMyCourses(),
          courseRepService.getStudents(),
          courseRepService.getTimetable(),
          courseRepService.getLecturers(),
          attendanceService.getRepSessions()
        ]);

        setCoursesCount(courses.length);
        setStudentsCount(students.length);
        setTimetableCount(timetable.length);
        setLecturersCount(lecturers.length);
        setRecentSessions(sessions.slice(0, 5)); // show top 5
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        setError('Failed to load dashboard metrics. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 animate-pulse">
            <CheckCircle size={12} />
            <span>Active</span>
          </span>
        );
      case 'upcoming':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-600 border border-blue-100">
            <Clock size={12} />
            <span>Upcoming</span>
          </span>
        );
      case 'expired':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-500 border border-slate-200">
            <AlertCircle size={12} />
            <span>Closed</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h1 className="text-3xl font-extrabold tracking-tight text-primary">Course Representative Dashboard</h1>
          <p className="text-slate-500 text-sm">
            Welcome back, <span className="font-semibold text-primary">{user?.name || 'Course Rep'}</span>. Manage your course rosters, generate attendance links, and coordinate with lecturers.
          </p>
        </div>
        {user?.profile_photo && (
          <img 
            src={user.profile_photo} 
            alt={user?.name || 'Course Rep'} 
            className="w-20 h-20 rounded-2xl object-cover border border-accent shadow-sm"
          />
        )}
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Course Rep Operations</span>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => navigate('/portal/course_rep/students')} variant="outline" size="sm" className="flex items-center gap-1.5 font-bold">
            <Users size={14} />
            <span>Class Student List</span>
          </Button>
          <Button onClick={() => navigate('/portal/course_rep/lecturers')} variant="outline" size="sm" className="flex items-center gap-1.5 font-bold">
            <BookOpen size={14} />
            <span>Lecturers & Timetables</span>
          </Button>
          <Button onClick={() => navigate('/portal/course_rep/attendance')} variant="primary" size="sm" className="flex items-center gap-1.5 font-bold">
            <PlusCircle size={14} />
            <span>Generate Attendance Session</span>
          </Button>
        </div>
      </div>

      {/* Loading & Error States */}
      {loading && (
        <div className="text-center py-10 bg-white border border-slate-100 rounded-3xl">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto"></div>
          <p className="text-xs text-slate-400 font-semibold mt-3">Loading dashboard statistics...</p>
        </div>
      )}

      {error && !loading && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
              <div className="p-3 bg-accent/10 rounded-xl text-accent">
                <BookOpen size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Assigned Courses</span>
                <span className="text-lg font-black text-primary">{coursesCount}</span>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <Users size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Class Students</span>
                <span className="text-lg font-black text-primary">{studentsCount}</span>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <Calendar size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Timetable Slots</span>
                <span className="text-lg font-black text-primary">{timetableCount}</span>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
              <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
                <Users size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Assigned Lecturers</span>
                <span className="text-lg font-black text-primary">{lecturersCount}</span>
              </div>
            </div>
          </div>

          {/* Recent Attendance Sessions List */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <div className="space-y-1">
                <h3 className="font-bold text-primary text-base">Recent Attendance Sessions</h3>
                <p className="text-slate-400 text-xs">A status overview of recent attendance sessions you generated.</p>
              </div>
              <Link to="/portal/course_rep/attendance" className="text-xs font-semibold text-accent flex items-center gap-0.5 hover:text-accent/80">
                <span>Manage All</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {recentSessions.length === 0 ? (
              <div className="text-center py-10 bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl">
                <Activity size={32} className="text-slate-300 mx-auto" />
                <h4 className="text-slate-600 text-xs font-bold mt-2">No sessions generated yet</h4>
                <p className="text-[11px] text-slate-400 mt-1">Generate your first session using the Attendance Manager.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                      <th className="pb-3 font-semibold">Course</th>
                      <th className="pb-3 font-semibold">Lecture Period</th>
                      <th className="pb-3 font-semibold">Window</th>
                      <th className="pb-3 font-semibold">Submissions</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold text-right">Links</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {recentSessions.map((s) => (
                      <tr key={s.id} className="text-xs text-slate-700">
                        <td className="py-4 pr-3">
                          <span className="font-bold text-primary">{s.course_code}</span>
                          <span className="block text-[10px] text-slate-400 truncate max-w-[200px]">{s.course_title}</span>
                        </td>
                        <td className="py-4 pr-3 font-semibold">{s.lecture_period}</td>
                        <td className="py-4 pr-3 font-medium text-slate-500">
                          {new Date(s.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(s.expiry_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          <span className="block text-[9px] text-slate-400 font-medium">
                            {new Date(s.start_time).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </span>
                        </td>
                        <td className="py-4 pr-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-50 text-slate-600 border border-slate-100">
                            {s.student_count} present
                          </span>
                        </td>
                        <td className="py-4 pr-3">{getStatusBadge(s.status)}</td>
                        <td className="py-4 text-right">
                          {s.status === 'active' ? (
                            <button
                              onClick={() => {
                                const link = `${window.location.origin}/attendance/${s.id}`;
                                navigator.clipboard.writeText(link);
                                alert('Attendance Link copied to clipboard:\n' + link);
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold text-white bg-accent hover:bg-accent/90 transition-colors"
                            >
                              <Link2 size={12} />
                              <span>Copy Link</span>
                            </button>
                          ) : (
                            <span className="text-[10px] font-bold text-slate-400">Unavailable</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default CourseRepPortal;
