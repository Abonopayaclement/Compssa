import React, { useState, useRef, useEffect } from 'react';
import { Navigate, Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  GraduationCap,
  LogOut,
  User,
  LayoutDashboard,
  Calendar,
  BookOpen,
  DollarSign,
  Users,
  Settings,
  Menu,
  X,
  Shield,
  Search,
  Bell,
  ChevronDown,
  Megaphone,
  Folder,
  FileText,
  MessageSquare,
  TrendingUp
} from 'lucide-react';
import Button from '../components/Button';

const PortalLayout = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const effectiveRole = (user && user.role === 'student' && user.is_course_rep) ? 'course_rep' : (user?.role || '');
  
  // Header Dropdowns
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  
  const profileRef = useRef(null);
  const notificationsRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  // Mock Notifications State
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'CA Grades Released',
      message: 'Your Continuous Assessment marks for CS-301 have been uploaded.',
      category: 'academic',
      time: '10 mins ago',
      read: false
    },
    {
      id: 2,
      title: 'COMPSSA General Meeting',
      message: 'All CS students are requested to attend the General Assembly this Friday.',
      category: 'events',
      time: '2 hours ago',
      read: false
    },
    {
      id: 3,
      title: 'Registration Deadline',
      message: 'HOD Notice: Second Semester course registration closes on July 5th.',
      category: 'announcements',
      time: '1 day ago',
      read: false
    },
    {
      id: 4,
      title: 'System Security Update',
      message: 'Your login password was updated successfully.',
      category: 'system',
      time: '2 days ago',
      read: true
    }
  ]);

  // If not authenticated, redirect to login page
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const handleNotificationClick = (id) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    setIsNotificationsOpen(false);
    navigate(`/portal/${effectiveRole}/settings`);
  };

  // Define sidebar navigation items based on role
  const getSidebarLinks = (role) => {
    const base = [
      { name: 'Dashboard', href: `/portal/${role}`, icon: LayoutDashboard },
    ];

    switch (role) {
      case 'student':
        return [
          { name: 'Dashboard Home', href: '/portal/student', icon: LayoutDashboard },
          { name: 'Academic Records', href: '/portal/student/academics', icon: BookOpen },
          { name: 'Course Assignments', href: '/portal/student/assignments', icon: FileText },
          { name: 'Attendance History', href: '/portal/student/attendance', icon: Calendar },
          { name: 'Announcements', href: '/portal/student/announcements', icon: Megaphone },
          { name: 'Department Events', href: '/portal/student/events', icon: Calendar },
          { name: 'Learning Resources', href: '/portal/student/resources', icon: Folder },
          { name: 'Portal Settings', href: '/portal/student/settings', icon: Settings },
        ];
      case 'course_rep':
        return [
          { name: 'Dashboard Home', href: '/portal/course_rep', icon: LayoutDashboard },
          { name: 'Class Students', href: '/portal/course_rep/students', icon: Users },
          { name: 'Lecturers & Timetable', href: '/portal/course_rep/lecturers', icon: BookOpen },
          { name: 'Attendance Manager', href: '/portal/course_rep/attendance', icon: Calendar },
          { name: 'Class Announcements', href: '/portal/course_rep/announcements', icon: Megaphone },
          // Student features
          { name: 'Academic Records', href: '/portal/student/academics', icon: BookOpen },
          { name: 'Course Assignments', href: '/portal/student/assignments', icon: FileText },
          { name: 'Attendance History', href: '/portal/student/attendance', icon: Calendar },
          { name: 'Department Events', href: '/portal/student/events', icon: Calendar },
          { name: 'Learning Resources', href: '/portal/student/resources', icon: Folder },
          { name: 'Portal Settings', href: '/portal/course_rep/settings', icon: Settings },
        ];
      case 'lecturer':
        return [
          { name: 'Dashboard Home', href: '/portal/lecturer', icon: LayoutDashboard },
          { name: 'My Courses', href: '/portal/lecturer/courses', icon: BookOpen },
          { name: 'Student Rosters', href: '/portal/lecturer/students', icon: Users },
          { name: 'Attendance Tracker', href: '/portal/lecturer/attendance', icon: Calendar },
          { name: 'Assessments Log', href: '/portal/lecturer/assessments', icon: FileText },
          { name: 'Course Assignments', href: '/portal/lecturer/assignments', icon: FileText },
          { name: 'Announcements Board', href: '/portal/lecturer/announcements', icon: Megaphone },
          { name: 'Learning Resources', href: '/portal/lecturer/resources', icon: Folder },
          { name: 'Class Q&A & Forums', href: '/portal/lecturer/communication', icon: MessageSquare },
          { name: 'Portal Settings', href: '/portal/lecturer/settings', icon: Settings },
        ];
      case 'hod':
        return [
          { name: 'Overview', href: '/portal/hod?tab=overview', icon: LayoutDashboard },
          { name: 'Student Directory', href: '/portal/hod?tab=student_dir', icon: Users },
          { name: 'Faculty & Workload', href: '/portal/hod?tab=faculty', icon: BookOpen },
          { name: 'Academic Monitoring', href: '/portal/hod?tab=academic', icon: FileText },
          { name: 'Timetable Auditor', href: '/portal/hod?tab=timetable', icon: Calendar },
          { name: 'Announcements Board', href: '/portal/hod?tab=announcements', icon: Megaphone },
          { name: 'Reports Vault', href: '/portal/hod?tab=reports', icon: Folder },
        ];
      case 'admin':
        return [
          { name: 'Dashboard', href: '/portal/admin?tab=overview', icon: LayoutDashboard },
          { name: 'User Management', href: '/portal/admin?tab=users', icon: Users },
          { name: 'Academic Config', href: '/portal/admin?tab=academic', icon: BookOpen },
          { name: 'Attendance Settings', href: '/portal/admin?tab=attendance', icon: Calendar },
          { name: 'System Settings', href: '/portal/admin?tab=system', icon: Settings },
          { name: 'Audit Logs', href: '/portal/admin?tab=audit', icon: FileText },
          { name: 'System Health', href: '/portal/admin?tab=health', icon: TrendingUp },
          { name: 'Backup & Recovery', href: '/portal/admin?tab=backup', icon: Shield },
          { name: 'File Management', href: '/portal/admin?tab=files', icon: Folder },
          { name: 'Security Settings', href: '/portal/admin?tab=security', icon: Settings }
        ];
      default:
        return base;
    }
  };

  const links = getSidebarLinks(effectiveRole);
  const isActive = (path) => {
    const currentPath = location.pathname + location.search;
    if (path.includes('?')) {
      if (path === '/portal/hod?tab=overview' && currentPath === '/portal/hod') {
        return true;
      }
      if (path === '/portal/admin?tab=overview' && currentPath === '/portal/admin') {
        return true;
      }
      return currentPath === path;
    }
    return location.pathname === path && 
      (location.pathname !== '/portal/hod' || location.search === '') &&
      (location.pathname !== '/portal/admin' || location.search === '');
  };

  // Search Submit (Mock behavior)
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = e.target.search.value;
    if (query.trim()) {
      alert(`Searching portal for "${query}"...`);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile Top Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-primary text-white flex items-center justify-between px-4 z-50 shadow-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/10 flex items-center justify-center bg-white">
            <img src="/compssa-logo.jpg" alt="COMPSSA Logo" className="w-full h-full object-cover" />
          </div>
          <span className="font-bold tracking-tight">COMPSSA Portal</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Mobile Notifications Trigger */}
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="p-2 text-slate-300 hover:text-white relative"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full"></span>
            )}
          </button>
          
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 text-slate-300 hover:text-white"
          >
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Sidebar navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 bg-primary text-slate-300 flex flex-col justify-between transition-all duration-300 ease-in-out md:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } pt-16 md:pt-0 ${isHovered ? 'w-64' : 'w-64 md:w-20'}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div>
          {/* Logo Section */}
          <div className="hidden md:flex items-center gap-3 px-6 py-6 border-b border-white/5">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/10 flex-shrink-0 flex items-center justify-center bg-white">
              <img src="/compssa-logo.jpg" alt="COMPSSA Logo" className="w-full h-full object-cover" />
            </div>
            <div className={`transition-opacity duration-200 overflow-hidden ${isHovered ? 'opacity-100 w-auto ml-3' : 'opacity-0 md:w-0 md:h-0'}`}>
              <span className="text-lg font-bold tracking-tight text-white block">COMPSSA</span>
              <span className="text-xs font-semibold uppercase tracking-wider text-accent leading-none block">Member Portal</span>
            </div>
          </div>

          {/* User Profile Summary */}
          <div className="px-5 py-6 border-b border-white/5 bg-primary-dark/30 overflow-hidden">
            <div className="flex items-center gap-3">
              {user.profile_photo ? (
                <img
                  src={user.profile_photo}
                  alt={user.name}
                  className="w-10 h-10 rounded-full object-cover border border-accent/40 flex-shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/40 flex-shrink-0 flex items-center justify-center text-accent">
                  <User size={20} />
                </div>
              )}
              <div className={`min-w-0 flex-1 transition-opacity duration-200 overflow-hidden ${isHovered ? 'opacity-100 w-auto ml-3' : 'opacity-0 md:w-0 md:h-0'}`}>
                <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Shield size={12} className="text-accent" />
                  <span className="text-xs font-medium text-slate-400 capitalize">
                    {effectiveRole === 'course_rep' ? 'Course Rep' : user.role} Portal
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="px-3 py-6 space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return link.disabled ? (
                <div
                  key={link.name}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium text-slate-500 cursor-not-allowed opacity-60 overflow-hidden"
                  title="Coming in Phase 2"
                >
                  <Icon size={18} className="flex-shrink-0" />
                  <span className={`transition-opacity duration-200 overflow-hidden whitespace-nowrap ${isHovered ? 'opacity-100 w-auto ml-3' : 'opacity-0 md:w-0 md:h-0'}`}>{link.name}</span>
                </div>
              ) : (
                <Link
                  key={link.name}
                  to={link.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium transition-all duration-200 overflow-hidden ${
                    isActive(link.href)
                      ? 'bg-accent text-white font-semibold shadow-md shadow-accent/20'
                      : 'hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon size={18} className="flex-shrink-0" />
                  <span className={`transition-opacity duration-200 overflow-hidden whitespace-nowrap ${isHovered ? 'opacity-100 w-auto ml-3' : 'opacity-0 md:w-0 md:h-0'}`}>{link.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom / Logout Action */}
        <div className="p-4 border-t border-white/5">
          <Button
            variant="ghost"
            className="w-full text-slate-400 hover:text-white hover:bg-white/5 justify-start gap-3 overflow-hidden"
            onClick={logout}
          >
            <LogOut size={18} className="flex-shrink-0" />
            <span className={`transition-opacity duration-200 overflow-hidden whitespace-nowrap ${isHovered ? 'opacity-100 w-auto' : 'opacity-0 md:w-0 md:h-0'}`}>Sign Out</span>
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-20 pt-16 md:pt-0 transition-all duration-300 ease-in-out">
        
        {/* Desktop Top Header */}
        <header className="hidden md:flex h-20 bg-white border-b border-slate-100 items-center justify-between px-8 z-30 sticky top-0 shadow-sm">
          {/* Left search */}
          <form onSubmit={handleSearchSubmit} className="w-80 relative">
            <input
              type="text"
              name="search"
              placeholder="Search announcements, learning resources..."
              className="w-full pl-10 pr-4 py-2 border border-slate-100 bg-slate-50/50 rounded-2xl text-xs font-medium text-slate-600 focus:outline-none focus:border-accent focus:bg-white transition-all duration-200"
            />
            <Search className="absolute left-3.5 top-2.5 text-slate-400" size={16} />
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-6">
            
            {/* Notifications Dropdown */}
            <div className="relative" ref={notificationsRef}>
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2 text-slate-500 hover:text-primary hover:bg-slate-50 rounded-2xl relative transition-all"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-5 h-5 bg-accent text-[10px] font-bold text-white flex items-center justify-center rounded-full border border-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-100 rounded-3xl shadow-xl z-50 overflow-hidden transform origin-top-right transition-all duration-200">
                  <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center">
                    <span className="font-bold text-xs text-primary">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[10px] font-bold text-accent hover:text-accent/80 transition-colors"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-50">
                    {notifications.length === 0 ? (
                      <p className="text-center text-xs text-slate-400 py-6">No notifications</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => handleNotificationClick(n.id)}
                          className={`p-4 hover:bg-slate-50 cursor-pointer transition-colors text-left flex gap-3 ${
                            !n.read ? 'bg-accent/5' : ''
                          }`}
                        >
                          <div className={`p-2 rounded-xl h-fit ${
                            n.category === 'academic' ? 'bg-blue-50 text-blue-600' :
                            n.category === 'events' ? 'bg-orange-50 text-orange-600' :
                            n.category === 'announcements' ? 'bg-purple-50 text-purple-600' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {n.category === 'academic' ? <BookOpen size={14} /> :
                             n.category === 'events' ? <Calendar size={14} /> :
                             n.category === 'announcements' ? <Megaphone size={14} /> :
                             <User size={14} />}
                          </div>
                          <div className="flex-1 space-y-1">
                            <p className="text-xs font-bold text-slate-700 leading-tight">{n.title}</p>
                            <p className="text-[11px] text-slate-500 leading-snug">{n.message}</p>
                            <span className="text-[9px] text-slate-400 block font-medium">{n.time}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-3 bg-slate-50/50 border-t border-slate-100 text-center">
                    <Link
                      to={`/portal/${effectiveRole}/settings`}
                      onClick={() => setIsNotificationsOpen(false)}
                      className="text-xs font-bold text-slate-500 hover:text-primary transition-colors block"
                    >
                      View All Preferences
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-3 p-1.5 hover:bg-slate-50 rounded-2xl transition-all duration-200"
              >
                {user.profile_photo ? (
                  <img
                    src={user.profile_photo}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover border border-accent/40"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center text-accent">
                    <User size={16} />
                  </div>
                )}
                <div className="text-left hidden lg:block">
                  <p className="text-xs font-bold text-slate-700 leading-tight">{user.name}</p>
                  <span className="text-[10px] text-slate-400 capitalize">
                    {effectiveRole === 'course_rep' ? 'Course Rep' : user.role}
                  </span>
                </div>
                <ChevronDown size={14} className="text-slate-400" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-3 w-56 bg-white border border-slate-100 rounded-3xl shadow-xl z-50 overflow-hidden transform origin-top-right transition-all duration-200">
                  <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                    <p className="text-xs font-bold text-slate-700">{user.name}</p>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{user.email}</p>
                  </div>
                  <div className="p-2 space-y-1">
                    <Link
                      to={`/portal/${effectiveRole}/settings`}
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-primary transition-all duration-200"
                    >
                      <User size={14} />
                      <span>My Profile</span>
                    </Link>
                    <Link
                      to={`/portal/${effectiveRole}/settings`}
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-primary transition-all duration-200"
                    >
                      <Settings size={14} />
                      <span>Account Settings</span>
                    </Link>
                  </div>
                  <div className="p-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setIsProfileOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-all duration-200"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* Mobile Notification Drawer/Overlay if Open (Fallback for mobile screens) */}
        {isNotificationsOpen && (
          <div className="md:hidden fixed inset-0 top-16 bg-white z-40 overflow-y-auto p-4 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <span className="font-bold text-sm text-primary">Notifications</span>
              <button
                onClick={() => {
                  handleMarkAllRead();
                  setIsNotificationsOpen(false);
                }}
                className="text-xs text-accent font-bold"
              >
                Mark all as read
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleNotificationClick(n.id)}
                  className={`py-3 flex gap-3 ${!n.read ? 'bg-accent/5 -mx-4 px-4' : ''}`}
                >
                  <div className="flex-1 space-y-1">
                    <p className="text-xs font-bold text-slate-700">{n.title}</p>
                    <p className="text-[11px] text-slate-500">{n.message}</p>
                    <span className="text-[9px] text-slate-400 font-medium block">{n.time}</span>
                  </div>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              className="w-full mt-4"
              onClick={() => setIsNotificationsOpen(false)}
            >
              Close Notifications
            </Button>
          </div>
        )}

        <main className="flex-grow p-6 md:p-10">
          <Outlet />
        </main>
      </div>

      {/* Backdrop for mobile sidebar */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/40 z-30 md:hidden backdrop-blur-sm"
        ></div>
      )}
    </div>
  );
};

export default PortalLayout;
