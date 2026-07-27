import React, { useState } from 'react';
import { User, Lock, Moon, Sun, Shield, Camera, CheckCircle2, Save } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import { authService } from '../../../services/authService';

const StudentSettings = () => {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  
  // Profile form state
  const [phone, setPhone] = useState(user.phone || '');
  const [address, setAddress] = useState(user.address || '');
  const [emergencyContact, setEmergencyContact] = useState(user.emergencyContact || '');
  const [photoUrl, setPhotoUrl] = useState(user.profilePhoto || user.profile_photo || '');
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Security form state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securitySuccess, setSecuritySuccess] = useState(false);
  const [securityError, setSecurityError] = useState('');

  // Notifications preferences
  const [notifs, setNotifs] = useState({
    academic: true,
    events: true,
    announcements: true,
    system: false
  });

  // Theme preference
  const [darkMode, setDarkMode] = useState(false);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('File size exceeds the 2MB limit.');
      return;
    }

    try {
      const token = localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
      const response = await authService.uploadProfilePhoto(file, token);
      if (response.status === 'success') {
        setPhotoUrl(response.imageUrl);
        updateProfile({ profilePhoto: response.filename, profile_photo: response.imageUrl });
      } else {
        alert(response.message || 'Failed to upload photo.');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred during file upload.');
    }
  };

  const getAvatarUrl = () => {
    if (!photoUrl) return null;
    if (photoUrl.startsWith('http://') || photoUrl.startsWith('https://')) return photoUrl;
    return `http://localhost:5000/uploads/${photoUrl}`;
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSuccess(false);

    try {
      // Call AuthContext update
      await updateProfile({
        phone,
        address,
        emergencyContact
      });
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err) {
      alert('Failed to update profile: ' + err.message);
    }
  };

  const handleSecuritySave = async (e) => {
    e.preventDefault();
    setSecuritySuccess(false);
    setSecurityError('');

    if (newPassword !== confirmPassword) {
      setSecurityError('New passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setSecurityError('New password must be at least 6 characters.');
      return;
    }

    try {
      const token = localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
      await authService.updateProfile({
        oldPassword,
        newPassword
      }, token);

      setSecuritySuccess(true);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setSecuritySuccess(false), 3000);
    } catch (err) {
      setSecurityError(err.message || 'Failed to change password. Please verify current password.');
    }
  };

  const handleToggleNotif = (key) => {
    setNotifs({ ...notifs, [key]: !notifs[key] });
  };

  const handleThemeChange = (dark) => {
    setDarkMode(dark);
    alert(`Theme preference saved!\nSimulated ${dark ? 'Dark Mode' : 'Light Mode'} layout rendering.`);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Settings & Profile</h1>
        <p className="text-slate-500 text-sm">
          Manage your personal details, contact coordinates, security, and notification preferences.
        </p>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-100">
        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-4 px-6 font-bold text-sm transition-all duration-200 border-b-2 -mb-[2px] ${
            activeTab === 'profile'
              ? 'border-accent text-accent'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Student Profile Details
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`pb-4 px-6 font-bold text-sm transition-all duration-200 border-b-2 -mb-[2px] ${
            activeTab === 'security'
              ? 'border-accent text-accent'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Security & Access
        </button>
        <button
          onClick={() => setActiveTab('preferences')}
          className={`pb-4 px-6 font-bold text-sm transition-all duration-200 border-b-2 -mb-[2px] ${
            activeTab === 'preferences'
              ? 'border-accent text-accent'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Preferences
        </button>
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left main form block */}
        <div className="lg:col-span-2">
          {activeTab === 'profile' && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                <h3 className="font-bold text-primary text-base">Edit Contact Information</h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-50 px-2.5 py-1 rounded-xl">
                  Editable Fields
                </span>
              </div>

              {profileSuccess && (
                <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs">
                  <CheckCircle2 size={18} className="flex-shrink-0 text-emerald-600" />
                  <p className="font-bold">Profile updated successfully!</p>
                </div>
              )}

              <form onSubmit={handleProfileSave} className="space-y-6">
                {/* Photo Upload */}
                <div className="flex flex-col md:flex-row items-center gap-6 p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                  <div className="relative">
                    {photoUrl ? (
                      <img 
                        src={getAvatarUrl()} 
                        alt="Profile Avatar" 
                        className="w-20 h-20 rounded-2xl object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="w-20 h-20 bg-accent/20 border border-accent/40 rounded-2xl flex items-center justify-center text-accent">
                        <User size={36} />
                      </div>
                    )}
                    <label htmlFor="studentPhotoFileInput" className="absolute -bottom-2 -right-2 p-1.5 bg-accent text-white rounded-xl shadow-md cursor-pointer hover:scale-105 transition-transform flex items-center justify-center">
                      <Camera size={14} />
                      <input 
                        type="file" 
                        id="studentPhotoFileInput" 
                        accept="image/jpeg, image/png, image/webp" 
                        onChange={handlePhotoUpload} 
                        className="hidden" 
                      />
                    </label>
                  </div>
                  <div className="flex-1 space-y-1 w-full text-left">
                    <label className="text-xs font-bold text-slate-500 block">Profile Picture Upload</label>
                    <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
                      Accepts JPG, JPEG, PNG, or WEBP formats.<br />
                      Max file size: <span className="font-bold text-slate-500">2MB</span>. Recommended: <span className="font-bold text-slate-500">400x400 px</span>.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Phone */}
                  <Input
                    label="Phone Number"
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  
                  {/* Email (Static) */}
                  <Input
                    label="Institutional Email (Disabled)"
                    type="email"
                    value={user.email}
                    disabled
                  />

                  {/* Address */}
                  <Input
                    label="Residential Address"
                    type="text"
                    placeholder="Enter residential address..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />

                  {/* Emergency Contact */}
                  <Input
                    label="Emergency Contact (Name / Phone)"
                    type="text"
                    placeholder="Emergency contact details..."
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-100">
                  {/* Name (Static) */}
                  <Input
                    label="Full Name (Read Only)"
                    type="text"
                    value={user.name}
                    disabled
                  />
                  {/* Index Number (Static) */}
                  <Input
                    label="Index Number (Read Only)"
                    type="text"
                    value={user.id}
                    disabled
                  />
                  {/* Programme (Static) */}
                  <Input
                    label="Academic Programme (Read Only)"
                    type="text"
                    value={user.programme || 'B.Tech Computer Science'}
                    disabled
                  />
                </div>

                {/* Save button */}
                <div className="flex justify-end pt-4 border-t border-slate-100">
                  <Button type="submit" variant="primary" className="flex items-center gap-2">
                    <Save size={16} />
                    <span>Save Contact Profile</span>
                  </Button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="pb-4 border-b border-slate-100">
                <h3 className="font-bold text-primary text-base">Change Password</h3>
                <p className="text-slate-400 text-xs mt-0.5">Ensure your portal credential remains unique and confidential.</p>
              </div>

              {securitySuccess && (
                <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs">
                  <CheckCircle2 size={18} className="flex-shrink-0 text-emerald-600" />
                  <p className="font-bold">Password updated successfully! (Mock confirmation)</p>
                </div>
              )}

              {securityError && (
                <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs">
                  <Shield size={18} className="flex-shrink-0 text-red-500" />
                  <p className="font-bold">{securityError}</p>
                </div>
              )}

              <form onSubmit={handleSecuritySave} className="space-y-4">
                <Input
                  label="Current Password"
                  type="password"
                  placeholder="••••••••"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                />
                
                <Input
                  label="New Password"
                  type="password"
                  placeholder="At least 6 characters"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />

                <Input
                  label="Confirm New Password"
                  type="password"
                  placeholder="Confirm new password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />

                <div className="flex justify-end pt-4 border-t border-slate-50">
                  <Button type="submit" variant="primary" className="flex items-center gap-2">
                    <Lock size={16} />
                    <span>Update Access Code</span>
                  </Button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-6">
              {/* Notification Toggles */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="font-bold text-primary text-base">In-App Notification Scopes</h3>
                  <p className="text-slate-400 text-xs mt-0.5">Toggle what types of alerts trigger banner messages.</p>
                </div>

                <div className="space-y-4">
                  {[
                    { key: 'academic', title: 'Academic Alerts', desc: 'Grading reports release, continuous assessment revisions.' },
                    { key: 'events', title: 'Department Events', desc: 'Hackathons registrations, campus Bootcamps scheduling.' },
                    { key: 'announcements', title: 'Bulletins Board', desc: 'Constitutional newsletters and HOD general instructions.' },
                    { key: 'system', title: 'System Audits', desc: 'Browser login alerts, account credential security updates.' }
                  ].map(item => (
                    <div key={item.key} className="flex items-start justify-between p-3 hover:bg-slate-50 rounded-2xl transition-colors">
                      <div className="space-y-0.5 pr-4">
                        <span className="text-xs font-bold text-slate-700 block">{item.title}</span>
                        <span className="text-[11px] text-slate-500 block leading-tight">{item.desc}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleNotif(item.key)}
                        className={`w-10 h-6 flex items-center rounded-full p-1 transition-all ${
                          notifs[item.key] ? 'bg-accent justify-end' : 'bg-slate-200 justify-start'
                        }`}
                      >
                        <span className="w-4 h-4 bg-white rounded-full shadow"></span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Theme Preferences */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="font-bold text-primary text-base">Visual Layout Theme</h3>
                  <p className="text-slate-400 text-xs mt-0.5">Choose light or dark workspace modes.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => handleThemeChange(false)}
                    className={`p-4 border rounded-2xl flex items-center gap-3 justify-center transition-all font-bold text-xs ${
                      !darkMode 
                        ? 'border-accent bg-accent/5 text-accent shadow-sm' 
                        : 'border-slate-100 text-slate-500 bg-slate-50/50 hover:bg-slate-100'
                    }`}
                  >
                    <Sun size={16} />
                    <span>Academic Light Mode</span>
                  </button>

                  <button
                    onClick={() => handleThemeChange(true)}
                    className={`p-4 border rounded-2xl flex items-center gap-3 justify-center transition-all font-bold text-xs ${
                      darkMode 
                        ? 'border-accent bg-accent/5 text-accent shadow-sm' 
                        : 'border-slate-100 text-slate-500 bg-slate-50/50 hover:bg-slate-100'
                    }`}
                  >
                    <Moon size={16} />
                    <span>Premium Dark Mode</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Profile Snapshot Info (Read-only academic details) */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
            <Shield className="text-accent" size={18} />
            <h3 className="font-bold text-primary text-sm">Academic Profile Sheet</h3>
          </div>

          <div className="space-y-4 text-xs font-semibold text-slate-600">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Full Name</span>
              <p className="text-primary font-bold">{user.name}</p>
            </div>
            
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Student ID</span>
              <p className="text-slate-800 font-bold">{user.id}</p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Programme</span>
              <p className="text-slate-800">{user.programme || 'B.Tech Computer Science'}</p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Current Level</span>
              <p className="text-slate-800">{user.level || 'Level 300'}</p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Academic Year</span>
              <p className="text-slate-800">2025/2026</p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Faculty Department</span>
              <p className="text-slate-800">{user.department}</p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</span>
              <p className="text-slate-800">{user.email}</p>
            </div>
          </div>
          
          <div className="p-3 bg-blue-50 border border-blue-100 rounded-2xl flex gap-2.5 text-blue-800 text-[10px] font-bold">
            <Shield size={16} className="text-blue-600 flex-shrink-0" />
            <p className="leading-snug">
              Academic details are verified via departmental registers and cannot be changed by student dashboards.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentSettings;
