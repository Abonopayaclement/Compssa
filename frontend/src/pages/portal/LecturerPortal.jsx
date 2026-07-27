import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { academicService } from '../../services/academicService';
import {
  BookOpen,
  Users,
  Megaphone,
  Folder,
  FileText,
  ChevronRight,
  Clock,
  User
} from 'lucide-react';
import Button from '../../components/Button';

const LecturerPortal = () => {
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
        const data = await academicService.getLecturerDashboardStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to load lecturer stats:', err);
        setError('Failed to retrieve dashboard metrics. Please reload.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const mockCourses = stats?.coursesDetail || [];
  const recentAnnouncements = stats?.recentAnnouncements || [];
  const recentResources = stats?.recentResources || [];
  const recentActivities = stats?.recentActivities || [];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h1 className="text-3xl font-extrabold tracking-tight text-primary">Lecturer Portal Dashboard</h1>
          <p className="text-slate-500 text-sm">
            Welcome back, <span className="font-semibold text-primary">{user?.name || 'Lecturer'}</span>. This workspace will facilitate grading, class roster monitoring, and academic advising.
          </p>
        </div>
        {user?.profile_photo && (
          <img 
            src={user.profile_photo} 
            alt={user?.name || 'Lecturer'} 
            className="w-20 h-20 rounded-2xl object-cover border border-accent shadow-sm"
          />
        )}
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Quick Lecturer Actions</span>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => navigate('/portal/lecturer/courses')} variant="outline" size="sm" className="flex items-center gap-1.5 font-bold">
            <BookOpen size={14} />
            <span>Manage Courses</span>
          </Button>
          <Button onClick={() => navigate('/portal/lecturer/students')} variant="outline" size="sm" className="flex items-center gap-1.5 font-bold">
            <Users size={14} />
            <span>Class Rosters</span>
          </Button>
          <Button onClick={() => navigate('/portal/lecturer/assessments')} variant="outline" size="sm" className="flex items-center gap-1.5 font-bold">
            <FileText size={14} />
            <span>Input CA Scores</span>
          </Button>
          <Button onClick={() => navigate('/portal/lecturer/announcements')} variant="outline" size="sm" className="flex items-center gap-1.5 font-bold">
            <Megaphone size={14} />
            <span>Post Bulletin</span>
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
                <BookOpen size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Active Courses</span>
                <span className="text-lg font-black text-primary">{stats?.activeCoursesCount || 0} Assigned</span>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <Users size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Students</span>
                <span className="text-lg font-black text-primary">{stats?.totalStudentsCount || 0} Enrolled</span>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <Folder size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Course Resources</span>
                <span className="text-lg font-black text-primary">{stats?.resourcesCount || 0} Uploaded</span>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
              <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                <Clock size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Assessments Due</span>
                <span className="text-lg font-black text-primary">{stats?.assessmentsDueCount || 0} Pending</span>
              </div>
            </div>
          </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Course Overviews, Announcements */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Courses Snapshot */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-primary text-base">Course Management Overview</h3>
              <Link to="/portal/lecturer/courses" className="text-xs font-semibold text-accent flex items-center gap-0.5 hover:text-accent/80">
                <span>All Courses</span>
                <ChevronRight size={14} />
              </Link>
            </div>
            <div className="divide-y divide-slate-50">
              {mockCourses.map((c, i) => (
                <div key={i} className="py-3.5 flex justify-between items-center text-left">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-primary block">{c.code} - {c.title}</span>
                    <span className="text-xs text-slate-500 font-medium block">{c.level} | {c.semester}</span>
                  </div>
                  <div className="text-right">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-50 text-slate-600 block">
                      {c.students} Students
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Announcements Summary */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-primary text-base">Latest Course Announcements</h3>
              <Link to="/portal/lecturer/announcements" className="text-xs font-semibold text-accent flex items-center gap-0.5 hover:text-accent/80">
                <span>Manage Announcements</span>
                <ChevronRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentAnnouncements.map((ann, i) => (
                <div key={i} className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl space-y-2 text-left">
                  <span className="px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider bg-accent/15 text-accent">
                    {ann.course}
                  </span>
                  <h4 className="text-xs font-bold text-slate-800 leading-snug line-clamp-2 h-8">{ann.title}</h4>
                  <span className="text-[9px] text-slate-400 font-medium block pt-1">{ann.date}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Profile Snapshot, Activity Feed, Resources */}
        <div className="space-y-8">
          
          {/* Profile Snapshot */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm text-center space-y-4">
            <div className="relative w-20 h-20 mx-auto">
              {user?.profile_photo ? (
                <img 
                  src={user.profile_photo} 
                  alt={user?.name || 'Lecturer'} 
                  className="w-full h-full rounded-2xl object-cover border-2 border-accent shadow-sm"
                />
              ) : (
                <div className="w-full h-full bg-accent/20 border border-accent/40 rounded-2xl flex items-center justify-center text-accent">
                  <User size={36} />
                </div>
              )}
            </div>
            <div>
              <h3 className="font-bold text-primary text-sm">{user?.name || 'Lecturer'}</h3>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-0.5">{user?.id || ''}</p>
            </div>
            <div className="pt-3 border-t border-slate-50 grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-500">
              <div className="p-2 bg-slate-50 rounded-xl">
                <span className="block text-slate-400 font-medium">Department</span>
                <span className="block text-slate-700 truncate mt-0.5">Computer Science</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-xl">
                <span className="block text-slate-400 font-medium">Role</span>
                <span className="block text-slate-700 mt-0.5">Lecturer</span>
              </div>
            </div>
          </div>

          {/* Activity Log */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-primary text-sm">Recent Actions Log</h3>
            <div className="relative pl-4 border-l border-slate-100 space-y-4 text-xs font-semibold text-slate-600 text-left">
              {recentActivities.map((act, i) => (
                <div key={i} className="relative space-y-0.5">
                  <div className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-accent"></div>
                  <p className="leading-tight text-slate-700 font-bold">{act.text}</p>
                  <span className="text-[9px] text-slate-400 font-medium block">{act.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Files upload checklist */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-primary text-sm">Recent Uploaded Notes</h3>
              <Link to="/portal/lecturer/resources" className="text-[10px] font-bold text-accent">
                Upload Files
              </Link>
            </div>
            <div className="space-y-3">
              {recentResources.map((f, i) => (
                <div key={i} className="flex justify-between items-center p-3 border border-slate-50 rounded-xl bg-slate-50/20 text-left">
                  <div className="min-w-0 pr-3">
                    <span className="text-[9px] font-bold text-slate-400 block">{f.course}</span>
                    <h4 className="text-[11px] font-bold text-slate-700 truncate mt-0.5" title={f.name}>{f.name}</h4>
                  </div>
                  <button 
                    onClick={() => alert(`Downloading "${f.name}" to review.`)}
                    className="p-1.5 bg-slate-50 hover:bg-accent hover:text-white rounded-lg text-slate-500 transition-colors"
                  >
                    <BookOpen size={12} />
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

export default LecturerPortal;
