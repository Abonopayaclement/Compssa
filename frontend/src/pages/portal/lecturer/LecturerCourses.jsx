import React, { useState, useEffect } from 'react';
import { BookOpen, PlusCircle, ListCollapse, CheckCircle2, ChevronDown, ChevronUp, RefreshCw, AlertCircle, Clock, MapPin, Calendar, Compass } from 'lucide-react';
import Button from '../../../components/Button';
import { academicService } from '../../../services/academicService';

const LecturerCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedCourse, setExpandedCourse] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [newWeek, setNewWeek] = useState('Week 4');
  const [outlineSuccess, setOutlineSuccess] = useState('');

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await academicService.getLecturerCourses();
      
      // Merge with mock outline for course modules
      const coursesWithOutline = data.map(c => ({
        ...c,
        outline: [
          { week: 'Week 1', topic: 'Introduction & Course Syllabus Overview' },
          { week: 'Week 2', topic: 'Foundational Theory & Concept Design' },
          { week: 'Week 3', topic: 'Core System Architectures & Workflows' }
        ]
      }));
      
      setCourses(coursesWithOutline);
      if (coursesWithOutline.length > 0) {
        setExpandedCourse(coursesWithOutline[0].code);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load assigned courses. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const toggleExpand = (code) => {
    setExpandedCourse(expandedCourse === code ? '' : code);
  };

  const handleAddTopic = (e, courseCode) => {
    e.preventDefault();
    if (!newTopic || !newWeek) return;

    setCourses(courses.map(c => {
      if (c.code === courseCode) {
        return {
          ...c,
          outline: [...c.outline, { week: newWeek, topic: newTopic }]
        };
      }
      return c;
    }));

    setOutlineSuccess(`Successfully added "${newWeek}: ${newTopic}" to ${courseCode}!`);
    setNewTopic('');
    setNewWeek(`Week ${parseInt(newWeek.split(' ')[1]) + 1 || 4}`);
    
    setTimeout(() => setOutlineSuccess(''), 3000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <RefreshCw className="animate-spin text-primary" size={36} />
        <p className="text-slate-500 text-sm font-semibold animate-pulse">Loading assigned courses...</p>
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
          onClick={loadCourses}
          className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-2 text-left">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Assigned Courses</h1>
        <p className="text-slate-500 text-sm">
          Overview of your teaching workload. Manage schedules, curriculum outlines, and course objectives.
        </p>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl">
          <BookOpen className="mx-auto text-slate-300 mb-4 animate-bounce" size={48} />
          <h3 className="font-bold text-slate-700 text-base">No Assigned Courses</h3>
          <p className="text-slate-400 text-xs mt-1">Please contact your Head of Department (HOD) to get assigned to courses.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {courses.map((course) => {
            const isExpanded = expandedCourse === course.code;
            return (
              <div 
                key={course.code} 
                className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm transition-all duration-300"
              >
                {/* Accordion Trigger Header */}
                <div 
                  onClick={() => toggleExpand(course.code)}
                  className="p-6 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex items-center gap-4 text-left">
                    <div className="p-3 bg-accent/10 rounded-2xl text-accent hidden sm:block">
                      <BookOpen size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-primary text-base flex flex-wrap items-center gap-2">
                        <span>{course.code} - {course.title}</span>
                        <span className="px-2 py-0.5 rounded-lg text-[10px] font-black tracking-wide bg-slate-100 text-slate-500 uppercase">
                          {course.creditHours} Credits
                        </span>
                      </h3>
                      <p className="text-slate-400 text-xs mt-0.5">
                        {course.programme} • {course.level} • {course.semester} • {course.registeredStudentsCount} Students Registered
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-slate-400">
                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </div>

                {/* Accordion Body Content */}
                {isExpanded && (
                  <div className="px-6 pb-6 border-t border-slate-50 space-y-6 pt-6 animate-fadeIn">
                    
                    {/* Course parameters display grid */}
                    <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl grid grid-cols-2 md:grid-cols-4 gap-6 text-left text-xs font-semibold">
                      <div className="space-y-1">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                          <Compass size={11} className="text-accent" />
                          Programme
                        </span>
                        <span className="text-slate-700 font-bold block">{course.programme}</span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                          <Calendar size={11} className="text-accent" />
                          Meeting Days
                        </span>
                        <span className="text-slate-700 font-bold block">{course.meetingDays}</span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                          <MapPin size={11} className="text-accent" />
                          Venue / Location
                        </span>
                        <span className="text-slate-700 font-bold block">{course.venue}</span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                          <Clock size={11} className="text-accent" />
                          Delivery Mode
                        </span>
                        <span className="text-slate-700 font-bold block">
                          <span className={`px-2 py-0.5 rounded text-[10px] ${
                            course.deliveryMode.toLowerCase().includes('virtual') 
                              ? 'bg-blue-50 text-blue-600' 
                              : 'bg-emerald-50 text-emerald-600'
                          }`}>
                            {course.deliveryMode}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Timeline Schedule Detail */}
                    {course.timetable && course.timetable.length > 0 && (
                      <div className="p-4 bg-amber-50/10 border border-amber-100/50 rounded-2xl text-left text-xs space-y-1">
                        <span className="text-[10px] font-black text-amber-600 uppercase tracking-wider">Weekly Timetable Schedule</span>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {course.timetable.map((t, idx) => (
                            <span key={idx} className="bg-white border border-amber-100 text-amber-800 px-3 py-1 rounded-xl font-bold flex items-center gap-1.5 shadow-sm">
                              <Clock size={12} className="text-amber-500" />
                              <span>{t}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Grid layout for syllabus and editor */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      
                      {/* Outline Display (2/3 columns) */}
                      <div className="lg:col-span-2 space-y-4 text-left">
                        <div className="flex items-center gap-2 pb-2 border-b border-slate-50">
                          <ListCollapse size={18} className="text-accent" />
                          <h4 className="font-bold text-primary text-sm">Course Syllabus & Outline</h4>
                        </div>

                        <div className="space-y-3">
                          {course.outline.map((item, idx) => (
                            <div 
                              key={idx} 
                              className="p-4 bg-slate-50/30 border border-slate-50 rounded-2xl flex gap-3 text-xs"
                            >
                              <span className="font-black text-accent bg-accent/10 px-2 py-0.5 rounded-lg h-fit">
                                {item.week}
                              </span>
                              <p className="font-bold text-slate-700 leading-relaxed">{item.topic}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Add Syllabus Topic Form */}
                      <div className="bg-slate-50/50 border border-slate-100 p-5 rounded-3xl space-y-4 text-left">
                        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                          <PlusCircle size={18} className="text-accent" />
                          <h4 className="font-bold text-primary text-sm">Add Lecture Topic</h4>
                        </div>

                        {outlineSuccess && (
                          <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-[10px] font-bold">
                            <CheckCircle2 size={14} className="text-emerald-600 flex-shrink-0" />
                            <p>{outlineSuccess}</p>
                          </div>
                        )}

                        <form onSubmit={(e) => handleAddTopic(e, course.code)} className="space-y-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase block">Week Timeline</label>
                            <input
                              type="text"
                              placeholder="e.g. Week 4"
                              required
                              value={newWeek}
                              onChange={(e) => setNewWeek(e.target.value)}
                              className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none focus:border-accent font-semibold text-slate-600"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase block">Lecture Topic Description</label>
                            <textarea
                              placeholder="Enter curriculum module topics..."
                              rows={3}
                              required
                              value={newTopic}
                              onChange={(e) => setNewTopic(e.target.value)}
                              className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none focus:border-accent font-semibold text-slate-600 resize-none"
                            />
                          </div>

                          <Button type="submit" variant="primary" className="w-full flex justify-center py-2.5 text-xs font-bold gap-2">
                            <PlusCircle size={14} />
                            <span>Publish to Outline</span>
                          </Button>
                        </form>
                      </div>

                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LecturerCourses;
