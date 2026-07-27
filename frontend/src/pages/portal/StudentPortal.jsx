import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { academicService } from '../../services/academicService';
import {
  BookOpen,
  DollarSign,
  Calendar,
  Lock,
  Megaphone,
  Download,
  Award,
  ChevronRight,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  User,
  Users,
  PlusCircle
} from 'lucide-react';
import Button from '../../components/Button';

const StudentPortal = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await academicService.getStudentDashboardStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to load student stats:', err);
        setError('Failed to retrieve student dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const activeCourses = stats?.registeredCourses || [];
  const recentAnnouncements = stats?.recentAnnouncements || [];
  const upcomingEvents = stats?.upcomingEvents || [];
  const recentFiles = stats?.recentFiles || [];
  const activityLog = stats?.activityLog || [];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h1 className="text-3xl font-extrabold tracking-tight text-primary">Student Portal Dashboard</h1>
          <p className="text-slate-500 text-sm">
            Welcome back, <span className="font-semibold text-primary">{user?.name || 'Student'}</span>. Review your course grades, pay dues, and check resources.
          </p>
        </div>
        {user?.profile_photo && (
          <img 
            src={user.profile_photo} 
            alt={user?.name || 'User'} 
            className="w-20 h-20 rounded-2xl object-cover border border-accent shadow-sm"
          />
        )}
      </div>

      {/* Course Representative Tools */}
      {user?.is_course_rep && (
        <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-6 text-left">
          <div className="border-b border-slate-50 pb-4 space-y-1">
            <h2 className="text-sm font-black text-primary flex items-center gap-2 uppercase tracking-wide">
              <span className="w-1.5 h-3 bg-accent rounded-sm inline-block"></span>
              Course Representative Tools
            </h2>
            <p className="text-slate-400 text-[10px] font-semibold">
              Exclusive management operations for the Computer Science Course Representative.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div 
              onClick={() => navigate('/portal/course_rep/students')} 
              className="p-5 bg-slate-50 hover:bg-accent hover:text-white rounded-2xl border border-slate-100 cursor-pointer transition-all duration-300 group flex flex-col justify-between h-28"
            >
              <Users size={20} className="text-slate-400 group-hover:text-white" />
              <div>
                <span className="block text-xs font-bold text-primary group-hover:text-white">Class List</span>
                <span className="block text-[9px] text-slate-400 font-medium group-hover:text-white/80 mt-0.5">View and manage classmates</span>
              </div>
            </div>

            <div 
              onClick={() => navigate('/portal/course_rep/attendance')} 
              className="p-5 bg-slate-50 hover:bg-accent hover:text-white rounded-2xl border border-slate-100 cursor-pointer transition-all duration-300 group flex flex-col justify-between h-28"
            >
              <Clock size={20} className="text-slate-400 group-hover:text-white" />
              <div>
                <span className="block text-xs font-bold text-primary group-hover:text-white">Attendance Sessions</span>
                <span className="block text-[9px] text-slate-400 font-medium group-hover:text-white/80 mt-0.5">Review generated sessions</span>
              </div>
            </div>

            <div 
              onClick={() => navigate('/portal/course_rep/attendance')} 
              className="p-5 bg-slate-50 hover:bg-accent hover:text-white rounded-2xl border border-slate-100 cursor-pointer transition-all duration-300 group flex flex-col justify-between h-28"
            >
              <PlusCircle size={20} className="text-slate-400 group-hover:text-white" />
              <div>
                <span className="block text-xs font-bold text-primary group-hover:text-white">Create Attendance Session</span>
                <span className="block text-[9px] text-slate-400 font-medium group-hover:text-white/80 mt-0.5">Generate secure link check-ins</span>
              </div>
            </div>

            <div 
              onClick={() => navigate('/portal/course_rep/lecturers')} 
              className="p-5 bg-slate-50 hover:bg-accent hover:text-white rounded-2xl border border-slate-100 cursor-pointer transition-all duration-300 group flex flex-col justify-between h-28"
            >
              <Calendar size={20} className="text-slate-400 group-hover:text-white" />
              <div>
                <span className="block text-xs font-bold text-primary group-hover:text-white">Lecturer Schedule</span>
                <span className="block text-[9px] text-slate-400 font-medium group-hover:text-white/80 mt-0.5">Coordinating class times</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Action Navigation Grid */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Quick Dashboard Actions</span>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => navigate('/portal/student/academics')} variant="outline" size="sm" className="flex items-center gap-1.5 font-bold">
            <BookOpen size={14} />
            <span>Academic Results</span>
          </Button>
          <Button onClick={() => navigate('/portal/student/dues')} variant="outline" size="sm" className="flex items-center gap-1.5 font-bold">
            <DollarSign size={14} />
            <span>Pay Welfare Dues</span>
          </Button>
          <Button onClick={() => navigate('/portal/student/announcements')} variant="outline" size="sm" className="flex items-center gap-1.5 font-bold">
            <Megaphone size={14} />
            <span>Bulletins & Feeds</span>
          </Button>
          <Button onClick={() => navigate('/portal/student/settings')} variant="outline" size="sm" className="flex items-center gap-1.5 font-bold">
            <Lock size={14} />
            <span>Profile & Security</span>
          </Button>
        </div>
      </div>

      {loading && (
        <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl shadow-sm">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto"></div>
          <p className="text-xs text-slate-400 font-semibold mt-3">Loading dashboard statistics...</p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
              <div className="p-3 bg-accent/10 rounded-xl text-accent">
                <Award size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Cumulative GPA</span>
                <span className="text-lg font-black text-primary">{stats?.cGPA ?? '0.00'}</span>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Latest GPA</span>
                <span className="text-lg font-black text-primary">{stats?.latestGPA ?? '0.00'}</span>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <BookOpen size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Credits Registered</span>
                <span className="text-lg font-black text-primary">{stats?.creditsRegistered || 0} Credits</span>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
              <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
                <AlertCircle size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Pending Dues</span>
                <span className="text-lg font-black text-orange-600">GHS {stats?.pendingDues ?? '0.00'}</span>
              </div>
            </div>
          </div>

      {/* Main Grid: Info boards vs snapshots */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns (Announcements, Events, Courses) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Registered Courses (Academic overview) */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-primary text-base">Course Registrations Overview</h3>
              <Link to="/portal/student/academics" className="text-xs font-semibold text-accent flex items-center gap-0.5 hover:text-accent/80">
                <span>View Grades</span>
                <ChevronRight size={14} />
              </Link>
            </div>
            <div className="divide-y divide-slate-50">
              {activeCourses.map((c, i) => (
                <div key={i} className="py-3.5 flex justify-between items-center">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-primary block">{c.code}</span>
                    <span className="text-xs text-slate-500 font-medium block">{c.title}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-slate-400 block">{c.credits} Credits</span>
                    <span className="px-2 py-0.5 rounded-lg text-[9px] font-bold bg-slate-50 text-slate-600 block mt-1 w-fit ml-auto">
                      {c.progress}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Announcements Board */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-primary text-base">Department Bulletins Feed</h3>
              <Link to="/portal/student/announcements" className="text-xs font-semibold text-accent flex items-center gap-0.5 hover:text-accent/80">
                <span>View Feed</span>
                <ChevronRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentAnnouncements.map((ann, i) => (
                <div key={i} className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl space-y-2 text-left">
                  <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider ${
                    ann.category === 'department' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                  }`}>
                    {ann.category}
                  </span>
                  <h4 className="text-xs font-bold text-slate-800 leading-snug line-clamp-2 h-8">{ann.title}</h4>
                  <span className="text-[9px] text-slate-400 font-medium block pt-1">{ann.date}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-primary text-base">Calendar & Events</h3>
              <Link to="/portal/student/events" className="text-xs font-semibold text-accent flex items-center gap-0.5 hover:text-accent/80">
                <span>View Calendar</span>
                <ChevronRight size={14} />
              </Link>
            </div>
            <div className="space-y-4">
              {upcomingEvents.map((evt, i) => (
                <div key={i} className="flex gap-4 p-4 border border-slate-100 rounded-2xl hover:bg-slate-50/50 transition-all text-left">
                  <div className="p-3 bg-accent/10 rounded-xl h-fit text-accent">
                    <Calendar size={18} />
                  </div>
                  <div className="flex-grow space-y-1">
                    <h4 className="text-xs font-bold text-slate-800">{evt.title}</h4>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-semibold text-slate-400">
                      <span className="flex items-center gap-1"><Clock size={11} /> {evt.date} at {evt.time}</span>
                      <span className="flex items-center gap-1"><MapPin size={11} /> {evt.venue}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column (Profile snapshot, Activity Log, Files) */}
        <div className="space-y-8">
          
          {/* Profile Card */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm text-center space-y-4">
            <div className="relative w-20 h-20 mx-auto">
              {user?.profile_photo ? (
                <img 
                  src={user.profile_photo} 
                  alt={user?.name || 'User'} 
                  className="w-full h-full rounded-2xl object-cover border-2 border-accent shadow-sm"
                />
              ) : (
                <div className="w-full h-full bg-accent/20 border border-accent/40 rounded-2xl flex items-center justify-center text-accent">
                  <User size={36} />
                </div>
              )}
            </div>
            <div>
              <h3 className="font-bold text-primary text-sm">{user?.name || 'Student'}</h3>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-0.5">{user?.id || ''}</p>
            </div>
            <div className="pt-3 border-t border-slate-50 grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-500">
              <div className="p-2 bg-slate-50 rounded-xl">
                <span className="block text-slate-400 font-medium">Programme</span>
                <span className="block text-slate-700 truncate mt-0.5">BSc. Comp Sci</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-xl">
                <span className="block text-slate-400 font-medium">Level</span>
                <span className="block text-slate-700 mt-0.5">L-300</span>
              </div>
            </div>
          </div>

          {/* Activity Feed */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-primary text-sm">Recent Portal Activity</h3>
            <div className="relative pl-4 border-l border-slate-100 space-y-4 text-xs font-semibold text-slate-600 text-left">
              {activityLog.map((act, i) => (
                <div key={i} className="relative space-y-0.5">
                  <div className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-accent"></div>
                  <p className="leading-tight text-slate-700">{act.text}</p>
                  <span className="text-[9px] text-slate-400 font-medium block">{act.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Resources */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-primary text-sm">Learning Vault</h3>
              <Link to="/portal/student/resources" className="text-[10px] font-bold text-accent">
                All Files
              </Link>
            </div>
            <div className="space-y-3">
              {recentFiles.map((f, i) => (
                <div key={i} className="flex justify-between items-center p-3 border border-slate-50 rounded-xl bg-slate-50/20 text-left">
                  <div className="min-w-0 pr-3">
                    <h4 className="text-[11px] font-bold text-slate-700 truncate" title={f.name}>{f.name}</h4>
                    <span className="text-[9px] text-slate-400 block font-medium mt-0.5">{f.size}</span>
                  </div>
                  <button 
                    onClick={() => alert(`Downloading "${f.name}"...`)}
                    className="p-1.5 bg-slate-50 hover:bg-accent hover:text-white rounded-lg text-slate-500 transition-colors"
                  >
                    <Download size={12} />
                  </button>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  </>
)}
</div>
  );
};

export default StudentPortal;
