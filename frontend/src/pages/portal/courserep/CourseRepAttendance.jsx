import React, { useState, useEffect } from 'react';
import { courseRepService } from '../../../services/courseRepService';
import { attendanceService } from '../../../services/attendanceService';
import {
  Calendar,
  Clock,
  PlusCircle,
  Link2,
  CheckCircle,
  AlertCircle,
  Copy,
  Users,
  X,
  FileSpreadsheet,
  MapPin,
  ShieldCheck,
  Send,
  CheckCircle2
} from 'lucide-react';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import Modal from '../../../components/Modal';

const CourseRepAttendance = () => {
  const [courses, setCourses] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State (Uses approved lecturer settings)
  const [selectedCourse, setSelectedCourse] = useState('');
  const [venue, setVenue] = useState('ICT Lab A');
  const [durationMins, setDurationMins] = useState(15);
  const [radiusMeters, setRadiusMeters] = useState(20);
  const [deliveryMode, setDeliveryMode] = useState('Physical');
  const [repLat, setRepLat] = useState(null);
  const [repLng, setRepLng] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('idle');

  // Submission States
  const [isGenerating, setIsGenerating] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');

  // Excuse Request Modal State
  const [isExcuseModalOpen, setIsExcuseModalOpen] = useState(false);
  const [excuseStudentId, setExcuseStudentId] = useState('');
  const [excuseStudentName, setExcuseStudentName] = useState('');
  const [excuseReason, setExcuseReason] = useState('');
  const [excuseNotes, setExcuseNotes] = useState('');
  const [submittingExcuse, setSubmittingExcuse] = useState(false);

  // Roster Modal
  const [isRosterOpen, setIsRosterOpen] = useState(false);
  const [rosterSession, setRosterSession] = useState(null);
  const [rosterList, setRosterList] = useState([]);
  const [loadingRoster, setLoadingRoster] = useState(false);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setError('');
      const [coursesData, sessionsData] = await Promise.all([
        courseRepService.getMyCourses().catch(() => []),
        attendanceService.getRepSessions().catch(() => [])
      ]);

      const availableCourses = (coursesData && coursesData.length > 0) ? coursesData : [
        { code: 'CS-301', title: 'Database Systems' },
        { code: 'CS-303', title: 'Programming with Python' },
        { code: 'CS-305', title: 'Computer Networks' }
      ];

      setCourses(availableCourses);
      setSessions(sessionsData || []);
      
      if (availableCourses.length > 0) {
        setSelectedCourse(availableCourses[0].code);
      }
    } catch (err) {
      console.error('Error fetching attendance page data:', err);
      setError('Failed to fetch courses or attendance sessions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const captureRepLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setGpsStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setRepLat(pos.coords.latitude);
        setRepLng(pos.coords.longitude);
        setGpsStatus('captured');
      },
      (err) => {
        console.error(err);
        setGpsStatus('error');
        alert('Could not capture location. Ensure browser permissions are granted.');
      },
      { enableHighAccuracy: true }
    );
  };

  const handleGenerateSession = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setGeneratedLink('');

    if (!selectedCourse) {
      setError('Please select a course');
      return;
    }

    if (deliveryMode === 'Physical' && gpsStatus !== 'captured') {
      alert('Please capture your current location before launching attendance.');
      return;
    }

    try {
      setIsGenerating(true);
      const newSession = await attendanceService.generateSession({
        courseCode: selectedCourse,
        duration: parseInt(durationMins),
        radius: parseInt(radiusMeters),
        deliveryMode,
        gpsLat: repLat,
        gpsLng: repLng,
        venue
      });

      setGeneratedLink(newSession.attendance_link);
      setSuccessMessage('Attendance session generated using lecturer approved settings!');
      
      const updatedSessions = await attendanceService.getRepSessions();
      setSessions(updatedSessions);
    } catch (err) {
      console.error('Error generating attendance session:', err);
      setError(err.message || 'Failed to generate attendance session.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Submit Excuse Request for a Student
  const handleSubmitExcuse = async (e) => {
    e.preventDefault();
    if (!excuseStudentId || !excuseReason || !selectedCourse) return;

    try {
      setSubmittingExcuse(true);
      await attendanceService.submitExcuseRequest({
        studentProfileId: excuseStudentId,
        studentName: excuseStudentName || excuseStudentId,
        courseCode: selectedCourse,
        reason: excuseReason,
        notes: excuseNotes
      });

      setSuccessMessage(`Excuse request submitted for student ${excuseStudentId}! Awaiting lecturer review.`);
      setIsExcuseModalOpen(false);

      setExcuseStudentId('');
      setExcuseStudentName('');
      setExcuseReason('');
      setExcuseNotes('');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      alert('Failed to submit excuse request: ' + err.message);
    } finally {
      setSubmittingExcuse(false);
    }
  };

  const handleViewRoster = async (session) => {
    try {
      setRosterSession(session);
      setIsRosterOpen(true);
      setLoadingRoster(true);
      const data = await attendanceService.getSessionAttendanceList(session.id);
      setRosterList(data);
    } catch (err) {
      console.error('Failed to load roster:', err);
      setRosterList([]);
    } finally {
      setLoadingRoster(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Attendance Check-in Link copied to clipboard:\n' + text);
  };

  return (
    <div className="max-w-7xl mx-auto w-full overflow-x-hidden space-y-8 text-left">
      {/* Title */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-primary">Course Representative Portal</h1>
            <p className="text-slate-500 text-sm mt-1">
              Generate class attendance using approved lecturer settings and submit student Excuse Requests for lecturer approval.
            </p>
          </div>
          <Button
            variant="outline"
            className="flex items-center gap-2 font-bold self-start md:self-auto text-amber-700 border-amber-200 bg-amber-50/50"
            onClick={() => setIsExcuseModalOpen(true)}
          >
            <ShieldCheck size={16} />
            <span>Submit Excuse Request</span>
          </Button>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs font-semibold flex items-center gap-3">
          <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Form Column: Generate Link using Lecturer Settings */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-6">
            <div className="space-y-1">
              <h3 className="font-extrabold text-primary text-base">Generate Session Link</h3>
              <p className="text-xs text-slate-400">Uses lecturer approved duration, radius, and thresholds.</p>
            </div>

            <form onSubmit={handleGenerateSession} className="space-y-4">
              <div>
                <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Select Course</label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 bg-slate-50/50 rounded-2xl text-xs font-semibold text-slate-600 focus:outline-none focus:border-accent focus:bg-white cursor-pointer"
                  required
                >
                  {courses.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}: {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Delivery Mode</label>
                <select
                  value={deliveryMode}
                  onChange={(e) => setDeliveryMode(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 bg-slate-50/50 rounded-2xl text-xs font-semibold text-slate-600 focus:outline-none cursor-pointer"
                >
                  <option value="Physical">Physical Class (GPS Verification)</option>
                  <option value="Online">Online Class (Remote Check-in)</option>
                </select>
              </div>

              <Input
                label="Lecture Venue"
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                required
              />

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl space-y-1 text-xs text-slate-600 font-semibold">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase block">Approved Lecturer Settings</span>
                <p>• Duration: <span className="font-bold text-primary">{durationMins} minutes</span></p>
                <p>• GPS Radius: <span className="font-bold text-primary">{radiusMeters} meters</span></p>
                <p>• Late Threshold: <span className="font-bold text-primary">First 2 minutes</span></p>
              </div>

              {deliveryMode === 'Physical' && (
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-slate-700">
                    <MapPin size={14} className={gpsStatus === 'captured' ? 'text-emerald-600' : 'text-slate-400'} />
                    <span>{gpsStatus === 'captured' ? 'GPS Position Captured' : 'GPS Required'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={captureRepLocation}
                    className="text-[10px] font-bold text-accent underline"
                  >
                    {gpsStatus === 'captured' ? 'Recapture' : 'Capture Location'}
                  </button>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                className="w-full flex justify-center py-2.5 text-xs font-bold"
                disabled={isGenerating}
              >
                {isGenerating ? 'Generating...' : 'Generate Class Link'}
              </Button>
            </form>
          </div>
        </div>

        {/* Right Column: Sessions List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-6">
            <div className="space-y-1">
              <h3 className="font-extrabold text-primary text-base">Generated Attendance Sessions</h3>
              <p className="text-xs text-slate-400">View active check-in links and student rosters.</p>
            </div>

            {loading ? (
              <div className="text-center py-10">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent mx-auto"></div>
                <p className="text-[10px] text-slate-400 mt-2 font-semibold">Loading sessions...</p>
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-12 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                <AlertCircle className="text-slate-300 mx-auto" size={28} />
                <p className="text-xs text-slate-500 font-bold mt-2">No attendance sessions active</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-100">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider bg-slate-50/70">
                      <th className="py-3 px-4">Course</th>
                      <th className="py-3 px-4">Venue & Date</th>
                      <th className="py-3 px-4 text-center">Submissions</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                    {sessions.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4">
                          <span className="font-extrabold text-primary block">{s.course_code}</span>
                          <span className="text-[10px] text-slate-400">{s.course_title}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-700">{s.venue}</span>
                          <span className="block text-[10px] text-slate-400">{s.date}</span>
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-primary">
                          {s.present_count + s.late_count} Students
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => copyToClipboard(s.attendance_link || `${window.location.origin}/portal/student/attendance/check-in?token=${s.token}`)}
                            className="p-1.5 bg-accent text-white rounded-lg text-xs font-bold"
                            title="Copy Link"
                          >
                            <Copy size={13} />
                          </button>
                          <button
                            onClick={() => handleViewRoster(s)}
                            className="p-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold"
                            title="View Roster"
                          >
                            <FileSpreadsheet size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SUBMIT EXCUSE REQUEST MODAL */}
      {isExcuseModalOpen && (
        <Modal
          isOpen={isExcuseModalOpen}
          onClose={() => setIsExcuseModalOpen(false)}
          title="Submit Student Excuse Request for Lecturer Review"
        >
          <form onSubmit={handleSubmitExcuse} className="space-y-4 text-left">
            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Select Course</label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-200 bg-slate-50/50 rounded-2xl text-xs font-semibold text-slate-600 focus:outline-none"
              >
                {courses.map((c) => (
                  <option key={c.code} value={c.code}>{c.code}: {c.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Student Index Number</label>
              <Input
                type="text"
                placeholder="e.g. COMP-2026-001"
                value={excuseStudentId}
                onChange={(e) => setExcuseStudentId(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Student Full Name</label>
              <Input
                type="text"
                placeholder="e.g. Mabel Darko"
                value={excuseStudentName}
                onChange={(e) => setExcuseStudentName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Reason for Absence</label>
              <Input
                type="text"
                placeholder="e.g. Medical Emergency / Official Department Assignment"
                value={excuseReason}
                onChange={(e) => setExcuseReason(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Supporting Notes (Optional)</label>
              <textarea
                rows="3"
                placeholder="Include medical certificate number or details..."
                value={excuseNotes}
                onChange={(e) => setExcuseNotes(e.target.value)}
                className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none text-slate-700 font-semibold"
              ></textarea>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button variant="ghost" size="sm" type="button" onClick={() => setIsExcuseModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit" disabled={submittingExcuse}>
                {submittingExcuse ? 'Submitting...' : 'Submit to Lecturer'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* ROSTER MODAL */}
      {isRosterOpen && rosterSession && (
        <Modal
          isOpen={isRosterOpen}
          onClose={() => setIsRosterOpen(false)}
          title={`Session Roster - ${rosterSession.course_code}`}
        >
          <div className="space-y-4 text-left">
            <p className="text-xs text-slate-500 font-semibold">Submissions logged for {rosterSession.date}:</p>
            {loadingRoster ? (
              <p className="text-xs text-slate-400">Loading roster...</p>
            ) : rosterList.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No check-ins logged yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                {rosterList.map((st) => (
                  <div key={st.student_id} className="py-2 flex justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800 block">{st.student_name}</span>
                      <span className="font-mono text-[10px] text-slate-400">{st.student_id}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 font-bold text-[10px] self-center">
                      {st.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end pt-2">
              <Button variant="outline" onClick={() => setIsRosterOpen(false)}>Close</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CourseRepAttendance;
