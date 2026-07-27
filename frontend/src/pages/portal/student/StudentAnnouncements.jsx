import React, { useState, useEffect } from 'react';
import { Megaphone, Search, Calendar, User, Bookmark, AlertTriangle, RefreshCw, AlertCircle } from 'lucide-react';
import { announcementService } from '../../../services/announcementService';

const StudentAnnouncements = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await announcementService.getAnnouncements();
      setAnnouncements(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch announcements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const formatAnnouncement = (ann) => {
    const dateObj = new Date(ann.createdAt);
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const dd = String(dateObj.getDate()).padStart(2, '0');
    
    let category = 'department';
    if (ann.targetAudience === 'all') category = 'department';
    else if (ann.targetAudience === 'students') category = 'course';
    else if (ann.targetAudience === 'lecturers') category = 'compssa';

    return {
      id: ann.id,
      title: ann.title,
      content: ann.content,
      category,
      postedBy: ann.author?.name || 'Academic Office',
      date: `${yyyy}-${mm}-${dd}`,
      time: dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      urgency: ann.isPinned ? 'high' : 'normal'
    };
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <RefreshCw className="animate-spin text-primary" size={36} />
        <p className="text-slate-500 text-sm font-semibold">Loading announcements...</p>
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
          onClick={fetchAnnouncements}
          className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
        >
          Try Again
        </button>
      </div>
    );
  }

  const formattedAnnouncements = announcements.map(formatAnnouncement);

  // Filtering & Search logic
  const filteredAnnouncements = formattedAnnouncements.filter(ann => {
    const matchesFilter = activeFilter === 'all' || ann.category === activeFilter;
    const matchesSearch = ann.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          ann.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          ann.postedBy.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Department Feed</h1>
        <p className="text-slate-500 text-sm">
          Stay informed with the latest updates, event postings, and course notices.
        </p>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search announcements..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 bg-white rounded-2xl focus:outline-none focus:border-accent text-slate-600 font-semibold"
          />
          <Search className="absolute left-3.5 top-2.5 text-slate-400" size={16} />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {[
            { id: 'all', label: 'All Updates' },
            { id: 'department', label: 'Department' },
            { id: 'compssa', label: 'COMPSSA' },
            { id: 'course', label: 'Course Notices' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={`py-2 px-4 text-xs font-bold rounded-2xl border transition-all ${
                activeFilter === f.id
                  ? 'bg-accent border-accent text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

      </div>

      {/* Announcements List */}
      <div className="space-y-6">
        {filteredAnnouncements.length === 0 ? (
          <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl">
            <Megaphone className="mx-auto text-slate-300 mb-4" size={48} />
            <h3 className="font-bold text-slate-700 text-base">No announcements found</h3>
            <p className="text-slate-400 text-xs px-6 mt-1">Try refining your search terms or selecting another category.</p>
          </div>
        ) : (
          filteredAnnouncements.map((ann) => (
            <div
              key={ann.id}
              className={`bg-white border p-6 rounded-3xl shadow-sm transition-all hover:shadow-md border-slate-100 ${
                ann.urgency === 'high' ? 'border-l-4 border-l-orange-500' : 'border-l-4 border-l-primary'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-50">
                <div className="flex items-center flex-wrap gap-2">
                  <span className={`px-2.5 py-0.5 rounded-xl text-[10px] font-black uppercase tracking-wider ${
                    ann.category === 'department' ? 'bg-blue-50 text-blue-600' :
                    ann.category === 'compssa' ? 'bg-emerald-50 text-emerald-600' :
                    'bg-purple-50 text-purple-600'
                  }`}>
                    {ann.category}
                  </span>
                  
                  {ann.urgency === 'high' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl text-[10px] font-black uppercase tracking-wider bg-orange-50 text-orange-600">
                      <AlertTriangle size={10} />
                      <span>Urgent</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar size={13} />
                    <span>{ann.date}</span>
                  </span>
                  <span>{ann.time}</span>
                </div>
              </div>

              <div className="py-4 space-y-2">
                <h3 className="text-base font-bold text-primary hover:text-accent transition-colors leading-tight">
                  {ann.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {ann.content}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-slate-500">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                    <User size={12} />
                  </div>
                  <span>{ann.postedBy}</span>
                </div>
                <button className="text-slate-400 hover:text-accent transition-colors">
                  <Bookmark size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StudentAnnouncements;
