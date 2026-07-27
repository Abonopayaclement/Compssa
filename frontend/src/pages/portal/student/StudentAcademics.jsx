import React, { useState, useEffect } from 'react';
import { BookOpen, Award, CheckCircle2, TrendingUp, AlertCircle, RefreshCw, PlusCircle, Save } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { academicService } from '../../../services/academicService';
import Button from '../../../components/Button';

const StudentAcademics = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('current');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [academics, setAcademics] = useState(null);
  const [activeSemesterSetting, setActiveSemesterSetting] = useState('1st Semester');

  // Registration state
  const [registering, setRegistering] = useState(false);
  const [regSuccess, setRegSuccess] = useState('');
  const [regError, setRegError] = useState('');

  const fetchAcademics = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await academicService.getStudentAcademics(user?.id);
      setAcademics(data);
      
      const settings = await academicService.getSystemSettings();
      if (settings && settings.activeSemester) {
        setActiveSemesterSetting(settings.activeSemester);
      }
    } catch (err) {
      setError(err.message || 'Failed to load academic records. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchAcademics();
    }
  }, [user]);

  const handleSemesterRegister = async () => {
    try {
      setRegistering(true);
      setRegError('');
      setRegSuccess('');
      await academicService.registerSemester(activeSemesterSetting);
      setRegSuccess(`Successfully registered all curriculum courses for ${activeSemesterSetting}!`);
      // Reload academics data
      await fetchAcademics();
    } catch (err) {
      setRegError(err.message || 'Failed to register semester courses.');
    } finally {
      setRegistering(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <RefreshCw className="animate-spin text-primary" size={36} />
        <p className="text-slate-500 text-sm font-semibold animate-pulse">Loading academic overview...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-100 p-8 rounded-3xl text-center space-y-4 max-w-lg mx-auto mt-12">
        <div className="p-3 bg-red-100/60 rounded-2xl w-fit mx-auto text-red-600">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-xl font-bold text-red-950">Connection Error</h2>
        <p className="text-red-800 text-sm leading-relaxed">{error}</p>
        <button 
          onClick={fetchAcademics}
          className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
        >
          Try Again
        </button>
      </div>
    );
  }

  const { currentSemesterCourses = [], academicHistory = [], pastResults = [], cGPA, currentGPA, totalCreditsEarned } = academics || {};

  const groupedPastResults = {};
  pastResults.forEach(r => {
    const term = `${r.level} - ${r.semester}`;
    if (!groupedPastResults[term]) {
      groupedPastResults[term] = [];
    }
    groupedPastResults[term].push(r);
  });

  const hasAlreadyRegistered = currentSemesterCourses && currentSemesterCourses.length > 0;

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Academic Overview</h1>
        <p className="text-slate-500 text-sm">
          Track your Continuous Assessment (CA), final exam results, and GPA progression.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-4 bg-accent/10 rounded-2xl text-accent">
            <Award size={24} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Cumulative GPA</span>
            <span className="text-2xl font-black text-primary">
              {cGPA !== null && cGPA !== undefined ? cGPA.toFixed(2) : '0.00'}
            </span>
            <span className="text-[10px] font-bold text-slate-400 block mt-0.5">
              {cGPA !== null && cGPA !== undefined ? 'First Class Standing' : 'Academic Standing Pending'}
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
            <TrendingUp size={24} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Current Semester GPA</span>
            <span className="text-2xl font-black text-primary">
              {currentGPA !== null && currentGPA !== undefined ? currentGPA.toFixed(2) : '0.00'}
            </span>
            <span className="text-[10px] font-bold text-slate-400 block mt-0.5">Based on latest grades</span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
            <BookOpen size={24} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Credits Completed</span>
            <span className="text-2xl font-black text-primary">
              {totalCreditsEarned !== null && totalCreditsEarned !== undefined ? `${totalCreditsEarned} Credits` : '0 Credits'}
            </span>
            <span className="text-[10px] font-bold text-blue-600 block mt-0.5">CS Major Requirements</span>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-100">
        <button
          onClick={() => setActiveTab('current')}
          className={`pb-4 px-6 font-bold text-sm transition-all duration-200 border-b-2 -mb-[2px] ${
            activeTab === 'current'
              ? 'border-accent text-accent'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Current Semester Results
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`pb-4 px-6 font-bold text-sm transition-all duration-200 border-b-2 -mb-[2px] ${
            activeTab === 'history'
              ? 'border-accent text-accent'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Academic Transcript History
        </button>
        <button
          onClick={() => setActiveTab('progression')}
          className={`pb-4 px-6 font-bold text-sm transition-all duration-200 border-b-2 -mb-[2px] ${
            activeTab === 'progression'
              ? 'border-accent text-accent'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          GPA Progression Graph
        </button>
        <button
          onClick={() => setActiveTab('registration')}
          className={`pb-4 px-6 font-bold text-sm transition-all duration-200 border-b-2 -mb-[2px] ${
            activeTab === 'registration'
              ? 'border-accent text-accent'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Course Registration
        </button>
      </div>

      {/* Tab Content */}
      <div className="transition-all duration-300">
        {activeTab === 'current' && (
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-primary text-base">Semester Grade Report</h3>
                <p className="text-slate-400 text-xs mt-0.5">Summary of registered course marks</p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={12} />
                <span>Officially Certified</span>
              </span>
            </div>

            {currentSemesterCourses.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                <p className="text-slate-400 text-sm font-semibold">No registered courses.</p>
                <Button 
                  variant="outline" 
                  className="mt-4 text-xs" 
                  onClick={() => setActiveTab('registration')}
                >
                  Go to Course Registration
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-4 px-4">Course Code</th>
                      <th className="py-4 px-4">Course Title</th>
                      <th className="py-4 px-4 text-center">Credits</th>
                      <th className="py-4 px-4 text-center">CA (40%)</th>
                      <th className="py-4 px-4 text-center">Exam (60%)</th>
                      <th className="py-4 px-4 text-center">Total (100%)</th>
                      <th className="py-4 px-4 text-center">Grade</th>
                      <th className="py-4 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-slate-600 text-xs">
                    {currentSemesterCourses.map((c) => (
                      <tr key={c.code} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 px-4 font-bold text-primary">{c.code}</td>
                        <td className="py-4 px-4 font-semibold text-slate-700">{c.title}</td>
                        <td className="py-4 px-4 text-center font-semibold">{c.credits}</td>
                        <td className="py-4 px-4 text-center font-medium">{c.ca !== null ? c.ca : '-'}</td>
                        <td className="py-4 px-4 text-center font-medium">{c.exam !== null ? c.exam : '-'}</td>
                        <td className="py-4 px-4 text-center font-bold text-slate-800">{c.total !== null ? c.total : '-'}</td>
                        <td className="py-4 px-4 text-center">
                          <span className={`inline-block w-8 py-1 rounded-lg text-center font-bold ${
                            ['A', 'A+', 'A-'].includes(c.grade) ? 'bg-emerald-50 text-emerald-600' :
                            c.grade.startsWith('B') ? 'bg-blue-50 text-blue-600' :
                            c.grade === '-' ? 'bg-slate-50 text-slate-400' :
                            'bg-orange-50 text-orange-600'
                          }`}>
                            {c.grade}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            c.status === 'Pass' ? 'bg-emerald-50 text-emerald-600' :
                            c.status === 'Pending' ? 'bg-slate-100 text-slate-500' :
                            'bg-red-50 text-red-600'
                          }`}>
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-primary text-base">Semester-by-Semester Transcript</h3>
              <p className="text-slate-400 text-xs mt-0.5">Historical breakdown of your completed semesters, courses, and grade standings.</p>
            </div>

            {pastResults.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                <p className="text-slate-400 text-sm font-semibold">No results available in your academic transcript history.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.keys(groupedPastResults).map((termName) => {
                  const summary = academicHistory.find(h => h.semester === termName) || {};
                  return (
                    <div key={termName} className="bg-slate-50/50 border border-slate-100 rounded-2xl p-6 space-y-4 text-left">
                      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-3 gap-2">
                        <div>
                          <h4 className="font-extrabold text-primary text-sm tracking-tight">{termName}</h4>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Semester Grade Detail Report</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
                          <div>
                            <span className="text-slate-400 font-medium">Semester GPA:</span>{' '}
                            <span className="text-primary font-black">{summary.gpa !== undefined && summary.gpa !== null ? summary.gpa.toFixed(2) : '-'}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 font-medium">CGPA:</span>{' '}
                            <span className="text-accent font-black">{summary.cgpa !== undefined && summary.cgpa !== null ? summary.cgpa.toFixed(2) : '-'}</span>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-50 text-emerald-600">
                            {summary.status || 'Good Standing'}
                          </span>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse bg-white rounded-xl border border-slate-50">
                          <thead>
                            <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                              <th className="py-3 px-4">Course Code</th>
                              <th className="py-3 px-4">Course Title</th>
                              <th className="py-3 px-4 text-center">Credits</th>
                              <th className="py-3 px-4 text-center">CA (40)</th>
                              <th className="py-3 px-4 text-center">Exam (60)</th>
                              <th className="py-3 px-4 text-center">Total</th>
                              <th className="py-3 px-4 text-center">Grade</th>
                              <th className="py-3 px-4 text-center">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50 text-slate-600 text-[11px]">
                            {groupedPastResults[termName].map((c) => (
                              <tr key={c.code} className="hover:bg-slate-50/30 transition-colors">
                                <td className="py-3 px-4 font-bold text-primary">{c.code}</td>
                                <td className="py-3 px-4 font-semibold text-slate-700">{c.title}</td>
                                <td className="py-3 px-4 text-center font-bold">{c.credits}</td>
                                <td className="py-3 px-4 text-center font-medium">{c.ca !== null ? c.ca : '-'}</td>
                                <td className="py-3 px-4 text-center font-medium">{c.exam !== null ? c.exam : '-'}</td>
                                <td className="py-3 px-4 text-center font-extrabold text-slate-800">{c.total !== null ? c.total : '-'}</td>
                                <td className="py-3 px-4 text-center font-extrabold">
                                  <span className={`inline-block w-8 py-0.5 rounded text-center ${
                                    ['A', 'A+', 'A-'].includes(c.grade) ? 'bg-emerald-50 text-emerald-600' :
                                    c.grade.startsWith('B') ? 'bg-blue-50 text-blue-600' :
                                    c.grade === '-' ? 'bg-slate-50 text-slate-400' :
                                    'bg-orange-50 text-orange-600'
                                  }`}>
                                    {c.grade}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-center">
                                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                                    c.status === 'Pass' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                                  }`}>
                                    {c.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'progression' && (
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-primary text-base">GPA Trend Analysis</h3>
              <p className="text-slate-400 text-xs mt-0.5">Visualize your academic trajectory over semesters.</p>
            </div>

            {academicHistory.filter(h => h.gpa !== null).length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                <p className="text-slate-400 text-sm font-semibold">No results available.</p>
              </div>
            ) : (
              <>
                <div className="h-64 flex items-end justify-between px-6 pt-8 border-b border-slate-100 relative">
                  <div className="absolute inset-x-0 top-8 border-t border-dashed border-slate-100"></div>
                  <div className="absolute inset-x-0 top-24 border-t border-dashed border-slate-100"></div>
                  <div className="absolute inset-x-0 top-40 border-t border-dashed border-slate-100"></div>

                  {academicHistory.filter(h => h.gpa !== null).map((h, idx) => {
                    const percentage = (h.gpa / 4.0) * 100;
                    return (
                      <div key={idx} className="flex flex-col items-center gap-3 w-16 relative z-10">
                        <div className="text-[10px] font-black text-slate-500 bg-slate-50 px-1.5 py-0.5 rounded-lg border border-slate-100">
                          {h.gpa.toFixed(2)}
                        </div>
                        <div 
                          style={{ height: `${percentage * 1.5}px` }} 
                          className="w-8 bg-gradient-to-t from-accent to-accent/70 hover:to-accent rounded-t-xl transition-all duration-300 shadow-sm relative group"
                        >
                          <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-2 py-1 rounded text-[9px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-30 font-bold">
                            CGPA: {h.cgpa.toFixed(2)}
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 text-center truncate w-24">
                          {h.semester.split(' - ')[0]} Sem {h.semester.slice(-1)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                
                <div className="flex justify-center gap-6 text-xs font-semibold text-slate-400 pt-4">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-accent rounded"></span>
                    <span>Semester GPA</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 border border-slate-200 rounded"></span>
                    <span>Cumulative Limit: 4.0</span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'registration' && (
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6 text-left">
            <div>
              <h3 className="font-bold text-primary text-base">Semester Registration Panel</h3>
              <p className="text-slate-400 text-xs mt-0.5">Automatically register all curriculum courses assigned to your Academic Level and selected Semester.</p>
            </div>

            {regSuccess && (
              <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl flex items-center gap-2 text-xs font-bold">
                <CheckCircle2 size={16} className="text-emerald-600" />
                <span>{regSuccess}</span>
              </div>
            )}

            {regError && (
              <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl flex items-center gap-2 text-xs font-bold">
                <AlertCircle size={16} className="text-rose-500" />
                <span>{regError}</span>
              </div>
            )}

            {hasAlreadyRegistered ? (
              <div className="space-y-4 max-w-md">
                <div className="p-5 bg-blue-50 border border-blue-100 text-blue-800 rounded-2xl flex flex-col gap-2 text-xs">
                  <div className="flex items-center gap-2 font-bold col">
                    <CheckCircle2 size={16} className="text-blue-600 flex-shrink-0" />
                    <span>Registration Status: Locked</span>
                  </div>
                  <p className="leading-relaxed">
                    You have already registered courses for this semester.
                  </p>
                  <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                    Registration becomes available only when the HOD opens a new registration period.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 max-w-md">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Active Registration Semester</span>
                  <span className="text-sm font-extrabold text-primary block">{activeSemesterSetting}</span>
                  <span className="text-[9px] font-semibold text-slate-400 block pt-0.5">
                    Controlled and verified globally by the Department HOD.
                  </span>
                </div>

                <div className="pt-2">
                  <Button 
                    onClick={handleSemesterRegister} 
                    variant="primary" 
                    disabled={registering}
                    className="w-full justify-center flex items-center gap-2 h-10"
                  >
                    <PlusCircle size={16} />
                    <span>{registering ? 'Registering...' : 'Register Semester Curriculum'}</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentAcademics;
