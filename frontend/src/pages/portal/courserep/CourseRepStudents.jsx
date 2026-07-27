import React, { useState, useEffect } from 'react';
import { courseRepService } from '../../../services/courseRepService';
import { Search, User, Filter, AlertCircle, RefreshCw } from 'lucide-react';
import Input from '../../../components/Input';
import Button from '../../../components/Button';

const CourseRepStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filters state
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('');
  const [programme, setProgramme] = useState('');

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await courseRepService.getStudents({ search, level, programme });
      setStudents(data);
    } catch (err) {
      console.error('Error fetching students:', err);
      setError('Failed to fetch class student roster. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Re-run search/filter when trigger dependencies change
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents();
    }, 300); // Debounce search changes

    return () => clearTimeout(timer);
  }, [search, level, programme]);

  const handleResetFilters = () => {
    setSearch('');
    setLevel('');
    setProgramme('');
  };

  return (
    <div className="space-y-8">
      {/* Header Title */}
      <div className="space-y-1 text-left">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Class Student Roster</h1>
        <p className="text-slate-500 text-sm">
          Search and view all students enrolled in your department and classes.
        </p>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4 text-left">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Search & Filters</span>
          {(search || level || programme) && (
            <button
              onClick={handleResetFilters}
              className="text-xs font-bold text-red-500 hover:text-red-600 transition-colors"
            >
              Clear All Filters
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          {/* Search Input */}
          <div className="md:col-span-2 relative">
            <label className="block text-slate-500 text-[10px] font-bold uppercase mb-1.5">Search Students</label>
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, index number..."
                className="w-full pl-9 pr-4 py-2 border border-slate-200 bg-slate-50/50 rounded-2xl text-xs font-medium text-slate-600 focus:outline-none focus:border-accent focus:bg-white transition-all duration-200"
              />
              <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            </div>
          </div>

          {/* Level Filter */}
          <div>
            <label className="block text-slate-500 text-[10px] font-bold uppercase mb-1.5">Academic Level</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-2xl text-xs font-semibold text-slate-600 focus:outline-none focus:border-accent focus:bg-white transition-all duration-200 cursor-pointer"
            >
              <option value="">All Levels</option>
              <option value="L-100">Level 100</option>
              <option value="L-200">Level 200</option>
              <option value="L-300">Level 300</option>
              <option value="L-400">Level 400</option>
            </select>
          </div>

          {/* Programme Filter */}
          <div>
            <label className="block text-slate-500 text-[10px] font-bold uppercase mb-1.5">Programme</label>
            <select
              value={programme}
              onChange={(e) => setProgramme(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 bg-slate-50/50 rounded-2xl text-xs font-semibold text-slate-600 focus:outline-none focus:border-accent focus:bg-white transition-all duration-200 cursor-pointer"
            >
              <option value="">All Programmes</option>
              <option value="BSc. Computer Science">BSc. Computer Science</option>
            </select>
          </div>
        </div>
      </div>

      {/* Roster Output */}
      {loading ? (
        <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl shadow-sm">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto"></div>
          <p className="text-xs text-slate-400 font-semibold mt-3">Fetching student roster...</p>
        </div>
      ) : error ? (
        <div className="flex items-center justify-between p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
          <div className="flex items-center gap-3">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <Button onClick={fetchStudents} variant="ghost" size="sm" className="text-red-600 font-bold hover:bg-red-100 flex items-center gap-1.5">
            <RefreshCw size={12} />
            <span>Retry</span>
          </Button>
        </div>
      ) : students.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl shadow-sm space-y-2">
          <User size={32} className="text-slate-300 mx-auto" />
          <h4 className="text-slate-600 text-xs font-bold">No students matched filters</h4>
          <p className="text-[11px] text-slate-400">Try adjusting your search queries or filter attributes.</p>
        </div>
      ) : (
        /* Students Table Card */
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Student Name</th>
                  <th className="pb-3 font-semibold">Index Number</th>
                  <th className="pb-3 font-semibold">Academic Level</th>
                  <th className="pb-3 font-semibold">Programme</th>
                  <th className="pb-3 font-semibold">Courses</th>
                  <th className="pb-3 font-semibold">Attendance</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {students.map((std) => (
                  <tr key={std.id} className="text-xs text-slate-700 hover:bg-slate-50/20 transition-all">
                    <td className="py-4 pr-3">
                      <div className="flex items-center gap-3">
                        {std.profile_photo ? (
                          <img
                            src={std.profile_photo}
                            alt={std.name}
                            className="w-8 h-8 rounded-full object-cover border border-slate-100 shadow-sm"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-100">
                            <User size={14} />
                          </div>
                        )}
                        <div>
                          <span className="font-bold text-primary block leading-tight">{std.name}</span>
                          <span className="text-[10px] text-slate-400 font-medium block leading-none mt-0.5">{std.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 pr-3 font-mono font-bold text-slate-800">{std.id}</td>
                    <td className="py-4 pr-3 font-semibold text-slate-600">{std.level}</td>
                    <td className="py-4 pr-3 font-semibold text-slate-500">{std.programme}</td>
                    <td className="py-4 pr-3">
                      <span className="inline-flex px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-50 text-slate-600 border border-slate-100">
                        {std.registeredCoursesCount} Registered
                      </span>
                    </td>
                    <td className="py-4 pr-3">
                      <span className="inline-flex px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-50 text-slate-600 border border-slate-100">
                        {std.attendanceCount} Logs
                      </span>
                    </td>
                    <td className="py-4 pr-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        std.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'
                      }`}>
                        {std.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseRepStudents;
