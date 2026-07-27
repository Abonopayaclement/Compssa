import React, { useState, useEffect } from 'react';
import { academicService } from '../../../services/academicService';
import { assignmentService } from '../../../services/assignmentService';
import {
  FileText,
  PlusCircle,
  Calendar,
  Users,
  CheckCircle2,
  AlertCircle,
  Download,
  Save,
  Clock,
  ArrowLeft,
  RefreshCw,
  BookOpen,
  Eye,
  Send,
  Trash2,
  Edit,
  XCircle,
  Paperclip,
  CheckCheck
} from 'lucide-react';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import Modal from '../../../components/Modal';

const LecturerAssignments = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Selected assignment for submission review roster
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [viewSubmissionModal, setViewSubmissionModal] = useState(null);
  const [gradingSubId, setGradingSubId] = useState(null);
  const [editGrade, setEditGrade] = useState('');
  const [editFeedback, setEditFeedback] = useState('');
  const [savingGrade, setSavingGrade] = useState(false);

  // New assignment form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newInstructions, setNewInstructions] = useState('');
  const [newReleaseDate, setNewReleaseDate] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [newDueTime, setNewDueTime] = useState('23:59');
  const [newMaxPoints, setNewMaxPoints] = useState(100);
  const [newAllowedTypes, setNewAllowedTypes] = useState('.pdf,.doc,.docx,.ppt,.pptx,.txt,.zip,.rar,.jpg,.jpeg,.png');
  const [newMaxSize, setNewMaxSize] = useState(10);
  const [attachmentName, setAttachmentName] = useState('');
  const [savingAssignment, setSavingAssignment] = useState(false);

  // 1. Fetch lecturer courses
  const fetchLecturerCourses = async () => {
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
      setError('Could not retrieve assigned courses.');
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    fetchLecturerCourses();
  }, []);

  // 2. Fetch assignments for selected course
  const fetchAssignments = async (courseCode) => {
    if (!courseCode) return;
    try {
      setLoadingAssignments(true);
      setError('');
      const data = await assignmentService.getAssignments(courseCode);
      
      if (data && Array.isArray(data)) {
        setAssignments(data);
      } else {
        setAssignments(getMockAssignments(courseCode));
      }
    } catch (err) {
      console.error('Failed to fetch course assignments:', err);
      setAssignments(getMockAssignments(courseCode));
    } finally {
      setLoadingAssignments(false);
    }
  };

  useEffect(() => {
    if (selectedCourse && !activeAssignment) {
      fetchAssignments(selectedCourse.code);
    }
  }, [selectedCourse, activeAssignment]);

  // Seed mock data fallback
  const getMockAssignments = (courseCode) => {
    return [
      {
        id: 101,
        title: 'Lab Project 2: Relational Schema & Normalization',
        description: 'Design 3NF normalized database schema for the university platform.',
        instructions: 'Include ER diagrams, SQL DDL scripts, and test queries.',
        createdAt: '2026-07-15T09:00:00Z',
        deadline: new Date(Date.now() + 86400000 * 3).toISOString(),
        maxPoints: 100,
        allowedTypes: '.pdf,.doc,.docx,.zip',
        maxSizeMb: 10,
        courseCode,
        totalStudentsCount: 35,
        submissionsCount: 24,
        pendingCount: 11,
        submissionProgress: 68,
        category: 'Active',
        submittedStudents: [
          { submissionId: 1, studentId: 'COMP-2026-001', studentName: 'Mabel Darko', programme: 'BSc. Computer Science', level: 'L-300', submittedAt: '2026-07-20T14:30:00Z', status: 'Submitted', isLate: false, filename: 'mabel_schema.zip' },
          { submissionId: 2, studentId: 'COMP-2026-002', studentName: 'Emmanuel Asare', programme: 'BSc. Computer Science', level: 'L-300', submittedAt: '2026-07-21T16:45:00Z', status: 'Submitted', isLate: false, filename: 'asare_database.pdf' }
        ],
        pendingStudents: []
      },
      {
        id: 102,
        title: 'Assignment 3: Distributed B-Tree Indexing Benchmark',
        description: 'Benchmark indexing performance in PostgreSQL vs MySQL.',
        instructions: 'Document execution plan comparisons.',
        createdAt: '2026-07-25T09:00:00Z',
        deadline: new Date(Date.now() + 86400000 * 10).toISOString(),
        maxPoints: 50,
        allowedTypes: '.pdf,.doc,.docx',
        maxSizeMb: 5,
        courseCode,
        totalStudentsCount: 35,
        submissionsCount: 0,
        pendingCount: 35,
        submissionProgress: 0,
        category: 'Upcoming',
        submittedStudents: [],
        pendingStudents: []
      },
      {
        id: 103,
        title: 'Assignment 1: SQL Query Optimization & Joins',
        description: 'Optimize complex multi-table SQL queries.',
        instructions: 'Submit execution output files.',
        createdAt: '2026-07-01T09:00:00Z',
        deadline: new Date(Date.now() - 86400000 * 5).toISOString(),
        maxPoints: 50,
        allowedTypes: '.pdf,.doc,.docx',
        maxSizeMb: 5,
        courseCode,
        totalStudentsCount: 35,
        submissionsCount: 32,
        pendingCount: 3,
        submissionProgress: 91,
        avgScore: 42.5,
        highestScore: 50,
        lowestScore: 28,
        category: 'Past',
        submittedStudents: [
          { submissionId: 3, studentId: 'COMP-2026-001', studentName: 'Mabel Darko', programme: 'BSc. Computer Science', level: 'L-300', submittedAt: '2026-07-14T10:00:00Z', status: 'Graded', grade: 48, feedback: 'Excellent query optimization!', isLate: false, filename: 'mabel_sql.pdf' }
        ],
        pendingStudents: []
      }
    ];
  };

  // 3. Load Submissions for selected assignment
  const loadAssignmentSubmissions = async (assignment) => {
    try {
      setActiveAssignment(assignment);
      setLoadingSubmissions(true);
      const data = await assignmentService.getSubmissions(assignment.id);
      
      if (data && data.length > 0) {
        setSubmissions(data);
      } else if (assignment.submittedStudents) {
        setSubmissions(assignment.submittedStudents);
      } else {
        setSubmissions([]);
      }
    } catch (err) {
      console.error('Failed to load submissions:', err);
      setSubmissions(assignment.submittedStudents || []);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  // 4. Create New Assignment
  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!newTitle || !newDueDate) return;

    try {
      setSavingAssignment(true);
      const combinedDeadline = `${newDueDate}T${newDueTime || '23:59'}:00`;

      await assignmentService.createAssignment({
        title: newTitle,
        description: newDesc,
        instructions: newInstructions,
        releaseDate: newReleaseDate,
        deadline: combinedDeadline,
        maxPoints: parseInt(newMaxPoints) || 100,
        allowedTypes: newAllowedTypes,
        maxSizeMb: parseInt(newMaxSize) || 10,
        courseCode: selectedCourse.code
      });

      setSuccessMsg(`Assignment "${newTitle}" published for ${selectedCourse.code}. Notifications sent to registered students!`);
      setIsCreateModalOpen(false);

      // Reset form
      setNewTitle('');
      setNewDesc('');
      setNewInstructions('');
      setNewReleaseDate('');
      setNewDueDate('');
      setNewDueTime('23:59');
      setNewMaxPoints(100);
      setNewAllowedTypes('.pdf,.doc,.docx,.ppt,.pptx,.txt,.zip,.rar,.jpg,.jpeg,.png');
      setNewMaxSize(10);

      fetchAssignments(selectedCourse.code);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert('Failed to publish assignment: ' + (err.message || 'Error occurred'));
    } finally {
      setSavingAssignment(false);
    }
  };

  // Delete Assignment
  const handleDeleteAssignment = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete assignment "${title}"?`)) return;
    try {
      await assignmentService.deleteAssignment(id);
      setSuccessMsg(`Assignment "${title}" deleted successfully.`);
      fetchAssignments(selectedCourse.code);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert('Failed to delete assignment: ' + err.message);
    }
  };

  // Grade / Return Submission
  const handleSaveGrade = async (submissionId, statusOverride = 'Graded') => {
    try {
      setSavingGrade(true);
      const gradeVal = parseFloat(editGrade) || 0;
      await assignmentService.gradeSubmission(submissionId, gradeVal, editFeedback);

      setSubmissions(submissions.map(sub => {
        if (sub.id === submissionId || sub.submissionId === submissionId) {
          return {
            ...sub,
            grade: gradeVal,
            feedback: editFeedback,
            status: statusOverride
          };
        }
        return sub;
      }));

      setGradingSubId(null);
      setSuccessMsg('Submission graded and returned to student successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert('Failed to save grade: ' + (err.message || 'Error occurred'));
    } finally {
      setSavingGrade(false);
    }
  };

  // Group assignments into Active, Upcoming, and Past
  const now = new Date();
  const activeAssignmentsList = assignments.filter(a => a.category === 'Active' || (new Date(a.deadline) >= now && (!a.createdAt || new Date(a.createdAt) <= now)));
  const upcomingAssignmentsList = assignments.filter(a => a.category === 'Upcoming' || (a.createdAt && new Date(a.createdAt) > now));
  const pastAssignmentsList = assignments.filter(a => a.category === 'Past' || new Date(a.deadline) < now);

  return (
    <div className="max-w-7xl mx-auto w-full overflow-x-hidden space-y-8 text-left">
      {/* Banner */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-primary">Course Assignments Management</h1>
            <p className="text-slate-500 text-sm mt-1">
              Publish coursework directives, monitor submission progress, download student files, grade deliverables, and return feedback.
            </p>
          </div>
          <Button
            variant="primary"
            className="flex items-center gap-2 font-bold self-start md:self-auto"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <PlusCircle size={16} />
            <span>Create New Assignment</span>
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

      {/* Course Tabs Across Top (Horizontal Scrollable Container, Non-Stretching) */}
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
                    setActiveAssignment(null);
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

      {/* Main View Flow: Active Assignment Submissions Detail OR Categorized Assignment List */}
      {activeAssignment ? (
        /* ============================================================ */
        /* SUBMISSIONS ROSTER VIEW FOR SELECTED ASSIGNMENT              */
        /* ============================================================ */
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 pb-4 border-b border-slate-100">
            <div>
              <button
                onClick={() => setActiveAssignment(null)}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-primary transition-colors font-bold mb-2"
              >
                <ArrowLeft size={14} />
                <span>Back to Course Assignments</span>
              </button>
              <h3 className="font-extrabold text-primary text-xl leading-tight">
                {activeAssignment.title}
              </h3>
              <p className="text-xs text-slate-500 mt-1 font-semibold">
                Course: <span className="font-bold text-primary">{activeAssignment.courseCode}</span> • Deadline: <span className="text-orange-600 font-bold">{new Date(activeAssignment.deadline).toLocaleString()}</span> • Maximum Score: <span className="font-bold text-slate-800">{activeAssignment.maxPoints} pts</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-700 font-extrabold text-xs rounded-xl">
                {submissions.length} Submissions Total
              </span>
            </div>
          </div>

          {loadingSubmissions ? (
            <div className="text-center py-16">
              <RefreshCw className="animate-spin text-accent mx-auto" size={32} />
              <p className="text-xs text-slate-400 font-semibold mt-3">Loading student submissions...</p>
            </div>
          ) : submissions.length === 0 ? (
            <div className="text-center py-16 bg-slate-50/50 border border-slate-200 border-dashed rounded-2xl">
              <Users size={36} className="text-slate-300 mx-auto" />
              <h4 className="text-slate-600 text-xs font-bold mt-2">No submissions uploaded yet</h4>
              <p className="text-[10px] text-slate-400 mt-1">
                Students registered in {activeAssignment.courseCode} have not submitted files for this assignment yet.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-100">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50/70">
                    <th className="py-4 px-4">Student Name</th>
                    <th className="py-4 px-4">Index Number</th>
                    <th className="py-4 px-4">Programme & Level</th>
                    <th className="py-4 px-4">Submission Time</th>
                    <th className="py-4 px-4 text-center">Submission Status</th>
                    <th className="py-4 px-4 text-center">Grade Score</th>
                    <th className="py-4 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-slate-600 text-xs font-semibold">
                  {submissions.map((sub) => {
                    const subId = sub.id || sub.submissionId;
                    const isGraded = sub.status === 'Graded' || sub.status === 'Returned';
                    const isLate = sub.isLate || (new Date(sub.submittedAt) > new Date(activeAssignment.deadline));

                    return (
                      <tr key={subId} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-4 px-4 font-extrabold text-slate-800">{sub.studentName}</td>
                        <td className="py-4 px-4 font-mono font-bold text-slate-500">{sub.studentId}</td>
                        <td className="py-4 px-4 text-slate-600">{sub.programme || 'BSc. Computer Science'} ({sub.level || 'L-300'})</td>
                        <td className="py-4 px-4 text-slate-500 font-medium">
                          {new Date(sub.submittedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                        </td>
                        <td className="py-4 px-4 text-center">
                          {isLate ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-100">
                              Late Submission
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                              Submitted On Time
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center font-extrabold">
                          {isGraded ? (
                            <span className="text-emerald-600">{sub.grade} / {activeAssignment.maxPoints}</span>
                          ) : (
                            <span className="text-slate-400">Not Graded</span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setViewSubmissionModal(sub)}
                              className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg text-xs font-bold transition-colors border border-slate-200"
                              title="Preview Submission File"
                            >
                              <Eye size={14} />
                            </button>

                            <a
                              href={assignmentService.getDownloadUrl(subId)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 bg-slate-50 hover:bg-accent hover:text-white text-slate-600 rounded-lg text-xs font-bold transition-colors border border-slate-200"
                              title="Download Submission File"
                            >
                              <Download size={14} />
                            </a>

                            <Button
                              variant="outline"
                              size="sm"
                              className="font-bold text-xs py-1 px-3"
                              onClick={() => {
                                setGradingSubId(subId);
                                setEditGrade(sub.grade || '');
                                setEditFeedback(sub.feedback || '');
                              }}
                            >
                              {isGraded ? 'Edit Grade' : 'Grade Assignment'}
                            </Button>

                            <Button
                              variant="primary"
                              size="sm"
                              className="font-bold text-xs py-1 px-3 flex items-center gap-1"
                              onClick={() => {
                                setGradingSubId(subId);
                                setEditGrade(sub.grade || activeAssignment.maxPoints);
                                setEditFeedback(sub.feedback || 'Good submission!');
                              }}
                            >
                              <Send size={12} />
                              <span>Return</span>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* ============================================================ */
        /* CATEGORIZED ASSIGNMENT LISTING (ACTIVE, UPCOMING, PAST)      */
        /* ============================================================ */
        <div className="space-y-8">
          {loadingAssignments ? (
            <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl shadow-sm">
              <RefreshCw className="animate-spin text-accent mx-auto" size={32} />
              <p className="text-xs text-slate-400 font-semibold mt-3">Loading assignments for {selectedCourse?.code}...</p>
            </div>
          ) : assignments.length === 0 ? (
            <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl shadow-sm space-y-3">
              <FileText size={40} className="text-slate-300 mx-auto" />
              <h3 className="text-slate-700 text-sm font-bold">No assignments created for {selectedCourse?.code}</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Click the "Create New Assignment" button above to publish homework, lab deliverables, or course tasks.
              </p>
            </div>
          ) : (
            <>
              {/* SECTION A: ACTIVE ASSIGNMENTS */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="font-extrabold text-primary text-base flex items-center gap-2">
                      <Clock size={18} className="text-emerald-600" />
                      <span>A. Active Assignments ({activeAssignmentsList.length})</span>
                    </h3>
                    <p className="text-xs text-slate-400">Currently accepting student submissions.</p>
                  </div>
                </div>

                {activeAssignmentsList.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4">No active assignments open for submissions.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {activeAssignmentsList.map((ass) => (
                      <div
                        key={ass.id}
                        className="p-6 border border-slate-100 bg-slate-50/30 rounded-2xl flex flex-col justify-between space-y-4 shadow-sm hover:border-slate-200 transition-all"
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-sm font-extrabold text-primary leading-snug">{ass.title}</h4>
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 font-bold text-[10px] uppercase">
                              Open • {ass.maxPoints} pts
                            </span>
                          </div>

                          {ass.description && (
                            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{ass.description}</p>
                          )}

                          {/* Submission Progress bar */}
                          <div className="space-y-1.5 pt-2">
                            <div className="flex justify-between text-[11px] font-bold text-slate-500">
                              <span>Submission Progress</span>
                              <span className="text-primary font-black">{ass.submissionProgress || 0}% ({ass.submissionsCount || 0}/{ass.totalStudentsCount || 35})</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                              <div
                                className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                                style={{ width: `${ass.submissionProgress || 0}%` }}
                              ></div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-500 pt-2 border-t border-slate-100">
                            <div>
                              <span className="text-slate-400 block uppercase">Due Date & Time</span>
                              <span className="text-orange-600 font-extrabold flex items-center gap-1 mt-0.5">
                                <Calendar size={11} />
                                {new Date(ass.deadline).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-400 block uppercase">Pending Submissions</span>
                              <span className="text-slate-800 font-extrabold block mt-0.5">{ass.pendingCount || 0} Students</span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 flex flex-col sm:flex-row gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            className="flex-1 justify-center font-bold text-xs flex items-center gap-1.5"
                            onClick={() => loadAssignmentSubmissions(ass)}
                          >
                            <Users size={14} />
                            <span>View Submissions ({ass.submissionsCount || 0})</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 border-red-200 hover:bg-red-50 text-xs py-1 px-3 font-bold flex items-center gap-1"
                            onClick={() => handleDeleteAssignment(ass.id, ass.title)}
                          >
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* SECTION B: UPCOMING ASSIGNMENTS */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="font-extrabold text-primary text-base flex items-center gap-2">
                    <Calendar size={18} className="text-accent" />
                    <span>B. Upcoming Assignments ({upcomingAssignmentsList.length})</span>
                  </h3>
                  <p className="text-xs text-slate-400">Assignments scheduled for future release dates.</p>
                </div>

                {upcomingAssignmentsList.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4">No upcoming assignments scheduled.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {upcomingAssignmentsList.map((ass) => (
                      <div
                        key={ass.id}
                        className="p-6 border border-slate-100 bg-slate-50/20 rounded-2xl flex flex-col justify-between space-y-4 shadow-sm"
                      >
                        <div className="space-y-2">
                          <div className="flex justify-between items-start">
                            <h4 className="text-sm font-extrabold text-primary">{ass.title}</h4>
                            <span className="px-2.5 py-0.5 rounded bg-blue-50 text-blue-600 font-bold text-[10px] uppercase">
                              Scheduled
                            </span>
                          </div>
                          {ass.description && <p className="text-xs text-slate-500 leading-relaxed">{ass.description}</p>}
                          <div className="text-[10px] text-slate-500 font-bold pt-2 border-t border-slate-100">
                            <span>Due Date: {new Date(ass.deadline).toLocaleString()}</span>
                          </div>
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full justify-center font-bold text-xs flex items-center gap-1.5"
                          onClick={() => loadAssignmentSubmissions(ass)}
                        >
                          <Eye size={14} />
                          <span>View Assignment Details</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* SECTION C: PAST ASSIGNMENTS */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="font-extrabold text-primary text-base flex items-center gap-2">
                    <CheckCheck size={18} className="text-slate-500" />
                    <span>C. Past Assignments & Grade Statistics ({pastAssignmentsList.length})</span>
                  </h3>
                  <p className="text-xs text-slate-400">Deadlines passed with score benchmarks.</p>
                </div>

                {pastAssignmentsList.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4">No past assignments logged yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {pastAssignmentsList.map((ass) => (
                      <div
                        key={ass.id}
                        className="p-6 border border-slate-100 bg-white rounded-2xl flex flex-col justify-between space-y-4 shadow-sm hover:border-slate-200 transition-all"
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-sm font-extrabold text-slate-800 leading-snug">{ass.title}</h4>
                            <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-600 font-extrabold text-[10px] uppercase">
                              Closed
                            </span>
                          </div>

                          <div className="grid grid-cols-4 gap-2 p-3 bg-slate-50 rounded-xl text-center text-xs font-extrabold border border-slate-100">
                            <div>
                              <span className="text-[9px] font-bold text-slate-400 uppercase block">Submissions</span>
                              <span className="text-slate-800 text-sm font-black">{ass.submissionsCount || 0}</span>
                            </div>
                            <div>
                              <span className="text-[9px] font-bold text-slate-400 uppercase block">Average</span>
                              <span className="text-accent text-sm font-black">{ass.avgScore !== null ? ass.avgScore : 'N/A'}</span>
                            </div>
                            <div>
                              <span className="text-[9px] font-bold text-emerald-600 uppercase block">Highest</span>
                              <span className="text-emerald-700 text-sm font-black">{ass.highestScore !== null ? ass.highestScore : 'N/A'}</span>
                            </div>
                            <div>
                              <span className="text-[9px] font-bold text-red-500 uppercase block">Lowest</span>
                              <span className="text-red-600 text-sm font-black">{ass.lowestScore !== null ? ass.lowestScore : 'N/A'}</span>
                            </div>
                          </div>
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full justify-center font-bold text-xs flex items-center gap-1.5"
                          onClick={() => loadAssignmentSubmissions(ass)}
                        >
                          <Eye size={14} />
                          <span>Review Submissions Roster</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* CREATE ASSIGNMENT MODAL */}
      {isCreateModalOpen && (
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title={`Create Course Assignment - ${selectedCourse?.code}`}
          size="lg"
        >
          <form onSubmit={handleCreateAssignment} className="space-y-4 text-left">
            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Target Course</label>
              <input
                type="text"
                disabled
                value={`${selectedCourse?.code}: ${selectedCourse?.title}`}
                className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-100 rounded-2xl text-slate-700 font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Assignment Title</label>
              <Input
                type="text"
                placeholder="e.g. Lab Project 2: Relational Schema Normalization"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Summary Description</label>
              <textarea
                rows="2"
                placeholder="Brief overview of the assignment topic..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold"
              ></textarea>
            </div>

            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Detailed Instructions & Grading Criteria</label>
              <textarea
                rows="3"
                placeholder="Provide submission guidelines, step-by-step instructions..."
                value={newInstructions}
                onChange={(e) => setNewInstructions(e.target.value)}
                className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold"
              ></textarea>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Release Date (Optional)</label>
                <input
                  type="datetime-local"
                  value={newReleaseDate}
                  onChange={(e) => setNewReleaseDate(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Due Date</label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold cursor-pointer"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Maximum Marks</label>
                <Input
                  type="number"
                  placeholder="100"
                  value={newMaxPoints}
                  onChange={(e) => setNewMaxPoints(e.target.value)}
                  min="1"
                />
              </div>

              <div>
                <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Allowed Formats</label>
                <Input
                  type="text"
                  placeholder=".pdf,.doc,.docx,.zip"
                  value={newAllowedTypes}
                  onChange={(e) => setNewAllowedTypes(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Max File Size (MB)</label>
                <Input
                  type="number"
                  placeholder="10"
                  value={newMaxSize}
                  onChange={(e) => setNewMaxSize(e.target.value)}
                  min="1"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button variant="ghost" size="sm" type="button" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit" disabled={savingAssignment}>
                {savingAssignment ? 'Publishing...' : 'Publish & Send Notifications'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* VIEW SUBMISSION PREVIEW MODAL */}
      {viewSubmissionModal && (
        <Modal
          isOpen={!!viewSubmissionModal}
          onClose={() => setViewSubmissionModal(null)}
          title={`Submission Preview - ${viewSubmissionModal.studentName}`}
        >
          <div className="space-y-4 text-left">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div>
                <h4 className="font-extrabold text-primary text-sm">{viewSubmissionModal.studentName}</h4>
                <p className="text-xs text-slate-400 font-mono">{viewSubmissionModal.studentId}</p>
              </div>
              <span className="px-3 py-1 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl">
                {viewSubmissionModal.status}
              </span>
            </div>

            <div className="space-y-2 text-xs text-slate-600 font-semibold">
              <p><span className="text-slate-400">File Uploaded:</span> <span className="font-mono text-primary font-bold">{viewSubmissionModal.filename || viewSubmissionModal.fileUrl}</span></p>
              <p><span className="text-slate-400">Submitted At:</span> {new Date(viewSubmissionModal.submittedAt).toLocaleString()}</p>
              {viewSubmissionModal.grade !== undefined && viewSubmissionModal.grade !== null && (
                <p><span className="text-slate-400">Grade Score:</span> <span className="text-emerald-600 font-extrabold">{viewSubmissionModal.grade} pts</span></p>
              )}
              {viewSubmissionModal.feedback && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Lecturer Feedback</span>
                  <p className="italic text-slate-700">"{viewSubmissionModal.feedback}"</p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <a
                href={assignmentService.getDownloadUrl(viewSubmissionModal.id || viewSubmissionModal.submissionId)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-accent text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Download size={14} />
                <span>Download File</span>
              </a>
              <Button variant="outline" onClick={() => setViewSubmissionModal(null)}>
                Close Preview
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* GRADE & RETURN SUBMISSION MODAL */}
      {gradingSubId && (
        <Modal
          isOpen={!!gradingSubId}
          onClose={() => setGradingSubId(null)}
          title="Input Submission Grade & Lecturer Feedback"
        >
          <div className="space-y-4 text-left">
            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Grade Marks (Max: {activeAssignment?.maxPoints || 100})</label>
              <Input
                type="number"
                placeholder="Enter score points"
                value={editGrade}
                onChange={(e) => setEditGrade(e.target.value)}
                max={activeAssignment?.maxPoints || 100}
                min="0"
              />
            </div>

            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Lecturer Feedback & Guidance</label>
              <textarea
                rows="4"
                placeholder="Enter feedback comments for the student..."
                value={editFeedback}
                onChange={(e) => setEditFeedback(e.target.value)}
                className="w-full px-4 py-3 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold"
              ></textarea>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button variant="ghost" size="sm" type="button" onClick={() => setGradingSubId(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="flex items-center gap-1.5 font-bold"
                onClick={() => handleSaveGrade(gradingSubId, 'Returned')}
                disabled={savingGrade}
              >
                <Save size={14} />
                <span>{savingGrade ? 'Saving...' : 'Save & Return Assignment'}</span>
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default LecturerAssignments;
