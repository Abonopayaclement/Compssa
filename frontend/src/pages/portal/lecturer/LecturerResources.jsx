import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { resourceService } from '../../../services/resourceService';
import { academicService } from '../../../services/academicService';
import {
  Folder,
  FileText,
  Code,
  PlusCircle,
  CheckCircle2,
  Search,
  Download,
  Trash2,
  FolderPlus,
  FileArchive,
  FileImage,
  UploadCloud,
  X,
  AlertCircle,
  BookOpen,
  Edit2,
  Eye,
  RefreshCw
} from 'lucide-react';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import Modal from '../../../components/Modal';

const LecturerResources = () => {
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  // Core Data States
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [resources, setResources] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // UI States
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingResources, setLoadingResources] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Modal State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState('Syllabus Documents');
  const [selectedFiles, setSelectedFiles] = useState([]);

  // Preview Modal State
  const [previewResource, setPreviewResource] = useState(null);

  // Fetch assigned courses
  const fetchCourses = async () => {
    try {
      setLoadingCourses(true);
      setErrorMsg('');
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
      console.error('Error fetching lecturer courses:', err);
      setErrorMsg('Failed to load assigned courses.');
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Fetch resources for selected course
  const fetchResources = async (courseCode) => {
    if (!courseCode) return;
    try {
      setLoadingResources(true);
      setErrorMsg('');
      const data = await resourceService.getResources(courseCode);
      setResources(data || []);
    } catch (err) {
      console.error('Error fetching course resources:', err);
      setResources([]);
    } finally {
      setLoadingResources(false);
    }
  };

  useEffect(() => {
    if (selectedCourse) {
      fetchResources(selectedCourse.code);
    }
  }, [selectedCourse]);

  const triggerFilePicker = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const handleFileSelection = (e) => {
    const files = Array.from(e.target.files);
    const mapped = files.map(f => ({
      id: Math.random().toString(36).substr(2, 9),
      fileObj: f,
      name: f.name,
      size: (f.size / (1024 * 1024)).toFixed(2) + ' MB'
    }));
    setSelectedFiles(prev => [...prev, ...mapped]);
    if (title === '' && files.length > 0) {
      setTitle(files[0].name.replace(/\.[^/.]+$/, ""));
    }
  };

  const removeSelectedFile = (id) => {
    setSelectedFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      setErrorMsg('Please select a file to upload.');
      return;
    }

    try {
      setUploading(true);
      setErrorMsg('');
      setSuccessMsg('');

      for (let i = 0; i < selectedFiles.length; i++) {
        const fileItem = selectedFiles[i];
        const formData = new FormData();
        formData.append('title', selectedFiles.length > 1 ? `${title} - Part ${i + 1}` : title);
        formData.append('description', description);
        formData.append('category', category);
        formData.append('topic', topic);
        formData.append('courseCode', selectedCourse.code);
        formData.append('file', fileItem.fileObj);

        await resourceService.uploadResource(formData);
      }

      setSuccessMsg(`Successfully uploaded ${selectedFiles.length} resource(s) to ${selectedCourse.code}!`);
      setIsUploadModalOpen(false);
      setSelectedFiles([]);
      setTitle('');
      setDescription('');
      setTopic('');

      fetchResources(selectedCourse.code);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to upload learning resource.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteResource = async (id, fileTitle) => {
    if (!window.confirm(`Are you sure you want to delete resource "${fileTitle}"?`)) return;
    try {
      await resourceService.deleteResource(id);
      setSuccessMsg('Learning resource deleted successfully.');
      fetchResources(selectedCourse.code);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  };

  const getFileIcon = (filename, mimeType = '') => {
    const ext = filename.split('.').pop().toLowerCase();
    if (ext === 'pdf' || mimeType.includes('pdf')) return <FileText className="text-red-500" size={18} />;
    if (['zip', 'rar', '7z'].includes(ext)) return <FileArchive className="text-blue-500" size={18} />;
    if (['png', 'jpg', 'jpeg'].includes(ext)) return <FileImage className="text-emerald-500" size={18} />;
    return <Code className="text-slate-500" size={18} />;
  };

  const filteredResources = resources.filter(r =>
    searchQuery.trim() === '' ||
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.filename.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto w-full overflow-x-hidden space-y-8 text-left">
      {/* Banner */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-primary">Course Learning Resources</h1>
            <p className="text-slate-500 text-sm mt-1">
              Upload syllabus documents, lecture slides, lab code blueprints, and reference files for your assigned courses.
            </p>
          </div>
          <Button
            variant="primary"
            className="flex items-center gap-2 font-bold self-start md:self-auto"
            onClick={() => setIsUploadModalOpen(true)}
          >
            <PlusCircle size={16} />
            <span>Upload Learning Resource</span>
          </Button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs font-semibold flex items-center gap-3">
          <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Course Tabs Across Top (Scrollable Horizontal Container) */}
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
                  onClick={() => setSelectedCourse(c)}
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

      {/* Search Bar */}
      <div className="bg-white p-6 border border-slate-100 rounded-3xl shadow-sm">
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Search learning materials by title or filename..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold"
          />
          <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
        </div>
      </div>

      {/* Resources Table Listing */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <div>
            <h3 className="font-extrabold text-primary text-base">
              Learning Resources Vault - {selectedCourse?.code}: {selectedCourse?.title}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Resources uploaded here immediately synchronize with registered student portals.</p>
          </div>
        </div>

        {loadingResources ? (
          <div className="text-center py-16">
            <RefreshCw className="animate-spin text-accent mx-auto" size={32} />
            <p className="text-xs text-slate-400 font-semibold mt-3">Loading course learning resources...</p>
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="text-center py-16 bg-slate-50/50 border border-slate-200 border-dashed rounded-2xl space-y-2">
            <Folder size={36} className="text-slate-300 mx-auto" />
            <h4 className="text-slate-600 text-xs font-bold">No learning resources uploaded yet</h4>
            <p className="text-[10px] text-slate-400">Click "Upload Learning Resource" above to add course materials.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredResources.map((res) => (
              <div
                key={res.id}
                className="p-5 border border-slate-100 bg-slate-50/30 rounded-2xl flex flex-col justify-between space-y-4 shadow-sm hover:border-slate-200 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-white rounded-xl border border-slate-200 flex-shrink-0">
                      {getFileIcon(res.filename, res.mimeType)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-extrabold text-primary leading-snug truncate" title={res.title}>
                        {res.title}
                      </h4>
                      <span className="text-[10px] text-slate-400 font-mono font-bold block mt-0.5">
                        {res.filename} • {(res.sizeBytes / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    </div>
                  </div>

                  {res.description && (
                    <p className="text-xs text-slate-600 leading-relaxed font-semibold line-clamp-2">{res.description}</p>
                  )}

                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 pt-2 border-t border-slate-100">
                    <span>Category: <span className="text-slate-700">{res.category || 'Syllabus'}</span></span>
                    <span>Uploaded: {new Date(res.uploadedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    onClick={() => setPreviewResource(res)}
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1"
                    title="Preview Resource"
                  >
                    <Eye size={13} />
                    <span>Preview</span>
                  </button>

                  <a
                    href={resourceService.getDownloadUrl(res.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-accent text-white hover:bg-accent-dark rounded-xl text-xs font-bold flex items-center gap-1 flex-1 justify-center"
                  >
                    <Download size={13} />
                    <span>Download</span>
                  </a>

                  <button
                    onClick={() => handleDeleteResource(res.id, res.title)}
                    className="p-2 bg-slate-100 hover:bg-red-50 text-red-600 rounded-xl text-xs font-bold border border-slate-200"
                    title="Delete Resource"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* UPLOAD RESOURCE MODAL */}
      {isUploadModalOpen && (
        <Modal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          title={`Upload Learning Resource - ${selectedCourse?.code}`}
        >
          <form onSubmit={handleUploadSubmit} className="space-y-4 text-left">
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
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Resource Title</label>
              <Input
                type="text"
                placeholder="e.g. Chapter 4: Relational Algebra & SQL Blueprints"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Topic (Optional)</label>
              <Input
                type="text"
                placeholder="e.g. Database Normalization & Indexing"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Category Folder</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold cursor-pointer"
              >
                <option value="Syllabus Documents">Syllabus Documents</option>
                <option value="Lecture Slides">Lecture Slides</option>
                <option value="Notes & Textbooks">Notes & Textbooks</option>
                <option value="Lab Code Blueprints">Lab Code Blueprints</option>
                <option value="Past Exam Papers">Past Exam Papers</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-500 text-[10px] font-extrabold uppercase mb-1">Summary Description</label>
              <textarea
                rows="2"
                placeholder="Brief description of the material..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold"
              ></textarea>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              multiple
              accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.zip,.rar,.jpg,.png,.mp4"
              onChange={handleFileSelection}
              className="hidden"
            />

            <div
              onClick={triggerFilePicker}
              className="p-5 border-2 border-dashed border-slate-200 hover:border-accent rounded-2xl text-center space-y-2 bg-slate-50/50 cursor-pointer transition-colors"
            >
              <UploadCloud size={28} className="mx-auto text-slate-400" />
              <span className="text-xs font-bold text-slate-600 block">Select Resource Files from Computer</span>
              <span className="text-[9px] text-slate-400 block font-mono">Formats: PDF, DOC, DOCX, PPT, PPTX, TXT, ZIP, RAR, JPG, PNG, MP4</span>
            </div>

            {selectedFiles.length > 0 && (
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Files to Upload ({selectedFiles.length})</span>
                {selectedFiles.map(item => (
                  <div key={item.id} className="flex justify-between items-center text-xs font-semibold text-slate-700">
                    <span className="truncate max-w-[200px]">{item.name}</span>
                    <button type="button" onClick={() => removeSelectedFile(item.id)} className="text-red-500 font-bold text-xs">Remove</button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button variant="ghost" size="sm" type="button" onClick={() => setIsUploadModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit" disabled={uploading}>
                {uploading ? 'Uploading...' : 'Publish Learning Resource'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* PREVIEW MODAL */}
      {previewResource && (
        <Modal
          isOpen={!!previewResource}
          onClose={() => setPreviewResource(null)}
          title={`Resource Details - ${previewResource.title}`}
        >
          <div className="space-y-4 text-left">
            <h4 className="font-extrabold text-primary text-sm">{previewResource.title}</h4>
            <p className="text-xs text-slate-600"><span className="text-slate-400 font-bold">Filename:</span> {previewResource.filename}</p>
            {previewResource.description && <p className="text-xs text-slate-500 font-semibold">{previewResource.description}</p>}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <a
                href={resourceService.getDownloadUrl(previewResource.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-accent text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Download size={14} />
                <span>Download Resource File</span>
              </a>
              <Button variant="outline" onClick={() => setPreviewResource(null)}>Close</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default LecturerResources;
