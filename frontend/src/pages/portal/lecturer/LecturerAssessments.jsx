import React, { useState, useEffect } from 'react';
import { academicService } from '../../../services/academicService';
import {
  BookOpen,
  FileText,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Edit2,
  Users,
  Search,
  Check
} from 'lucide-react';
import Button from '../../../components/Button';

const LecturerAssessments = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [error, setError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Inline editing state per student
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [scoresForm, setScoresForm] = useState({
    t1: 0,
    t2: 0,
    quiz: 0,
    lab: 0,
    practical: 0,
    project: 0,
    exam: 0
  });
  const [savingScoreId, setSavingScoreId] = useState(null);

  // 1. Fetch assigned courses for the logged-in lecturer
  const fetchAssignedCourses = async () => {
    try {
      setLoadingCourses(true);
      setError('');
      const fetchedCourses = await academicService.getLecturerCourses();
      
      const availableCourses = (fetchedCourses && fetchedCourses.length > 0) ? fetchedCourses : [
        { code: 'CS-301', title: 'Database Systems' },
        { code: 'CS-303', title: 'Programming with Python' },
        { code: 'CS-305', title: 'Computer Networks' },
        { code: 'CS-307', title: 'Operating Systems' },
        { code: 'CS-309', title: 'Software Engineering' }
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

  // 2. Fetch students registered for selected course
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
      console.error(`Failed to load students for ${courseCode}:`, err);
      setStudents(getMockStudents(courseCode));
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    if (selectedCourse) {
      fetchCourseStudents(selectedCourse.code);
      setEditingStudentId(null);
    }
  }, [selectedCourse]);

  // Seed mock data fallback for demo
  const getMockStudents = (courseCode) => {
    return [
      {
        id: 'COMP-2026-001',
        name: 'Mabel Darko',
        photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=128&h=128&fit=crop',
        t1: 5,
        t2: 5,
        quiz: 4,
        lab: 9,
        practical: 4,
        project: 8,
        ca: 35,
        exam: 48,
        total: 83,
        grade: 'A+'
      },
      {
        id: 'COMP-2026-002',
        name: 'Emmanuel Asare',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=128&h=128&fit=crop',
        t1: 4,
        t2: 4,
        quiz: 3,
        lab: 7,
        practical: 3,
        project: 7,
        ca: 28,
        exam: 42,
        total: 70,
        grade: 'A-'
      },
      {
        id: 'COMP-2026-003',
        name: 'Kingsley Boateng',
        photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=128&h=128&fit=crop',
        t1: 5,
        t2: 5,
        quiz: 5,
        lab: 10,
        practical: 5,
        project: 9,
        ca: 39,
        exam: 52,
        total: 91,
        grade: 'A+'
      }
    ];
  };

  // Helper calculation for KSTU grade scale
  const computeKstuGrade = (caTotal, examScore) => {
    const total = Math.min(100, Math.max(0, (parseFloat(caTotal) || 0) + (parseFloat(examScore) || 0)));
    if (total >= 80) return 'A+';
    if (total >= 75) return 'A';
    if (total >= 70) return 'A-';
    if (total >= 65) return 'B+';
    if (total >= 60) return 'B';
    if (total >= 55) return 'C+';
    if (total >= 50) return 'C';
    if (total >= 45) return 'D';
    return 'F';
  };

  // Start editing student
  const startEditingStudent = (st) => {
    setEditingStudentId(st.id);
    setScoresForm({
      t1: st.t1 !== undefined ? st.t1 : 0,
      t2: st.t2 !== undefined ? st.t2 : 0,
      quiz: st.quiz !== undefined ? st.quiz : 0,
      lab: st.lab !== undefined ? st.lab : 0,
      practical: st.practical !== undefined ? st.practical : 0,
      project: st.project !== undefined ? st.project : 0,
      exam: st.exam !== undefined ? st.exam : 0
    });
  };

  // Save student scores with strict component bound validations
  const handleSaveScores = async (studentId) => {
    try {
      setSavingScoreId(studentId);

      // Validate bounds
      const valT1 = Math.min(5, Math.max(0, parseFloat(scoresForm.t1) || 0));
      const valT2 = Math.min(5, Math.max(0, parseFloat(scoresForm.t2) || 0));
      const valQuiz = Math.min(5, Math.max(0, parseFloat(scoresForm.quiz) || 0));
      const valLab = Math.min(10, Math.max(0, parseFloat(scoresForm.lab) || 0));
      const valPrac = Math.min(5, Math.max(0, parseFloat(scoresForm.practical) || 0));
      const valProj = Math.min(10, Math.max(0, parseFloat(scoresForm.project) || 0));
      const valExam = Math.min(60, Math.max(0, parseFloat(scoresForm.exam) || 0));

      const caTotal = Math.min(40, valT1 + valT2 + valQuiz + valLab + valPrac + valProj);
      const totalScore = Math.min(100, caTotal + valExam);
      const grade = computeKstuGrade(caTotal, valExam);

      await academicService.updateStudentScores({
        studentProfileId: studentId,
        courseCode: selectedCourse.code,
        t1: valT1,
        t2: valT2,
        quiz: valQuiz,
        lab: valLab,
        practical: valPrac,
        project: valProj,
        caScore: caTotal,
        examScore: valExam
      });

      // Update local state
      setStudents(students.map(s => {
        if (s.id === studentId) {
          return {
            ...s,
            t1: valT1,
            t2: valT2,
            quiz: valQuiz,
            lab: valLab,
            practical: valPrac,
            project: valProj,
            ca: caTotal,
            exam: valExam,
            total: totalScore,
            grade
          };
        }
        return s;
      }));

      setEditingStudentId(null);
      setSaveSuccess(`Successfully updated marks for ${studentId}. Total: ${totalScore}/100 (${grade})`);
      setTimeout(() => setSaveSuccess(''), 4000);
    } catch (err) {
      alert('Failed to save assessment scores: ' + (err.message || 'Unknown error'));
    } finally {
      setSavingScoreId(null);
    }
  };

  const filteredStudents = students.filter(s =>
    searchQuery.trim() === '' ||
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto w-full overflow-x-hidden space-y-8">
      {/* Banner */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-2 text-left">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Assessment Logs</h1>
        <p className="text-slate-500 text-sm">
          Enter and edit Continuous Assessment (40 Marks) and Final Examination (60 Marks) scores for active semester courses.
        </p>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs font-semibold flex items-center gap-3 text-left">
          <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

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
              <span>Loading courses...</span>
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
                      ? 'bg-accent border-accent text-white shadow-md shadow-accent/10 scale-[1.02]'
                      : 'bg-slate-50/70 border-slate-200/80 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <BookOpen size={14} className={isSelected ? 'text-white' : 'text-slate-400'} />
                  <span>{c.code}: {c.title}</span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-6 border border-slate-100 rounded-3xl shadow-sm">
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Search student by name or index number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent focus:bg-white text-slate-700 font-semibold"
          />
          <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
        </div>
      </div>

      {/* Assessment Sheet Table */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row justify-between md:items-center pb-4 border-b border-slate-100 text-left gap-2">
          <div>
            <h3 className="font-extrabold text-primary text-base flex items-center gap-2">
              <span>{selectedCourse?.code} - Marks Entry Sheet</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold">
                {filteredStudents.length} Students
              </span>
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Continuous Assessment (40 Marks) + Final Examination (60 Marks) = Overall Total (100 Marks).
            </p>
          </div>
        </div>

        {loadingStudents ? (
          <div className="text-center py-16">
            <RefreshCw className="animate-spin text-accent mx-auto" size={32} />
            <p className="text-xs text-slate-400 font-semibold mt-3">Loading assessment list...</p>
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
                <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/70">
                  <th className="py-3.5 px-4">Profile</th>
                  <th className="py-3.5 px-4">Full Name</th>
                  <th className="py-3.5 px-4">Index Number</th>
                  <th className="py-3.5 px-2 text-center bg-blue-50/40 text-blue-800">Test 1 (5)</th>
                  <th className="py-3.5 px-2 text-center bg-blue-50/40 text-blue-800">Test 2 (5)</th>
                  <th className="py-3.5 px-2 text-center bg-blue-50/40 text-blue-800">Quiz (5)</th>
                  <th className="py-3.5 px-2 text-center bg-blue-50/40 text-blue-800">Lab (10)</th>
                  <th className="py-3.5 px-2 text-center bg-blue-50/40 text-blue-800">Prac (5)</th>
                  <th className="py-3.5 px-2 text-center bg-blue-50/40 text-blue-800">Proj (10)</th>
                  <th className="py-3.5 px-3 text-center bg-blue-100/60 font-black text-blue-900">CA Total (40)</th>
                  <th className="py-3.5 px-3 text-center bg-purple-50/40 text-purple-800">Exam (60)</th>
                  <th className="py-3.5 px-3 text-center bg-accent/15 font-black text-accent">Total (100)</th>
                  <th className="py-3.5 px-3 text-center font-black">Grade</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-slate-600 text-xs font-semibold">
                {filteredStudents.map((st) => {
                  const isEditing = editingStudentId === st.id;
                  const isSaving = savingScoreId === st.id;

                  const curT1 = isEditing ? Math.min(5, Math.max(0, parseFloat(scoresForm.t1) || 0)) : (st.t1 || 0);
                  const curT2 = isEditing ? Math.min(5, Math.max(0, parseFloat(scoresForm.t2) || 0)) : (st.t2 || 0);
                  const curQuiz = isEditing ? Math.min(5, Math.max(0, parseFloat(scoresForm.quiz) || 0)) : (st.quiz || 0);
                  const curLab = isEditing ? Math.min(10, Math.max(0, parseFloat(scoresForm.lab) || 0)) : (st.lab || 0);
                  const curPrac = isEditing ? Math.min(5, Math.max(0, parseFloat(scoresForm.practical) || 0)) : (st.practical || 0);
                  const curProj = isEditing ? Math.min(10, Math.max(0, parseFloat(scoresForm.project) || 0)) : (st.project || 0);
                  const curExam = isEditing ? Math.min(60, Math.max(0, parseFloat(scoresForm.exam) || 0)) : (st.exam || 0);

                  const liveCA = Math.min(40, curT1 + curT2 + curQuiz + curLab + curPrac + curProj);
                  const liveTotal = Math.min(100, liveCA + curExam);
                  const liveGrade = computeKstuGrade(liveCA, curExam);

                  return (
                    <tr key={st.id} className="hover:bg-slate-50/60 transition-colors">
                      {/* Photo */}
                      <td className="py-3 px-4">
                        {st.photo ? (
                          <img
                            src={st.photo}
                            alt={st.name}
                            className="w-9 h-9 rounded-xl object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-xl bg-accent/20 text-accent flex items-center justify-center font-black border border-accent/30">
                            {st.name.charAt(0)}
                          </div>
                        )}
                      </td>

                      {/* Full Name */}
                      <td className="py-3 px-4 font-extrabold text-slate-800">{st.name}</td>

                      {/* Index Number */}
                      <td className="py-3 px-4 font-mono font-bold text-slate-500">{st.id}</td>

                      {isEditing ? (
                        <>
                          <td className="py-2 px-1 text-center">
                            <input
                              type="number"
                              max={5}
                              min={0}
                              value={scoresForm.t1}
                              onChange={(e) => setScoresForm({ ...scoresForm, t1: e.target.value })}
                              className="w-12 px-1 py-1 text-center border border-slate-300 rounded-lg text-xs font-bold focus:outline-none focus:border-accent"
                            />
                          </td>
                          <td className="py-2 px-1 text-center">
                            <input
                              type="number"
                              max={5}
                              min={0}
                              value={scoresForm.t2}
                              onChange={(e) => setScoresForm({ ...scoresForm, t2: e.target.value })}
                              className="w-12 px-1 py-1 text-center border border-slate-300 rounded-lg text-xs font-bold focus:outline-none focus:border-accent"
                            />
                          </td>
                          <td className="py-2 px-1 text-center">
                            <input
                              type="number"
                              max={5}
                              min={0}
                              value={scoresForm.quiz}
                              onChange={(e) => setScoresForm({ ...scoresForm, quiz: e.target.value })}
                              className="w-12 px-1 py-1 text-center border border-slate-300 rounded-lg text-xs font-bold focus:outline-none focus:border-accent"
                            />
                          </td>
                          <td className="py-2 px-1 text-center">
                            <input
                              type="number"
                              max={10}
                              min={0}
                              value={scoresForm.lab}
                              onChange={(e) => setScoresForm({ ...scoresForm, lab: e.target.value })}
                              className="w-12 px-1 py-1 text-center border border-slate-300 rounded-lg text-xs font-bold focus:outline-none focus:border-accent"
                            />
                          </td>
                          <td className="py-2 px-1 text-center">
                            <input
                              type="number"
                              max={5}
                              min={0}
                              value={scoresForm.practical}
                              onChange={(e) => setScoresForm({ ...scoresForm, practical: e.target.value })}
                              className="w-12 px-1 py-1 text-center border border-slate-300 rounded-lg text-xs font-bold focus:outline-none focus:border-accent"
                            />
                          </td>
                          <td className="py-2 px-1 text-center">
                            <input
                              type="number"
                              max={10}
                              min={0}
                              value={scoresForm.project}
                              onChange={(e) => setScoresForm({ ...scoresForm, project: e.target.value })}
                              className="w-12 px-1 py-1 text-center border border-slate-300 rounded-lg text-xs font-bold focus:outline-none focus:border-accent"
                            />
                          </td>
                          <td className="py-3 px-3 text-center bg-blue-100/60 font-black text-blue-900 text-sm">
                            {liveCA}
                          </td>
                          <td className="py-2 px-1 text-center">
                            <input
                              type="number"
                              max={60}
                              min={0}
                              value={scoresForm.exam}
                              onChange={(e) => setScoresForm({ ...scoresForm, exam: e.target.value })}
                              className="w-14 px-1 py-1 text-center border border-slate-300 rounded-lg text-xs font-bold focus:outline-none focus:border-accent"
                            />
                          </td>
                          <td className="py-3 px-3 text-center bg-accent/15 font-black text-accent text-sm">
                            {liveTotal}
                          </td>
                          <td className="py-3 px-3 text-center font-black text-slate-800 text-sm">
                            {liveGrade}
                          </td>
                          <td className="py-2 px-4 text-right">
                            <Button
                              variant="primary"
                              size="sm"
                              className="flex items-center gap-1 font-bold text-xs py-1.5 px-3 ml-auto"
                              onClick={() => handleSaveScores(st.id)}
                              disabled={isSaving}
                            >
                              <Save size={12} />
                              <span>{isSaving ? 'Saving...' : 'Save Marks'}</span>
                            </Button>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="py-3 px-2 text-center font-semibold text-slate-700">{st.t1 || 0}</td>
                          <td className="py-3 px-2 text-center font-semibold text-slate-700">{st.t2 || 0}</td>
                          <td className="py-3 px-2 text-center font-semibold text-slate-700">{st.quiz || 0}</td>
                          <td className="py-3 px-2 text-center font-semibold text-slate-700">{st.lab || 0}</td>
                          <td className="py-3 px-2 text-center font-semibold text-slate-700">{st.practical || 0}</td>
                          <td className="py-3 px-2 text-center font-semibold text-slate-700">{st.project || 0}</td>
                          <td className="py-3 px-3 text-center bg-blue-50 font-black text-blue-900 text-sm">
                            {st.ca || 0}
                          </td>
                          <td className="py-3 px-3 text-center font-extrabold text-slate-700">{st.exam || 0}</td>
                          <td className="py-3 px-3 text-center bg-accent/15 font-black text-accent text-sm">
                            {st.total || 0}
                          </td>
                          <td className="py-3 px-3 text-center font-black text-slate-800 text-sm">
                            {st.grade || '-'}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-accent hover:text-accent-dark font-bold text-xs flex items-center gap-1 ml-auto"
                              onClick={() => startEditingStudent(st)}
                            >
                              <Edit2 size={12} />
                              <span>Edit Marks</span>
                            </Button>
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default LecturerAssessments;
