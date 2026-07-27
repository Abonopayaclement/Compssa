import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { hodService } from '../../services/hodService';
import {
  BookOpen,
  Users,
  CheckCircle,
  AlertCircle,
  User,
  Calendar,
  TrendingUp,
  Briefcase,
  RefreshCw,
  FileText,
  Clock,
  Download,
  AlertTriangle,
  Search,
  CheckCircle2,
  FileSpreadsheet,
  Pin,
  Trash2,
  Megaphone,
  X,
  Save,
  PlusCircle
} from 'lucide-react';
import Button from '../../components/Button';
import Input from '../../components/Input';

const HodPortal = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';
  
  const setActiveTab = (tab) => {
    setSearchParams({ tab });
  };

  // Data States
  const [stats, setStats] = useState({
    totalStudents: 0,
    studentsByLevel: { 'L-100': 0, 'L-200': 0, 'L-300': 0, 'L-400': 0 },
    totalLecturers: 0,
    totalCourses: 0,
    averageAttendance: 0,
    upcomingEvents: [],
    recentAnnouncements: []
  });
  const [faculty, setFaculty] = useState([]);
  const [courses, setCourses] = useState([]);
  const [cohort, setCohort] = useState([]);
  const [academicMonitoring, setAcademicMonitoring] = useState([]);
  const [timetableData, setTimetableData] = useState({
    timetable: [],
    reschedules: [],
    conflicts: []
  });
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Timetable Create Form State
  const [ttCourseCode, setTtCourseCode] = useState('');
  const [ttLecturerId, setTtLecturerId] = useState('');
  const [ttDayOfWeek, setTtDayOfWeek] = useState('Monday');
  const [ttStartTime, setTtStartTime] = useState('');
  const [ttEndTime, setTtEndTime] = useState('');
  const [ttRoom, setTtRoom] = useState('');
  const [ttDeliveryMode, setTtDeliveryMode] = useState('Face-to-Face');
  const [ttSuccess, setTtSuccess] = useState('');
  const [ttError, setTtError] = useState('');
  const [creatingTtSlot, setCreatingTtSlot] = useState(false);

  // Course Registrations State
  const [courseRegistrations, setCourseRegistrations] = useState([]);
  const [loadingRegs, setLoadingRegs] = useState(false);

  // Course Allocation Form State
  const [selectedLecturer, setSelectedLecturer] = useState('');
  const [allocCourseCode, setAllocCourseCode] = useState('');
  const [allocSuccess, setAllocSuccess] = useState('');
  const [allocError, setAllocError] = useState('');
  const [allocating, setAllocating] = useState(false);

  // Curriculum Add Course Form State
  const [newCourseCode, setNewCourseCode] = useState('');
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [courseSuccess, setCourseSuccess] = useState('');
  const [courseError, setCourseError] = useState('');
  const [creatingCourse, setCreatingCourse] = useState(false);

  // Student Cohort Filter State
  const [studentSearch, setStudentSearch] = useState('');
  const [studentLevel, setStudentLevel] = useState('');
  const [studentProgramme, setStudentProgramme] = useState('');

  // Timetable approvals states
  const [approvingReschedule, setApprovingReschedule] = useState(null);

  // Lecturer Schedule Details Modal
  const [viewingLecSchedule, setViewingLecSchedule] = useState(null);

  // System & Specialization Settings States
  const [activeSemesterSetting, setActiveSemesterSetting] = useState('1st Semester');
  const [specializationGroups, setSpecializationGroups] = useState([]);
  const [newSpecName, setNewSpecName] = useState('');
  const [newSpecDesc, setNewSpecDesc] = useState('');
  const [updatingSettings, setUpdatingSettings] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState('');
  const [settingsError, setSettingsError] = useState('');

  // Lecturer Profile Edit States
  const [editingLecturer, setEditingLecturer] = useState(null);
  const [selectedLecRank, setSelectedLecRank] = useState('');
  const [selectedLecSpec, setSelectedLecSpec] = useState('');
  const [selectedLecOffice, setSelectedLecOffice] = useState('');
  const [selectedLecContact, setSelectedLecContact] = useState('');
  const [selectedLecBio, setSelectedLecBio] = useState('');
  const [updatingLecProfile, setUpdatingLecProfile] = useState(false);
  const [lecProfileSuccess, setLecProfileSuccess] = useState('');
  const [lecProfileError, setLecProfileError] = useState('');

  // Announcements form state
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState('Department');
  const [annScheduledFor, setAnnScheduledFor] = useState('');
  const [annPinned, setAnnPinned] = useState(false);
  const [publishingAnn, setPublishingAnn] = useState(false);
  const [annSuccess, setAnnSuccess] = useState('');
  const [annError, setAnnError] = useState('');
  const [annSearchQuery, setAnnSearchQuery] = useState('');
  const [annCategoryFilter, setAnnCategoryFilter] = useState('all');

  const fetchHodData = async () => {
    try {
      setLoading(true);
      setError('');
      const results = await Promise.allSettled([
        hodService.getStats(),
        hodService.getFaculty(),
        hodService.getCurriculum(),
        hodService.getCohorts(),
        hodService.getAcademicMonitoring(),
        hodService.getTimetableAudits(),
        hodService.getAnnouncements(),
        hodService.getSettings(),
        hodService.getSpecializations()
      ]);

      if (results[0].status === 'fulfilled') setStats(results[0].value);
      if (results[1].status === 'fulfilled') {
        const fac = results[1].value;
        setFaculty(fac);
        if (fac.length > 0) {
          setSelectedLecturer(fac[0].id);
          setTtLecturerId(fac[0].id);
        }
      }
      if (results[2].status === 'fulfilled') {
        const crs = results[2].value;
        setCourses(crs);
        if (crs.length > 0) {
          setAllocCourseCode(crs[0].code);
          setTtCourseCode(crs[0].code);
        }
      }
      if (results[3].status === 'fulfilled') setCohort(results[3].value);
      if (results[4].status === 'fulfilled') setAcademicMonitoring(results[4].value);
      if (results[5].status === 'fulfilled') setTimetableData(results[5].value);
      if (results[6].status === 'fulfilled') setAnnouncements(results[6].value);
      if (results[7]?.status === 'fulfilled' && results[7]?.value) {
        setActiveSemesterSetting(results[7].value.activeSemester);
      }
      if (results[8]?.status === 'fulfilled' && results[8]?.value) {
        setSpecializationGroups(results[8].value);
      }

      const allFailed = results.every(r => r.status === 'rejected');
      if (allFailed) {
        setError('Failed to load aggregate department records. Please check database connectivity.');
      }
    } catch (err) {
      console.error('Error loading HOD portal data:', err);
      setError('An unexpected error occurred while loading HOD portal data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHodData();
  }, []);

  useEffect(() => {
    if (activeTab === 'course_regs') {
      const fetchRegs = async () => {
        try {
          setLoadingRegs(true);
          const data = await hodService.getCourseRegistrations();
          setCourseRegistrations(data);
        } catch (err) {
          console.error(err);
        } finally {
          setLoadingRegs(false);
        }
      };
      fetchRegs();
    }
  }, [activeTab]);

  const handleCreateTimetableSlot = async (e) => {
    e.preventDefault();
    setTtError('');
    setTtSuccess('');

    if (!ttCourseCode || !ttLecturerId || !ttDayOfWeek || !ttStartTime || !ttEndTime || !ttRoom) {
      setTtError('All fields are required.');
      return;
    }

    try {
      setCreatingTtSlot(true);
      await hodService.createTimetableSlot({
        courseCode: ttCourseCode,
        lecturerProfileId: ttLecturerId,
        dayOfWeek: ttDayOfWeek,
        startTime: ttStartTime,
        endTime: ttEndTime,
        room: ttRoom,
        deliveryMode: ttDeliveryMode
      });
      setTtSuccess('Timetable slot created successfully!');
      setTtStartTime('');
      setTtEndTime('');
      setTtRoom('');
      const tData = await hodService.getTimetableAudits();
      setTimetableData(tData);
    } catch (err) {
      console.error(err);
      setTtError(err.message || 'Failed to create timetable slot.');
    } finally {
      setCreatingTtSlot(false);
    }
  };

  const handleDeleteTimetableSlot = async (slotId) => {
    if (!window.confirm('Are you sure you want to delete this timetable slot?')) return;
    try {
      await hodService.deleteTimetableSlot(slotId);
      alert('Timetable slot deleted successfully!');
      const tData = await hodService.getTimetableAudits();
      setTimetableData(tData);
    } catch (err) {
      console.error(err);
      alert('Failed to delete timetable slot: ' + err.message);
    }
  };

  const handleAllocateCourse = async (e) => {
    e.preventDefault();
    setAllocError('');
    setAllocSuccess('');

    if (!selectedLecturer || !allocCourseCode) {
      setAllocError('Please select both a lecturer and a course.');
      return;
    }

    try {
      setAllocating(true);
      const msg = await hodService.allocateCourse(selectedLecturer, allocCourseCode);
      setAllocSuccess(msg);
      
      const facultyData = await hodService.getFaculty();
      setFaculty(facultyData);
    } catch (err) {
      console.error('Allocation error:', err);
      setAllocError(err.message || 'Failed to allocate course.');
    } finally {
      setAllocating(false);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setCourseError('');
    setCourseSuccess('');

    if (!newCourseCode || !newCourseTitle) {
      setCourseError('Course code and title are required.');
      return;
    }

    try {
      setCreatingCourse(true);
      const msg = await hodService.createCourse({
        code: newCourseCode.trim().toUpperCase(),
        title: newCourseTitle.trim(),
        department: 'Computer Science'
      });
      setCourseSuccess(msg);
      setNewCourseCode('');
      setNewCourseTitle('');
      
      const coursesData = await hodService.getCurriculum();
      setCourses(coursesData);
    } catch (err) {
      console.error('Create course error:', err);
      setCourseError(err.message || 'Failed to add course.');
    } finally {
      setCreatingCourse(false);
    }
  };

  const handleApproveReschedule = async (rescheduleId) => {
    try {
      setApprovingReschedule(rescheduleId);
      const msg = await hodService.approveTimetableUpdate(rescheduleId);
      alert(msg);
      
      // Update local state to reflect approval
      if (timetableData) {
        const updated = timetableData.reschedules.map(r => 
          r.id === rescheduleId ? { ...r, status: 'Approved' } : r
        );
        setTimetableData({
          ...timetableData,
          reschedules: updated
        });
      }
    } catch (err) {
      console.error('Approve reschedule error:', err);
      alert('Failed to approve timetable request: ' + err.message);
    } finally {
      setApprovingReschedule(null);
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    setAnnError('');
    setAnnSuccess('');

    if (!annTitle || !annContent) {
      setAnnError('Title and content are required.');
      return;
    }

    try {
      setPublishingAnn(true);
      const msg = await hodService.createAnnouncement({
        title: annTitle.trim(),
        content: annContent.trim(),
        category: annCategory,
        scheduled_for: annScheduledFor || null,
        pinned: annPinned
      });
      setAnnSuccess(msg);
      setAnnTitle('');
      setAnnContent('');
      setAnnScheduledFor('');
      setAnnPinned(false);
      
      const data = await hodService.getAnnouncements();
      setAnnouncements(data);
    } catch (err) {
      console.error('Publish announcement error:', err);
      setAnnError(err.message || 'Failed to publish announcement.');
    } finally {
      setPublishingAnn(false);
    }
  };

  const handleTogglePin = async (id) => {
    try {
      await hodService.togglePinAnnouncement(id);
      const data = await hodService.getAnnouncements();
      setAnnouncements(data);
    } catch (err) {
      console.error('Pin toggle error:', err);
      alert('Failed to toggle pin: ' + err.message);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;
    try {
      await hodService.deleteAnnouncement(id);
      const data = await hodService.getAnnouncements();
      setAnnouncements(data);
    } catch (err) {
      console.error('Delete announcement error:', err);
      alert('Failed to delete announcement: ' + err.message);
    }
  };

  // Export Student Directory Report as CSV
  const handleExportStudents = () => {
    if (cohort.length === 0) return;
    const headers = ['Student ID', 'Student Name', 'Email', 'Programme', 'Level', 'Status', 'Attendance Rate', 'GPA', 'Academic Standing'];
    const rows = cohort.map(s => [
      s.id,
      s.name,
      s.email,
      s.programme,
      s.level,
      s.status,
      `${s.attendanceRate}%`,
      s.gpa.toFixed(2),
      s.academicStanding
    ]);
    triggerCSVDownload(headers, rows, 'student_directory_report.csv');
  };

  // Trigger download helper
  const triggerCSVDownload = (headers, rows, filename) => {
    const csvContent = [headers, ...rows]
      .map(row => row.map(val => `"${val.toString().replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Reports from Reports Tab
  const downloadReport = (type) => {
    let headers = [];
    let rows = [];
    let filename = '';

    switch (type) {
      case 'student_attendance':
        headers = ['Student ID', 'Student Name', 'Programme', 'Level', 'Avg Attendance %'];
        rows = cohort.map(s => [s.id, s.name, s.programme, s.level, `${s.attendanceRate}%`]);
        filename = 'student_attendance_summary.csv';
        break;
      case 'lecturer_attendance':
        headers = ['Lecturer ID', 'Lecturer Name', 'Allocated Courses', 'Average Class Attendance %'];
        rows = faculty.map(l => [l.id, l.name, l.courses.map(c => c.code).join(' '), `${l.averageClassAttendance}%`]);
        filename = 'faculty_teaching_attendance.csv';
        break;
      case 'academic_performance':
        headers = ['Course Code', 'Course Title', 'Enrollment', 'Pass Rate %', 'CA Status', 'Publication Status'];
        rows = academicMonitoring.map(a => [a.code, a.title, 5, `${a.passRate}%`, a.caStatus, a.publicationStatus]);
        filename = 'academic_course_performance.csv';
        break;
      case 'course_stats':
        headers = ['Course Code', 'Total Lectures Tracked', 'Total Logged Attendance', 'Absences Recorded'];
        rows = courses.map(c => [c.code, 4, 15, 2]);
        filename = 'departmental_course_statistics.csv';
        break;
      case 'dept_summary':
        headers = ['Metric Name', 'Metric Value'];
        rows = [
          ['Total Registered Students', stats.totalStudents],
          ['Level 100 Students', stats.studentsByLevel['L-100'] || 0],
          ['Level 200 Students', stats.studentsByLevel['L-200'] || 0],
          ['Level 300 Students', stats.studentsByLevel['L-300'] || 0],
          ['Level 400 Students', stats.studentsByLevel['L-400'] || 0],
          ['Total Faculty Lecturers', stats.totalLecturers],
          ['Total Active Courses', stats.totalCourses],
          ['Department Average Attendance Rate %', `${stats.averageAttendance}%`]
        ];
        filename = 'department_operations_summary.csv';
        break;
      default:
        return;
    }
    triggerCSVDownload(headers, rows, filename);
  };

  // Filter students based on search, level, and programme selectors
  const filteredStudents = cohort.filter(st => {
    const matchesSearch = st.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
                          st.id.toLowerCase().includes(studentSearch.toLowerCase()) ||
                          st.email.toLowerCase().includes(studentSearch.toLowerCase());
    const matchesLevel = studentLevel ? st.level === studentLevel : true;
    const matchesProg = studentProgramme ? st.programme.toLowerCase().includes(studentProgramme.toLowerCase()) : true;
    return matchesSearch && matchesLevel && matchesProg;
  });

  // Filter announcements
  const filteredAnnouncements = announcements.filter(ann => {
    const matchesFilter = annCategoryFilter === 'all' || ann.category.toLowerCase() === annCategoryFilter.toLowerCase();
    const matchesSearch = ann.title.toLowerCase().includes(annSearchQuery.toLowerCase()) || 
                          ann.content.toLowerCase().includes(annSearchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h1 className="text-3xl font-extrabold tracking-tight text-primary">Department Oversight Panel</h1>
          <p className="text-slate-500 text-sm">
            Welcome back, <span className="font-semibold text-primary">{user?.name || 'HOD'}</span>. Review staff workloads, approve timetables, and audit academic metrics.
          </p>
        </div>
        {user?.profile_photo && (
          <img 
            src={user.profile_photo} 
            alt={user?.name || 'HOD'} 
            className="w-20 h-20 rounded-2xl object-cover border border-accent shadow-sm"
          />
        )}
      </div>

      {/* Tabs Selector Bar */}
      <div className="bg-white border border-slate-100 p-2 rounded-2xl flex flex-wrap gap-1 shadow-sm">
        {[
          { id: 'overview', name: 'Overview' },
          { id: 'student_dir', name: 'Student Directory' },
          { id: 'course_regs', name: 'Course Registrations' },
          { id: 'faculty', name: 'Faculty & Workload' },
          { id: 'academic', name: 'Academic Monitoring' },
          { id: 'timetable', name: 'Timetable Auditor' },
          { id: 'announcements', name: 'Announcements Board' },
          { id: 'reports', name: 'Reports Vault' },
          { id: 'settings', name: 'Platform Settings' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === tab.id ? 'bg-primary text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            {tab.name}
          </button>
        ))}
        <button
          onClick={fetchHodData}
          className="ml-auto p-2.5 text-slate-400 hover:text-primary rounded-xl hover:bg-slate-50"
          title="Refresh Data"
        >
          <RefreshCw size={14} />
        </button>
      </div>

      {/* Loading indicator */}
      {loading && (
        <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl shadow-sm">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto"></div>
          <p className="text-xs text-slate-400 font-semibold mt-3">Fetching aggregate department records...</p>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
          <div className="flex items-center gap-3">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <Button onClick={fetchHodData} variant="ghost" size="sm" className="text-red-600 font-bold hover:bg-red-100 flex items-center gap-1.5">
            <RefreshCw size={12} />
            <span>Retry</span>
          </Button>
        </div>
      )}

      {!loading && stats && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              {/* Pending Staff Approvals Alert Banner */}
              {faculty.some(f => f.status === 'Inactive') && (
                <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 text-left space-y-4 shadow-sm animate-fadeIn">
                  <div className="flex items-center gap-3 text-amber-800">
                    <AlertTriangle size={20} className="text-amber-600 animate-pulse" />
                    <div>
                      <h4 className="font-extrabold text-sm">Pending Faculty Registrations</h4>
                      <p className="text-xs text-amber-600 mt-0.5">The following lecturers are waiting for your approval to activate their accounts.</p>
                    </div>
                  </div>
                  <div className="divide-y divide-amber-100/50 bg-white rounded-2xl border border-amber-100 p-4 space-y-3">
                    {faculty.filter(f => f.status === 'Inactive').map(lec => (
                      <div key={lec.id} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-amber-100/80 text-amber-800 flex items-center justify-center font-bold text-sm">
                            {lec.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-primary text-xs block leading-tight">{lec.name}</span>
                            <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">{lec.email} (ID: {lec.id})</span>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            try {
                              await hodService.updateUserStatus(lec.id, 'Active');
                              setFaculty(faculty.map(f => f.id === lec.id ? { ...f, status: 'Active' } : f));
                            } catch (err) {
                              alert(err.message || 'Failed to approve lecturer.');
                            }
                          }}
                          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] rounded-xl transition-all shadow-md hover:shadow-lg self-start sm:self-auto"
                        >
                          Approve Staff Account
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Stats Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4 text-left">
                  <div className="p-3 bg-accent/10 rounded-xl text-accent">
                    <Users size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Students</span>
                    <span className="text-lg font-black text-primary">{stats.totalStudents}</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4 text-left">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                    <Briefcase size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Faculty Lecturers</span>
                    <span className="text-lg font-black text-primary">{stats.totalLecturers}</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4 text-left">
                  <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Curriculum Courses</span>
                    <span className="text-lg font-black text-primary">{stats.totalCourses}</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4 text-left">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                    <TrendingUp size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Attendance Rate</span>
                    <span className="text-lg font-black text-primary">{stats.averageAttendance}%</span>
                  </div>
                </div>
              </div>

              {/* Overview Details Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Level Distribution and Charts */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Students by Level Card */}
                  <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm text-left space-y-4">
                    <h3 className="font-bold text-primary text-base">Students Cohort Breakdown</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {Object.entries(stats.studentsByLevel).map(([lvl, val]) => (
                        <div key={lvl} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">{lvl}</span>
                          <span className="text-lg font-black text-primary block mt-1">{val}</span>
                          <span className="text-[9px] text-slate-400 block font-medium">registered</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Attendance Performance CSS Chart */}
                  <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm text-left space-y-4">
                    <h3 className="font-bold text-primary text-base">Departmental Performance Indexes</h3>
                    <div className="h-48 flex justify-around items-end pt-4 border-l border-b border-slate-100 pl-4 relative">
                      {[
                        { name: 'Cohort Attendance', val: stats.averageAttendance, color: 'bg-accent' },
                        { name: 'GPA Average Rate', val: 76, color: 'bg-blue-600' },
                        { name: 'COMPSSA Welfare Verified', val: 78, color: 'bg-purple-600' }
                      ].map((item, idx) => (
                        <div key={idx} className="flex flex-col items-center w-24 group relative">
                          <span className="text-[10px] font-bold text-slate-600 mb-2">{item.val}%</span>
                          <div className={`w-12 rounded-t-xl transition-all duration-500 group-hover:opacity-90 ${item.color}`} style={{ height: `${item.val * 1.3}px` }}></div>
                          <span className="text-[10px] font-bold text-slate-400 mt-2 truncate w-full text-center">{item.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Columns: Announcements and Events */}
                <div className="space-y-6 text-left">
                  {/* Department Calendar */}
                  <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                    <h3 className="font-bold text-primary text-sm flex items-center gap-1.5">
                      <Calendar size={16} className="text-accent" />
                      <span>Upcoming Academic Events</span>
                    </h3>
                    <div className="space-y-3">
                      {stats.upcomingEvents.map((evt) => (
                        <div key={evt.id} className="p-3 border border-slate-50 bg-slate-50/20 rounded-xl space-y-1.5">
                          <div className="flex justify-between items-center">
                            <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 text-[8px] font-black uppercase">
                              {evt.category}
                            </span>
                            <span className="text-[9px] text-slate-400 font-semibold">{evt.event_date}</span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-700 leading-snug">{evt.title}</h4>
                          <span className="text-[9px] text-slate-400 font-medium block">Venue: {evt.location} at {evt.event_time}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bulletins feed */}
                  <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                    <h3 className="font-bold text-primary text-sm">Bulletins & Feeds</h3>
                    <div className="space-y-3">
                      {announcements.slice(0, 3).map((ann) => (
                        <div key={ann.id} className="p-3 border border-slate-50 bg-slate-50/20 rounded-xl text-left space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-[8px] font-black uppercase text-slate-400 block">{ann.category}</span>
                            {ann.pinned ? <Pin size={10} className="text-amber-500 fill-current" /> : null}
                          </div>
                          <h4 className="text-xs font-bold text-slate-700 leading-snug">{ann.title}</h4>
                          <span className="text-[8px] text-slate-400 font-semibold block pt-1">
                            {new Date(ann.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: STUDENT DIRECTORY */}
          {activeTab === 'student_dir' && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6 text-left">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                  <h3 className="font-bold text-primary text-base">Student Directory</h3>
                  <p className="text-slate-400 text-xs">Search student rosters and download reports. Grade modifications are restricted.</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  {/* Student Search */}
                  <div className="relative w-64">
                    <input
                      type="text"
                      placeholder="Search by name or index ID..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 border border-slate-200 bg-slate-50/50 rounded-xl text-xs font-semibold text-slate-600 focus:outline-none"
                    />
                    <Search className="absolute left-3 top-2.5 text-slate-400" size={12} />
                  </div>

                  {/* Level Filter */}
                  <select
                    value={studentLevel}
                    onChange={(e) => setStudentLevel(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 bg-slate-50/50 rounded-xl text-xs font-semibold text-slate-600 focus:outline-none cursor-pointer"
                  >
                    <option value="">All Levels</option>
                    <option value="L-100">Level 100</option>
                    <option value="L-200">Level 200</option>
                    <option value="L-300">Level 300</option>
                    <option value="L-400">Level 400</option>
                  </select>

                  {/* Programme Filter */}
                  <select
                    value={studentProgramme}
                    onChange={(e) => setStudentProgramme(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 bg-slate-50/50 rounded-xl text-xs font-semibold text-slate-600 focus:outline-none cursor-pointer"
                  >
                    <option value="">All Programmes</option>
                    <option value="BSc">BSc. Computer Science</option>
                    <option value="Diploma">Diploma Computer Science</option>
                  </select>

                  <Button
                    onClick={handleExportStudents}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-1.5 font-bold text-slate-600 border-slate-200"
                    disabled={filteredStudents.length === 0}
                  >
                    <Download size={13} />
                    <span>Export Directory</span>
                  </Button>
                </div>
              </div>

              {filteredStudents.length === 0 ? (
                <div className="text-center py-12 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  <Users className="text-slate-300 mx-auto" size={30} />
                  <p className="text-xs text-slate-500 font-bold mt-2">No students matched search criteria</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                        <th className="pb-3 font-semibold">Student Name</th>
                        <th className="pb-3 font-semibold">Index Number</th>
                        <th className="pb-3 font-semibold">Programme</th>
                        <th className="pb-3 font-semibold">Level</th>
                        <th className="pb-3 font-semibold text-center">Avg. Attendance</th>
                        <th className="pb-3 font-semibold text-center">GPA</th>
                        <th className="pb-3 font-semibold text-center">Status</th>
                        <th className="pb-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {filteredStudents.map((st) => (
                        <tr key={st.id} className="text-xs text-slate-700 hover:bg-slate-50/20 transition-all">
                          <td className="py-4 pr-3">
                            <div className="flex items-center gap-3">
                              {st.profile_photo ? (
                                <img
                                  src={st.profile_photo}
                                  alt={st.name}
                                  className="w-8 h-8 rounded-full object-cover border border-slate-100 shadow-sm"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-100">
                                  <User size={12} />
                                </div>
                              )}
                              <span className="font-bold text-primary block leading-tight">{st.name}</span>
                            </div>
                          </td>
                          <td className="py-4 pr-3 font-mono font-bold text-slate-600">{st.id}</td>
                          <td className="py-4 pr-3 font-semibold text-slate-500">{st.programme}</td>
                          <td className="py-4 pr-3 font-bold text-slate-500">{st.level}</td>
                          <td className="py-4 pr-3 text-center">
                            <span className={`inline-flex px-2 py-0.5 rounded-lg text-[10px] font-black border ${
                              st.attendanceRate >= 80 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                              st.attendanceRate >= 50 ? 'bg-orange-50 text-orange-600 border-orange-100' :
                              'bg-red-50 text-red-600 border-red-100'
                            }`}>
                              {st.attendanceRate}%
                            </span>
                          </td>
                          <td className="py-4 pr-3 text-center font-bold text-slate-700">{st.gpa.toFixed(2)}</td>
                          <td className="py-4 pr-3 text-center">
                            <span className={`inline-flex px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                              st.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                              st.status === 'Inactive' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                              'bg-red-50 text-red-600 border-red-100'
                            }`}>
                              {st.status}
                            </span>
                          </td>
                          <td className="py-4 pr-3 text-right flex items-center justify-end gap-1.5">
                            {st.status === 'Active' ? (
                              <button
                                onClick={async () => {
                                  try {
                                    await hodService.updateUserStatus(st.id, 'Suspended');
                                    setCohort(cohort.map(c => c.id === st.id ? { ...c, status: 'Suspended' } : c));
                                  } catch (err) {
                                    alert(err.message || 'Failed to suspend student.');
                                  }
                                }}
                                className="px-2 py-1 bg-red-600 text-white font-bold text-[9px] rounded-lg hover:bg-red-700 transition-colors"
                              >
                                Suspend
                              </button>
                            ) : (
                              <button
                                onClick={async () => {
                                  try {
                                    await hodService.updateUserStatus(st.id, 'Active');
                                    setCohort(cohort.map(c => c.id === st.id ? { ...c, status: 'Active' } : c));
                                  } catch (err) {
                                    alert(err.message || 'Failed to reactivate student.');
                                  }
                                }}
                                className="px-2 py-1 bg-emerald-600 text-white font-bold text-[9px] rounded-lg hover:bg-emerald-700 transition-colors"
                              >
                                Activate
                              </button>
                            )}
                            <button
                              onClick={async () => {
                                if (st.id === '00524354003443') {
                                  alert('Deletion of this primary student account is restricted.');
                                  return;
                                }
                                if (!window.confirm(`Are you sure you want to delete student ${st.name}?`)) return;
                                try {
                                  await hodService.deleteUserAccount(st.id);
                                  setCohort(cohort.filter(c => c.id !== st.id));
                                } catch (err) {
                                  alert(err.message || 'Failed to delete student.');
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                              title="Delete Student"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 2.5: COURSE REGISTRATIONS */}
          {activeTab === 'course_regs' && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6 text-left animate-fadeIn">
              <div>
                <h3 className="font-bold text-primary text-base">Course Registration Roster</h3>
                <p className="text-slate-400 text-xs mt-0.5">View students registered for each course in the department.</p>
              </div>

              {loadingRegs ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent mx-auto"></div>
                  <p className="text-xs text-slate-400 font-semibold mt-2">Loading registrations...</p>
                </div>
              ) : courseRegistrations.length === 0 ? (
                <div className="text-center py-12 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-xs text-slate-500 font-bold">No registered courses found</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {courseRegistrations.map((course) => (
                    <div key={course.code} className="border border-slate-100 rounded-2xl p-5 bg-slate-50/50">
                      <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                        <div>
                          <span className="text-[10px] font-black text-accent uppercase">{course.code}</span>
                          <h4 className="text-sm font-bold text-primary leading-tight">{course.title}</h4>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-xl text-[10px] font-black uppercase bg-accent/15 text-accent">
                          {course.students.length} Registered {course.students.length === 1 ? 'Student' : 'Students'}
                        </span>
                      </div>

                      {course.students.length === 0 ? (
                        <p className="text-xs text-slate-400 italic mt-4">No students registered for this course yet.</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                          {course.students.map((student) => (
                            <div key={student.id} className="p-3 bg-white border border-slate-100 rounded-xl flex items-center gap-2.5">
                              <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-100">
                                <User size={10} />
                              </div>
                              <div>
                                <span className="block text-xs font-bold text-slate-700 leading-tight">{student.name}</span>
                                <span className="block text-[9px] text-slate-400 font-mono font-bold mt-0.5">{student.id}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: FACULTY & WORKLOAD */}
          {activeTab === 'faculty' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn">
              {/* Lecturer list */}
              <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6 text-left">
                <div className="space-y-1">
                  <h3 className="font-bold text-primary text-base">Faculty Workload Registry</h3>
                  <p className="text-xs text-slate-400">Audit staff workload credits, average class presence, and ratings.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                        <th className="pb-3 font-semibold">Lecturer Name</th>
                        <th className="pb-3 font-semibold text-center">Status</th>
                        <th className="pb-3 font-semibold text-center">Credit Hours</th>
                        <th className="pb-3 font-semibold">Assigned Syllabus</th>
                        <th className="pb-3 font-semibold text-center">Avg Presence Class</th>
                        <th className="pb-3 font-semibold text-center">Performance</th>
                        <th className="pb-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {faculty.map((lec) => (
                        <tr key={lec.id} className="text-xs text-slate-700">
                          <td className="py-4 pr-3">
                            <div className="flex items-center gap-3">
                              {lec.profile_photo ? (
                                <img
                                  src={lec.profile_photo}
                                  alt={lec.name}
                                  className="w-8 h-8 rounded-full object-cover border border-slate-100 shadow-sm"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-100">
                                  <User size={14} />
                                </div>
                              )}
                              <div>
                                <span className="font-bold text-primary block leading-tight">{lec.name}</span>
                                <span className="text-[10px] text-slate-400 font-medium block mt-0.5">{lec.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 pr-3 text-center">
                            <span className={`inline-flex px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                              lec.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                              lec.status === 'Inactive' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                              'bg-red-50 text-red-600 border-red-100'
                            }`}>
                              {lec.status}
                            </span>
                          </td>
                          <td className="py-4 pr-3 text-center font-bold text-slate-700">{lec.workloadCredits} Hrs</td>
                          <td className="py-4 pr-3">
                            {lec.courses.length === 0 ? (
                              <span className="text-slate-400 font-medium italic">Unallocated</span>
                            ) : (
                              <div className="flex flex-wrap gap-1 font-semibold">
                                {lec.courses.map((c) => (
                                  <span key={c.code} className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-600 text-[9px] font-black border border-blue-100" title={c.title}>
                                    {c.code}
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="py-4 pr-3 text-center font-bold text-slate-600">{lec.averageClassAttendance}%</td>
                          <td className="py-4 pr-3 text-center">
                            <span className="inline-flex px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 font-bold border border-emerald-100">
                              ★ {lec.performanceRating}
                            </span>
                          </td>
                           <td className="py-4 pr-3 text-right flex items-center justify-end gap-1.5 flex-wrap">
                            <Button 
                              onClick={() => {
                                setEditingLecturer(lec);
                                setSelectedLecRank(lec.rank || 'Lecturer');
                                setSelectedLecSpec(lec.specialization || 'Programming & Software Engineering');
                                setSelectedLecOffice(lec.officeLocation || '');
                                setSelectedLecContact(lec.officeContact || '');
                                setSelectedLecBio(lec.bio || '');
                                setLecProfileError('');
                                setLecProfileSuccess('');
                              }} 
                              variant="outline" 
                              size="xs"
                              className="font-bold text-slate-500 hover:text-primary h-7"
                            >
                              Edit Profile
                            </Button>
                            <Button 
                              onClick={() => setViewingLecSchedule(lec)} 
                              variant="outline" 
                              size="xs"
                              className="font-bold text-slate-500 hover:text-primary h-7"
                            >
                              Schedule
                            </Button>
                            {lec.status === 'Inactive' && (
                              <button
                                onClick={async () => {
                                  try {
                                    await hodService.updateUserStatus(lec.id, 'Active');
                                    setFaculty(faculty.map(f => f.id === lec.id ? { ...f, status: 'Active' } : f));
                                  } catch (err) {
                                    alert(err.message || 'Failed to approve lecturer.');
                                  }
                                }}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[9px] rounded-lg transition-colors h-7"
                              >
                                Approve
                              </button>
                            )}
                            {lec.status === 'Active' && (
                              <button
                                onClick={async () => {
                                  try {
                                    await hodService.updateUserStatus(lec.id, 'Suspended');
                                    setFaculty(faculty.map(f => f.id === lec.id ? { ...f, status: 'Suspended' } : f));
                                  } catch (err) {
                                    alert(err.message || 'Failed to suspend lecturer.');
                                  }
                                }}
                                className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white font-bold text-[9px] rounded-lg transition-colors h-7"
                              >
                                Suspend
                              </button>
                            )}
                            {lec.status === 'Suspended' && (
                              <button
                                onClick={async () => {
                                  try {
                                    await hodService.updateUserStatus(lec.id, 'Active');
                                    setFaculty(faculty.map(f => f.id === lec.id ? { ...f, status: 'Active' } : f));
                                  } catch (err) {
                                    alert(err.message || 'Failed to reactivate lecturer.');
                                  }
                                }}
                                className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[9px] rounded-lg transition-colors h-7"
                              >
                                Reactivate
                              </button>
                            )}
                            <button
                              onClick={async () => {
                                if (!window.confirm(`Are you sure you want to delete lecturer ${lec.name}? This will remove all their course assignments.`)) return;
                                try {
                                  await hodService.deleteUserAccount(lec.id);
                                  setFaculty(faculty.filter(f => f.id !== lec.id));
                                } catch (err) {
                                  alert(err.message || 'Failed to delete lecturer.');
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                              title="Delete Lecturer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Allocations Form */}
              <div className="lg:col-span-1 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm text-left space-y-6">
                <div className="space-y-1">
                  <h3 className="font-bold text-primary text-base">Allocate Course</h3>
                  <p className="text-xs text-slate-400">Assign a course syllabus code to a faculty lecturer.</p>
                </div>

                {allocError && (
                  <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
                    <AlertCircle className="flex-shrink-0" size={18} />
                    <span>{allocError}</span>
                  </div>
                )}

                {allocSuccess && (
                  <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs font-bold">
                    <CheckCircle className="flex-shrink-0 text-emerald-600" size={18} />
                    <span>{allocSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleAllocateCourse} className="space-y-4">
                  <div>
                    <label className="block text-slate-500 text-[10px] font-bold uppercase mb-1">Select Lecturer</label>
                    <select
                      value={selectedLecturer}
                      onChange={(e) => setSelectedLecturer(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-2xl text-xs font-semibold text-slate-600 focus:outline-none cursor-pointer"
                      required
                    >
                      {faculty.map((lec) => (
                        <option key={lec.id} value={lec.id}>
                          {lec.name} ({lec.id})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 text-[10px] font-bold uppercase mb-1">Select Course</label>
                    <select
                      value={allocCourseCode}
                      onChange={(e) => setAllocCourseCode(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-2xl text-xs font-semibold text-slate-600 focus:outline-none cursor-pointer"
                      required
                    >
                      {courses.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code} - {c.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    className="w-full flex justify-center py-2.5 text-xs font-bold"
                    disabled={allocating || faculty.length === 0 || courses.length === 0}
                  >
                    {allocating ? 'Allocating...' : 'Authorize Allocation'}
                  </Button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 4: ACADEMIC MONITORING */}
          {activeTab === 'academic' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Syllabus course list with Pass/Fail statistics */}
              <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6 text-left">
                <div className="space-y-1">
                  <h3 className="font-bold text-primary text-base">Course Syllabi Performance</h3>
                  <p className="text-xs text-slate-400">Track syllabus pass rates, CA uploading updates, and final publications status.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                        <th className="pb-3 font-semibold">Course Code</th>
                        <th className="pb-3 font-semibold">Pass / Fail Index</th>
                        <th className="pb-3 font-semibold text-center">CA Status</th>
                        <th className="pb-3 font-semibold text-right">Result Publication</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {academicMonitoring.map((ac) => (
                        <tr key={ac.code} className="text-xs text-slate-700">
                          <td className="py-4 pr-3">
                            <span className="font-bold text-primary">{ac.code}</span>
                            <span className="block text-[10px] text-slate-500 font-semibold truncate max-w-[180px]">{ac.title}</span>
                          </td>
                          <td className="py-4 pr-3">
                            <div className="space-y-1 w-44">
                              <div className="flex justify-between items-center text-[9px] font-bold text-slate-500">
                                <span className="text-emerald-600">{ac.passRate}% Pass</span>
                                <span className="text-red-500">{ac.failRate}% Fail</span>
                              </div>
                              <div className="w-full bg-red-200 h-1.5 rounded-full overflow-hidden flex">
                                <div className="bg-emerald-500 h-full" style={{ width: `${ac.passRate}%` }}></div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 pr-3 text-center">
                            <span className={`inline-flex px-2 py-0.5 rounded-lg text-[9px] font-bold border ${
                              ac.caStatus === 'Uploaded' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-orange-50 text-orange-600 border-orange-100'
                            }`}>
                              {ac.caStatus}
                            </span>
                          </td>
                          <td className="py-4 pr-3 text-right">
                            <span className={`inline-flex px-2 py-0.5 rounded-lg text-[9px] font-bold ${
                              ac.publicationStatus === 'Published' ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-slate-100 text-slate-500 border border-slate-200'
                            }`}>
                              {ac.publicationStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add Course Form */}
              <div className="lg:col-span-1 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm text-left space-y-6">
                <div className="space-y-1">
                  <h3 className="font-bold text-primary text-base">Add New Course</h3>
                  <p className="text-xs text-slate-400">Introduce a new course code registry to the departmental curriculum.</p>
                </div>

                {courseError && (
                  <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
                    <AlertCircle className="flex-shrink-0" size={18} />
                    <span>{courseError}</span>
                  </div>
                )}

                {courseSuccess && (
                  <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs font-bold">
                    <CheckCircle className="flex-shrink-0 text-emerald-600" size={18} />
                    <span>{courseSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleCreateCourse} className="space-y-4">
                  <Input
                    label="Course Code"
                    type="text"
                    placeholder="e.g. CS-309"
                    value={newCourseCode}
                    onChange={(e) => setNewCourseCode(e.target.value)}
                    required
                  />

                  <Input
                    label="Course Title"
                    type="text"
                    placeholder="e.g. Artificial Intelligence"
                    value={newCourseTitle}
                    onChange={(e) => setNewCourseTitle(e.target.value)}
                    required
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    className="w-full flex justify-center py-2.5 text-xs font-bold"
                    disabled={creatingCourse}
                  >
                    {creatingCourse ? 'Creating...' : 'Register Course'}
                  </Button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 5: TIMETABLE AUDITOR */}
          {activeTab === 'timetable' && timetableData && (
            <div className="space-y-8 text-left animate-fadeIn">
              {/* Conflicts Alerts Monitor */}
              {timetableData.conflicts.length > 0 && (
                <div className="p-4 bg-orange-50 border border-orange-100 rounded-2xl flex gap-3 text-orange-800 text-xs font-semibold">
                  <AlertTriangle className="text-orange-600 flex-shrink-0 mt-0.5" size={18} />
                  <div className="space-y-1">
                    <p className="font-bold">Schedule Conflict Alerts Detected</p>
                    {timetableData.conflicts.map((c) => (
                      <p key={c.id} className="text-[11px] text-orange-700 leading-snug">{c.message}</p>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Department schedule list grouped by Days */}
                <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
                  <div className="space-y-1">
                    <h3 className="font-bold text-primary text-base">Department Lecture Timetable</h3>
                    <p className="text-xs text-slate-400">Weekly schedule of computer science courses, time intervals, and venue bookings.</p>
                  </div>

                  <div className="space-y-6">
                    {daysOfWeek.map(day => {
                      const slotsForDay = timetableData.timetable.filter(t => t.day_of_week === day);
                      return (
                        <div key={day} className="bg-slate-50/50 border border-slate-100 p-5 rounded-2xl">
                          <h4 className="font-bold text-primary text-xs uppercase tracking-wider mb-3 pb-1.5 border-b border-slate-200/60 flex justify-between items-center">
                            <span>{day}</span>
                            <span className="bg-slate-200 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              {slotsForDay.length} {slotsForDay.length === 1 ? 'class' : 'classes'}
                            </span>
                          </h4>
                          {slotsForDay.length === 0 ? (
                            <p className="text-[11px] text-slate-400 italic">No lectures scheduled for this day.</p>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {slotsForDay.map(slot => (
                                <div key={slot.id} className="bg-white p-4 border border-slate-100 rounded-xl space-y-2 relative shadow-sm hover:shadow transition-shadow group/slot">
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-black text-accent uppercase">{slot.course_code}</span>
                                        <span className="text-[8px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                          {slot.deliveryMode || 'Face-to-Face'}
                                        </span>
                                        {slot.lecturer_status && (
                                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border ${
                                            slot.lecturer_status === 'Present' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                            slot.lecturer_status === 'Absent' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                            'bg-orange-50 text-orange-600 border-orange-100'
                                          }`}>
                                            Lecturer: {slot.lecturer_status}
                                          </span>
                                        )}
                                      </div>
                                      <h5 className="text-xs font-bold text-slate-700 leading-snug">{slot.course_title}</h5>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                      <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-lg whitespace-nowrap">
                                        {slot.start_time} - {slot.end_time}
                                      </span>
                                      <button 
                                        onClick={() => handleDeleteTimetableSlot(slot.id)}
                                        className="text-slate-300 hover:text-red-500 opacity-0 group-hover/slot:opacity-100 transition-opacity p-1"
                                        title="Delete timetable slot"
                                      >
                                        <Trash2 size={12} />
                                      </button>
                                    </div>
                                  </div>
                                  <div className="flex justify-between items-center text-[10px] font-semibold text-slate-500 pt-1.5 border-t border-slate-50">
                                    <span>Venue: <strong className="text-slate-700">{slot.venue}</strong></span>
                                    <span>Lecturer: <strong className="text-slate-700">{slot.lecturer_name}</strong></span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Timetable Controls & Rescheduling requests log */}
                <div className="lg:col-span-1 space-y-6">
                  {/* Create Timetable Slot form */}
                  <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-6">
                    <div className="space-y-1">
                      <h3 className="font-bold text-primary text-base">Schedule New Class</h3>
                      <p className="text-xs text-slate-400">Map a course lecture period directly to a lecturer and venue.</p>
                    </div>

                    {ttError && (
                      <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
                        <AlertCircle className="flex-shrink-0" size={18} />
                        <span>{ttError}</span>
                      </div>
                    )}

                    {ttSuccess && (
                      <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs font-bold">
                        <CheckCircle2 className="flex-shrink-0 text-emerald-600" size={18} />
                        <span>{ttSuccess}</span>
                      </div>
                    )}

                    <form onSubmit={handleCreateTimetableSlot} className="space-y-4">
                      <div>
                        <label className="block text-slate-500 text-[10px] font-bold uppercase mb-1">Course</label>
                        <select
                          value={ttCourseCode}
                          onChange={(e) => setTtCourseCode(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-500 focus:outline-none cursor-pointer"
                          required
                        >
                          {courses.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.code} - {c.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-500 text-[10px] font-bold uppercase mb-1">Lecturer</label>
                        <select
                          value={ttLecturerId}
                          onChange={(e) => setTtLecturerId(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-500 focus:outline-none cursor-pointer"
                          required
                        >
                          {faculty.map((lec) => (
                            <option key={lec.id} value={lec.id}>
                              {lec.name} ({lec.id})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-500 text-[10px] font-bold uppercase mb-1">Day</label>
                          <select
                            value={ttDayOfWeek}
                            onChange={(e) => setTtDayOfWeek(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-500 focus:outline-none cursor-pointer"
                            required
                          >
                            {daysOfWeek.map(d => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-slate-500 text-[10px] font-bold uppercase mb-1">Mode</label>
                          <select
                            value={ttDeliveryMode}
                            onChange={(e) => setTtDeliveryMode(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-500 focus:outline-none cursor-pointer"
                            required
                          >
                            <option value="Face-to-Face">Face-to-Face</option>
                            <option value="Virtual">Virtual</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          label="Start Time"
                          type="text"
                          placeholder="e.g. 10:00 AM"
                          value={ttStartTime}
                          onChange={(e) => setTtStartTime(e.target.value)}
                          required
                        />

                        <Input
                          label="End Time"
                          type="text"
                          placeholder="e.g. 12:00 PM"
                          value={ttEndTime}
                          onChange={(e) => setTtEndTime(e.target.value)}
                          required
                        />
                      </div>

                      <Input
                        label="Venue / Link"
                        placeholder="e.g. ICT Lab B"
                        value={ttRoom}
                        onChange={(e) => setTtRoom(e.target.value)}
                        required
                      />

                      <Button
                        type="submit"
                        variant="primary"
                        className="w-full flex justify-center py-2.5 text-xs font-bold"
                        disabled={creatingTtSlot || faculty.length === 0 || courses.length === 0}
                      >
                        {creatingTtSlot ? 'Creating...' : 'Schedule Class'}
                      </Button>
                    </form>
                  </div>

                  {/* Rescheduling requests log */}
                  <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-6">
                    <div className="space-y-1">
                      <h3 className="font-bold text-primary text-base">Rescheduling Requests</h3>
                      <p className="text-xs text-slate-400">Approve or reject lecturer-submitted timetable reschedules.</p>
                    </div>

                    {timetableData.reschedules.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-6">No pending reschedule requests.</p>
                    ) : (
                      <div className="space-y-4">
                        {timetableData.reschedules.map((r) => (
                          <div key={r.id} className="p-4 border border-slate-100 bg-slate-50/50 rounded-2xl space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-primary text-xs">{r.course_code}</span>
                              <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold border ${
                                r.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-orange-50 text-orange-600 border-orange-100'
                              }`}>
                                {r.status}
                              </span>
                            </div>

                            <div className="space-y-1 text-slate-500 text-[10px] font-semibold leading-relaxed">
                              <p>Lecturer: <span className="text-slate-800">{r.lecturer_name}</span></p>
                              <p>Original: <span className="text-slate-700">{r.original_day} at {r.original_time}</span></p>
                              <p>Requested: <span className="text-slate-800">{r.requested_day} at {r.requested_time}</span></p>
                              <p>Venue: <span className="text-slate-800">{r.venue}</span></p>
                            </div>

                            {r.status === 'Pending Approval' && (
                              <div className="pt-2">
                                <Button
                                  onClick={() => handleApproveReschedule(r.id)}
                                  variant="primary"
                                  size="sm"
                                  className="w-full flex justify-center py-1.5 text-[10px] font-bold"
                                  disabled={approvingReschedule === r.id}
                                >
                                  {approvingReschedule === r.id ? 'Approving...' : 'Approve Reschedule'}
                                </Button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: ANNOUNCEMENTS BOARD */}
          {activeTab === 'announcements' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn text-left">
              {/* Left Column: Feed List & Filters */}
              <div className="lg:col-span-2 space-y-6">
                {/* Search & Categories Bar */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-white p-5 border border-slate-100 rounded-3xl shadow-sm">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search bulletins..."
                      value={annSearchQuery}
                      onChange={(e) => setAnnSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent focus:bg-white text-slate-600 font-semibold"
                    />
                    <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
                  </div>

                  <div className="flex justify-end gap-2 flex-wrap">
                    {['all', 'Department', 'Course Notices', 'COMPSSA', 'Urgent'].map(cat => (
                      <button
                        key={cat}
                        onClick={() => setAnnCategoryFilter(cat)}
                        className={`py-1.5 px-3 text-[10px] font-black rounded-xl border transition-all ${
                          annCategoryFilter === cat
                            ? 'bg-accent border-accent text-white shadow-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        {cat === 'all' ? 'All Alerts' : cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Feed Cards */}
                <div className="space-y-4">
                  {filteredAnnouncements.length === 0 ? (
                    <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl">
                      <Megaphone className="mx-auto text-slate-300 mb-4" size={48} />
                      <h3 className="font-bold text-slate-700 text-base">No announcements found</h3>
                      <p className="text-slate-400 text-xs mt-1">Try changing filters or publish a new alert.</p>
                    </div>
                  ) : (
                    filteredAnnouncements.map((ann) => (
                      <div
                        key={ann.id}
                        className={`bg-white border p-6 rounded-3xl shadow-sm transition-all hover:shadow-md border-slate-100 relative ${
                          ann.pinned ? 'border-l-4 border-l-amber-500 bg-amber-50/5' : 'border-l-4 border-l-primary'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-50">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-xl text-[10px] font-black uppercase tracking-wider bg-accent/15 text-accent">
                              {ann.category}
                            </span>
                            {ann.pinned ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-700">
                                <Pin size={10} className="fill-current" />
                                <span>Pinned</span>
                              </span>
                            ) : null}
                            {ann.scheduled_for && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-600">
                                <Clock size={10} />
                                <span>Scheduled: {new Date(ann.scheduled_for).toLocaleString()}</span>
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                            <span>{new Date(ann.created_at).toLocaleDateString()} at {new Date(ann.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>

                        <div className="py-4 space-y-2">
                          <h3 className="text-sm font-bold text-primary leading-tight">
                            {ann.title}
                          </h3>
                          <p className="text-xs text-slate-600 leading-relaxed font-medium">
                            {ann.content}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-50 flex items-center justify-between text-xs font-bold text-slate-400">
                          <span>Author: {ann.posted_by}</span>
                          
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => handleTogglePin(ann.id)}
                              className={`hover:text-amber-600 transition-colors ${ann.pinned ? 'text-amber-500' : 'text-slate-400'}`}
                              title={ann.pinned ? 'Unpin' : 'Pin to top'}
                            >
                              <Pin size={14} className={ann.pinned ? 'fill-current' : ''} />
                            </button>
                            <button
                              onClick={() => handleDeleteAnnouncement(ann.id)}
                              className="text-slate-400 hover:text-red-500 transition-colors"
                              title="Delete bulletin"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Right Column: Post Announcement Form */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4 h-fit">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-50">
                  <Megaphone size={18} className="text-accent" />
                  <h4 className="font-bold text-primary text-sm">Publish Announcement</h4>
                </div>

                {annError && (
                  <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
                    <AlertCircle className="flex-shrink-0" size={18} />
                    <span>{annError}</span>
                  </div>
                )}

                {annSuccess && (
                  <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs font-bold">
                    <CheckCircle2 className="flex-shrink-0 text-emerald-600" size={18} />
                    <span>{annSuccess}</span>
                  </div>
                )}

                <form onSubmit={handlePostAnnouncement} className="space-y-4">
                  <Input
                    label="Bulletin Title"
                    placeholder="e.g. End of Semester Exam Notice"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    required
                  />

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Category</label>
                    <select
                      value={annCategory}
                      onChange={(e) => setAnnCategory(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none focus:border-accent font-semibold text-slate-500"
                    >
                      <option value="Department">Department</option>
                      <option value="Course Notices">Course Notices</option>
                      <option value="COMPSSA">COMPSSA</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Message Content</label>
                    <textarea
                      placeholder="Write the announcement description..."
                      rows={5}
                      required
                      value={annContent}
                      onChange={(e) => setAnnContent(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none focus:border-accent font-semibold text-slate-600 resize-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Schedule Release Date (Optional)</label>
                    <input
                      type="datetime-local"
                      value={annScheduledFor}
                      onChange={(e) => setAnnScheduledFor(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none focus:border-accent font-semibold text-slate-500"
                    />
                  </div>

                  <div className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-xl transition-colors">
                    <input
                      type="checkbox"
                      id="hodPinCheckbox"
                      checked={annPinned}
                      onChange={(e) => setAnnPinned(e.target.checked)}
                      className="rounded border-slate-300 text-accent focus:ring-accent w-4 h-4 cursor-pointer"
                    />
                    <label htmlFor="hodPinCheckbox" className="text-xs font-bold text-slate-600 cursor-pointer select-none">
                      Pin to top of student feed
                    </label>
                  </div>

                  <Button type="submit" variant="primary" className="w-full flex justify-center py-2.5 text-xs font-bold gap-2" disabled={publishingAnn}>
                    {publishingAnn ? 'Publishing...' : 'Broadcast Announcement'}
                  </Button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 7: REPORTS VAULT */}
          {activeTab === 'reports' && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6 text-left">
              <div className="space-y-1">
                <h3 className="font-bold text-primary text-base">Departmental Reports Center</h3>
                <p className="text-xs text-slate-400">Generate and download aggregate CSV report logs for administrative audits.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Student Attendance Report */}
                <div className="p-6 border border-slate-100 rounded-2xl flex items-start gap-4 hover:shadow-md transition-shadow">
                  <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-xl">
                    <FileSpreadsheet size={24} />
                  </div>
                  <div className="space-y-2 flex-1">
                    <h4 className="text-sm font-bold text-primary leading-tight">Student Attendance Summary</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                      Generates average presence metrics for each registered student in the computer science department.
                    </p>
                    <button
                      onClick={() => downloadReport('student_attendance')}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:text-accent/80 transition-colors pt-2"
                    >
                      <Download size={13} />
                      <span>Download Roster CSV</span>
                    </button>
                  </div>
                </div>

                {/* Lecturer Attendance Report */}
                <div className="p-6 border border-slate-100 rounded-2xl flex items-start gap-4 hover:shadow-md transition-shadow">
                  <div className="p-3.5 bg-blue-50 text-blue-600 rounded-xl">
                    <Users size={24} />
                  </div>
                  <div className="space-y-2 flex-1">
                    <h4 className="text-sm font-bold text-primary leading-tight">Lecturer Attendance & Work Log</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                      Generates credit allocations and teaching attendance ratios for departmental faculty.
                    </p>
                    <button
                      onClick={() => downloadReport('lecturer_attendance')}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:text-accent/80 transition-colors pt-2"
                    >
                      <Download size={13} />
                      <span>Download Staff CSV</span>
                    </button>
                  </div>
                </div>

                {/* Academic Performance Report */}
                <div className="p-6 border border-slate-100 rounded-2xl flex items-start gap-4 hover:shadow-md transition-shadow">
                  <div className="p-3.5 bg-purple-50 text-purple-600 rounded-xl">
                    <FileText size={24} />
                  </div>
                  <div className="space-y-2 flex-1">
                    <h4 className="text-sm font-bold text-primary leading-tight">Academic Performance Monitor</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                      Generates pass rates, CA upload status, and final grade publication status metrics.
                    </p>
                    <button
                      onClick={() => downloadReport('academic_performance')}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:text-accent/80 transition-colors pt-2"
                    >
                      <Download size={13} />
                      <span>Download Performance CSV</span>
                    </button>
                  </div>
                </div>

                {/* Course Statistics Report */}
                <div className="p-6 border border-slate-100 rounded-2xl flex items-start gap-4 hover:shadow-md transition-shadow">
                  <div className="p-3.5 bg-orange-50 text-orange-600 rounded-xl">
                    <BookOpen size={24} />
                  </div>
                  <div className="space-y-2 flex-1">
                    <h4 className="text-sm font-bold text-primary leading-tight">Course Attendance Ratios</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                      Generates aggregate total sessions and presence stats course-by-course.
                    </p>
                    <button
                      onClick={() => downloadReport('course_stats')}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:text-accent/80 transition-colors pt-2"
                    >
                      <Download size={13} />
                      <span>Download Stats CSV</span>
                    </button>
                  </div>
                </div>

                {/* Department Operations Summary */}
                <div className="p-6 border border-slate-100 rounded-2xl flex items-start gap-4 hover:shadow-md transition-shadow md:col-span-2">
                  <div className="p-3.5 bg-slate-100 text-slate-700 rounded-xl">
                    <TrendingUp size={24} />
                  </div>
                  <div className="space-y-2 flex-1">
                    <h4 className="text-sm font-bold text-primary leading-tight">Department Operations Summary</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                      Generates a high-level summary of the entire Computer Science Department metrics, operations, and student distributions.
                    </p>
                    <button
                      onClick={() => downloadReport('dept_summary')}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:text-accent/80 transition-colors pt-2"
                    >
                      <Download size={13} />
                      <span>Download Department Operations CSV</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: PLATFORM SETTINGS */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn text-left">
              {/* Semester Settings Card */}
              <div className="lg:col-span-2 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-6">
                <div className="space-y-1">
                  <h3 className="font-bold text-primary text-base">Active Registration Semester Settings</h3>
                  <p className="text-xs text-slate-400">Specify the current active semester for departmental registrations and timetables.</p>
                </div>

                {settingsSuccess && (
                  <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl flex items-center gap-2 text-xs font-bold">
                    <CheckCircle2 size={16} className="text-emerald-600" />
                    <span>{settingsSuccess}</span>
                  </div>
                )}

                {settingsError && (
                  <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl flex items-center gap-2 text-xs font-bold">
                    <AlertCircle size={16} className="text-rose-500" />
                    <span>{settingsError}</span>
                  </div>
                )}

                <div className="space-y-4 max-w-md">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Active Semester</label>
                    <select
                      value={activeSemesterSetting}
                      onChange={(e) => setActiveSemesterSetting(e.target.value)}
                      className="w-full px-3 py-2.5 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600 text-xs"
                    >
                      <option value="1st Semester">1st Semester</option>
                      <option value="2nd Semester">2nd Semester</option>
                    </select>
                  </div>

                  <div className="pt-2">
                    <Button
                      onClick={async () => {
                        try {
                          setUpdatingSettings(true);
                          setSettingsSuccess('');
                          setSettingsError('');
                          const res = await hodService.updateSettings({ activeSemester: activeSemesterSetting });
                          setSettingsSuccess(res.message || 'Active semester settings updated successfully.');
                        } catch (err) {
                          setSettingsError(err.message || 'Failed to update active semester.');
                        } finally {
                          setUpdatingSettings(false);
                        }
                      }}
                      variant="primary"
                      disabled={updatingSettings}
                      className="w-full justify-center flex items-center gap-2 h-10 font-bold"
                    >
                      <RefreshCw size={14} className={updatingSettings ? 'animate-spin' : ''} />
                      <span>{updatingSettings ? 'Updating Settings...' : 'Save Configuration'}</span>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Specialization Groups Management */}
              <div className="lg:col-span-1 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-6">
                <div className="space-y-1">
                  <h3 className="font-bold text-primary text-base">Specialization Groups</h3>
                  <p className="text-xs text-slate-400">Configure academic and research specialization areas for lecturer profiles.</p>
                </div>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {specializationGroups.map((group) => (
                    <div key={group.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-700 block">{group.name}</span>
                        {group.description && <span className="text-[10px] text-slate-400 font-medium block mt-0.5">{group.description}</span>}
                      </div>
                      <button
                        onClick={async () => {
                          if (!window.confirm(`Are you sure you want to delete the specialization group "${group.name}"?`)) return;
                          try {
                            await hodService.deleteSpecialization(group.id);
                            setSpecializationGroups(specializationGroups.filter(g => g.id !== group.id));
                          } catch (err) {
                            alert(err.message || 'Failed to delete specialization group.');
                          }
                        }}
                        className="text-slate-400 hover:text-red-600 p-1"
                        title="Delete Specialization Group"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Add New Group</span>
                  <div className="space-y-3">
                    <Input
                      label="Group Name"
                      type="text"
                      placeholder="e.g., Computer Graphics"
                      value={newSpecName}
                      onChange={(e) => setNewSpecName(e.target.value)}
                    />
                    <Input
                      label="Description"
                      type="text"
                      placeholder="Specialization area notes..."
                      value={newSpecDesc}
                      onChange={(e) => setNewSpecDesc(e.target.value)}
                    />
                    <Button
                      onClick={async () => {
                        if (!newSpecName) {
                          alert('Specialization group name is required');
                          return;
                        }
                        try {
                          const res = await hodService.createSpecialization(newSpecName, newSpecDesc);
                          if (res && res.data) {
                            setSpecializationGroups([...specializationGroups, res.data]);
                            setNewSpecName('');
                            setNewSpecDesc('');
                          }
                        } catch (err) {
                          alert(err.message || 'Failed to create specialization group');
                        }
                      }}
                      variant="outline"
                      size="sm"
                      className="w-full justify-center flex items-center gap-1.5 font-bold"
                    >
                      <PlusCircle size={14} />
                      <span>Add Specialization Group</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Lecturer Profile Edit Modal */}
      {editingLecturer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden transform animate-fadeIn">
            <div className="p-6 bg-primary text-white flex justify-between items-start">
              <div className="text-left">
                <h3 className="text-lg font-black">Edit Lecturer Profile</h3>
                <p className="text-xs text-slate-300 font-medium mt-1">{editingLecturer.name} ({editingLecturer.id})</p>
              </div>
              <button 
                onClick={() => setEditingLecturer(null)}
                className="p-1 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-all"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4 text-left overflow-y-auto max-h-[400px]">
              {lecProfileError && (
                <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl flex items-center gap-2 text-xs font-bold">
                  <AlertCircle size={16} className="text-rose-500" />
                  <span>{lecProfileError}</span>
                </div>
              )}

              {lecProfileSuccess && (
                <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl flex items-center gap-2 text-xs font-bold">
                  <CheckCircle2 size={16} className="text-emerald-600" />
                  <span>{lecProfileSuccess}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase block">Academic Rank</label>
                <select
                  value={selectedLecRank}
                  onChange={(e) => setSelectedLecRank(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600 text-xs"
                >
                  <option value="Professor">Professor</option>
                  <option value="Associate Professor">Associate Professor</option>
                  <option value="Senior Lecturer">Senior Lecturer</option>
                  <option value="Lecturer">Lecturer</option>
                  <option value="Assistant Lecturer">Assistant Lecturer</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase block">Specialization Group</label>
                <select
                  value={selectedLecSpec}
                  onChange={(e) => setSelectedLecSpec(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600 text-xs"
                >
                  {specializationGroups.map((g) => (
                    <option key={g.id} value={g.name}>{g.name}</option>
                  ))}
                </select>
              </div>

              <Input
                label="Office Location"
                type="text"
                placeholder="e.g., Office 15, CS Block"
                value={selectedLecOffice}
                onChange={(e) => setSelectedLecOffice(e.target.value)}
              />

              <Input
                label="Office Contact Extension"
                type="text"
                placeholder="e.g., +233-244-xxxxxx"
                value={selectedLecContact}
                onChange={(e) => setSelectedLecContact(e.target.value)}
              />

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase block">Biography / Profile Summary</label>
                <textarea
                  rows={3}
                  placeholder="Short description of research areas..."
                  value={selectedLecBio}
                  onChange={(e) => setSelectedLecBio(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600 text-xs resize-none"
                />
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <Button onClick={() => setEditingLecturer(null)} variant="outline" size="sm">
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  try {
                    setUpdatingLecProfile(true);
                    setLecProfileSuccess('');
                    setLecProfileError('');
                    await hodService.updateLecturerProfile(editingLecturer.id, {
                      rank: selectedLecRank,
                      specialization: selectedLecSpec,
                      officeLocation: selectedLecOffice,
                      officeContact: selectedLecContact,
                      bio: selectedLecBio
                    });
                    setLecProfileSuccess('Lecturer profile updated successfully.');
                    // Refresh faculty list workload data
                    const fac = await hodService.getFaculty();
                    setFaculty(fac);
                  } catch (err) {
                    setLecProfileError(err.message || 'Failed to update lecturer profile');
                  } finally {
                    setUpdatingLecProfile(false);
                  }
                }}
                variant="primary"
                size="sm"
                disabled={updatingLecProfile}
                className="font-bold flex items-center gap-1.5"
              >
                <Save size={14} className={updatingLecProfile ? 'animate-spin' : ''} />
                <span>{updatingLecProfile ? 'Saving...' : 'Save Profile Changes'}</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Lecturer Schedule Modal */}
      {viewingLecSchedule && timetableData && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden transform animate-fadeIn">
            <div className="p-6 bg-primary text-white flex justify-between items-start">
              <div className="text-left">
                <h3 className="text-lg font-black">{viewingLecSchedule.name}'s Teaching Schedule</h3>
                <p className="text-xs text-slate-300 font-medium mt-1">{viewingLecSchedule.email} • Computer Science Dept.</p>
              </div>
              <button 
                onClick={() => setViewingLecSchedule(null)}
                className="p-1 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-all"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-6 text-left">
              {/* Workload Credits */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase block">Weekly Credits</span>
                  <span className="text-sm font-black text-primary">{viewingLecSchedule.workloadCredits} Hrs</span>
                </div>
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase block">Avg Attendance</span>
                  <span className="text-sm font-black text-emerald-600">{viewingLecSchedule.averageClassAttendance}%</span>
                </div>
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase block">Performance</span>
                  <span className="text-sm font-black text-amber-500">★ {viewingLecSchedule.performanceRating}</span>
                </div>
              </div>

              {/* Schedule Slots */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-primary uppercase tracking-wider">Weekly Timetable Assignments</h4>
                {timetableData.timetable.filter(t => 
                  viewingLecSchedule.courses.some(c => c.code === t.course_code)
                ).length === 0 ? (
                  <p className="text-xs text-slate-400 font-medium italic text-center py-6">No scheduled classes found for this lecturer in the timetable.</p>
                ) : (
                  <div className="border border-slate-100 rounded-2xl overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                          <th className="p-3">Course</th>
                          <th className="p-3">Day</th>
                          <th className="p-3">Time</th>
                          <th className="p-3">Venue</th>
                          <th className="p-3">Lecturer Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {timetableData.timetable.filter(t => 
                          viewingLecSchedule.courses.some(c => c.code === t.course_code)
                        ).map(slot => (
                          <tr key={slot.id} className="text-xs text-slate-700 hover:bg-slate-50/20">
                            <td className="p-3">
                              <span className="font-bold text-primary block">{slot.course_code}</span>
                              <span className="text-[10px] text-slate-500 font-semibold">{slot.course_title}</span>
                            </td>
                            <td className="p-3 font-bold text-slate-600">{slot.day_of_week}</td>
                            <td className="p-3 text-slate-500 font-medium">{slot.start_time} - {slot.end_time}</td>
                            <td className="p-3 text-slate-600 font-bold">{slot.venue}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                                slot.lecturer_status === 'Present' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                slot.lecturer_status === 'Absent' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                                'bg-orange-50 text-orange-700 border-orange-200'
                              }`}>
                                {slot.lecturer_status || 'Present'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <Button onClick={() => setViewingLecSchedule(null)} variant="primary" size="sm">
                Close Schedule View
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HodPortal;
