import React, { useState, useEffect } from 'react';
import { academicService } from '../../../services/academicService';
import {
  Search,
  BookOpen,
  Users,
  Eye,
  RefreshCw,
  Award,
  Calendar,
  Percent,
  Mail,
  ShieldAlert
} from 'lucide-react';
import Button from '../../../components/Button';
import Modal from '../../../components/Modal';

const LecturerStudents = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [error, setError] = useState('');

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchIndex, setSearchIndex] = useState('');
  const [selectedProgramme, setSelectedProgramme] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');

  // Student Profile Modal State
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Attendance History Modal State
  const [selectedAttendanceStudent, setSelectedAttendanceStudent] = useState(null);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);

  // 1. Fetch assigned courses for the logged-in lecturer
  const fetchAssignedCourses = async () => {
    try {
      setLoadingCourses(true);
      setError('');
      const fetchedCourses = await academicService.getLecturerCourses();
      
      const availableCourses = (fetchedCourses && fetchedCourses.length > 0) ? fetchedCourses : [
        { code: 'CS-301', title: 'Database Systems', programme: 'BSc. Computer Science', level: 'L-300' },
        { code: 'CS-303', title: 'Programming with Python', programme: 'BSc. Computer Science', level: 'L-300' },
        { code: 'CS-305', title: 'Computer Networks', programme: 'BSc. Computer Science', level: 'L-300' },
        { code: 'CS-307', title: 'Operating Systems', programme: 'BSc. Computer Science', level: 'L-300' },
        { code: 'CS-309', title: 'Software Engineering', programme: 'BSc. Computer Science', level: 'L-300' }
      ];

      setCourses(availableCourses);
      setSelectedCourse(availableCourses[0]);
    } catch (err) {
      console.error('Failed to fetch assigned lecturer courses:', err);
      setError('Could not retrieve assigned courses.');
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    fetchAssignedCourses();
  }, []);

  // 2. Fetch students registered for selected course in current active semester
  const fetchCourseStudents = async (courseCode) => {
    if (!courseCode) return;
    try {
      setLoadingStudents(true);
      setError('');
      const data = await academicService.getCourseStudents(courseCode);
      
      if (data && data.length > 0) {
        setStudents(data);
      } else {
        setStudents(getMockStudents(courseCode));
      }
    } catch (err) {
      console.error(`Failed to load student roster for ${courseCode}:`, err);
      setStudents(getMockStudents(courseCode));
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    if (selectedCourse) {
      fetchCourseStudents(selectedCourse.code);
    }
  }, [selectedCourse]);

  // Seed mock data fallback for demo
  const getMockStudents = (courseCode) => {
    return [
      {
        id: 'COMP-2026-001',
        name: 'Mabel Darko',
        email: 'mabel.student@kstu.edu.gh',
        photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=128&h=128&fit=crop',
        programme: 'BSc. Computer Science',
        level: 'L-300',
        attendance: 94,
        status: 'Active',
        attendanceSummary: {
          totalSessions: 12,
          present: 10,
          absent: 1,
          late: 1,
          excused: 0,
          history: [
            { id: 1, date: '2026-07-15', venue: 'ICT Lab A', weekNumber: 4, meetingNumber: 1, status: 'Present' },
            { id: 2, date: '2026-07-08', venue: 'ICT Lab A', weekNumber: 3, meetingNumber: 2, status: 'Late' },
            { id: 3, date: '2026-07-01', venue: 'ICT Lab A', weekNumber: 3, meetingNumber: 1, status: 'Present' }
          ]
        },
        registeredCourses: [
          { code: courseCode, title: selectedCourse?.title || 'Database Systems' },
          { code: 'CS-303', title: 'Programming with Python' }
        ]
      },
      {
        id: 'COMP-2026-002',
        name: 'Emmanuel Asare',
        email: 'asare.student@kstu.edu.gh',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=128&h=128&fit=crop',
        programme: 'BSc. Computer Science',
        level: 'L-300',
        attendance: 88,
        status: 'Active',
        attendanceSummary: {
          totalSessions: 12,
          present: 9,
          absent: 2,
          late: 1,
          excused: 0,
          history: [
            { id: 1, date: '2026-07-15', venue: 'ICT Lab A', weekNumber: 4, meetingNumber: 1, status: 'Present' }
          ]
        },
        registeredCourses: [
          { code: courseCode, title: selectedCourse?.title || 'Database Systems' }
        ]
      },
      {
        id: 'COMP-2026-003',
        name: 'Kingsley Boateng',
        email: 'k.boateng@kstu.edu.gh',
        photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=128&h=128&fit=crop',
        programme: 'Diploma in Information Technology',
        level: 'L-200',
        attendance: 98,
        status: 'Active',
        attendanceSummary: {
          totalSessions: 12,
          present: 11,
          absent: 0,
          late: 1,
          excused: 0,
          history: [
            { id: 1, date: '2026-07-15', venue: 'ICT Lab A', weekNumber: 4, meetingNumber: 1, status: 'Present' }
          ]
        },
        registeredCourses: [
          { code: courseCode, title: selectedCourse?.title || 'Database Systems' }
        ]
      }
    ];
  };

  // Filter students
  const filteredStudents = students.filter(s => {
    const nameMatch = searchQuery.trim() === '' || s.name.toLowerCase().includes(searchQuery.toLowerCase());
    const indexMatch = searchIndex.trim() === '' || s.id.toLowerCase().includes(searchIndex.toLowerCase());
    const progMatch = selectedProgramme === 'all' || (s.programme && s.programme.toLowerCase().includes(selectedProgramme.toLowerCase()));
    const levelMatch = selectedLevel === 'all' || s.level === selectedLevel;

    return nameMatch && indexMatch && progMatch && levelMatch;
  });

  const availableProgrammes = Array.from(new Set(students.map(s => s.programme).filter(Boolean)));
  const availableLevels = Array.from(new Set(students.map(s => s.level).filter(Boolean)));

  return (
    <div className="max-w-7xl mx-auto w-full overflow-x-hidden space-y-8">
      {/* Title Banner */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-2 text-left">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Student Roster</h1>
        <p className="text-slate-500 text-sm">
          Select an assigned course to view registered students for the current active semester.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold text-left">
          {error}
        </div>
      )}

      {/* Responsive Horizontal Course Tabs (Scrollable Container) */}
      <div className="bg-white border border-slate-100 p-4 rounded-3xl shadow-sm max-w-full overflow-hidden">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none whitespace-nowrap">
          <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider px-3 whitespace-nowrap flex-shrink-0">
            Assigned Courses:
          </span>
          {loadingCourses ? (
            <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold px-4 py-2">
              <RefreshCw size={14} className="animate-spin" />
              <span>Loading assigned courses...</span>
            </div>
          ) : (
            courses.map(c => {
              const isSelected = selectedCourse && selectedCourse.code === c.code;
              return (
                <button
                  key={c.code}
                  onClick={() => setSelectedCourse(c)}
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

      {/* Search & Filter Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-6 border border-slate-100 rounded-3xl shadow-sm items-center">
        {/* Search by Name */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search by student name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent focus:bg-white text-slate-700 font-semibold"
          />
          <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
        </div>

        {/* Search by Index Number */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search by Index Number..."
            value={searchIndex}
            onChange={(e) => setSearchIndex(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent focus:bg-white text-slate-700 font-semibold"
          />
          <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
        </div>

        {/* Programme Filter */}
        <div>
          <select
            value={selectedProgramme}
            onChange={(e) => setSelectedProgramme(e.target.value)}
            className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-600 font-semibold cursor-pointer"
          >
            <option value="all">All Programmes</option>
            {availableProgrammes.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {/* Level Filter */}
        <div>
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-600 font-semibold cursor-pointer"
          >
            <option value="all">All Levels</option>
            {availableLevels.length > 0 ? (
              availableLevels.map(lvl => <option key={lvl} value={lvl}>{lvl}</option>)
            ) : (
              ['L-100', 'L-200', 'L-300', 'L-400'].map(l => <option key={l} value={l}>{l}</option>)
            )}
          </select>
        </div>
      </div>

      {/* Registered Students View-Only Table */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row justify-between md:items-center pb-4 border-b border-slate-100 text-left gap-2">
          <div>
            <h3 className="font-extrabold text-primary text-base flex items-center gap-2">
              <span>{selectedCourse?.code} - {selectedCourse?.title}</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-accent/15 text-accent font-bold">
                {filteredStudents.length} Students Registered (Active Semester)
              </span>
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              All students listed belong strictly to the current active semester.
            </p>
          </div>
        </div>

        {loadingStudents ? (
          <div className="text-center py-16">
            <RefreshCw className="animate-spin text-accent mx-auto" size={32} />
            <p className="text-xs text-slate-400 font-semibold mt-3">Loading active semester student roster...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-16 bg-slate-50/50 border border-slate-200 border-dashed rounded-2xl">
            <Users size={36} className="text-slate-300 mx-auto" />
            <h4 className="text-slate-600 text-xs font-bold mt-2">No registered students found</h4>
            <p className="text-[10px] text-slate-400 mt-1">
              No students are registered for {selectedCourse?.code} in the current active semester.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-100">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                  <th className="py-4 px-4">Profile Photo</th>
                  <th className="py-4 px-4">Full Name</th>
                  <th className="py-4 px-4">Index Number</th>
                  <th className="py-4 px-4">Programme</th>
                  <th className="py-4 px-4 text-center">Level</th>
                  <th className="py-4 px-4 text-center">Attendance %</th>
                  <th className="py-4 px-4 text-center">Status</th>
                  <th className="py-4 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-slate-600 text-xs">
                {filteredStudents.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/60 transition-colors text-left">
                    {/* Profile Photo */}
                    <td className="py-3 px-4">
                      {st.photo ? (
                        <img
                          src={st.photo}
                          alt={st.name}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-accent/20 text-accent flex items-center justify-center font-black flex-shrink-0 border border-accent/30">
                          {st.name.charAt(0)}
                        </div>
                      )}
                    </td>

                    {/* Full Name */}
                    <td className="py-3 px-4">
                      <span className="font-extrabold text-slate-800 block leading-tight">{st.name}</span>
                      <span className="text-[10px] text-slate-400 font-semibold">{st.email}</span>
                    </td>

                    {/* Index Number */}
                    <td className="py-3 px-4 font-mono font-bold text-slate-600">{st.id}</td>

                    {/* Programme */}
                    <td className="py-3 px-4 font-semibold text-slate-600 truncate max-w-[180px]" title={st.programme}>
                      {st.programme}
                    </td>

                    {/* Level */}
                    <td className="py-3 px-4 text-center font-bold text-slate-600">
                      {st.level}
                    </td>

                    {/* Attendance Percentage */}
                    <td className="py-3 px-4 text-center font-bold">
                      <button
                        onClick={() => {
                          setSelectedAttendanceStudent(st);
                          setIsAttendanceModalOpen(true);
                        }}
                        className={`px-3 py-1 rounded-xl text-[11px] font-black border transition-all ${
                          st.attendance >= 85
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100'
                            : st.attendance >= 70
                            ? 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100'
                            : 'bg-red-50 text-red-700 border-red-100 hover:bg-red-100'
                        }`}
                        title="Click to view attendance summary"
                      >
                        {st.attendance}%
                      </button>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4 text-center">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                        {st.status || 'Active'}
                      </span>
                    </td>

                    {/* Action: View Profile */}
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        className="font-bold text-xs flex items-center gap-1 ml-auto"
                        onClick={() => {
                          setSelectedStudent(st);
                          setIsProfileModalOpen(true);
                        }}
                      >
                        <Eye size={13} />
                        <span>View Profile</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* READ-ONLY VIEW STUDENT PROFILE MODAL                         */}
      {/* ============================================================ */}
      {isProfileModalOpen && selectedStudent && (
        <Modal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          title="Student Academic Profile"
          size="lg"
        >
          <div className="space-y-6 text-left">
            {/* Header / Student Identity */}
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              {selectedStudent.photo ? (
                <img
                  src={selectedStudent.photo}
                  alt={selectedStudent.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-accent shadow-sm"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-accent/20 text-accent flex items-center justify-center text-xl font-black border border-accent/40">
                  {selectedStudent.name.charAt(0)}
                </div>
              )}
              <div className="space-y-1">
                <h3 className="text-lg font-extrabold text-primary">{selectedStudent.name}</h3>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
                  <span className="px-2.5 py-0.5 rounded-lg bg-accent/15 text-accent font-black uppercase font-mono">
                    {selectedStudent.id}
                  </span>
                  <span>•</span>
                  <span>{selectedStudent.programme}</span>
                </div>
              </div>
            </div>

            {/* Read-Only Notice */}
            <div className="p-3 bg-amber-50 border border-amber-100 rounded-2xl text-[11px] font-bold text-amber-800 flex items-center gap-2">
              <ShieldAlert size={16} className="text-amber-600 flex-shrink-0" />
              <span>This profile is READ-ONLY. Lecturer cannot edit Name, Index Number, Email, Programme, or Level.</span>
            </div>

            {/* PERSONAL DETAILS GRID */}
            <div className="space-y-2">
              <h4 className="font-extrabold text-primary text-xs uppercase tracking-wider">Personal Details</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs font-semibold text-slate-600">
                <div className="p-3 bg-slate-50 rounded-xl space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Full Name</span>
                  <p className="text-slate-800 font-bold">{selectedStudent.name}</p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Index Number</span>
                  <p className="text-slate-800 font-mono font-bold">{selectedStudent.id}</p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">School Email</span>
                  <p className="text-slate-800 font-bold truncate">{selectedStudent.email}</p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Programme</span>
                  <p className="text-slate-800 font-bold truncate">{selectedStudent.programme}</p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Level</span>
                  <p className="text-slate-800 font-bold">{selectedStudent.level}</p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl space-y-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Academic Status</span>
                  <p className="text-emerald-600 font-bold">{selectedStudent.status || 'Active'}</p>
                </div>
              </div>
            </div>

            {/* ACADEMIC DETAILS - CURRENT ACTIVE SEMESTER ONLY */}
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <h4 className="font-extrabold text-primary text-xs uppercase tracking-wider">
                Current Active Semester Registered Courses
              </h4>

              {selectedStudent.registeredCourses && selectedStudent.registeredCourses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {selectedStudent.registeredCourses.map(rc => (
                    <div key={rc.code} className="p-3 bg-slate-50/80 rounded-xl border border-slate-100 flex items-center justify-between text-xs font-semibold">
                      <span className="font-mono font-extrabold text-primary">{rc.code}</span>
                      <span className="text-slate-700 font-bold truncate ml-2">{rc.title}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Registered for {selectedCourse?.code}: {selectedCourse?.title}</p>
              )}
            </div>

            {/* ATTENDANCE SUMMARY DETAILS */}
            <div className="p-4 bg-emerald-50/60 border border-emerald-100 rounded-2xl space-y-2">
              <div className="flex justify-between items-center">
                <h4 className="font-extrabold text-emerald-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar size={14} className="text-emerald-600" />
                  <span>Attendance Percentage & Summary</span>
                </h4>
                <span className="text-sm font-black text-emerald-700">{selectedStudent.attendance}%</span>
              </div>

              {selectedStudent.attendanceSummary && (
                <div className="grid grid-cols-5 gap-2 text-center text-xs font-bold pt-1">
                  <div className="p-2 bg-white rounded-xl border border-emerald-100">
                    <span className="text-[9px] text-slate-400 uppercase block">Total</span>
                    <span className="text-slate-800 text-sm font-black">{selectedStudent.attendanceSummary.totalSessions}</span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-emerald-100">
                    <span className="text-[9px] text-emerald-600 uppercase block">Present</span>
                    <span className="text-emerald-700 text-sm font-black">{selectedStudent.attendanceSummary.present}</span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-emerald-100">
                    <span className="text-[9px] text-red-500 uppercase block">Absent</span>
                    <span className="text-red-600 text-sm font-black">{selectedStudent.attendanceSummary.absent}</span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-emerald-100">
                    <span className="text-[9px] text-amber-500 uppercase block">Late</span>
                    <span className="text-amber-600 text-sm font-black">{selectedStudent.attendanceSummary.late}</span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-emerald-100">
                    <span className="text-[9px] text-blue-500 uppercase block">Excused</span>
                    <span className="text-blue-600 text-sm font-black">{selectedStudent.attendanceSummary.excused}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <Button variant="primary" onClick={() => setIsProfileModalOpen(false)}>
                Close Profile
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ATTENDANCE HISTORY LOGS MODAL */}
      {isAttendanceModalOpen && selectedAttendanceStudent && (
        <Modal
          isOpen={isAttendanceModalOpen}
          onClose={() => setIsAttendanceModalOpen(false)}
          title={`Attendance Logs - ${selectedAttendanceStudent.name}`}
          size="lg"
        >
          <div className="space-y-6 text-left">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-primary text-sm">{selectedAttendanceStudent.name}</h3>
                <p className="text-xs text-slate-400 font-mono">{selectedAttendanceStudent.id} • {selectedCourse?.code}</p>
              </div>
              <div className="text-right">
                <span className="text-lg font-black text-emerald-600 block">
                  {selectedAttendanceStudent.attendance}%
                </span>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Attendance Ratio</span>
              </div>
            </div>

            {selectedAttendanceStudent.attendanceSummary?.history && selectedAttendanceStudent.attendanceSummary.history.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {selectedAttendanceStudent.attendanceSummary.history.map((sess) => (
                  <div key={sess.id} className="py-3 flex justify-between items-center text-xs font-semibold">
                    <div className="space-y-0.5">
                      <span className="font-bold text-slate-800 block">
                        Week {sess.weekNumber || 1} - Session #{sess.meetingNumber || 1}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium block">
                        {sess.date} • {sess.venue}
                      </span>
                    </div>
                    <div>
                      <span className={`px-3 py-1 rounded-xl text-xs font-black border ${
                        sess.status === 'Present'
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                          : sess.status === 'Late'
                          ? 'bg-amber-50 text-amber-600 border-amber-100'
                          : sess.status === 'Excused'
                          ? 'bg-blue-50 text-blue-600 border-blue-100'
                          : 'bg-red-50 text-red-600 border-red-100'
                      }`}>
                        {sess.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-xs text-slate-400 py-8">
                No session logs recorded yet for this student.
              </p>
            )}

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <Button variant="outline" onClick={() => setIsAttendanceModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default LecturerStudents;
