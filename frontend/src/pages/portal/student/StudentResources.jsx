import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { academicService } from '../../../services/academicService';
import { resourceService } from '../../../services/resourceService';
import {
  Folder,
  FileText,
  Code,
  Search,
  Download,
  FileArchive,
  FileImage,
  RefreshCw,
  BookOpen,
  Eye
} from 'lucide-react';
import Button from '../../../components/Button';
import Modal from '../../../components/Modal';

const StudentResources = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [resources, setResources] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingResources, setLoadingResources] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewResource, setPreviewResource] = useState(null);

  // Fetch student current semester registered courses
  const fetchStudentCourses = async () => {
    try {
      setLoadingCourses(true);
      const data = await academicService.getStudentAcademics(user?.id);
      if (data && data.currentSemesterCourses && data.currentSemesterCourses.length > 0) {
        setCourses(data.currentSemesterCourses);
        setSelectedCourse(data.currentSemesterCourses[0]);
      } else {
        const fallbackCourses = [
          { code: 'CS-301', title: 'Database Systems' },
          { code: 'CS-303', title: 'Programming with Python' },
          { code: 'CS-305', title: 'Computer Networks' }
        ];
        setCourses(fallbackCourses);
        setSelectedCourse(fallbackCourses[0]);
      }
    } catch (err) {
      console.error('Failed to load student courses:', err);
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    fetchStudentCourses();
  }, []);

  // Fetch resources for selected course
  const fetchResources = async (courseCode) => {
    if (!courseCode) return;
    try {
      setLoadingResources(true);
      const data = await resourceService.getResources(courseCode);
      setResources(data || []);
    } catch (err) {
      console.error('Error loading resources:', err);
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
      {/* Title */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Student Learning Resources</h1>
        <p className="text-slate-500 text-sm">
          Access downloadable lecture slides, lab blueprints, syllabus notes, and reference files uploaded by your lecturers.
        </p>
      </div>

      {/* Course Tabs Across Top (Scrollable Horizontal Container) */}
      <div className="bg-white border border-slate-100 p-4 rounded-3xl shadow-sm max-w-full overflow-hidden">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none whitespace-nowrap">
          <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider px-3 whitespace-nowrap flex-shrink-0">
            Registered Courses:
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
            placeholder="Search learning materials..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-2xl focus:outline-none focus:border-accent text-slate-700 font-semibold"
          />
          <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
        </div>
      </div>

      {/* Resources Cards List */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <div>
            <h3 className="font-extrabold text-primary text-base">
              Course Resources - {selectedCourse?.code}: {selectedCourse?.title}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Syllabus materials uploaded for your active semester course.</p>
          </div>
        </div>

        {loadingResources ? (
          <div className="text-center py-16">
            <RefreshCw className="animate-spin text-accent mx-auto" size={32} />
            <p className="text-xs text-slate-400 font-semibold mt-3">Loading learning resources...</p>
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="text-center py-16 bg-slate-50/50 border border-slate-200 border-dashed rounded-2xl space-y-2">
            <Folder size={36} className="text-slate-300 mx-auto" />
            <h4 className="text-slate-600 text-xs font-bold">No learning resources available yet</h4>
            <p className="text-[10px] text-slate-400">Materials uploaded by your lecturer will appear here.</p>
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
                    <span>Lecturer: <span className="text-slate-700">{res.uploader?.name || 'Faculty Staff'}</span></span>
                    <span>Uploaded: {new Date(res.uploadedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    onClick={() => setPreviewResource(res)}
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1"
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
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
            <p className="text-xs text-slate-600"><span className="text-slate-400 font-bold">Lecturer:</span> {previewResource.uploader?.name || 'Faculty Staff'}</p>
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

export default StudentResources;
