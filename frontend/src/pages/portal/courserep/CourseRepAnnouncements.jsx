import React, { useState, useEffect } from 'react';
import { Megaphone, PlusCircle, Trash2, Calendar, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { announcementService } from '../../../services/announcementService';
import { useAuth } from '../../../contexts/AuthContext';
import Button from '../../../components/Button';
import Input from '../../../components/Input';

const CourseRepAnnouncements = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetAudience, setTargetAudience] = useState('students');
  const [expiryDate, setExpiryDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [formError, setFormError] = useState('');

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await announcementService.getAnnouncements();
      setAnnouncements(data);
    } catch (err) {
      setError(err.message || 'Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setFormError('Title and content are required.');
      return;
    }

    try {
      setSubmitting(true);
      setFormError('');
      setSuccessMsg('');

      const payload = {
        title,
        content,
        targetAudience,
        expiryDate: expiryDate ? new Date(expiryDate).toISOString() : null
      };

      await announcementService.createAnnouncement(payload);
      setSuccessMsg('Announcement posted successfully!');
      setTitle('');
      setContent('');
      setExpiryDate('');
      
      // Refresh list
      await fetchAnnouncements();
      
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setFormError(err.message || 'Failed to post announcement.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;
    try {
      await announcementService.deleteAnnouncement(id);
      setAnnouncements(announcements.filter((ann) => ann.id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete announcement.');
    }
  };

  return (
    <div className="space-y-8 text-left">
      {/* Title */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary flex items-center gap-3">
          <Megaphone className="text-accent" size={32} />
          Class Announcements
        </h1>
        <p className="text-slate-500 text-sm">
          Coordinate class notifications, share urgent study resources, or post assignments with expiry dates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Post Form */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm h-fit space-y-6">
          <div>
            <h3 className="font-bold text-primary text-base">New Announcement</h3>
            <p className="text-slate-400 text-xs mt-0.5">Post an update to your class portal.</p>
          </div>

          {successMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl flex items-center gap-2 text-xs font-bold">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {formError && (
            <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl flex items-center gap-2 text-xs font-bold">
              <AlertCircle size={16} className="text-rose-500" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handlePostAnnouncement} className="space-y-4">
            <Input
              label="Announcement Title"
              placeholder="e.g. CS-301 Mid-semester Quiz Rescheduled"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase block">Message Content</label>
              <textarea
                rows={4}
                placeholder="Type details here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600 text-xs focus:border-accent"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase block">Target Audience</label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600 text-xs"
                >
                  <option value="students">Class Only</option>
                  <option value="all">Everyone (All Roles)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase block">Expiry Date</label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600 text-xs"
                />
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                disabled={submitting}
                className="w-full justify-center flex items-center gap-2 h-10"
              >
                <PlusCircle size={16} />
                <span>{submitting ? 'Posting...' : 'Post Announcement'}</span>
              </Button>
            </div>
          </form>
        </div>

        {/* Announcements List */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-primary text-base">Active Broadcasts</h3>
            
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto"></div>
                <p className="text-xs text-slate-400 font-semibold mt-3">Loading active broadcasts...</p>
              </div>
            ) : error ? (
              <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl flex items-center gap-2 text-xs font-bold">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            ) : announcements.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                <Megaphone size={32} className="text-slate-300 mx-auto" />
                <p className="text-slate-400 text-xs font-semibold mt-2">No active announcements posted.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {announcements.map((ann) => {
                  const isAuthor = ann.authorId === user.id;
                  return (
                    <div
                      key={ann.id}
                      className="p-5 border border-slate-100 rounded-2xl hover:border-slate-200 bg-white transition-all space-y-3 relative group"
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1">
                          <h4 className="font-extrabold text-primary text-sm leading-snug">{ann.title}</h4>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400 font-bold">
                            <span>By: {ann.author?.name || 'Unknown'}</span>
                            <span>•</span>
                            <span className="capitalize">Audience: {ann.targetAudience}</span>
                          </div>
                        </div>

                        {isAuthor && (
                          <button
                            onClick={() => handleDelete(ann.id)}
                            className="p-1.5 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                            title="Delete Announcement"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>

                      <p className="text-slate-600 text-xs leading-relaxed whitespace-pre-wrap">{ann.content}</p>

                      <div className="flex flex-wrap gap-4 text-[10px] text-slate-400 font-bold border-t border-slate-50 pt-2.5">
                        <div className="flex items-center gap-1.5">
                          <Clock size={12} />
                          <span>Posted: {new Date(ann.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                        {ann.expiryDate && (
                          <div className="flex items-center gap-1.5 text-orange-600">
                            <Calendar size={12} />
                            <span>Expires: {new Date(ann.expiryDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseRepAnnouncements;
