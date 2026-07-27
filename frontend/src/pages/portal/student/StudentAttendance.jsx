import React, { useState, useEffect } from 'react';
import { attendanceService } from '../../../services/attendanceService';
import { academicService } from '../../../services/academicService';
import { useAuth } from '../../../contexts/AuthContext';
import {
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Award,
  BookOpen,
  Filter,
  RefreshCw,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import Button from '../../../components/Button';

const StudentAttendance = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [courseFilter, setCourseFilter] = useState('');

  // Submit modal states
  const [submittingToken, setSubmittingToken] = useState(null);
  const [studentLat, setStudentLat] = useState(null);
  const [studentLng, setStudentLng] = useState(null);
  const [submitMsg, setSubmitMsg] = useState('');
  const [submitError, setSubmitError] = useState('');

  const fetchStudentData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [statsData, historyData, studentAcademics] = await Promise.all([
        attendanceService.getStudentAttendanceStats().catch(() => null),
        attendanceService.getStudentAttendanceHistory().catch(() => []),
        academicService.getStudentAcademics(user?.id).catch(() => null)
      ]);

      if (statsData) setStats(statsData);
      if (historyData) setHistory(historyData);

      // Check active sessions for student registered courses
      if (studentAcademics && studentAcademics.currentSemesterCourses) {
        const activeList = [];
        for (const c of studentAcademics.currentSemesterCourses) {
          const act = await attendanceService.getActiveSessionForCourse(c.code).catch(() => null);
          if (act) activeList.push(act);
        }
        setActiveSessions(activeList);
      }
    } catch (err) {
      console.error('Error fetching student attendance records:', err);
      setError('Could not retrieve attendance records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentData();
  }, [user]);

  // Capture Student GPS
  const getStudentGps = () => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) return resolve({ lat: null, lng: null });
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => resolve({ lat: null, lng: null }),
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  };

  // Submit attendance from active card
  const handleQuickSubmit = async (session) => {
    try {
      setSubmittingToken(session.token);
      setSubmitError('');
      setSubmitMsg('');

      let lat = null;
      let lng = null;
      if (session.gps_required) {
        const coords = await getStudentGps();
        lat = coords.lat;
        lng = coords.lng;

        if (!lat || !lng) {
          setSubmitError('Location permission is required for in-person attendance. Please enable GPS.');
          setSubmittingToken(null);
          return;
        }
      }

      const msg = await attendanceService.submitAttendance(session.token, lat, lng);
      setSubmitMsg(msg);
      fetchStudentData();
    } catch (err) {
      setSubmitError(err.message || 'Attendance submission failed.');
    } finally {
      setSubmittingToken(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Present':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
            <CheckCircle2 size={12} />
            <span>Present</span>
          </span>
        );
      case 'Late':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-600 border border-amber-100">
            <Clock size={12} />
            <span>Late</span>
          </span>
        );
      case 'Excused':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-600 border border-blue-100">
            <ShieldCheck size={12} />
            <span>Excused</span>
          </span>
        );
      case 'Absent':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-red-100">
            <AlertCircle size={12} />
            <span>Absent</span>
          </span>
        );
    }
  };

  const filteredHistory = courseFilter
    ? history.filter((item) => item.course_code === courseFilter)
    : history;

  const overallPercentage = stats?.summary?.percentage !== undefined ? stats.summary.percentage : 100;

  return (
    <div className="space-y-8 text-left">
      {/* Page Title */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Student Attendance Portal</h1>
        <p className="text-slate-500 text-sm">
          Check in to active lectures, review attendance history, and track course presence rates.
        </p>
      </div>

      {/* ACTIVE ATTENDANCE SESSIONS SECTION */}
      {activeSessions.length > 0 && (
        <div className="bg-gradient-to-r from-primary to-slate-900 border border-slate-800 text-white p-6 rounded-3xl shadow-md space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <h3 className="font-extrabold text-white text-base">Active Attendance Sessions</h3>
            </div>
            <span className="text-xs font-bold text-slate-300">Live Lecture Check-in Open</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeSessions.map((sess) => (
              <div key={sess.id} className="p-5 bg-white/10 backdrop-blur border border-white/10 rounded-2xl space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-accent/20 text-accent font-extrabold text-[10px] uppercase">
                      {sess.course_code}: {sess.course_title}
                    </span>
                    <h4 className="text-sm font-extrabold text-white leading-snug mt-1.5">{sess.lecturer_name}</h4>
                    <p className="text-xs text-slate-300 font-semibold mt-0.5">
                      Venue: <span className="text-white font-bold">{sess.venue}</span> • {sess.gps_required ? 'In-Person (GPS Required)' : 'Online Class'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-amber-400 block">
                      {Math.floor(sess.remaining_seconds / 60)}m {sess.remaining_seconds % 60}s
                    </span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Time Remaining</span>
                  </div>
                </div>

                {sess.already_submitted ? (
                  <div className="p-3 bg-emerald-500/20 border border-emerald-500/30 rounded-xl text-center text-xs font-extrabold text-emerald-300 flex items-center justify-center gap-2">
                    <Check size={16} />
                    <span>Attendance already submitted ({sess.student_status || 'Submitted'})</span>
                  </div>
                ) : (
                  <Button
                    onClick={() => handleQuickSubmit(sess)}
                    variant="primary"
                    size="sm"
                    className="w-full justify-center text-xs font-bold flex items-center gap-1.5 bg-accent hover:bg-accent-dark text-white border-0"
                    disabled={submittingToken === sess.token}
                  >
                    {submittingToken === sess.token ? (
                      <>
                        <RefreshCw className="animate-spin" size={14} />
                        <span>Verifying Location & Time...</span>
                      </>
                    ) : (
                      <>
                        <ArrowRight size={14} />
                        <span>Submit Attendance Now</span>
                      </>
                    )}
                  </Button>
                )}

                {submitError && (
                  <p className="text-[11px] text-red-300 font-bold text-center">{submitError}</p>
                )}
                {submitMsg && (
                  <p className="text-[11px] text-emerald-300 font-bold text-center">{submitMsg}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Metrics summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-accent/10 rounded-xl text-accent">
            <Award size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Attendance Rate</span>
            <span className="text-xl font-black text-primary">{overallPercentage}%</span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Present Lectures</span>
            <span className="text-xl font-black text-primary">{stats?.summary?.present || 0}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Late Check-ins</span>
            <span className="text-xl font-black text-primary">{stats?.summary?.late || 0}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <AlertCircle size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Absences</span>
            <span className="text-xl font-black text-primary">{stats?.summary?.absent || 0}</span>
          </div>
        </div>
      </div>

      {/* History Log Table */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <h3 className="font-bold text-primary text-base">Attendance History Logs</h3>
            <p className="text-slate-400 text-xs">Verify registered submission times and verification modes.</p>
          </div>

          <div className="flex items-center gap-2">
            <Filter size={14} className="text-slate-400" />
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 bg-slate-50/50 rounded-xl text-xs font-semibold text-slate-600 focus:outline-none cursor-pointer"
            >
              <option value="">All Courses</option>
              {stats?.courses?.map((c) => (
                <option key={c.course_code} value={c.course_code}>
                  {c.course_code}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="text-center py-10 bg-slate-50/50 border border-slate-200 border-dashed rounded-2xl">
            <Calendar size={28} className="text-slate-300 mx-auto" />
            <p className="text-xs text-slate-500 font-bold mt-2">No attendance records found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-100">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider bg-slate-50/70">
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Level & Semester</th>
                  <th className="py-3 px-4 text-center">Week / Meeting</th>
                  <th className="py-3 px-4">Check-in Time</th>
                  <th className="py-3 px-4">Verification</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-semibold text-xs text-slate-700">
                {filteredHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-extrabold text-primary block">{item.course_code}</span>
                      <span className="text-[10px] text-slate-400 font-medium block truncate max-w-[180px]">{item.course_title}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-700">{item.level}</span>
                      <span className="block text-[10px] text-slate-400">{item.semester_name}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold">
                        Week {item.week_number}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {item.submitted_at ? new Date(item.submitted_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[10px] border border-slate-200">
                        {item.verification_mode}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">{getStatusBadge(item.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentAttendance;
