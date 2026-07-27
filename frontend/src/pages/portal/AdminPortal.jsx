import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../contexts/AuthContext';
import {
  Users,
  User,
  X,
  Settings,
  Shield,
  FileText,
  TrendingUp,
  Folder,
  Calendar,
  BookOpen,
  LayoutDashboard,
  Search,
  CheckCircle,
  AlertCircle,
  PlusCircle,
  Edit2,
  Trash2,
  Lock,
  RefreshCw,
  Power,
  Database,
  Cpu,
  HardDrive,
  Clock,
  Download,
  AlertTriangle,
  FileCode,
  Sliders,
  CheckCircle2,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import Button from '../../components/Button';
import Input from '../../components/Input';

const AdminPortal = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';
  
  const setActiveTab = (tab) => {
    setSearchParams({ tab });
  };

  // Data States
  const [users, setUsers] = useState([]);
  const [academicConfig, setAcademicConfig] = useState(null);
  const [attendanceSettings, setAttendanceSettings] = useState(null);
  const [systemSettings, setSystemSettings] = useState(null);
  const [securitySettings, setSecuritySettings] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [systemHealth, setSystemHealth] = useState(null);
  const [backups, setBackups] = useState([]);
  const [files, setFiles] = useState([]);

  // UI / Form States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // User Management Forms
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('');
  
  // Create User State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newUserId, setNewUserId] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('student');
  const [newUserIsCourseRep, setNewUserIsCourseRep] = useState(false);
  const [newUserLevel, setNewUserLevel] = useState('L-300');
  const [newUserProgramme, setNewUserProgramme] = useState('BSc. Computer Science');
  const [newUserDepartment, setNewUserDepartment] = useState('Computer Science');
  const [createError, setCreateError] = useState('');

  // Edit User State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState('student');
  const [editIsCourseRep, setEditIsCourseRep] = useState(false);
  const [editLevel, setEditLevel] = useState('');
  const [editProgramme, setEditProgramme] = useState('');
  const [editDepartment, setEditDepartment] = useState('');
  const [editError, setEditError] = useState('');

  // Password Reset State
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetUserId, setResetUserId] = useState('');
  const [resetUserName, setResetUserName] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetError, setResetError] = useState('');

  // Academic Configuration Form Add States
  const [newAcademicYear, setNewAcademicYear] = useState('');
  const [newSemester, setNewSemester] = useState('');
  const [newLevel, setNewLevel] = useState('');
  const [newProgramme, setNewProgramme] = useState('');
  const [newDepartment, setNewDepartment] = useState('');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Load current active tab requirements
      if (activeTab === 'overview' || activeTab === 'health') {
        const [health, logs] = await Promise.all([
          adminService.getSystemHealth(),
          adminService.getAuditLogs()
        ]);
        setSystemHealth(health);
        setAuditLogs(logs);
      } else if (activeTab === 'users') {
        const data = await adminService.getUsers();
        setUsers(data);
      } else if (activeTab === 'academic') {
        const data = await adminService.getAcademicConfig();
        setAcademicConfig(data);
      } else if (activeTab === 'attendance') {
        const data = await adminService.getAttendanceSettings();
        setAttendanceSettings(data);
      } else if (activeTab === 'system') {
        const data = await adminService.getSystemSettings();
        setSystemSettings(data);
      } else if (activeTab === 'audit') {
        const data = await adminService.getAuditLogs();
        setAuditLogs(data);
      } else if (activeTab === 'backup') {
        const data = await adminService.getBackupHistory();
        setBackups(data);
      } else if (activeTab === 'files') {
        const data = await adminService.getFilesList();
        setFiles(data);
      } else if (activeTab === 'security') {
        const data = await adminService.getSecuritySettings();
        setSecuritySettings(data);
      }
    } catch (err) {
      console.error('Error fetching admin dashboard data:', err);
      setError(err.message || 'Failed to fetch settings from the node database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // User CRUD handlers
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateError('');
    try {
      await adminService.createUser({
        id: newUserId.trim(),
        name: newUserName.trim(),
        email: newUserEmail.trim(),
        password: newUserPassword,
        role: newUserRole,
        is_course_rep: newUserRole === 'student' ? newUserIsCourseRep : false,
        level: newUserLevel,
        programme: newUserProgramme,
        department: newUserDepartment
      });
      setIsCreateModalOpen(false);
      showSuccess(`User account ${newUserName} successfully created.`);
      fetchAdminData();
      
      // Clear inputs
      setNewUserId('');
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserIsCourseRep(false);
    } catch (err) {
      setCreateError(err.message || 'Failed to create user');
    }
  };

  const handleOpenEdit = (u) => {
    setEditingUser(u);
    setEditName(u.name);
    setEditEmail(u.email);
    setEditRole(u.role);
    setEditIsCourseRep(!!u.is_course_rep);
    setEditLevel(u.level || '');
    setEditProgramme(u.programme || '');
    setEditDepartment(u.department || '');
    setEditError('');
    setIsEditModalOpen(true);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setEditError('');
    try {
      await adminService.updateUser(editingUser.id, {
        name: editName,
        email: editEmail,
        role: editRole,
        is_course_rep: editRole === 'student' ? editIsCourseRep : false,
        level: editLevel,
        programme: editProgramme,
        department: editDepartment
      });
      setIsEditModalOpen(false);
      showSuccess(`User account ${editName} updated successfully.`);
      fetchAdminData();
    } catch (err) {
      setEditError(err.message || 'Failed to update user');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    const action = nextStatus === 'Active' ? 'activate' : 'suspend';
    if (!window.confirm(`Are you sure you want to ${action} user ${id}?`)) return;

    try {
      await adminService.updateUserStatus(id, nextStatus);
      showSuccess(`User status changed successfully.`);
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Failed to toggle status');
    }
  };

  const handleOpenReset = (u) => {
    setResetUserId(u.id);
    setResetUserName(u.name);
    setResetNewPassword('');
    setResetError('');
    setIsResetModalOpen(true);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    try {
      await adminService.resetPassword(resetUserId, resetNewPassword);
      setIsResetModalOpen(false);
      showSuccess(`Password for ${resetUserName} reset successfully.`);
    } catch (err) {
      setResetError(err.message || 'Failed to reset password');
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`WARNING: Are you sure you want to permanently delete user "${name}" (${id})? This action cannot be undone.`)) return;

    try {
      await adminService.deleteUser(id);
      showSuccess(`User account ${name} deleted.`);
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Failed to delete user');
    }
  };

  // Configuration Updates
  const handleSaveAttendanceSettings = async (e) => {
    e.preventDefault();
    try {
      await adminService.updateAttendanceSettings(attendanceSettings);
      showSuccess('Global attendance settings updated system-wide.');
    } catch (err) {
      alert(err.message || 'Failed to save settings');
    }
  };

  const handleSaveSystemSettings = async (e) => {
    e.preventDefault();
    try {
      await adminService.updateSystemSettings(systemSettings);
      showSuccess('Institution settings and branding configurations saved.');
    } catch (err) {
      alert(err.message || 'Failed to save system configurations.');
    }
  };

  const handleSaveSecuritySettings = async (e) => {
    e.preventDefault();
    try {
      await adminService.updateSecuritySettings(securitySettings);
      showSuccess('Security policies and timeouts saved.');
    } catch (err) {
      alert(err.message || 'Failed to save security policies.');
    }
  };

  // Academic configuration list additions
  const handleAddAcademicConfigItem = async (field, value) => {
    if (!value.trim()) return;
    try {
      const updatedList = [...academicConfig[field], value.trim()];
      const updatedPayload = {
        ...academicConfig,
        [field]: updatedList
      };
      await adminService.updateAcademicConfig(updatedPayload);
      showSuccess(`Added ${value} to academic configurations.`);
      // Clear input
      if (field === 'academicYears') setNewAcademicYear('');
      else if (field === 'semesters') setNewSemester('');
      else if (field === 'levels') setNewLevel('');
      else if (field === 'programmes') setNewProgramme('');
      else if (field === 'departments') setNewDepartment('');
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Failed to update academic list');
    }
  };

  const handleRemoveAcademicConfigItem = async (field, idxToRemove) => {
    if (!window.confirm('Are you sure you want to delete this option?')) return;
    try {
      const updatedList = academicConfig[field].filter((_, idx) => idx !== idxToRemove);
      const updatedPayload = {
        ...academicConfig,
        [field]: updatedList
      };
      await adminService.updateAcademicConfig(updatedPayload);
      showSuccess('Removed academic config item.');
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Failed to remove option');
    }
  };

  // Backups and Files
  const handleTriggerBackup = async () => {
    try {
      await adminService.triggerBackup();
      showSuccess('Manual database backup triggered successfully.');
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Failed to run backup');
    }
  };

  const handleRestoreBackup = async (filename) => {
    if (!window.confirm(`Are you sure you want to RESTORE the system databases from ${filename}? Active student records and attendance tables will be overwritten.`)) return;
    try {
      const msg = await adminService.restoreBackup(filename);
      alert(msg);
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Failed to restore database backup');
    }
  };

  const handleDeleteFile = async (filename) => {
    if (!window.confirm(`Are you sure you want to permanently delete the uploaded file: "${filename}"?`)) return;
    try {
      await adminService.deleteFile(filename);
      showSuccess(`File deleted.`);
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Failed to delete file');
    }
  };

  // User list searches and filters
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
                          u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
                          u.id.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter ? u.role === userRoleFilter : true;
    const matchesStatus = userStatusFilter ? u.status === userStatusFilter : true;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-8 text-left">
      {/* Welcome & Success Panel */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h1 className="text-3xl font-extrabold tracking-tight text-primary">System Administration Panel</h1>
          <p className="text-slate-500 text-sm">
            Configure system configurations, manage user directories, configure attendance parameters, and monitor audit databases.
          </p>
        </div>
        {user?.profile_photo ? (
          <img 
            src={user.profile_photo} 
            alt={user?.name || 'Admin'} 
            className="w-20 h-20 rounded-2xl object-cover border border-accent shadow-sm"
          />
        ) : (
          <div className="p-4 bg-slate-100 rounded-2xl text-slate-400">
            <Shield size={36} />
          </div>
        )}
      </div>

      {successMsg && (
        <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs font-bold animate-fadeIn">
          <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Tabs Selector Bar */}
      <div className="bg-white border border-slate-100 p-2 rounded-2xl flex flex-wrap gap-1 shadow-sm">
        {[
          { id: 'overview', name: 'Overview & Health' },
          { id: 'users', name: 'User Management' },
          { id: 'academic', name: 'Academic Config' },
          { id: 'attendance', name: 'Attendance Settings' },
          { id: 'system', name: 'System Settings' },
          { id: 'security', name: 'Security Policies' },
          { id: 'audit', name: 'Audit Logs' },
          { id: 'backup', name: 'Backup & Recovery' },
          { id: 'files', name: 'File Vault' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === tab.id ? 'bg-primary text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            {tab.name}
          </button>
        ))}
        <button
          onClick={fetchAdminData}
          className="ml-auto p-2.5 text-slate-400 hover:text-primary rounded-xl hover:bg-slate-50"
          title="Refresh Data"
        >
          <RefreshCw size={14} />
        </button>
      </div>

      {/* Loading & Error Indicators */}
      {loading && (
        <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl shadow-sm">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto"></div>
          <p className="text-xs text-slate-400 font-semibold mt-3">Fetching core system settings...</p>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
          <div className="flex items-center gap-3">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <Button onClick={fetchAdminData} variant="ghost" size="sm" className="text-red-600 font-bold hover:bg-red-100 flex items-center gap-1.5">
            <RefreshCw size={12} />
            <span>Retry</span>
          </Button>
        </div>
      )}

      {!loading && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* TAB 1: OVERVIEW & HEALTH */}
          {activeTab === 'overview' && systemHealth && (
            <div className="space-y-8">
              {/* Health Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                    <Database size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Database Status</span>
                    <span className="text-sm font-black text-primary">{systemHealth.database}</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                    <Cpu size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Server Status</span>
                    <span className="text-sm font-black text-primary">{systemHealth.server}</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                  <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                    <HardDrive size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Storage Usage</span>
                    <span className="text-sm font-black text-primary">{systemHealth.storageUsage}</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                  <div className="p-3 bg-accent/10 text-accent rounded-xl">
                    <Users size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Active Database Users</span>
                    <span className="text-sm font-black text-primary">{systemHealth.activeUsers} Users</span>
                  </div>
                </div>
              </div>

              {/* Hardware Performance stats */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-6">
                  <h3 className="font-bold text-primary text-base flex items-center gap-2">
                    <TrendingUp size={18} className="text-accent" />
                    <span>Server Performance Auditing</span>
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold text-slate-500">
                        <span>CPU Load</span>
                        <span>{systemHealth.cpuLoad}</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div className="bg-accent h-full" style={{ width: systemHealth.cpuLoad }}></div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold text-slate-500">
                        <span>RAM Memory Allocation</span>
                        <span>{systemHealth.memoryUsage}</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div className="bg-blue-600 h-full" style={{ width: '38%' }}></div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">API Health Status</span>
                        <span className="text-sm font-black text-emerald-600">{systemHealth.api}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Server Uptime</span>
                        <span className="text-sm font-black text-slate-700">{systemHealth.uptime}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Activity Log */}
                <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4">
                  <h3 className="font-bold text-primary text-base flex items-center gap-2">
                    <Clock size={18} className="text-accent" />
                    <span>Recent Activity logs</span>
                  </h3>
                  
                  <div className="space-y-3.5 max-h-60 overflow-y-auto">
                    {auditLogs.slice(0, 4).map((log) => (
                      <div key={log.id} className="p-3 bg-slate-50/50 border border-slate-100 rounded-xl space-y-1 text-xs">
                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase">
                          <span>{log.action}</span>
                          <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-slate-600 font-semibold leading-relaxed">{log.details}</p>
                        <span className="text-[10px] text-primary font-bold">By: {log.user_name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: USER MANAGEMENT */}
          {activeTab === 'users' && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4">
                <div>
                  <h3 className="font-bold text-primary text-base">User Directory & Accounts</h3>
                  <p className="text-slate-400 text-xs">Audit user databases, assign/revoke Course Rep privileges, and suspend accounts.</p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <input
                    type="text"
                    placeholder="Search name, ID or email..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="pl-3 pr-3 py-1.5 border border-slate-200 bg-slate-50/50 rounded-xl text-xs font-semibold text-slate-600 focus:outline-none"
                  />
                  
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 bg-slate-50/50 rounded-xl text-xs font-semibold text-slate-600 cursor-pointer focus:outline-none"
                  >
                    <option value="">All Roles</option>
                    <option value="student">Student</option>
                    <option value="lecturer">Lecturer</option>
                    <option value="hod">Head of Department</option>
                    <option value="admin">System Administrator</option>
                  </select>

                  <select
                    value={userStatusFilter}
                    onChange={(e) => setUserStatusFilter(e.target.value)}
                    className="px-3 py-1.5 border border-slate-200 bg-slate-50/50 rounded-xl text-xs font-semibold text-slate-600 cursor-pointer focus:outline-none"
                  >
                    <option value="">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Suspended</option>
                  </select>

                  <Button 
                    onClick={() => setIsCreateModalOpen(true)} 
                    variant="primary" 
                    size="sm" 
                    className="flex items-center gap-1.5 font-bold"
                  >
                    <PlusCircle size={14} />
                    <span>Create User</span>
                  </Button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                      <th className="pb-3 font-semibold">User Details</th>
                      <th className="pb-3 font-semibold">System Role</th>
                      <th className="pb-3 font-semibold">Course Rep?</th>
                      <th className="pb-3 font-semibold">Academic Info</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="text-xs text-slate-700 hover:bg-slate-50/10">
                        <td className="py-4 pr-3">
                          <div className="flex items-center gap-3">
                            {u.profile_photo ? (
                              <img
                                src={u.profile_photo}
                                alt={u.name}
                                className="w-9 h-9 rounded-full object-cover border border-slate-100 shadow-sm"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-100">
                                <User size={14} />
                              </div>
                            )}
                            <div>
                              <span className="font-bold text-primary block leading-tight">{u.name}</span>
                              <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">{u.email} • ID: {u.id}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 pr-3">
                          <span className={`inline-flex px-2 py-0.5 rounded-lg text-[10px] font-bold border capitalize ${
                            u.role === 'admin' ? 'bg-purple-50 text-purple-600 border-purple-100' :
                            u.role === 'hod' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                            u.role === 'lecturer' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                            'bg-slate-100 text-slate-500 border-slate-200'
                          }`}>
                            {u.role === 'admin' ? 'System Administrator' : u.role === 'hod' ? 'Head of Department' : u.role}
                          </span>
                        </td>
                        <td className="py-4 pr-3">
                          {u.role === 'student' ? (
                            <span className={`inline-flex px-2.5 py-0.5 rounded-lg text-[9px] font-black uppercase ${
                              u.is_course_rep ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'
                            }`}>
                              {u.is_course_rep ? 'Privileged' : 'No'}
                            </span>
                          ) : (
                            <span className="text-slate-300 italic text-[10px]">N/A</span>
                          )}
                        </td>
                        <td className="py-4 pr-3">
                          <div className="text-[10px] font-bold text-slate-500">
                            {u.role === 'student' ? (
                              <>
                                <span className="block">{u.programme}</span>
                                <span className="block text-slate-400">{u.level}</span>
                              </>
                            ) : (
                              <span className="block">{u.department}</span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 pr-3">
                          <button 
                            onClick={() => handleToggleStatus(u.id, u.status)}
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-bold border transition-colors ${
                              u.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100' : 'bg-red-50 text-red-600 border-red-100 hover:bg-red-100'
                            }`}
                          >
                            <Power size={9} />
                            <span>{u.status === 'Active' ? 'Active' : 'Suspended'}</span>
                          </button>
                        </td>
                        <td className="py-4 pr-3 text-right">
                          <div className="flex items-center justify-end gap-2.5">
                            <button
                              onClick={() => handleOpenEdit(u)}
                              className="text-slate-400 hover:text-primary transition-colors"
                              title="Edit user details"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              onClick={() => handleOpenReset(u)}
                              className="text-slate-400 hover:text-accent transition-colors"
                              title="Force reset password"
                            >
                              <Lock size={13} />
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u.id, u.name)}
                              className="text-slate-400 hover:text-red-500 transition-colors"
                              title="Permanently delete user"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ACADEMIC CONFIGURATION */}
          {activeTab === 'academic' && academicConfig && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left animate-fadeIn">
              {/* Left Column: Lists */}
              <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-6">
                <h3 className="font-bold text-primary text-base">Academic Term Settings</h3>
                <p className="text-slate-400 text-xs">Configure parameters for active Semesters, Academic Years, and Level registries.</p>

                <div className="space-y-6">
                  {/* Academic Years list */}
                  <div className="space-y-2 p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Academic Years</span>
                    <div className="flex flex-wrap gap-2">
                      {academicConfig.academicYears.map((year, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600">
                          <span>{year}</span>
                          <button onClick={() => handleRemoveAcademicConfigItem('academicYears', idx)} className="text-red-500 hover:text-red-700">×</button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-2">
                      <input 
                        type="text" 
                        placeholder="e.g. 2026/2027" 
                        value={newAcademicYear}
                        onChange={(e) => setNewAcademicYear(e.target.value)}
                        className="px-3 py-1 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none w-36 font-semibold"
                      />
                      <Button onClick={() => handleAddAcademicConfigItem('academicYears', newAcademicYear)} variant="primary" size="xs">Add</Button>
                    </div>
                  </div>

                  {/* Semesters list */}
                  <div className="space-y-2 p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Semesters</span>
                    <div className="flex flex-wrap gap-2">
                      {academicConfig.semesters.map((sem, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600">
                          <span>{sem}</span>
                          <button onClick={() => handleRemoveAcademicConfigItem('semesters', idx)} className="text-red-500 hover:text-red-700">×</button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-2">
                      <input 
                        type="text" 
                        placeholder="e.g. 1st Semester" 
                        value={newSemester}
                        onChange={(e) => setNewSemester(e.target.value)}
                        className="px-3 py-1 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none w-36 font-semibold"
                      />
                      <Button onClick={() => handleAddAcademicConfigItem('semesters', newSemester)} variant="primary" size="xs">Add</Button>
                    </div>
                  </div>

                  {/* Levels list */}
                  <div className="space-y-2 p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Levels</span>
                    <div className="flex flex-wrap gap-2">
                      {academicConfig.levels.map((lvl, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600">
                          <span>{lvl}</span>
                          <button onClick={() => handleRemoveAcademicConfigItem('levels', idx)} className="text-red-500 hover:text-red-700">×</button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-2">
                      <input 
                        type="text" 
                        placeholder="e.g. L-500" 
                        value={newLevel}
                        onChange={(e) => setNewLevel(e.target.value)}
                        className="px-3 py-1 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none w-36 font-semibold"
                      />
                      <Button onClick={() => handleAddAcademicConfigItem('levels', newLevel)} variant="primary" size="xs">Add</Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Departments & Programmes */}
              <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-6">
                <h3 className="font-bold text-primary text-base">Departments & Programmes</h3>
                
                <div className="space-y-6">
                  {/* Departments list */}
                  <div className="space-y-2 p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Departments</span>
                    <div className="flex flex-wrap gap-2">
                      {academicConfig.departments.map((dept, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600">
                          <span>{dept}</span>
                          <button onClick={() => handleRemoveAcademicConfigItem('departments', idx)} className="text-red-500 hover:text-red-700">×</button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-2">
                      <input 
                        type="text" 
                        placeholder="e.g. Cyber Security" 
                        value={newDepartment}
                        onChange={(e) => setNewDepartment(e.target.value)}
                        className="px-3 py-1 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none w-48 font-semibold"
                      />
                      <Button onClick={() => handleAddAcademicConfigItem('departments', newDepartment)} variant="primary" size="xs">Add</Button>
                    </div>
                  </div>

                  {/* Programmes list */}
                  <div className="space-y-2 p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Programmes</span>
                    <div className="flex flex-wrap gap-2">
                      {academicConfig.programmes.map((prog, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600">
                          <span>{prog}</span>
                          <button onClick={() => handleRemoveAcademicConfigItem('programmes', idx)} className="text-red-500 hover:text-red-700">×</button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-2">
                      <input 
                        type="text" 
                        placeholder="e.g. BSc. Cybersecurity" 
                        value={newProgramme}
                        onChange={(e) => setNewProgramme(e.target.value)}
                        className="px-3 py-1 text-xs border border-slate-200 bg-white rounded-lg focus:outline-none w-48 font-semibold"
                      />
                      <Button onClick={() => handleAddAcademicConfigItem('programmes', newProgramme)} variant="primary" size="xs">Add</Button>
                    </div>
                  </div>

                  {/* Registered Courses db list */}
                  <div className="space-y-2 p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Registered DB Course Codes</span>
                    <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pt-1 font-semibold">
                      {academicConfig.courses.map((course) => (
                        <span key={course.code} className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-600 text-[10px] border border-blue-100" title={course.title}>
                          {course.code}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ATTENDANCE SETTINGS */}
          {activeTab === 'attendance' && attendanceSettings && (
            <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm max-w-2xl mx-auto">
              <h3 className="font-bold text-primary text-base pb-3 border-b border-slate-50">Global Attendance Parameters</h3>
              
              <form onSubmit={handleSaveAttendanceSettings} className="space-y-4 pt-6 text-left">
                <div className="grid grid-cols-2 gap-6">
                  <Input
                    label="Default Attendance Radius (meters)"
                    type="number"
                    value={attendanceSettings.defaultRadius}
                    onChange={(e) => setAttendanceSettings({ ...attendanceSettings, defaultRadius: parseInt(e.target.value) })}
                    required
                  />

                  <Input
                    label="Maximum Allowed Radius (meters)"
                    type="number"
                    value={attendanceSettings.maxAllowedRadius}
                    onChange={(e) => setAttendanceSettings({ ...attendanceSettings, maxAllowedRadius: parseInt(e.target.value) })}
                    required
                  />

                  <Input
                    label="Default Session Duration (minutes)"
                    type="number"
                    value={attendanceSettings.defaultDuration}
                    onChange={(e) => setAttendanceSettings({ ...attendanceSettings, defaultDuration: parseInt(e.target.value) })}
                    required
                  />

                  <Input
                    label="QR Code Expiry Time (seconds)"
                    type="number"
                    value={attendanceSettings.qrExpiryTime}
                    onChange={(e) => setAttendanceSettings({ ...attendanceSettings, qrExpiryTime: parseInt(e.target.value) })}
                    required
                  />

                  <Input
                    label="Attendance Grace Period (minutes)"
                    type="number"
                    value={attendanceSettings.gracePeriod}
                    onChange={(e) => setAttendanceSettings({ ...attendanceSettings, gracePeriod: parseInt(e.target.value) })}
                    required
                  />
                </div>

                {/* GPS Requirement Toggle */}
                <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                  <div>
                    <span className="text-xs font-bold text-slate-700 block">Strict GPS verification requirement</span>
                    <span className="text-[10px] text-slate-400 font-medium">Verify student location radius during lecture check-in.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttendanceSettings({ ...attendanceSettings, gpsRequired: !attendanceSettings.gpsRequired })}
                    className="text-primary hover:text-accent transition-colors"
                  >
                    {attendanceSettings.gpsRequired ? <ToggleRight size={36} className="text-accent" /> : <ToggleLeft size={36} className="text-slate-400" />}
                  </button>
                </div>

                {/* Global Attendance Toggle */}
                <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                  <div>
                    <span className="text-xs font-bold text-slate-700 block">System-Wide Attendance Feature Toggle</span>
                    <span className="text-[10px] text-slate-400 font-medium">Temporarily freeze or enable session logging capabilities.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttendanceSettings({ ...attendanceSettings, attendanceToggle: !attendanceSettings.attendanceToggle })}
                    className="text-primary hover:text-accent transition-colors"
                  >
                    {attendanceSettings.attendanceToggle ? <ToggleRight size={36} className="text-accent" /> : <ToggleLeft size={36} className="text-slate-400" />}
                  </button>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button type="submit" variant="primary" className="font-bold">
                    Save Attendance Settings
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 5: SYSTEM CONFIGURATION */}
          {activeTab === 'system' && systemSettings && (
            <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm max-w-2xl mx-auto">
              <h3 className="font-bold text-primary text-base pb-3 border-b border-slate-50">System Branding & Config</h3>
              
              <form onSubmit={handleSaveSystemSettings} className="space-y-4 pt-6 text-left">
                <Input
                  label="Institution Name"
                  type="text"
                  value={systemSettings.institutionName}
                  onChange={(e) => setSystemSettings({ ...systemSettings, institutionName: e.target.value })}
                  required
                />

                <Input
                  label="Department Details"
                  type="text"
                  value={systemSettings.departmentName}
                  onChange={(e) => setSystemSettings({ ...systemSettings, departmentName: e.target.value })}
                  required
                />

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Contact Email Address"
                    type="email"
                    value={systemSettings.contactEmail}
                    onChange={(e) => setSystemSettings({ ...systemSettings, contactEmail: e.target.value })}
                    required
                  />

                  <Input
                    label="Contact Phone Number"
                    type="text"
                    value={systemSettings.contactPhone}
                    onChange={(e) => setSystemSettings({ ...systemSettings, contactPhone: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                  <Input
                    label="Outgoing SMTP Host (Mail Settings)"
                    type="text"
                    value={systemSettings.emailHost}
                    onChange={(e) => setSystemSettings({ ...systemSettings, emailHost: e.target.value })}
                    required
                  />

                  <Input
                    label="Outgoing SMTP Port"
                    type="number"
                    value={systemSettings.emailPort}
                    onChange={(e) => setSystemSettings({ ...systemSettings, emailPort: parseInt(e.target.value) })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="System Branding Title"
                    type="text"
                    value={systemSettings.systemBranding}
                    onChange={(e) => setSystemSettings({ ...systemSettings, systemBranding: e.target.value })}
                    required
                  />

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">System Timezone</label>
                    <select
                      value={systemSettings.timezone}
                      onChange={(e) => setSystemSettings({ ...systemSettings, timezone: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                    >
                      <option value="UTC">UTC (Greenwich Mean Time)</option>
                      <option value="GMT">GMT (London/Accra)</option>
                      <option value="EST">EST (Eastern Standard Time)</option>
                    </select>
                  </div>
                </div>

                {/* Logo Simulator */}
                <div className="p-4 border border-dashed border-slate-200 rounded-2xl space-y-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">System Logo & Branding Icon</span>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary text-white font-bold flex items-center justify-center rounded-xl">KsTU</div>
                    <div>
                      <Button type="button" variant="outline" size="xs" onClick={() => alert('Logo upload triggered (Simulated)')}>Upload New Logo</Button>
                      <p className="text-[9px] text-slate-400 mt-1 font-medium">Recommended: PNG 256x256 pixels.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button type="submit" variant="primary" className="font-bold">
                    Save Branding Configurations
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 6: SECURITY POLICIES */}
          {activeTab === 'security' && securitySettings && (
            <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm max-w-2xl mx-auto text-left">
              <h3 className="font-bold text-primary text-base pb-3 border-b border-slate-50">Global Security Policies</h3>
              
              <form onSubmit={handleSaveSecuritySettings} className="space-y-4 pt-6">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Minimum Password Length"
                    type="number"
                    value={securitySettings.passwordMinLength}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, passwordMinLength: parseInt(e.target.value) })}
                    required
                  />

                  <Input
                    label="Session Timeout Limit (minutes)"
                    type="number"
                    value={securitySettings.sessionTimeout}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, sessionTimeout: parseInt(e.target.value) })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Max Login Failure Attempts"
                    type="number"
                    value={securitySettings.loginAttemptLimit}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, loginAttemptLimit: parseInt(e.target.value) })}
                    required
                  />

                  <Input
                    label="Account Lockout Duration Details"
                    type="text"
                    value={securitySettings.accountLockoutPolicy}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, accountLockoutPolicy: e.target.value })}
                    required
                  />
                </div>

                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Password Complexity Parameters</span>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">Require numerical digits</span>
                    <input 
                      type="checkbox" 
                      checked={securitySettings.requireNumbers}
                      onChange={(e) => setSecuritySettings({ ...securitySettings, requireNumbers: e.target.checked })}
                      className="w-4 h-4 text-accent border-slate-300 focus:ring-accent cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">Require special characters (e.g. @, #, $)</span>
                    <input 
                      type="checkbox" 
                      checked={securitySettings.requireSpecial}
                      onChange={(e) => setSecuritySettings({ ...securitySettings, requireSpecial: e.target.checked })}
                      className="w-4 h-4 text-accent border-slate-300 focus:ring-accent cursor-pointer"
                    />
                  </div>
                </div>

                {/* 2FA Placeholder */}
                <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                  <div>
                    <span className="text-xs font-bold text-slate-700 block">Require Two-Factor Authentication (2FA)</span>
                    <span className="text-[10px] text-slate-400 font-medium">Mandate SMS/Authenticator token verification during admin login.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSecuritySettings({ ...securitySettings, twoFactorRequired: !securitySettings.twoFactorRequired })}
                    className="text-primary hover:text-accent transition-colors"
                  >
                    {securitySettings.twoFactorRequired ? <ToggleRight size={36} className="text-accent" /> : <ToggleLeft size={36} className="text-slate-400" />}
                  </button>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button type="submit" variant="primary" className="font-bold">
                    Save Policies
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 7: AUDIT LOGS */}
          {activeTab === 'audit' && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
              <div>
                <h3 className="font-bold text-primary text-base">Platform Audit logs</h3>
                <p className="text-slate-400 text-xs">A comprehensive audit ledger recording user operations, config overrides, and password resets.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                      <th className="pb-3 font-semibold">User Author</th>
                      <th className="pb-3 font-semibold">Action</th>
                      <th className="pb-3 font-semibold">Activity Details</th>
                      <th className="pb-3 font-semibold text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="text-xs text-slate-700 hover:bg-slate-50/10">
                        <td className="py-3 pr-3 font-bold text-slate-600">
                          {log.user_name || 'System Scheduler'}
                          <span className="block text-[9px] text-slate-400 font-normal">{log.user_email || 'cron_job'}</span>
                        </td>
                        <td className="py-3 pr-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-black uppercase border border-slate-200">
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 pr-3 font-semibold text-slate-500 leading-relaxed max-w-sm truncate" title={log.details}>
                          {log.details}
                        </td>
                        <td className="py-3 pr-3 text-right font-medium text-slate-400">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 8: BACKUP & RECOVERY */}
          {activeTab === 'backup' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Backups log */}
              <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
                <div className="flex justify-between items-center pb-2 border-b border-slate-50">
                  <div>
                    <h3 className="font-bold text-primary text-base">Database Backup History</h3>
                    <p className="text-slate-400 text-xs">Simulate, generate, and restore system state sql checkpoints.</p>
                  </div>
                  <Button 
                    onClick={handleTriggerBackup} 
                    variant="primary" 
                    size="sm" 
                    className="flex items-center gap-1.5 font-bold"
                  >
                    <Sliders size={14} />
                    <span>Run Checkpoint</span>
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                        <th className="pb-3 font-semibold">Backup File</th>
                        <th className="pb-3 font-semibold">Triggered By</th>
                        <th className="pb-3 font-semibold">File Size</th>
                        <th className="pb-3 font-semibold">Status</th>
                        <th className="pb-3 font-semibold text-right">Database Restore</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {backups.map((b, idx) => (
                        <tr key={idx} className="text-xs text-slate-700">
                          <td className="py-4 pr-3 font-mono font-bold text-slate-600">
                            {b.filename}
                            <span className="block text-[9px] text-slate-400 font-semibold mt-0.5">{b.date} at {b.time}</span>
                          </td>
                          <td className="py-4 pr-3 font-semibold text-slate-500">{b.triggeredBy}</td>
                          <td className="py-4 pr-3 text-slate-500 font-bold">{b.size}</td>
                          <td className="py-4 pr-3">
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-lg text-[9px] font-black">
                              {b.status}
                            </span>
                          </td>
                          <td className="py-4 pr-3 text-right">
                            <Button 
                              onClick={() => handleRestoreBackup(b.filename)} 
                              variant="outline" 
                              size="xs"
                              className="font-bold text-slate-500 hover:text-accent"
                            >
                              Restore state
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Scheduler configuration */}
              <div className="lg:col-span-1 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm text-left space-y-6">
                <div className="space-y-1">
                  <h3 className="font-bold text-primary text-base">Backup Scheduler</h3>
                  <p className="text-xs text-slate-400">Configure recurring backup cron jobs.</p>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Backup Frequency</label>
                    <select className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-500">
                      <option value="daily">Every day (Midnight)</option>
                      <option value="weekly">Every Week (Sunday)</option>
                      <option value="monthly">Every Month (1st Day)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Retained Checkpoints Limit</label>
                    <select className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-500">
                      <option value="5">Keep last 5 checkpoints</option>
                      <option value="10">Keep last 10 checkpoints</option>
                      <option value="20">Keep last 20 checkpoints</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div>
                      <span className="text-[11px] font-bold text-slate-700 block">Compress backup archives</span>
                      <span className="text-[9px] text-slate-400 font-medium">Save system space.</span>
                    </div>
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-accent border-slate-300 rounded focus:ring-accent" />
                  </div>

                  <Button onClick={() => showSuccess('Backup scheduler configurations saved successfully.')} variant="outline" className="w-full text-xs font-bold">
                    Save Scheduler Settings
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: FILE VAULT */}
          {activeTab === 'files' && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
              <div>
                <h3 className="font-bold text-primary text-base">Uploaded Files Vault</h3>
                <p className="text-slate-400 text-xs">Monitor uploaded student profile photos, lecturer resources, and learning pdfs.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                      <th className="pb-3 font-semibold">Filename</th>
                      <th className="pb-3 font-semibold">Category</th>
                      <th className="pb-3 font-semibold">File Size</th>
                      <th className="pb-3 font-semibold">Uploaded By</th>
                      <th className="pb-3 font-semibold">Uploaded Date</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {files.map((file, idx) => (
                      <tr key={idx} className="text-xs text-slate-700 hover:bg-slate-50/10">
                        <td className="py-4 pr-3 font-bold text-primary">{file.name}</td>
                        <td className="py-4 pr-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-500 font-bold text-[9px]">
                            {file.category}
                          </span>
                        </td>
                        <td className="py-4 pr-3 font-bold text-slate-500">{file.size}</td>
                        <td className="py-4 pr-3 text-slate-500 font-semibold">{file.uploadedBy}</td>
                        <td className="py-4 pr-3 text-slate-400 font-medium">{file.uploadedAt}</td>
                        <td className="py-4 pr-3 text-right">
                          <button
                            onClick={() => handleDeleteFile(file.name)}
                            className="text-slate-400 hover:text-red-500 transition-colors"
                            title="Delete file permanently"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}

      {/* CREATE USER MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden transform animate-fadeIn">
            <div className="p-6 bg-primary text-white flex justify-between items-start">
              <div>
                <h3 className="text-lg font-black">Create User Account</h3>
                <p className="text-xs text-slate-300 font-semibold mt-1">Register a new profile in Kumasi Technical University.</p>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="p-1 hover:bg-white/10 rounded-xl">
                <X size={20} className="text-white" />
              </button>
            </div>
            
            <form onSubmit={handleCreateUser} className="p-6 space-y-4 text-left">
              {createError && (
                <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
                  <AlertCircle className="flex-shrink-0" size={18} />
                  <span>{createError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="User ID (Index / Employee Code)"
                  placeholder="e.g. COMP-2026-099"
                  value={newUserId}
                  onChange={(e) => setNewUserId(e.target.value)}
                  required
                />
                
                <Input
                  label="Full Name"
                  placeholder="e.g. George Gyamfi"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="e.g. george@kstu.edu.gh"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  required
                />

                <Input
                  label="Password"
                  type="password"
                  placeholder="Minimum 8 characters"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Account Role</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                  >
                    <option value="student">Student</option>
                    <option value="lecturer">Lecturer</option>
                    <option value="hod">Head of Department</option>
                    <option value="admin">System Administrator</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Department</label>
                  <select
                    value={newUserDepartment}
                    onChange={(e) => setNewUserDepartment(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Software Engineering">Software Engineering</option>
                    <option value="Information Technology">Information Technology</option>
                  </select>
                </div>
              </div>

              {newUserRole === 'student' ? (
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Academic Programme</label>
                      <select
                        value={newUserProgramme}
                        onChange={(e) => setNewUserProgramme(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                      >
                        <option value="BSc. Computer Science">BSc. Computer Science</option>
                        <option value="BTech. Software Engineering">BTech. Software Engineering</option>
                        <option value="Diploma in Information Technology">Diploma in IT</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Active Level</label>
                      <select
                        value={newUserLevel}
                        onChange={(e) => setNewUserLevel(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                      >
                        <option value="L-100">Level 100</option>
                        <option value="L-200">Level 200</option>
                        <option value="L-300">Level 300</option>
                        <option value="L-400">Level 400</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="createCourseRepCheck"
                      checked={newUserIsCourseRep}
                      onChange={(e) => setNewUserIsCourseRep(e.target.checked)}
                      className="rounded border-slate-300 text-accent focus:ring-accent w-4 h-4 cursor-pointer"
                    />
                    <label htmlFor="createCourseRepCheck" className="text-xs font-bold text-slate-600 cursor-pointer select-none">
                      Assign Course Representative Privileges
                    </label>
                  </div>
                </div>
              ) : null}

              <div className="pt-4 flex justify-end gap-2">
                <Button type="button" onClick={() => setIsCreateModalOpen(false)} variant="outline" size="sm">Cancel</Button>
                <Button type="submit" variant="primary" size="sm">Save Account</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {isEditModalOpen && editingUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden transform animate-fadeIn">
            <div className="p-6 bg-primary text-white flex justify-between items-start">
              <div>
                <h3 className="text-lg font-black">Edit User Details</h3>
                <p className="text-xs text-slate-300 font-semibold mt-1">Modify details for user index: {editingUser.id}</p>
              </div>
              <button onClick={() => setIsEditModalOpen(false)} className="p-1 hover:bg-white/10 rounded-xl">
                <X size={20} className="text-white" />
              </button>
            </div>
            
            <form onSubmit={handleUpdateUser} className="p-6 space-y-4 text-left">
              {editError && (
                <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
                  <AlertCircle className="flex-shrink-0" size={18} />
                  <span>{editError}</span>
                </div>
              )}

              <Input
                label="Full Name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
              />
              
              <Input
                label="Email Address"
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                required
              />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Account Role</label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                  >
                    <option value="student">Student</option>
                    <option value="lecturer">Lecturer</option>
                    <option value="hod">Head of Department</option>
                    <option value="admin">System Administrator</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Department</label>
                  <select
                    value={editDepartment}
                    onChange={(e) => setEditDepartment(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Software Engineering">Software Engineering</option>
                    <option value="Information Technology">Information Technology</option>
                  </select>
                </div>
              </div>

              {editRole === 'student' ? (
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Academic Programme</label>
                      <select
                        value={editProgramme}
                        onChange={(e) => setEditProgramme(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                      >
                        <option value="BSc. Computer Science">BSc. Computer Science</option>
                        <option value="BTech. Software Engineering">BTech. Software Engineering</option>
                        <option value="Diploma in Information Technology">Diploma in IT</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Active Level</label>
                      <select
                        value={editLevel}
                        onChange={(e) => setEditLevel(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600"
                      >
                        <option value="L-100">Level 100</option>
                        <option value="L-200">Level 200</option>
                        <option value="L-300">Level 300</option>
                        <option value="L-400">Level 400</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="editCourseRepCheck"
                      checked={editIsCourseRep}
                      onChange={(e) => setEditIsCourseRep(e.target.checked)}
                      className="rounded border-slate-300 text-accent focus:ring-accent w-4 h-4 cursor-pointer"
                    />
                    <label htmlFor="editCourseRepCheck" className="text-xs font-bold text-slate-600 cursor-pointer select-none">
                      Assign Course Representative Privileges
                    </label>
                  </div>
                </div>
              ) : null}

              <div className="pt-4 flex justify-end gap-2">
                <Button type="button" onClick={() => setIsEditModalOpen(false)} variant="outline" size="sm">Cancel</Button>
                <Button type="submit" variant="primary" size="sm">Save Changes</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PASSWORD RESET MODAL */}
      {isResetModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden transform animate-fadeIn">
            <div className="p-6 bg-primary text-white flex justify-between items-start">
              <div>
                <h3 className="text-lg font-black">Force Password Reset</h3>
                <p className="text-xs text-slate-300 font-semibold mt-1">Set a new password for account: {resetUserName}</p>
              </div>
              <button onClick={() => setIsResetModalOpen(false)} className="p-1 hover:bg-white/10 rounded-xl">
                <X size={20} className="text-white" />
              </button>
            </div>
            
            <form onSubmit={handleResetPassword} className="p-6 space-y-4 text-left">
              {resetError && (
                <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
                  <AlertCircle className="flex-shrink-0" size={18} />
                  <span>{resetError}</span>
                </div>
              )}

              <Input
                label="New Password"
                type="password"
                placeholder="Minimum 8 characters"
                value={resetNewPassword}
                onChange={(e) => setResetNewPassword(e.target.value)}
                required
              />

              <div className="pt-4 flex justify-end gap-2">
                <Button type="button" onClick={() => setIsResetModalOpen(false)} variant="outline" size="sm">Cancel</Button>
                <Button type="submit" variant="primary" size="sm">Reset Password</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPortal;
