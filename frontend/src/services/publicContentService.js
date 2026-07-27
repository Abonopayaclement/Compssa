import { handleResponse } from '../utils/apiHelper';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const publicContentService = {
  /**
   * Get all published content for public website views
   */
  async getPublicContent() {
    const response = await fetch(`${API_URL}/public-content`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Admin: Get all content including draft/unpublished
   */
  async getAdminContent() {
    const response = await fetch(`${API_URL}/public-content/admin`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Admin: Update department overview/mission/vision/stats
   */
  async updateDepartmentInfo(infoData) {
    const response = await fetch(`${API_URL}/public-content/department`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(infoData)
    });
    const data = await handleResponse(response);
    return data.message;
  },

  /**
   * Admin: Create an item for an entity (programmes, staff, leaders, gallery, achievements, events)
   */
  async createEntity(entity, itemData) {
    const response = await fetch(`${API_URL}/public-content/${entity}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(itemData)
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Admin: Update an item in an entity
   */
  async updateEntity(entity, id, itemData) {
    const response = await fetch(`${API_URL}/public-content/${entity}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(itemData)
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Admin: Delete an item from an entity
   */
  async deleteEntity(entity, id) {
    const response = await fetch(`${API_URL}/public-content/${entity}/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.message;
  },

  /**
   * Admin: Toggle publishing status
   */
  async togglePublish(entity, id) {
    const response = await fetch(`${API_URL}/public-content/${entity}/${id}/toggle-publish`, {
      method: 'POST',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Public: Like a gallery photograph
   */
  async likeGalleryItem(id) {
    const response = await fetch(`${API_URL}/public-content/gallery/${id}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await handleResponse(response);
    return data.likes;
  },

  /**
   * Public: Register for an event
   */
  async registerForEvent(id, studentDetails) {
    const response = await fetch(`${API_URL}/public-content/events/${id}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentDetails)
    });
    const data = await handleResponse(response);
    return data.message;
  }
};
