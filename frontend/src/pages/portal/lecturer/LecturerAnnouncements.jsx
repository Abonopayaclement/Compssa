import React, { useState } from 'react';
import { Megaphone, Search, PlusCircle, Pin, CheckCircle2, Trash2, Clock } from 'lucide-react';
import Button from '../../../components/Button';
import Input from '../../../components/Input';

const LecturerAnnouncements = () => {
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Seeded mock announcements
  const [announcements, setAnnouncements] = useState([
    {
      id: 1,
      title: 'Assignment 2 Submission Deadline Extended',
      content: 'Course: CS-301 Software Engineering. Please note that the deadline for submission of Assignment 2 (Class Diagram & Architecture Blueprint) has been extended to Friday, July 3rd at 11:59 PM. Upload your diagrams in PDF format.',
      courseCode: 'CS-301',
      postedBy: 'Dr. Clement',
      date: '2026-06-24',
      time: '11:00 AM',
      pinned: true,
      scheduledFor: ''
    },
    {
      id: 2,
      title: 'CS-305 Midterm Grades Published',
      content: 'Course: CS-305 Database Systems. The results for the database midterm quiz have been released. If you have any inquiries regarding your score, please see me in my office on Tuesday between 10:00 AM and 12:00 PM.',
      courseCode: 'CS-305',
      postedBy: 'Dr. Clement',
      date: '2026-06-15',
      time: '01:30 PM',
      pinned: false,
      scheduledFor: ''
    },
    {
      id: 3,
      title: 'End of Semester Project Guidelines',
      content: 'Course: CS-301 Software Engineering. The specifications sheet for the final group project has been uploaded to the resources vault. Group registrations must be submitted by the end of next week.',
      courseCode: 'CS-301',
      postedBy: 'Dr. Clement',
      date: '2026-06-12',
      time: '09:00 AM',
      pinned: false,
      scheduledFor: ''
    }
  ]);

  // Form state
  const [newTitle, setNewTitle] = useState('');
  const [newCourse, setNewCourse] = useState('CS-301');
  const [newContent, setNewContent] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [pinAnn, setPinAnn] = useState(false);

  const handlePostAnnouncement = (e) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;

    const newAnn = {
      id: announcements.length + 1,
      title: newTitle,
      content: newContent,
      courseCode: newCourse,
      postedBy: 'Dr. Clement (Lecturer)',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      pinned: pinAnn,
      scheduledFor: scheduleDate
    };

    // Pinned goes to front, otherwise standard append
    if (pinAnn) {
      setAnnouncements([newAnn, ...announcements]);
    } else {
      setAnnouncements([...announcements, newAnn]);
    }

    setNewTitle('');
    setNewContent('');
    setScheduleDate('');
    setPinAnn(false);
    setSuccessMsg('Announcement successfully published to student portal feeds!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleDeleteAnnouncement = (id) => {
    setAnnouncements(announcements.filter(a => a.id !== id));
  };

  const handleTogglePin = (id) => {
    setAnnouncements(announcements.map(a => {
      if (a.id === id) {
        return { ...a, pinned: !a.pinned };
      }
      return a;
    }));
  };

  // Sort: Pinned first
  const sortedAnnouncements = [...announcements].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return 0;
  });

  const filteredAnnouncements = sortedAnnouncements.filter(a => {
    const matchesCourse = selectedCourse === 'all' || a.courseCode === selectedCourse;
    const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          a.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCourse && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Announcements Board</h1>
        <p className="text-slate-500 text-sm">
          Broadcast instant alerts, class notices, and homework updates to students targeted by course codes.
        </p>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Side: Feed lists */}
        <div className="lg:col-span-2 space-y-6">
          {/* Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-white p-5 border border-slate-100 rounded-3xl shadow-sm">
            <div className="relative">
              <input
                type="text"
                placeholder="Search bulletins..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent focus:bg-white text-slate-600 font-semibold"
              />
              <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
            </div>

            <div className="flex justify-end gap-2">
              {['all', 'CS-301', 'CS-305'].map(code => (
                <button
                  key={code}
                  onClick={() => setSelectedCourse(code)}
                  className={`py-2 px-3.5 text-xs font-bold rounded-2xl border transition-all ${
                    selectedCourse === code
                      ? 'bg-accent border-accent text-white shadow-sm'
                      : 'bg-slate-50/50 border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {code === 'all' ? 'All Bulletins' : `${code}`}
                </button>
              ))}
            </div>
          </div>

          {/* Announcements Feed */}
          <div className="space-y-4">
            {filteredAnnouncements.length === 0 ? (
              <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl">
                <Megaphone className="mx-auto text-slate-300 mb-4" size={48} />
                <h3 className="font-bold text-slate-700 text-base">No announcements posted</h3>
                <p className="text-slate-400 text-xs mt-1">Try changing filters or publish a new alert.</p>
              </div>
            ) : (
              filteredAnnouncements.map((ann) => (
                <div
                  key={ann.id}
                  className={`bg-white border p-6 rounded-3xl shadow-sm transition-all hover:shadow-md border-slate-100 relative ${
                    ann.pinned ? 'border-l-4 border-l-amber-500 bg-amber-50/5' : 'border-l-4 border-l-primary'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-50">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-xl text-[10px] font-black uppercase tracking-wider bg-accent/15 text-accent">
                        {ann.courseCode}
                      </span>
                      {ann.pinned && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-700">
                          <Pin size={10} className="fill-current" />
                          <span>Pinned</span>
                        </span>
                      )}
                      {ann.scheduledFor && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-600">
                          <Clock size={10} />
                          <span>Scheduled: {ann.scheduledFor}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                      <span>{ann.date} at {ann.time}</span>
                    </div>
                  </div>

                  <div className="py-4 space-y-2 text-left">
                    <h3 className="text-sm font-bold text-primary leading-tight">
                      {ann.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      {ann.content}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-50 flex items-center justify-between text-xs font-bold text-slate-400">
                    <span>Author: {ann.postedBy}</span>
                    
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleTogglePin(ann.id)}
                        className={`hover:text-amber-600 transition-colors ${ann.pinned ? 'text-amber-500' : 'text-slate-400'}`}
                        title={ann.pinned ? 'Unpin bulletin' : 'Pin bulletin'}
                      >
                        <Pin size={14} className={ann.pinned ? 'fill-current' : ''} />
                      </button>
                      <button
                        onClick={() => handleDeleteAnnouncement(ann.id)}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                        title="Delete bulletin"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Side: Create Announcement Form */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4 text-left">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-50">
            <PlusCircle size={18} className="text-accent" />
            <h4 className="font-bold text-primary text-sm">Post Announcement</h4>
          </div>

          {successMsg && (
            <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs font-bold">
              <CheckCircle2 size={15} className="text-emerald-600 flex-shrink-0" />
              <p>{successMsg}</p>
            </div>
          )}

          <form onSubmit={handlePostAnnouncement} className="space-y-4">
            <Input
              label="Announcement Title"
              placeholder="e.g. Makeup Class Scheduling"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase block">Target Class Course</label>
              <select
                value={newCourse}
                onChange={(e) => setNewCourse(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none focus:border-accent font-semibold text-slate-500"
              >
                <option value="CS-301">CS-301: Software Engineering</option>
                <option value="CS-303">CS-303: Computer Networks</option>
                <option value="CS-305">CS-305: Database Systems</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase block">Bulletin Message body</label>
              <textarea
                placeholder="Enter complete description or warning text..."
                rows={4}
                required
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none focus:border-accent font-semibold text-slate-600 resize-none animate-fadeIn"
              />
            </div>

            {/* Visibility Date Picker (Placeholder) */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase block">Schedule Visibility Date (Placeholder)</label>
              <input
                type="date"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none focus:border-accent font-semibold text-slate-500"
              />
            </div>

            {/* Pin Checkbox */}
            <div className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-xl transition-colors">
              <input
                type="checkbox"
                id="pinCheckbox"
                checked={pinAnn}
                onChange={(e) => setPinAnn(e.target.checked)}
                className="rounded border-slate-300 text-accent focus:ring-accent w-4 h-4 cursor-pointer"
              />
              <label htmlFor="pinCheckbox" className="text-xs font-bold text-slate-600 cursor-pointer select-none">
                Pin bulletin to top of student feed
              </label>
            </div>

            <Button type="submit" variant="primary" className="w-full flex justify-center py-2.5 text-xs font-bold gap-2">
              <PlusCircle size={14} />
              <span>Broadcast Bulletin</span>
            </Button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default LecturerAnnouncements;
