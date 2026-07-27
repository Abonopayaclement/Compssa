import React, { useState, useEffect } from 'react';
import {
  FileText,
  BookOpen,
  Users,
  Image,
  Award,
  Calendar,
  PlusCircle,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  User,
  Activity,
  Plus,
  X
} from 'lucide-react';
import { publicContentService } from '../services/publicContentService';
import Button from './Button';
import Input from './Input';

const AdminPublicContent = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Active sub-tab under website content
  const [subTab, setSubTab] = useState('info');

  // Edit / Form States
  const [editingId, setEditingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Forms mapping
  const [deptForm, setDeptForm] = useState({
    history: '',
    vision: '',
    mission: '',
    whyChoose: [],
    stats: { students: 0, lecturers: 0, programmes: 0, graduates: 0 }
  });

  const [newWhyChooseItem, setNewWhyChooseItem] = useState('');

  // Entity Forms
  const [programForm, setProgramForm] = useState({
    title: '',
    duration: '',
    qualification: '',
    shortDesc: '',
    image: '',
    overview: '',
    entryRequirements: [],
    careers: [],
    skills: [],
    sampleCourses: [],
    certifications: [],
    internship: '',
    facilities: [],
    faqs: []
  });

  const [staffForm, setStaffForm] = useState({
    name: '',
    category: 'Lecturers',
    position: '',
    qualification: '',
    specialization: '',
    email: '',
    office: '',
    photo: ''
  });

  const [leaderForm, setLeaderForm] = useState({
    name: '',
    position: 'President',
    level: 'L-300',
    profile: '',
    photo: ''
  });

  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'Academic',
    image: '',
    description: '',
    photographer: '',
    date: '',
    event: ''
  });

  const [achievementForm, setAchievementForm] = useState({
    title: '',
    date: '',
    image: '',
    summary: '',
    fullStory: '',
    eventDetails: '',
    peopleInvolved: '',
    outcome: '',
    related: ''
  });

  const [eventForm, setEventForm] = useState({
    title: '',
    date: '',
    time: '',
    location: '',
    category: 'Workshop',
    organizer: '',
    desc: '',
    image: '',
    registrationEnabled: false
  });

  // Dynamic lists builder fields
  const [listItemText, setListItemText] = useState('');
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await publicContentService.getAdminContent();
      setData(res);
      if (res.departmentInfo) {
        setDeptForm({
          history: res.departmentInfo.history || '',
          vision: res.departmentInfo.vision || '',
          mission: res.departmentInfo.mission || '',
          whyChoose: res.departmentInfo.whyChoose || [],
          stats: res.departmentInfo.stats || { students: 0, lecturers: 0, programmes: 0, graduates: 0 }
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch public site content details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 4000);
  };

  const handleUpdateDeptInfo = async (e) => {
    e.preventDefault();
    try {
      await publicContentService.updateDepartmentInfo(deptForm);
      showSuccess('Department info updated successfully.');
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to save department configurations.');
    }
  };

  const handleDeleteEntity = async (entity, id) => {
    if (!window.confirm(`Are you sure you want to delete this ${entity} item?`)) return;
    try {
      await publicContentService.deleteEntity(entity, id);
      showSuccess(`Deleted successfully.`);
      fetchData();
    } catch (err) {
      setError(err.message || 'Delete operation failed.');
    }
  };

  const handleTogglePublish = async (entity, id) => {
    try {
      await publicContentService.togglePublish(entity, id);
      showSuccess('Publication state changed.');
      fetchData();
    } catch (err) {
      setError(err.message || 'Failed to change publication status.');
    }
  };

  const handleAddWhyChoose = () => {
    if (newWhyChooseItem.trim()) {
      setDeptForm(prev => ({
        ...prev,
        whyChoose: [...prev.whyChoose, newWhyChooseItem.trim()]
      }));
      setNewWhyChooseItem('');
    }
  };

  const handleRemoveWhyChoose = (index) => {
    setDeptForm(prev => ({
      ...prev,
      whyChoose: prev.whyChoose.filter((_, i) => i !== index)
    }));
  };

  // Generic Entity Save handler
  const handleSaveEntity = async (e, entity) => {
    e.preventDefault();
    try {
      let payload = {};
      if (entity === 'programmes') payload = programForm;
      else if (entity === 'staff') payload = staffForm;
      else if (entity === 'leaders') payload = leaderForm;
      else if (entity === 'gallery') payload = galleryForm;
      else if (entity === 'achievements') payload = achievementForm;
      else if (entity === 'events') payload = eventForm;

      if (editingId) {
        await publicContentService.updateEntity(entity, editingId, payload);
        showSuccess(`Successfully updated the ${entity} item.`);
      } else {
        await publicContentService.createEntity(entity, payload);
        showSuccess(`Successfully created a new ${entity} item.`);
      }
      setIsFormOpen(false);
      setEditingId(null);
      fetchData();
    } catch (err) {
      setError(err.message || 'Operation failed.');
    }
  };

  // Open Form triggers
  const openNewForm = (entity) => {
    setEditingId(null);
    setIsFormOpen(true);
    if (entity === 'programmes') {
      setProgramForm({
        title: '', duration: '', qualification: 'Bachelor of Technology', shortDesc: '',
        image: '', overview: '', entryRequirements: [], careers: [], skills: [],
        sampleCourses: [], certifications: [], internship: '', facilities: [], faqs: []
      });
    } else if (entity === 'staff') {
      setStaffForm({ name: '', category: 'Lecturers', position: '', qualification: '', specialization: '', email: '', office: '', photo: '' });
    } else if (entity === 'leaders') {
      setLeaderForm({ name: '', position: 'President', level: 'L-300', profile: '', photo: '' });
    } else if (entity === 'gallery') {
      setGalleryForm({ title: '', category: 'Academic', image: '', description: '', photographer: '', date: new Date().toISOString().split('T')[0], event: '' });
    } else if (entity === 'achievements') {
      setAchievementForm({ title: '', date: new Date().toISOString().split('T')[0], image: '', summary: '', fullStory: '', eventDetails: '', peopleInvolved: '', outcome: '', related: '' });
    } else if (entity === 'events') {
      setEventForm({ title: '', date: new Date().toISOString().split('T')[0], time: '', location: '', category: 'Workshop', organizer: '', desc: '', image: '', registrationEnabled: false });
    }
  };

  const openEditForm = (entity, item) => {
    setEditingId(item.id);
    setIsFormOpen(true);
    if (entity === 'programmes') setProgramForm({ ...item });
    else if (entity === 'staff') setStaffForm({ ...item });
    else if (entity === 'leaders') setLeaderForm({ ...item });
    else if (entity === 'gallery') setGalleryForm({ ...item });
    else if (entity === 'achievements') setAchievementForm({ ...item });
    else if (entity === 'events') setEventForm({ ...item });
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto"></div>
        <p className="text-xs text-slate-400 font-semibold mt-3">Fetching website database...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Messages */}
      {success && (
        <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-xs font-bold">
          {success}
        </div>
      )}
      {error && (
        <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-bold">
          {error}
        </div>
      )}

      {/* Website Editor Navigation subtabs */}
      <div className="bg-slate-50 border border-slate-100 p-1.5 rounded-xl flex flex-wrap gap-1">
        {[
          { id: 'info', name: 'Dept Info & Stats', icon: FileText },
          { id: 'programmes', name: 'Programmes', icon: BookOpen },
          { id: 'staff', name: 'Staff List', icon: Users },
          { id: 'leaders', name: 'Leadership', icon: User },
          { id: 'gallery', name: 'Gallery Vault', icon: Image },
          { id: 'achievements', name: 'Achievements', icon: Award },
          { id: 'events', name: 'Events Desk', icon: Calendar }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setSubTab(tab.id);
                setIsFormOpen(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5 transition-all ${
                subTab === tab.id
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              <Icon size={14} />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* TAB SUB-PANEL CONTENT */}
      {!isFormOpen && (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          {/* 1. DEPT INFORMATION */}
          {subTab === 'info' && (
            <form onSubmit={handleUpdateDeptInfo} className="space-y-6">
              <h3 className="font-bold text-primary text-sm uppercase tracking-wider">Configure Introduction & Statistics</h3>
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500">History / Brief Background</label>
                <textarea
                  value={deptForm.history}
                  onChange={(e) => setDeptForm({ ...deptForm, history: e.target.value })}
                  rows={4}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs focus:ring-accent focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500">Departmental Mission</label>
                  <textarea
                    value={deptForm.mission}
                    onChange={(e) => setDeptForm({ ...deptForm, mission: e.target.value })}
                    rows={3}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs focus:ring-accent focus:outline-none"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500">Departmental Vision</label>
                  <textarea
                    value={deptForm.vision}
                    onChange={(e) => setDeptForm({ ...deptForm, vision: e.target.value })}
                    rows={3}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs focus:ring-accent focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="border-t border-slate-50 pt-4 space-y-3">
                <label className="text-xs font-bold text-slate-500 block">Why Choose the Department Points</label>
                <ul className="space-y-2">
                  {deptForm.whyChoose?.map((item, idx) => (
                    <li key={idx} className="flex justify-between items-center bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs text-slate-700">
                      <span>{item}</span>
                      <button type="button" onClick={() => handleRemoveWhyChoose(idx)} className="text-red-500 hover:text-red-700 font-bold">Remove</button>
                    </li>
                  ))}
                </ul>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a new point..."
                    value={newWhyChooseItem}
                    onChange={(e) => setNewWhyChooseItem(e.target.value)}
                    className="flex-grow"
                  />
                  <Button type="button" variant="accent" onClick={handleAddWhyChoose} className="h-fit">Add</Button>
                </div>
              </div>

              <div className="border-t border-slate-50 pt-4 space-y-4">
                <h4 className="text-xs font-bold text-slate-500">Statistics Configuration</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Input
                    label="Students Count"
                    type="number"
                    value={deptForm.stats.students}
                    onChange={(e) => setDeptForm({ ...deptForm, stats: { ...deptForm.stats, students: Number(e.target.value) } })}
                  />
                  <Input
                    label="Lecturers Count"
                    type="number"
                    value={deptForm.stats.lecturers}
                    onChange={(e) => setDeptForm({ ...deptForm, stats: { ...deptForm.stats, lecturers: Number(e.target.value) } })}
                  />
                  <Input
                    label="Programmes Count"
                    type="number"
                    value={deptForm.stats.programmes}
                    onChange={(e) => setDeptForm({ ...deptForm, stats: { ...deptForm.stats, programmes: Number(e.target.value) } })}
                  />
                  <Input
                    label="Graduates Count"
                    type="number"
                    value={deptForm.stats.graduates}
                    onChange={(e) => setDeptForm({ ...deptForm, stats: { ...deptForm.stats, graduates: Number(e.target.value) } })}
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <Button type="submit" variant="primary">Save Department Config</Button>
              </div>
            </form>
          )}

          {/* 2. ENTITY LISTINGS (Programmes, Staff, Leaders, Gallery, Achievements, Events) */}
          {subTab !== 'info' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-primary text-sm uppercase tracking-wider">Manage {subTab}</h3>
                <Button onClick={() => openNewForm(subTab)} variant="primary" size="sm" className="gap-1">
                  <PlusCircle size={14} /> Add New Item
                </Button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                      <th className="pb-3">Title / Name</th>
                      <th className="pb-3">Details / Category</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-xs">
                    {(data[subTab] || []).map((item) => (
                      <tr key={item.id} className="text-slate-700 hover:bg-slate-50/50">
                        <td className="py-4 font-bold text-primary">{item.title || item.name}</td>
                        <td className="py-4">
                          {subTab === 'programmes' && `${item.qualification} (${item.duration})`}
                          {subTab === 'staff' && `${item.category} - ${item.position}`}
                          {subTab === 'leaders' && `${item.position} (${item.level})`}
                          {subTab === 'gallery' && `${item.category}`}
                          {subTab === 'achievements' && `${item.date}`}
                          {subTab === 'events' && `${item.date} (${item.time})`}
                        </td>
                        <td className="py-4">
                          <button
                            onClick={() => handleTogglePublish(subTab, item.id)}
                            className={`px-2 py-0.5 rounded font-extrabold text-[9px] border ${
                              item.published !== false
                                ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                : 'bg-slate-50 text-slate-400 border-slate-200'
                            }`}
                            title="Toggle Publication status"
                          >
                            {item.published !== false ? 'Published' : 'Draft'}
                          </button>
                        </td>
                        <td className="py-4 text-right space-x-2">
                          <button
                            onClick={() => openEditForm(subTab, item)}
                            className="text-slate-400 hover:text-primary transition-colors inline-block"
                            title="Edit"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDeleteEntity(subTab, item.id)}
                            className="text-slate-400 hover:text-red-600 transition-colors inline-block"
                            title="Delete"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {(data[subTab] || []).length === 0 && (
                      <tr>
                        <td colSpan={4} className="text-center py-8 text-slate-400 italic">No records found. Click 'Add New Item' to begin.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CREATE & EDIT FORM VIEWS */}
      {isFormOpen && (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-50 pb-4">
            <h3 className="font-black text-primary text-base">
              {editingId ? `Edit ${subTab.slice(0, -1)}: ${editingId}` : `Create New ${subTab.slice(0, -1)}`}
            </h3>
            <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-slate-600">
              <X size={18} />
            </button>
          </div>

          <form onSubmit={(e) => handleSaveEntity(e, subTab)} className="space-y-4 text-xs">
            {/* PROGRAMME FORM */}
            {subTab === 'programmes' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Programme ID (e.g. hnd-computer-science)"
                    value={editingId ? undefined : programForm.id}
                    onChange={(e) => setProgramForm({ ...programForm, id: e.target.value })}
                    disabled={!!editingId}
                    required
                  />
                  <Input
                    label="Programme Name"
                    value={programForm.title}
                    onChange={(e) => setProgramForm({ ...programForm, title: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Duration (e.g. 3 Years)"
                    value={programForm.duration}
                    onChange={(e) => setProgramForm({ ...programForm, duration: e.target.value })}
                    required
                  />
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Qualification</label>
                    <select
                      value={programForm.qualification}
                      onChange={(e) => setProgramForm({ ...programForm, qualification: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                    >
                      <option value="Higher National Diploma">Higher National Diploma</option>
                      <option value="Diploma">Diploma</option>
                      <option value="Bachelor of Technology">Bachelor of Technology</option>
                      <option value="Master of Technology">Master of Technology</option>
                    </select>
                  </div>
                </div>

                <Input
                  label="Featured Image URL"
                  value={programForm.image}
                  onChange={(e) => setProgramForm({ ...programForm, image: e.target.value })}
                />

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Short Description</label>
                  <textarea
                    value={programForm.shortDesc}
                    onChange={(e) => setProgramForm({ ...programForm, shortDesc: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none font-semibold text-slate-600"
                    rows={2}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Overview Description</label>
                  <textarea
                    value={programForm.overview}
                    onChange={(e) => setProgramForm({ ...programForm, overview: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none font-semibold text-slate-600"
                    rows={3}
                    required
                  />
                </div>

                {/* Sublist: entryRequirements */}
                <div className="border border-slate-100 p-4 rounded-xl space-y-3">
                  <label className="font-bold text-slate-500 block">Entry Requirements</label>
                  <ul className="space-y-1 text-slate-600">
                    {programForm.entryRequirements?.map((item, idx) => (
                      <li key={idx} className="flex justify-between items-center p-1 border-b border-slate-50">
                        <span>{item}</span>
                        <button type="button" onClick={() => setProgramForm({ ...programForm, entryRequirements: programForm.entryRequirements.filter((_, i) => i !== idx) })} className="text-red-500 font-bold">Remove</button>
                      </li>
                    ))}
                  </ul>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add require option..."
                      value={listItemText}
                      onChange={(e) => setListItemText(e.target.value)}
                      className="flex-grow px-2 py-1 border border-slate-200 rounded-lg text-xs"
                    />
                    <Button type="button" size="sm" variant="accent" onClick={() => {
                      if (listItemText.trim()) {
                        setProgramForm({ ...programForm, entryRequirements: [...(programForm.entryRequirements || []), listItemText.trim()] });
                        setListItemText('');
                      }
                    }}>Add</Button>
                  </div>
                </div>

                {/* Sublist: careers */}
                <div className="border border-slate-100 p-4 rounded-xl space-y-3">
                  <label className="font-bold text-slate-500 block">Career Roles</label>
                  <ul className="space-y-1 text-slate-600">
                    {programForm.careers?.map((item, idx) => (
                      <li key={idx} className="flex justify-between items-center p-1 border-b border-slate-50">
                        <span>{item}</span>
                        <button type="button" onClick={() => setProgramForm({ ...programForm, careers: programForm.careers.filter((_, i) => i !== idx) })} className="text-red-500 font-bold">Remove</button>
                      </li>
                    ))}
                  </ul>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Database Administrator"
                      value={listItemText}
                      onChange={(e) => setListItemText(e.target.value)}
                      className="flex-grow px-2 py-1 border border-slate-200 rounded-lg text-xs"
                    />
                    <Button type="button" size="sm" variant="accent" onClick={() => {
                      if (listItemText.trim()) {
                        setProgramForm({ ...programForm, careers: [...(programForm.careers || []), listItemText.trim()] });
                        setListItemText('');
                      }
                    }}>Add</Button>
                  </div>
                </div>

                {/* FAQ List */}
                <div className="border border-slate-100 p-4 rounded-xl space-y-3">
                  <label className="font-bold text-slate-500 block">Frequently Asked Questions</label>
                  <ul className="space-y-2 text-slate-600">
                    {programForm.faqs?.map((item, idx) => (
                      <li key={idx} className="p-2 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-start">
                        <div>
                          <strong>Q: {item.question}</strong>
                          <p className="text-[10px] text-slate-400">A: {item.answer}</p>
                        </div>
                        <button type="button" onClick={() => setProgramForm({ ...programForm, faqs: programForm.faqs.filter((_, i) => i !== idx) })} className="text-red-500 font-bold text-[10px]">Remove</button>
                      </li>
                    ))}
                  </ul>
                  <div className="space-y-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <input
                      type="text"
                      placeholder="Question?"
                      value={faqQ}
                      onChange={(e) => setFaqQ(e.target.value)}
                      className="w-full px-2 py-1 border border-slate-200 rounded-lg text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Answer..."
                      value={faqA}
                      onChange={(e) => setFaqA(e.target.value)}
                      className="w-full px-2 py-1 border border-slate-200 rounded-lg text-xs"
                    />
                    <Button type="button" size="sm" variant="accent" className="w-full" onClick={() => {
                      if (faqQ.trim() && faqA.trim()) {
                        setProgramForm({ ...programForm, faqs: [...(programForm.faqs || []), { question: faqQ.trim(), answer: faqA.trim() }] });
                        setFaqQ('');
                        setFaqA('');
                      }
                    }}>Add FAQ</Button>
                  </div>
                </div>
              </div>
            )}

            {/* STAFF FORM */}
            {subTab === 'staff' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Staff Member Full Name"
                    value={staffForm.name}
                    onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                    required
                  />
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Category</label>
                    <select
                      value={staffForm.category}
                      onChange={(e) => setStaffForm({ ...staffForm, category: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                    >
                      <option value="Head of Department">Head of Department</option>
                      <option value="Professors">Professors</option>
                      <option value="Associate Professors">Associate Professors</option>
                      <option value="Senior Lecturers">Senior Lecturers</option>
                      <option value="Lecturers">Lecturers</option>
                      <option value="Assistant Lecturers">Assistant Lecturers</option>
                      <option value="Department Coordinators">Department Coordinators</option>
                      <option value="Administrative Staff">Administrative Staff</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Staff Position (e.g. Senior Lecturer)"
                    value={staffForm.position}
                    onChange={(e) => setStaffForm({ ...staffForm, position: e.target.value })}
                    required
                  />
                  <Input
                    label="Qualification (e.g. PhD in CS)"
                    value={staffForm.qualification}
                    onChange={(e) => setStaffForm({ ...staffForm, qualification: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Office Location"
                    value={staffForm.office}
                    onChange={(e) => setStaffForm({ ...staffForm, office: e.target.value })}
                    required
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    value={staffForm.email}
                    onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                    required
                  />
                </div>

                <Input
                  label="Area of Specialization"
                  value={staffForm.specialization}
                  onChange={(e) => setStaffForm({ ...staffForm, specialization: e.target.value })}
                  required
                />

                <Input
                  label="Profile Image URL"
                  value={staffForm.photo}
                  onChange={(e) => setStaffForm({ ...staffForm, photo: e.target.value })}
                />
              </div>
            )}

            {/* LEADERS FORM */}
            {subTab === 'leaders' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Leader Name"
                    value={leaderForm.name}
                    onChange={(e) => setLeaderForm({ ...leaderForm, name: e.target.value })}
                    required
                  />
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Position</label>
                    <select
                      value={leaderForm.position}
                      onChange={(e) => setLeaderForm({ ...leaderForm, position: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                    >
                      <option value="President">President</option>
                      <option value="Vice President">Vice President</option>
                      <option value="General Secretary">General Secretary</option>
                      <option value="Treasurer">Treasurer</option>
                      <option value="Organizer">Organizer</option>
                      <option value="PRO">PRO</option>
                      <option value="Welfare Chairman">Welfare Chairman</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Academic Level</label>
                    <select
                      value={leaderForm.level}
                      onChange={(e) => setLeaderForm({ ...leaderForm, level: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                    >
                      <option value="L-100">Level 100</option>
                      <option value="L-200">Level 200</option>
                      <option value="L-300">Level 300</option>
                      <option value="L-400">Level 400</option>
                    </select>
                  </div>
                  <Input
                    label="Leader Photo URL"
                    value={leaderForm.photo}
                    onChange={(e) => setLeaderForm({ ...leaderForm, photo: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Short Executive Profile / Quote</label>
                  <textarea
                    value={leaderForm.profile}
                    onChange={(e) => setLeaderForm({ ...leaderForm, profile: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none font-semibold text-slate-600"
                    rows={3}
                    required
                  />
                </div>
              </div>
            )}

            {/* GALLERY FORM */}
            {subTab === 'gallery' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Image Title"
                    value={galleryForm.title}
                    onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                    required
                  />
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Category</label>
                    <select
                      value={galleryForm.category}
                      onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                    >
                      <option value="Academic">Academic</option>
                      <option value="Practical Labs">Practical Labs</option>
                      <option value="Seminars">Seminars</option>
                      <option value="Student Activities">Student Activities</option>
                    </select>
                  </div>
                </div>

                <Input
                  label="Photo Image URL"
                  value={galleryForm.image}
                  onChange={(e) => setGalleryForm({ ...galleryForm, image: e.target.value })}
                  required
                />

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Date Taken"
                    type="date"
                    value={galleryForm.date}
                    onChange={(e) => setGalleryForm({ ...galleryForm, date: e.target.value })}
                    required
                  />
                  <Input
                    label="Event Name"
                    value={galleryForm.event}
                    onChange={(e) => setGalleryForm({ ...galleryForm, event: e.target.value })}
                  />
                </div>

                <Input
                  label="Photographer Credit (if available)"
                  value={galleryForm.photographer}
                  onChange={(e) => setGalleryForm({ ...galleryForm, photographer: e.target.value })}
                />

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Description / Details</label>
                  <textarea
                    value={galleryForm.description}
                    onChange={(e) => setGalleryForm({ ...galleryForm, description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none font-semibold text-slate-600"
                    rows={2}
                    required
                  />
                </div>
              </div>
            )}

            {/* ACHIEVEMENTS FORM */}
            {subTab === 'achievements' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Achievement Title"
                    value={achievementForm.title}
                    onChange={(e) => setAchievementForm({ ...achievementForm, title: e.target.value })}
                    required
                  />
                  <Input
                    label="Date / Year Awarded"
                    type="date"
                    value={achievementForm.date}
                    onChange={(e) => setAchievementForm({ ...achievementForm, date: e.target.value })}
                    required
                  />
                </div>

                <Input
                  label="Featured Image URL"
                  value={achievementForm.image}
                  onChange={(e) => setAchievementForm({ ...achievementForm, image: e.target.value })}
                  required
                />

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Short Summary</label>
                  <textarea
                    value={achievementForm.summary}
                    onChange={(e) => setAchievementForm({ ...achievementForm, summary: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none font-semibold text-slate-600"
                    rows={2}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Full Story</label>
                  <textarea
                    value={achievementForm.fullStory}
                    onChange={(e) => setAchievementForm({ ...achievementForm, fullStory: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none font-semibold text-slate-600"
                    rows={4}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Event Details (e.g. Accra Digital Center)"
                    value={achievementForm.eventDetails}
                    onChange={(e) => setAchievementForm({ ...achievementForm, eventDetails: e.target.value })}
                  />
                  <Input
                    label="Outcome / Cash / Award Details"
                    value={achievementForm.outcome}
                    onChange={(e) => setAchievementForm({ ...achievementForm, outcome: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="People / Students Involved"
                    value={achievementForm.peopleInvolved}
                    onChange={(e) => setAchievementForm({ ...achievementForm, peopleInvolved: e.target.value })}
                  />
                  <Input
                    label="Related Projects / Awards"
                    value={achievementForm.related}
                    onChange={(e) => setAchievementForm({ ...achievementForm, related: e.target.value })}
                  />
                </div>
              </div>
            )}

            {/* EVENTS FORM */}
            {subTab === 'events' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Event Title"
                    value={eventForm.title}
                    onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                    required
                  />
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Event Category</label>
                    <select
                      value={eventForm.category}
                      onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                    >
                      <option value="Workshop">Workshop</option>
                      <option value="Seminar">Seminar</option>
                      <option value="Hackathon">Hackathon</option>
                      <option value="Academic Bootcamp">Academic Bootcamp</option>
                      <option value="Social Event">Social Event</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Date"
                    type="date"
                    value={eventForm.date}
                    onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                    required
                  />
                  <Input
                    label="Time (e.g. 10:00 AM - 1:00 PM)"
                    value={eventForm.time}
                    onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Venue / Location"
                    value={eventForm.location}
                    onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                    required
                  />
                  <Input
                    label="Organizer Team"
                    value={eventForm.organizer}
                    onChange={(e) => setEventForm({ ...eventForm, organizer: e.target.value })}
                    required
                  />
                </div>

                <Input
                  label="Banner Image URL"
                  value={eventForm.image}
                  onChange={(e) => setEventForm({ ...eventForm, image: e.target.value })}
                />

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Short Description</label>
                  <textarea
                    value={eventForm.desc}
                    onChange={(e) => setEventForm({ ...eventForm, desc: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none font-semibold text-slate-600"
                    rows={3}
                    required
                  />
                </div>

                <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100 w-fit">
                  <input
                    type="checkbox"
                    id="enableRegCheckbox"
                    checked={eventForm.registrationEnabled}
                    onChange={(e) => setEventForm({ ...eventForm, registrationEnabled: e.target.checked })}
                    className="rounded border-slate-300 text-accent focus:ring-accent cursor-pointer"
                  />
                  <label htmlFor="enableRegCheckbox" className="font-bold text-slate-600 cursor-pointer select-none">
                    Enable Student Registration for this event
                  </label>
                </div>
              </div>
            )}

            {/* FORM BUTTONS */}
            <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
              <Button type="button" onClick={() => setIsFormOpen(false)} variant="outline">
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Content
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminPublicContent;
