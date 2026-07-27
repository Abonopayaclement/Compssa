import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { academicService } from '../../../services/academicService';
import { assignmentService as assignService } from '../../../services/assignmentService';
import {
  FileText,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Upload,
  RefreshCw,
  FolderOpen,
  ArrowRight,
  Download,
  Clock,
  Trash2,
  Paperclip,
  CheckCheck
} from 'lucide-react';
import Button from '../../../components/Button';

const StudentAssignments = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Submit form states
  const [uploadingId, setUploadingId] = useState(null);
  const [fileToUpload, setFileToUpload] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [deletingSubId, setDeletingSubId] = useState(null);

  const fetchStudentCourses = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await academicService.getStudentAcademics(user?.id);
      if (data && data.currentSemesterCourses) {
        setCourses(data.currentSemesterCourses);
        if (data.currentSemesterCourses.length > 0) {
          setSelectedCourse(data.currentSemesterCourses[0].code);
        }
      }
    } catch (err) {
      console.error('Failed to load student courses for assignments:', err);
      setError('Could not retrieve active semester courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentCourses();
  }, []);

  const fetchAssignments = async () => {
    if (!selectedCourse) return;
    try {
      setLoading(true);
      setError('');
      const data = await assignService.getAssignments(selectedCourse);
      setAssignments(data || []);
    } catch (err) {
      console.error('Failed to fetch assignments:', err);
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [selectedCourse]);

  const handleFileChange = (e) => {
    setFileToUpload(e.target.files[0]);
    setUploadSuccess('');
    setUploadError('');
  };

  const handleUploadSubmit = async (e, assignment) => {
    e.preventDefault();
    if (!fileToUpload) {
      setUploadError('Please select a file to upload first.');
      return;
    }

    const sizeMb = fileToUpload.size / (1024 * 1024);
    if (sizeMb > assignment.maxSizeMb) {
      setUploadError(`File is too large (${sizeMb.toFixed(1)}MB). Max allowed size is ${assignment.maxSizeMb}MB.`);
      return;
    }

    const filename = fileToUpload.name.toLowerCase();
    const allowed = assignment.allowedTypes.split(',').map(t => t.trim().toLowerCase());
    const ext = '.' + filename.split('.').pop();
    if (allowed.length > 0 && !allowed.includes(ext) && !allowed.includes('*')) {
      setUploadError(`Unsupported file format. Supported formats: ${assignment.allowedTypes}`);
      return;
    }

    try {
      setUploadingId(assignment.id);
      setUploadError('');
      setUploadSuccess('');

      const formData = new FormData();
      formData.append('file', fileToUpload);

      await assignService.submitAssignment(assignment.id, formData);
      setUploadSuccess('Assignment submitted successfully!');
      setFileToUpload(null);
      fetchAssignments();
    } catch (err) {
      setUploadError(err.message || 'Failed to submit file.');
    } finally {
      setUploadingId(null);
    }
  };

  // Delete submission before deadline
  const handleDeleteSubmission = async (submissionId, assignmentTitle) => {
    if (!window.confirm(`Are you sure you want to delete your submission for "${assignmentTitle}"?`)) return;
    try {
      setDeletingSubId(submissionId);
      await assignService.deleteSubmission(submissionId);
      setUploadSuccess('Submission deleted successfully. You may upload a new file before the deadline.');
      fetchAssignments();
      setTimeout(() => setUploadSuccess(''), 4000);
    } catch (err) {
      alert('Failed to delete submission: ' + err.message);
    } finally {
      setDeletingSubId(null);
    }
  };

  const now = new Date();
  const activeAssignments = assignments.filter(a => a.category === 'Active' || (new Date(a.deadline) >= now && (!a.createdAt || new Date(a.createdAt) <= now)));
  const upcomingAssignments = assignments.filter(a => a.category === 'Upcoming' || (a.createdAt && new Date(a.createdAt) > now));
  const pastAssignments = assignments.filter(a => a.category === 'Past' || new Date(a.deadline) < now);

  return (
    <div className="max-w-7xl mx-auto w-full overflow-x-hidden space-y-8 text-left">
      {/* Title */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">My Course Assignments</h1>
        <p className="text-slate-500 text-sm">
          Submit required coursework deliverables, download lecturer instructions, review grades, and check lecturer feedback.
        </p>
      </div>

      {/* Select Course Filter */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-white p-6 border border-slate-100 rounded-3xl shadow-sm">
        <div className="flex items-center gap-2">
          <FolderOpen size={16} className="text-accent" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Registered Course</span>
        </div>
        <div>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold w-full cursor-pointer"
          >
            {courses.length === 0 ? (
              <option value="">No enrolled courses</option>
            ) : (
              courses.map(c => (
                <option key={c.code} value={c.code}>
                  {c.code}: {c.title}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {uploadSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-semibold rounded-2xl flex items-center gap-2">
          <CheckCircle2 size={16} className="text-emerald-600 flex-shrink-0" />
          <span>{uploadSuccess}</span>
        </div>
      )}

      {/* Categorized 3 Sections */}
      <div className="space-y-8">
        {loading ? (
          <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl shadow-sm">
            <RefreshCw className="animate-spin text-accent mx-auto" size={32} />
            <p className="text-xs text-slate-400 font-semibold mt-3">Loading assignments list...</p>
          </div>
        ) : (
          <>
            {/* SECTION 1: ACTIVE ASSIGNMENTS (READY FOR SUBMISSION) */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="pb-4 border-b border-slate-100 flex justify-between items-center">
                <div>
                  <h3 className="font-extrabold text-primary text-base flex items-center gap-2">
                    <Clock size={18} className="text-emerald-600" />
                    <span>Active Assignments - Ready for Submission ({activeAssignments.length})</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Coursework open for file upload before deadline.</p>
                </div>
              </div>

              {activeAssignments.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4">No active assignments open for submission.</p>
              ) : (
                <div className="space-y-6">
                  {activeAssignments.map((ass) => {
                    const submission = ass.submissions?.[0];
                    const isClosed = submission?.status === 'Graded';
                    const deadlinePassed = now > new Date(ass.deadline);

                    return (
                      <div
                        key={ass.id}
                        className="p-6 border border-slate-100 bg-slate-50/20 rounded-2xl flex flex-col md:flex-row gap-6 justify-between shadow-sm hover:border-slate-200 transition-all"
                      >
                        <div className="space-y-4 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-3">
                            <h4 className="text-sm font-extrabold text-primary tracking-tight">
                              {ass.title}
                            </h4>
                            {submission ? (
                              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                                Submitted ({submission.status})
                              </span>
                            ) : (
                              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-600 border border-amber-100">
                                Pending Submission
                              </span>
                            )}
                          </div>

                          {ass.description && (
                            <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                              {ass.description}
                            </p>
                          )}

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 text-[10px] font-bold text-slate-400 uppercase">
                            <div className="space-y-0.5">
                              <span className="block text-slate-400">Deadline</span>
                              <span className="block text-orange-600 font-extrabold flex items-center gap-1">
                                <Calendar size={12} />
                                {new Date(ass.deadline).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                              </span>
                            </div>
                            <div className="space-y-0.5">
                              <span className="block text-slate-400">Max Points</span>
                              <span className="block text-slate-700">{ass.maxPoints} pts</span>
                            </div>
                            <div className="space-y-0.5">
                              <span className="block text-slate-400">Allowed Formats</span>
                              <span className="block text-slate-700 font-mono">{ass.allowedTypes}</span>
                            </div>
                            <div className="space-y-0.5">
                              <span className="block text-slate-400">Max File Size</span>
                              <span className="block text-slate-700">{ass.maxSizeMb} MB</span>
                            </div>
                          </div>

                          {/* Submission Details & Actions */}
                          {submission && (
                            <div className="p-4 bg-white rounded-xl border border-slate-100 space-y-2 mt-2">
                              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                                <span>SUBMITTED FILE: <span className="text-primary font-mono">{submission.fileUrl}</span></span>
                                <span>{new Date(submission.submittedAt).toLocaleString()}</span>
                              </div>
                              {!deadlinePassed && !isClosed && (
                                <div className="pt-2 flex justify-end gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-red-600 border-red-200 hover:bg-red-50 text-[11px] font-bold py-1 px-3 flex items-center gap-1"
                                    onClick={() => handleDeleteSubmission(submission.id, ass.title)}
                                    disabled={deletingSubId === submission.id}
                                  >
                                    <Trash2 size={12} />
                                    <span>Delete Submission</span>
                                  </Button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Uploader Card */}
                        {!deadlinePassed && !isClosed && (
                          <div className="w-full md:w-72 bg-white p-5 border border-slate-100 rounded-2xl shadow-sm flex flex-col justify-center space-y-3">
                            <span className="text-[10px] font-extrabold text-primary uppercase tracking-wider block border-b border-slate-50 pb-1.5">
                              {submission ? 'Replace Upload' : 'Upload Submission'}
                            </span>
                            <form onSubmit={(e) => handleUploadSubmit(e, ass)} className="space-y-3">
                              <div className="relative group border border-dashed border-slate-200 hover:border-accent rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-50/50">
                                <Upload size={20} className="text-slate-400 group-hover:text-accent mb-1" />
                                <span className="text-[9px] text-slate-400 font-bold font-mono truncate max-w-[180px]">
                                  {fileToUpload ? fileToUpload.name : 'Select File'}
                                </span>
                                <input
                                  type="file"
                                  onChange={handleFileChange}
                                  className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                              </div>

                              {uploadError && (
                                <div className="p-2 bg-red-50 border border-red-100 text-red-700 text-[10px] rounded-xl font-semibold">
                                  {uploadError}
                                </div>
                              )}

                              <Button
                                type="submit"
                                variant={submission ? 'secondary' : 'primary'}
                                className="w-full justify-center flex items-center gap-1.5 h-9 text-xs"
                                disabled={uploadingId === ass.id}
                              >
                                {uploadingId === ass.id ? (
                                  <>
                                    <RefreshCw className="animate-spin" size={14} />
                                    <span>Uploading...</span>
                                  </>
                                ) : (
                                  <>
                                    <ArrowRight size={14} />
                                    <span>{submission ? 'Replace Upload' : 'Upload & Submit'}</span>
                                  </>
                                )}
                              </Button>
                            </form>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* SECTION 2: UPCOMING ASSIGNMENTS (NOT YET AVAILABLE) */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="pb-4 border-b border-slate-100">
                <h3 className="font-extrabold text-primary text-base flex items-center gap-2">
                  <Calendar size={18} className="text-accent" />
                  <span>Upcoming Assignments - Not Yet Available ({upcomingAssignments.length})</span>
                </h3>
                <p className="text-xs text-slate-400">Assignments scheduled for future release dates.</p>
              </div>

              {upcomingAssignments.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4">No upcoming assignments scheduled.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {upcomingAssignments.map((ass) => (
                    <div key={ass.id} className="p-5 border border-slate-100 bg-slate-50/20 rounded-2xl space-y-2">
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs font-extrabold text-primary">{ass.title}</h4>
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-600 font-bold text-[10px] uppercase">Scheduled</span>
                      </div>
                      {ass.description && <p className="text-xs text-slate-500">{ass.description}</p>}
                      <p className="text-[10px] text-slate-400 font-bold pt-2 border-t border-slate-100">
                        Release Date: {new Date(ass.createdAt).toLocaleDateString()} • Due: {new Date(ass.deadline).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* SECTION 3: PAST ASSIGNMENTS */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="pb-4 border-b border-slate-100">
                <h3 className="font-extrabold text-primary text-base flex items-center gap-2">
                  <CheckCheck size={18} className="text-slate-500" />
                  <span>Past Assignments ({pastAssignments.length})</span>
                </h3>
                <p className="text-xs text-slate-400">Historical coursework assignments with deadlines passed.</p>
              </div>

              {pastAssignments.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4">No past assignments.</p>
              ) : (
                <div className="space-y-4">
                  {pastAssignments.map((ass) => {
                    const submission = ass.submissions?.[0];
                    return (
                      <div key={ass.id} className="p-5 border border-slate-100 bg-white rounded-2xl space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-xs font-extrabold text-slate-800">{ass.title}</h4>
                            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Deadline: {new Date(ass.deadline).toLocaleString()}</p>
                          </div>
                          {submission ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-bold text-[10px]">
                              Submitted ({submission.status})
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-600 font-bold text-[10px]">
                              Missed / Closed
                            </span>
                          )}
                        </div>

                        {submission && submission.status === 'Graded' && (
                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 grid grid-cols-2 gap-4 text-xs">
                            <div>
                              <span className="text-[10px] text-slate-400 font-bold uppercase block">Grade Marks</span>
                              <span className="text-base font-black text-emerald-600">{submission.grade} / {ass.maxPoints}</span>
                            </div>
                            {submission.feedback && (
                              <div>
                                <span className="text-[10px] text-slate-400 font-bold uppercase block">Feedback</span>
                                <p className="italic text-slate-600">"{submission.feedback}"</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StudentAssignments;
