import React, { useState, useEffect } from 'react';
import { attendanceService } from '../../../services/attendanceService';
import { academicService } from '../../../services/academicService';
import {
  Calendar,
  BookOpen,
  Users,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  PlusCircle,
  TrendingUp,
  RefreshCw,
  MapPin,
  Send,
  Eye,
  ShieldCheck,
  Check,
  X,
  FileSpreadsheet,
  BarChart3,
  Award
} from 'lucide-react';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import Modal from '../../../components/Modal';

const LecturerAttendance = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Selected session details view
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionRoster, setSessionRoster] = useState([]);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [rosterSearch, setRosterSearch] = useState('');
  const [savingRoster, setSavingRoster] = useState(false);

  // Excuse Requests state
  const [excuseRequests, setExcuseRequests] = useState([]);
  const [loadingExcuse, setLoadingExcuse] = useState(false);
  const [respondingExcuseId, setRespondingExcuseId] = useState(null);

  // Filters State
  const [dateFilter, setDateFilter] = useState('');
  const [weekFilter, setWeekFilter] = useState('');
  const [monthFilter, setMonthFilter] = useState('');

  // Create Session Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [venue, setVenue] = useState('ICT Lab A');
  const [openingTime, setOpeningTime] = useState('');
  const [closingTime, setClosingTime] = useState('');
  const [durationMins, setDurationMins] = useState(15);
  const [radiusMeters, setRadiusMeters] = useState(20);
  const [lateThresholdMins, setLateThresholdMins] = useState(2);
  const [deliveryMode, setDeliveryMode] = useState('Physical');
  const [lecturerLat, setLecturerLat] = useState(null);
  const [lecturerLng, setLecturerLng] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('idle'); // idle, loading, captured, error
  const [creatingSession, setCreatingSession] = useState(false);
  const [createdSessionData, setCreatedSessionData] = useState(null);

  // 1. Fetch lecturer courses
  const fetchCourses = async () => {
    try {
      setLoadingCourses(true);
      setError('');
      const data = await academicService.getLecturerCourses();
      
      const availableCourses = (data && data.length > 0) ? data : [
        { code: 'CS-301', title: 'Database Systems' },
        { code: 'CS-303', title: 'Programming with Python' },
        { code: 'CS-305', title: 'Computer Networks' },
        { code: 'CS-307', title: 'Operating Systems' },
        { code: 'CS-309', title: 'Software Engineering' }
      ];

      setCourses(availableCourses);
      setSelectedCourse(availableCourses[0]);
    } catch (err) {
      console.error('Failed to fetch lecturer courses:', err);
      setError('Could not load lecturer assigned courses.');
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // 2. Fetch sessions for selected course
  const fetchCourseSessions = async (courseCode) => {
    if (!courseCode) return;
    try {
      setLoadingSessions(true);
      setError('');
      const data = await attendanceService.getLecturerSessions(courseCode, dateFilter);
      
      if (data && Array.isArray(data)) {
        setSessions(data);
      } else {
        setSessions(getMockSessions(courseCode));
      }

      fetchExcuseRequests(courseCode);
    } catch (err) {
      console.error('Failed to fetch attendance sessions:', err);
      setSessions(getMockSessions(courseCode));
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    if (selectedCourse) {
      fetchCourseSessions(selectedCourse.code);
      setSelectedSession(null);
    }
  }, [selectedCourse, dateFilter]);

  // Seed mock fallback sessions
  const getMockSessions = (courseCode) => {
    return [
      {
        id: 'sess-001',
        course_code: courseCode,
        course_title: selectedCourse?.title || 'Database Systems',
        date: '2026-07-20',
        day: 'Monday',
        start_time: '2026-07-20T09:00:00Z',
        expiry_time: '2026-07-20T09:15:00Z',
        duration: 15,
        radius: 20,
        delivery_mode: 'Physical',
        present_count: 28,
        late_count: 4,
        excused_count: 1,
        absent_count: 2,
        total_registered: 35,
        attendance_percentage: 94,
        week_number: 4,
        meeting_number: 1,
        venue: 'ICT Lab A',
        token: 'mock-token-101',
        status: 'Closed'
      }
    ];
  };

  // 3. Load Session Detailed Roster
  const loadSessionRoster = async (session) => {
    try {
      setSelectedSession(session);
      setLoadingRoster(true);
      const data = await attendanceService.getSessionAttendanceList(session.id, rosterSearch);
      setSessionRoster(data);
    } catch (err) {
      console.error('Error loading session roster:', err);
      setSessionRoster([]);
    } finally {
      setLoadingRoster(false);
    }
  };

  // 4. Fetch Excuse Requests for Course
  const fetchExcuseRequests = async (courseCode) => {
    try {
      setLoadingExcuse(true);
      const data = await attendanceService.getExcuseRequests(courseCode);
      setExcuseRequests(data || []);
    } catch (err) {
      console.error('Failed to fetch excuse requests:', err);
    } finally {
      setLoadingExcuse(false);
    }
  };

  // 5. Capture Lecturer GPS Coordinates
  const captureLecturerLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('error');
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setGpsStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLecturerLat(pos.coords.latitude);
        setLecturerLng(pos.coords.longitude);
        setGpsStatus('captured');
      },
      (err) => {
        console.error('GPS Capture error:', err);
        setGpsStatus('error');
        alert('Failed to capture GPS position. Ensure location services are enabled.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // 6. Handle Create Attendance Session Submit
  const handleCreateSession = async (e) => {
    e.preventDefault();
    if (!selectedCourse) return;

    if (deliveryMode === 'Physical' && gpsStatus !== 'captured') {
      alert('Please capture your current GPS location before launching physical attendance.');
      return;
    }

    try {
      setCreatingSession(true);
      const startIso = openingTime ? new Date(openingTime).toISOString() : new Date().toISOString();
      const expiryIso = closingTime ? new Date(closingTime).toISOString() : new Date(Date.now() + durationMins * 60000).toISOString();

      const created = await attendanceService.generateSession({
        courseCode: selectedCourse.code,
        startTime: startIso,
        expiryTime: expiryIso,
        duration: parseInt(durationMins),
        radius: parseInt(radiusMeters),
        lateThreshold: parseInt(lateThresholdMins),
        deliveryMode,
        gpsLat: lecturerLat,
        gpsLng: lecturerLng,
        venue
      });

      setCreatedSessionData(created);
      setSuccessMsg(`Active attendance session created for ${selectedCourse.code}. Link generated!`);
      fetchCourseSessions(selectedCourse.code);
    } catch (err) {
      alert('Failed to generate attendance session: ' + (err.message || 'Error occurred'));
    } finally {
      setCreatingSession(false);
    }
  };

  // 7. Handle Excuse Request Approval / Rejection
  const handleRespondExcuse = async (id, status) => {
    try {
      setRespondingExcuseId(id);
      await attendanceService.respondExcuseRequest(id, status);

      setExcuseRequests(excuseRequests.map(r => r.id === id ? { ...r, status } : r));
      setSuccessMsg(`Excuse request ${status.toLowerCase()} successfully.`);

      if (selectedCourse) {
        fetchCourseSessions(selectedCourse.code);
      }
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert('Failed to update excuse request: ' + err.message);
    } finally {
      setRespondingExcuseId(null);
    }
  };

  // 8. Update Session Student Status
  const handleStatusChange = (studentId, newStatus) => {
    setSessionRoster(sessionRoster.map(item => 
      item.student_id === studentId ? { ...item, status: newStatus } : item
    ));
  };

  const handleSaveRoster = async () => {
    if (!selectedSession) return;
    try {
      setSavingRoster(true);
      const recordsToUpdate = sessionRoster.map(r => ({
        studentProfileId: r.student_id,
        status: r.status
      }));
      await attendanceService.updateSessionRecords(selectedSession.id, recordsToUpdate);
      setSuccessMsg('Attendance register updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
      fetchCourseSessions(selectedCourse.code);
    } catch (err) {
      alert('Failed to update register: ' + err.message);
    } finally {
      setSavingRoster(false);
    }
  };

  // Analytics Metrics
  const totalSessions = sessions.length;
  const totalStudentsOverall = sessions.reduce((acc, s) => acc + (s.total_registered || 35), 0);
  const presentSum = sessions.reduce((acc, s) => acc + (s.present_count || 0), 0);
  const lateSum = sessions.reduce((acc, s) => acc + (s.late_count || 0), 0);
  const excusedSum = sessions.reduce((acc, s) => acc + (s.excused_count || 0), 0);
  const absentSum = sessions.reduce((acc, s) => acc + (s.absent_count || 0), 0);

  const avgAttendancePct = totalSessions > 0
    ? Math.round(sessions.reduce((acc, s) => acc + (s.attendance_percentage || 0), 0) / totalSessions)
    : 100;

  const filteredRoster = sessionRoster.filter(r =>
    rosterSearch.trim() === '' ||
    r.student_name.toLowerCase().includes(rosterSearch.toLowerCase()) ||
    r.student_id.toLowerCase().includes(rosterSearch.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto w-full overflow-x-hidden space-y-8 text-left">
      {/* Title */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-primary">Attendance Management System</h1>
            <p className="text-slate-500 text-sm mt-1">
              Create GPS-verified attendance sessions, monitor active class check-ins, manage excuse requests, and view analytics.
            </p>
          </div>
          <Button
            variant="primary"
            className="flex items-center gap-2 font-bold self-start md:self-auto"
            onClick={() => {
              setCreatedSessionData(null);
              setIsCreateModalOpen(true);
            }}
          >
            <PlusCircle size={16} />
            <span>Create Attendance Session</span>
          </Button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs font-semibold flex items-center gap-3">
          <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Course Tabs Across Top */}
      <div className="bg-white border border-slate-100 p-4 rounded-3xl shadow-sm max-w-full overflow-hidden">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none whitespace-nowrap">
          <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider px-3 whitespace-nowrap flex-shrink-0">
            Assigned Courses:
          </span>
          {loadingCourses ? (
            <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold px-4 py-2">
              <RefreshCw size={14} className="animate-spin" />
              <span>Loading courses...</span>
            </div>
          ) : (
            courses.map(c => {
              const isSelected = selectedCourse && selectedCourse.code === c.code;
              return (
                <button
                  key={c.code}
                  onClick={() => {
                    setSelectedCourse(c);
                    setSelectedSession(null);
                  }}
                  className={`py-2.5 px-5 text-xs font-bold rounded-2xl border transition-all whitespace-nowrap flex-shrink-0 flex items-center gap-2 ${
                    isSelected
                      ? 'bg-primary border-primary text-white shadow-md shadow-primary/10 scale-[1.02]'
                      : 'bg-slate-50/70 border-slate-200/80 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <BookOpen size={14} className={isSelected ? 'text-accent' : 'text-slate-400'} />
                  <span>{c.code}: {c.title}</span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ATTENDANCE ANALYTICS OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Average Attendance Rate</span>
          <span className="text-2xl font-black text-primary">{avgAttendancePct}%</span>
          <p className="text-[10px] text-slate-400 font-semibold">Across all sessions</p>
        </div>

        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-emerald-600 uppercase block">Present Count</span>
          <span className="text-2xl font-black text-emerald-700">{presentSum}</span>
          <p className="text-[10px] text-slate-400 font-semibold">Students on-time</p>
        </div>

        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-amber-600 uppercase block">Late Check-ins</span>
          <span className="text-2xl font-black text-amber-700">{lateSum}</span>
          <p className="text-[10px] text-slate-400 font-semibold">Submitted after threshold</p>
        </div>

        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-blue-600 uppercase block">Excused Students</span>
          <span className="text-2xl font-black text-blue-700">{excusedSum}</span>
          <p className="text-[10px] text-slate-400 font-semibold">Approved medical/leave</p>
        </div>

        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-red-500 uppercase block">Absences</span>
          <span className="text-2xl font-black text-red-600">{absentSum}</span>
          <p className="text-[10px] text-slate-400 font-semibold">Unexcused missed classes</p>
        </div>
      </div>

      {/* EXCUSE REQUESTS SECTION FOR LECTURER APPROVAL */}
      {excuseRequests.length > 0 && (
        <div className="bg-amber-50/50 border border-amber-200/80 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-amber-100">
            <h3 className="font-extrabold text-amber-900 text-sm flex items-center gap-2">
              <ShieldCheck size={18} className="text-amber-600" />
              <span>Pending Student Excuse Requests ({excuseRequests.filter(r => r.status === 'Pending').length})</span>
            </h3>
            <span className="text-xs text-amber-700 font-semibold">Course Representatives submitted these for lecturer decision.</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {excuseRequests.map((req) => (
              <div key={req.id} className="p-4 bg-white border border-amber-100 rounded-2xl space-y-3 shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-extrabold text-primary">{req.studentName}</h4>
                    <span className="text-[10px] font-mono font-bold text-slate-400">{req.studentProfileId} • {req.courseCode}</span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    req.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                    req.status === 'Rejected' ? 'bg-red-50 text-red-600 border border-red-100' :
                    'bg-amber-50 text-amber-600 border border-amber-100'
                  }`}>
                    {req.status}
                  </span>
                </div>

                <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-2.5 rounded-xl">
                  <p><span className="text-slate-400 font-bold">Reason:</span> <span className="font-semibold text-slate-800">{req.reason}</span></p>
                  {req.notes && <p className="italic text-[11px] text-slate-500">"{req.notes}"</p>}
                </div>

                {req.status === 'Pending' && (
                  <div className="flex justify-end gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 border-red-200 hover:bg-red-50 text-xs py-1 px-3 flex items-center gap-1 font-bold"
                      onClick={() => handleRespondExcuse(req.id, 'Rejected')}
                      disabled={respondingExcuseId === req.id}
                    >
                      <X size={12} />
                      <span>Reject</span>
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-xs py-1 px-3 flex items-center gap-1 font-bold"
                      onClick={() => handleRespondExcuse(req.id, 'Approved')}
                      disabled={respondingExcuseId === req.id}
                    >
                      <Check size={12} />
                      <span>Approve Excuse</span>
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MAIN VIEW: DRILLDOWN SESSION DETAILS OR SESSIONS LIST */}
      {selectedSession ? (
        /* ============================================================ */
        /* ATTENDANCE SESSION DETAILS ROSTER DRILLDOWN                  */
        /* ============================================================ */
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 pb-4 border-b border-slate-100">
            <div>
              <button
                onClick={() => setSelectedSession(null)}
                className="text-xs text-slate-400 hover:text-primary transition-colors font-bold mb-2 block"
              >
                ← Back to Course Attendance Sessions
              </button>
              <h3 className="font-extrabold text-primary text-xl">
                Session Roster - {selectedSession.course_code}: {selectedSession.course_title}
              </h3>
              <p className="text-xs text-slate-500 mt-1 font-semibold">
                Date: <span className="font-bold text-slate-800">{selectedSession.date} ({selectedSession.day})</span> • Venue: <span className="font-bold text-slate-800">{selectedSession.venue}</span> • Mode: <span className="font-bold text-accent">{selectedSession.delivery_mode}</span> • Radius: <span className="font-bold text-slate-800">{selectedSession.radius}m</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                size="sm"
                className="font-bold text-xs flex items-center gap-1.5"
                onClick={handleSaveRoster}
                disabled={savingRoster}
              >
                <Save size={14} />
                <span>{savingRoster ? 'Saving...' : 'Save Register Changes'}</span>
              </Button>
            </div>
          </div>

          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="Search student by name or index number..."
              value={rosterSearch}
              onChange={(e) => setRosterSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold"
            />
            <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
          </div>

          {loadingRoster ? (
            <div className="text-center py-16">
              <RefreshCw className="animate-spin text-accent mx-auto" size={32} />
              <p className="text-xs text-slate-400 font-semibold mt-3">Loading session roster records...</p>
            </div>
          ) : filteredRoster.length === 0 ? (
            <div className="text-center py-16 bg-slate-50/50 border border-slate-200 border-dashed rounded-2xl">
              <Users size={36} className="text-slate-300 mx-auto" />
              <h4 className="text-slate-600 text-xs font-bold mt-2">No student records found</h4>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-100">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50/70">
                    <th className="py-4 px-4">Profile Photo</th>
                    <th className="py-4 px-4">Full Name</th>
                    <th className="py-4 px-4">Index Number</th>
                    <th className="py-4 px-4">Programme & Level</th>
                    <th className="py-4 px-4 text-center">Submission Time</th>
                    <th className="py-4 px-4 text-center">GPS Distance</th>
                    <th className="py-4 px-4 text-center">Time Validity</th>
                    <th className="py-4 px-4 text-right">Attendance Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-slate-600 text-xs font-semibold">
                  {filteredRoster.map((st) => (
                    <tr key={st.student_id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4">
                        {st.photo ? (
                          <img src={st.photo} alt={st.student_name} className="w-9 h-9 rounded-xl object-cover border border-slate-200" />
                        ) : (
                          <div className="w-9 h-9 rounded-xl bg-accent/20 text-accent flex items-center justify-center font-black border border-accent/30">
                            {st.student_name.charAt(0)}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-extrabold text-slate-800">{st.student_name}</td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-500">{st.student_id}</td>
                      <td className="py-3 px-4 text-slate-600">{st.programme} ({st.level})</td>
                      <td className="py-3 px-4 text-center font-mono">
                        {st.submitted_at ? new Date(st.submitted_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                      </td>
                      <td className="py-3 px-4 text-center font-bold">
                        {st.distance_meters > 0 ? (
                          <span className={`px-2 py-0.5 rounded-lg text-[10px] ${st.distance_meters <= selectedSession.radius ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                            {st.distance_meters} meters
                          </span>
                        ) : (
                          <span className="text-slate-400">Online Check-in</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {st.is_on_time ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                            On Time
                          </span>
                        ) : st.submitted_at ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100">
                            Late Check-in
                          </span>
                        ) : (
                          <span className="text-slate-400">No Check-in</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <select
                          value={st.status}
                          onChange={(e) => handleStatusChange(st.student_id, e.target.value)}
                          className="px-3 py-1.5 border border-slate-200 bg-white rounded-xl text-xs font-extrabold text-slate-700 focus:outline-none cursor-pointer"
                        >
                          <option value="Present">Present</option>
                          <option value="Late">Late</option>
                          <option value="Excused">Excused</option>
                          <option value="Absent">Absent</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* ============================================================ */
        /* ATTENDANCE SESSIONS LISTING FOR COURSE                       */
        /* ============================================================ */
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-extrabold text-primary text-base">
                Attendance Sessions - {selectedCourse?.code}: {selectedCourse?.title}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Click any attendance session to open detailed student presence logs.</p>
            </div>
          </div>

          {loadingSessions ? (
            <div className="text-center py-16">
              <RefreshCw className="animate-spin text-accent mx-auto" size={32} />
              <p className="text-xs text-slate-400 font-semibold mt-3">Loading sessions list...</p>
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-16 bg-slate-50/50 border border-slate-200 border-dashed rounded-2xl space-y-2">
              <Calendar size={36} className="text-slate-300 mx-auto" />
              <h4 className="text-slate-600 text-xs font-bold">No attendance sessions created yet</h4>
              <p className="text-[10px] text-slate-400">Click "Create Attendance Session" above to launch a new session.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {sessions.map((sess) => (
                <div
                  key={sess.id}
                  className="p-6 border border-slate-100 bg-white rounded-2xl shadow-sm hover:border-slate-200 transition-all space-y-4"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-extrabold text-[10px] uppercase">
                        {sess.delivery_mode} • Week {sess.week_number} (Meeting #{sess.meeting_number})
                      </span>
                      <h4 className="text-sm font-extrabold text-primary leading-snug mt-2">
                        {sess.date} ({sess.day})
                      </h4>
                      <p className="text-xs text-slate-500 font-semibold mt-0.5">
                        Venue: <span className="font-bold text-slate-700">{sess.venue}</span> • Duration: <span className="font-bold text-slate-700">{sess.duration} mins</span>
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-xl text-xs font-black border ${
                      sess.attendance_percentage >= 80 ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                      sess.attendance_percentage >= 50 ? 'bg-amber-50 text-amber-700 border-amber-100' :
                      'bg-red-50 text-red-700 border-red-100'
                    }`}>
                      {sess.attendance_percentage}% Rate
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 p-3 bg-slate-50 rounded-xl text-center text-xs font-extrabold border border-slate-100">
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase block">Registered</span>
                      <span className="text-slate-800 font-black">{sess.total_registered || 35}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-emerald-600 uppercase block">Present</span>
                      <span className="text-emerald-700 font-black">{sess.present_count}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-amber-600 uppercase block">Late</span>
                      <span className="text-amber-700 font-black">{sess.late_count}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-red-500 uppercase block">Absent</span>
                      <span className="text-red-600 font-black">{sess.absent_count}</span>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full justify-center text-xs font-bold flex items-center gap-1.5"
                    onClick={() => loadSessionRoster(sess)}
                  >
                    <Eye size={14} />
                    <span>Open Attendance Roster Details</span>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      /* CREATE ATTENDANCE SESSION MODAL                              */
      /* ============================================================ */
      {isCreateModalOpen && (
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title={`Generate Attendance Session - ${selectedCourse?.code}`}
          size="lg"
        >
          <form onSubmit={handleCreateSession} className="space-y-4 text-left">
            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Target Course</label>
              <input
                type="text"
                disabled
                value={`${selectedCourse?.code}: ${selectedCourse?.title}`}
                className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-100 rounded-2xl text-slate-700 font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Delivery Mode</label>
                <select
                  value={deliveryMode}
                  onChange={(e) => setDeliveryMode(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold cursor-pointer"
                >
                  <option value="Physical">Physical Class (GPS Verified)</option>
                  <option value="Online">Online Class (Remote Check-in)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Lecture Venue</label>
                <Input
                  type="text"
                  placeholder="e.g. ICT Lab A / Room 204"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Duration (Mins)</label>
                <select
                  value={durationMins}
                  onChange={(e) => setDurationMins(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold cursor-pointer"
                >
                  <option value={10}>10 Minutes</option>
                  <option value={15}>15 Minutes</option>
                  <option value={20}>20 Minutes</option>
                  <option value={30}>30 Minutes</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Allowed Radius</label>
                <select
                  value={radiusMeters}
                  onChange={(e) => setRadiusMeters(e.target.value)}
                  disabled={deliveryMode === 'Online'}
                  className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold cursor-pointer disabled:opacity-50"
                >
                  <option value={10}>10 Meters</option>
                  <option value={20}>20 Meters</option>
                  <option value={30}>30 Meters</option>
                  <option value={50}>50 Meters</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Late Threshold</label>
                <select
                  value={lateThresholdMins}
                  onChange={(e) => setLateThresholdMins(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold cursor-pointer"
                >
                  <option value={2}>First 2 Minutes</option>
                  <option value={5}>First 5 Minutes</option>
                </select>
              </div>
            </div>

            {/* GPS LOCATION CAPTURE FOR PHYSICAL CLASS */}
            {deliveryMode === 'Physical' && (
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <MapPin size={16} className={gpsStatus === 'captured' ? 'text-emerald-600' : 'text-slate-400'} />
                    <span>
                      {gpsStatus === 'captured' ? `Lecturer GPS Captured: (${lecturerLat?.toFixed(4)}, ${lecturerLng?.toFixed(4)})` :
                       gpsStatus === 'loading' ? 'Capturing GPS...' :
                       'Lecturer GPS Location Required'}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-xs py-1 px-3 font-bold"
                    onClick={captureLecturerLocation}
                  >
                    {gpsStatus === 'captured' ? 'Recapture GPS' : 'Capture Current Location'}
                  </Button>
                </div>
              </div>
            )}

            {createdSessionData && (
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-2">
                <h4 className="text-xs font-extrabold text-emerald-800">Session Activated Successfully!</h4>
                <p className="text-xs text-slate-600"><span className="font-bold">Unique Token:</span> <span className="font-mono">{createdSessionData.token}</span></p>
                <p className="text-xs text-slate-600 break-all"><span className="font-bold">Student Check-in Link:</span> <span className="font-mono text-accent">{createdSessionData.attendance_link}</span></p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button variant="ghost" size="sm" type="button" onClick={() => setIsCreateModalOpen(false)}>
                Close
              </Button>
              <Button variant="primary" size="sm" type="submit" disabled={creatingSession}>
                {creatingSession ? 'Launching Session...' : 'Generate & Activate Session'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default LecturerAttendance;
