import { handleResponse } from '../utils/apiHelper';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const adminService = {
  // User Management
  async getUsers(role = '', status = '') {
    let url = `${API_URL}/admin/users`;
    const params = [];
    if (role) params.push(`role=${role}`);
    if (status) params.push(`status=${status}`);
    if (params.length > 0) url += `?${params.join('&')}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  async createUser(userData) {
    const response = await fetch(`${API_URL}/admin/users`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData)
    });
    const data = await handleResponse(response);
    return data.message;
  },

  async updateUser(id, userData) {
    const response = await fetch(`${API_URL}/admin/users/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(userData)
    });
    const data = await handleResponse(response);
    return data.message;
  },

  async updateUserStatus(id, status) {
    const response = await fetch(`${API_URL}/admin/users/${id}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    const data = await handleResponse(response);
    return data.message;
  },

  async resetPassword(id, newPassword) {
    const response = await fetch(`${API_URL}/admin/users/${id}/reset-password`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ newPassword })
    });
    const data = await handleResponse(response);
    return data.message;
  },

  async deleteUser(id) {
    const response = await fetch(`${API_URL}/admin/users/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.message;
  },

  // Academic Configuration
  async getAcademicConfig() {
    const response = await fetch(`${API_URL}/admin/academic-config`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  async updateAcademicConfig(configData) {
    const response = await fetch(`${API_URL}/admin/academic-config`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(configData)
    });
    const data = await handleResponse(response);
    return data.message;
  },

  // Attendance Settings
  async getAttendanceSettings() {
    const response = await fetch(`${API_URL}/admin/attendance-settings`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  async updateAttendanceSettings(settingsData) {
    const response = await fetch(`${API_URL}/admin/attendance-settings`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(settingsData)
    });
    const data = await handleResponse(response);
    return data.message;
  },

  // System Settings
  async getSystemSettings() {
    const response = await fetch(`${API_URL}/admin/system-settings`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  async updateSystemSettings(settingsData) {
    const response = await fetch(`${API_URL}/admin/system-settings`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(settingsData)
    });
    const data = await handleResponse(response);
    return data.message;
  },

  // Audit Logs
  async getAuditLogs() {
    const response = await fetch(`${API_URL}/admin/audit-logs`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  // System Health
  async getSystemHealth() {
    const response = await fetch(`${API_URL}/admin/health`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  // Backup & Recovery
  async getBackupHistory() {
    const response = await fetch(`${API_URL}/admin/backups`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  async triggerBackup() {
    const response = await fetch(`${API_URL}/admin/backups/trigger`, {
      method: 'POST',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.message;
  },

  async restoreBackup(filename) {
    const response = await fetch(`${API_URL}/admin/backups/restore`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ filename })
    });
    const data = await handleResponse(response);
    return data.message;
  },

  // File Management
  async getFilesList() {
    const response = await fetch(`${API_URL}/admin/files`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  async deleteFile(filename) {
    const response = await fetch(`${API_URL}/admin/files/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.message;
  },

  // Security Settings
  async getSecuritySettings() {
    const response = await fetch(`${API_URL}/admin/security-settings`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  async updateSecuritySettings(settingsData) {
    const response = await fetch(`${API_URL}/admin/security-settings`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(settingsData)
    });
    const data = await handleResponse(response);
    return data.message;
  }
};
