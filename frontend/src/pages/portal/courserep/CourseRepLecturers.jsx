import React, { useState, useEffect } from 'react';
import { courseRepService } from '../../../services/courseRepService';
import { Users, Calendar, MapPin, Clock, AlertCircle, RefreshCw, MessageSquare } from 'lucide-react';
import Button from '../../../components/Button';

const CourseRepLecturers = () => {
  const [lecturers, setLecturers] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const [lecturersData, timetableData] = await Promise.all([
        courseRepService.getLecturers(),
        courseRepService.getTimetable()
      ]);
      setLecturers(lecturersData);
      setTimetable(timetableData);
    } catch (err) {
      console.error('Error fetching lecturer/timetable info:', err);
      setError('Failed to fetch lecturers or timetable information. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-50 text-blue-600 border border-blue-100';
      case 'completed':
        return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
      case 'postponed':
        return 'bg-orange-50 text-orange-600 border border-orange-100';
      default:
        return 'bg-slate-50 text-slate-600 border border-slate-100';
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="space-y-1 text-left">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Lecturers & Timetable</h1>
        <p className="text-slate-500 text-sm">
          View assigned course lecturers, class schedules, and status updates for lectures.
        </p>
      </div>

      {/* Loading & Error Handling */}
      {loading ? (
        <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl shadow-sm">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto"></div>
          <p className="text-xs text-slate-400 font-semibold mt-3">Fetching academic schedule details...</p>
        </div>
      ) : error ? (
        <div className="flex items-center justify-between p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
          <div className="flex items-center gap-3">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <Button onClick={fetchData} variant="ghost" size="sm" className="text-red-600 font-bold hover:bg-red-100 flex items-center gap-1.5">
            <RefreshCw size={12} />
            <span>Retry</span>
          </Button>
        </div>
      ) : (
        <>
          {/* Lecturers Grid Section */}
          <div className="space-y-4 text-left">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider block">Assigned Lecturers</h2>
            {lecturers.length === 0 ? (
              <div className="bg-white border border-slate-100 rounded-3xl p-6 text-center text-slate-400 text-xs font-semibold">
                No lecturers currently assigned to your courses.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {lecturers.map((lec) => (
                  <div key={`${lec.id}-${lec.course_code}`} className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4">
                      {lec.profile_photo ? (
                        <img
                          src={lec.profile_photo}
                          alt={lec.name}
                          className="w-12 h-12 rounded-2xl object-cover border border-accent/20 shadow-sm"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-2xl bg-accent/10 text-accent flex items-center justify-center border border-accent/20">
                          <Users size={20} />
                        </div>
                      )}
                      <div>
                        <h3 className="font-bold text-primary text-sm leading-tight">{lec.name}</h3>
                        <span className="text-[10px] text-slate-400 font-medium block leading-none mt-0.5">{lec.email}</span>
                      </div>
                    </div>
                    
                    <div className="mt-5 pt-4 border-t border-slate-50 space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase block">Teaching Course</span>
                      <span className="text-xs font-bold text-primary block">{lec.course_code}</span>
                      <span className="text-xs text-slate-500 font-medium block leading-snug">{lec.course_title}</span>
                    </div>

                    <div className="mt-4">
                      <a
                        href={`mailto:${lec.email}`}
                        className="inline-flex w-full items-center justify-center gap-1.5 py-2 rounded-xl text-[10px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors border border-slate-200"
                      >
                        <MessageSquare size={12} />
                        <span>Email Lecturer</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Timetable Section */}
          <div className="space-y-4 text-left">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider block">Lecture Timetable</h2>
            {timetable.length === 0 ? (
              <div className="bg-white border border-slate-100 rounded-3xl p-6 text-center text-slate-400 text-xs font-semibold">
                No timetable slots scheduled.
              </div>
            ) : (
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                        <th className="pb-3 font-semibold">Course</th>
                        <th className="pb-3 font-semibold">Day</th>
                        <th className="pb-3 font-semibold">Time Interval</th>
                        <th className="pb-3 font-semibold">Venue / Location</th>
                        <th className="pb-3 font-semibold">Lecturer</th>
                        <th className="pb-3 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {timetable.map((t) => (
                        <tr key={t.id} className="text-xs text-slate-700 hover:bg-slate-50/20 transition-all">
                          <td className="py-4 pr-3">
                            <span className="font-bold text-primary block leading-tight">{t.course_code}</span>
                            <span className="text-[10px] text-slate-400 font-medium block leading-none mt-0.5">{t.course_title}</span>
                          </td>
                          <td className="py-4 pr-3 font-bold text-slate-700">{t.day_of_week}</td>
                          <td className="py-4 pr-3 font-medium text-slate-600">
                            <div className="flex items-center gap-1.5">
                              <Clock size={12} className="text-slate-400" />
                              <span>{t.start_time} - {t.end_time}</span>
                            </div>
                          </td>
                          <td className="py-4 pr-3 font-semibold text-slate-500">
                            <div className="flex items-center gap-1.5">
                              <MapPin size={12} className="text-slate-400" />
                              <span>{t.venue}</span>
                            </div>
                          </td>
                          <td className="py-4 pr-3 font-semibold text-slate-700">{t.lecturer_name}</td>
                          <td className="py-4 pr-3">
                            <select
                              value={t.status}
                              onChange={async (e) => {
                                const newStatus = e.target.value;
                                try {
                                  await courseRepService.updateLecturerStatus(t.id, newStatus);
                                  setTimetable(timetable.map(slot => slot.id === t.id ? { ...slot, status: newStatus } : slot));
                                } catch (err) {
                                  alert('Failed to update lecturer status: ' + err.message);
                                }
                              }}
                              className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border focus:outline-none cursor-pointer ${
                                t.status === 'Present' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                t.status === 'Absent' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                                'bg-orange-50 text-orange-700 border-orange-200'
                              }`}
                            >
                              <option value="Present">Present</option>
                              <option value="Absent">Absent</option>
                              <option value="Excused">Excused</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default CourseRepLecturers;
