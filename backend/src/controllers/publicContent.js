import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE_PATH = path.join(__dirname, '..', 'data', 'public_content.json');

// Helper to read data from the file
async function readData() {
  try {
    const rawData = await fs.readFile(DATA_FILE_PATH, 'utf-8');
    return JSON.parse(rawData);
  } catch (error) {
    console.error('Error reading public content JSON file:', error);
    // Return empty fallback
    return {
      departmentInfo: { history: '', vision: '', mission: '', whyChoose: [], stats: { students: 0, lecturers: 0, programmes: 0, graduates: 0 } },
      programmes: [],
      staff: [],
      leaders: [],
      gallery: [],
      achievements: [],
      events: []
    };
  }
}

// Helper to write data to the file
async function writeData(data) {
  try {
    await fs.writeFile(DATA_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error writing public content JSON file:', error);
    throw new Error('Failed to persist content updates.');
  }
}

/**
 * Public: Get all published website content
 */
export const getPublicContent = async (req, res, next) => {
  try {
    const data = await readData();
    
    // Filter only published records for public view
    const filteredContent = {
      departmentInfo: data.departmentInfo,
      programmes: (data.programmes || []).filter(p => p.published !== false),
      staff: (data.staff || []).filter(s => s.published !== false),
      leaders: (data.leaders || []).filter(l => l.published !== false),
      gallery: (data.gallery || []).filter(g => g.published !== false),
      achievements: (data.achievements || []).filter(a => a.published !== false),
      events: (data.events || []).filter(e => e.published !== false)
    };

    return res.status(200).json({
      status: 'success',
      data: filteredContent
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get all website content including unpublished
 */
export const getAdminContent = async (req, res, next) => {
  try {
    const data = await readData();
    return res.status(200).json({
      status: 'success',
      data
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Update department info
 */
export const updateDepartmentInfo = async (req, res, next) => {
  try {
    const { history, vision, mission, whyChoose, stats } = req.body;
    const data = await readData();

    data.departmentInfo = {
      history: history || data.departmentInfo.history || '',
      vision: vision || data.departmentInfo.vision || '',
      mission: mission || data.departmentInfo.mission || '',
      whyChoose: Array.isArray(whyChoose) ? whyChoose : data.departmentInfo.whyChoose || [],
      stats: stats || data.departmentInfo.stats || { students: 0, lecturers: 0, programmes: 0, graduates: 0 }
    };

    await writeData(data);

    return res.status(200).json({
      status: 'success',
      message: 'Department info updated successfully',
      data: data.departmentInfo
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Create a content entity (programme, staff, leader, gallery, achievement, event)
 */
export const createEntity = async (req, res, next) => {
  const { entity } = req.params;
  try {
    const data = await readData();
    if (!data[entity]) {
      return res.status(400).json({ status: 'error', message: `Invalid entity type: ${entity}` });
    }

    const newItem = {
      id: `${entity}-${Date.now()}`,
      ...req.body,
      published: req.body.published !== undefined ? req.body.published : true
    };

    // Special fields initialization
    if (entity === 'events') {
      newItem.registered = [];
      newItem.registrationEnabled = req.body.registrationEnabled || false;
    } else if (entity === 'gallery') {
      newItem.likes = 0;
    }

    data[entity].push(newItem);
    await writeData(data);

    return res.status(201).json({
      status: 'success',
      message: `Successfully created new ${entity} item`,
      data: newItem
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Update a content entity
 */
export const updateEntity = async (req, res, next) => {
  const { entity, id } = req.params;
  try {
    const data = await readData();
    if (!data[entity]) {
      return res.status(400).json({ status: 'error', message: `Invalid entity type: ${entity}` });
    }

    const idx = data[entity].findIndex(item => item.id === id);
    if (idx === -1) {
      return res.status(404).json({ status: 'error', message: `Item with ID ${id} not found in ${entity}` });
    }

    // Retain registered students and likes
    const originalItem = data[entity][idx];
    const updatedItem = {
      ...originalItem,
      ...req.body,
      id // Ensure ID remains immutable
    };

    data[entity][idx] = updatedItem;
    await writeData(data);

    return res.status(200).json({
      status: 'success',
      message: `Successfully updated ${entity} item`,
      data: updatedItem
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Delete a content entity
 */
export const deleteEntity = async (req, res, next) => {
  const { entity, id } = req.params;
  try {
    const data = await readData();
    if (!data[entity]) {
      return res.status(400).json({ status: 'error', message: `Invalid entity type: ${entity}` });
    }

    const originalLength = data[entity].length;
    data[entity] = data[entity].filter(item => item.id !== id);

    if (data[entity].length === originalLength) {
      return res.status(404).json({ status: 'error', message: `Item with ID ${id} not found in ${entity}` });
    }

    await writeData(data);

    return res.status(200).json({
      status: 'success',
      message: `Successfully deleted ${entity} item`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Toggle published/unpublished state
 */
export const togglePublishEntity = async (req, res, next) => {
  const { entity, id } = req.params;
  try {
    const data = await readData();
    if (!data[entity]) {
      return res.status(400).json({ status: 'error', message: `Invalid entity type: ${entity}` });
    }

    const idx = data[entity].findIndex(item => item.id === id);
    if (idx === -1) {
      return res.status(404).json({ status: 'error', message: `Item with ID ${id} not found` });
    }

    data[entity][idx].published = !data[entity][idx].published;
    await writeData(data);

    return res.status(200).json({
      status: 'success',
      message: `Publication state toggled. Now ${data[entity][idx].published ? 'Published' : 'Unpublished'}.`,
      data: data[entity][idx]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Public: Student register for an event (needs name/email, we can also bind student if authenticated)
 */
export const registerForEvent = async (req, res, next) => {
  const { id } = req.params;
  const { studentName, studentEmail } = req.body;
  try {
    if (!studentName || !studentEmail) {
      return res.status(400).json({ status: 'error', message: 'Name and email are required for registration.' });
    }

    const data = await readData();
    const event = data.events.find(e => e.id === id);
    if (!event) {
      return res.status(404).json({ status: 'error', message: 'Event not found.' });
    }

    if (!event.registrationEnabled) {
      return res.status(400).json({ status: 'error', message: 'Registration is not enabled for this event.' });
    }

    if (!event.registered) {
      event.registered = [];
    }

    // Check if already registered
    const exists = event.registered.some(r => r.email.toLowerCase() === studentEmail.toLowerCase());
    if (exists) {
      return res.status(400).json({ status: 'error', message: 'You have already registered for this event.' });
    }

    event.registered.push({
      name: studentName,
      email: studentEmail,
      timestamp: new Date().toISOString()
    });

    await writeData(data);

    return res.status(200).json({
      status: 'success',
      message: 'Successfully registered for the event!'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Public: Like a gallery item
 */
export const likeGalleryItem = async (req, res, next) => {
  const { id } = req.params;
  try {
    const data = await readData();
    const item = data.gallery.find(g => g.id === id);
    if (!item) {
      return res.status(404).json({ status: 'error', message: 'Gallery item not found' });
    }

    if (item.likes === undefined) {
      item.likes = 0;
    }
    item.likes += 1;

    await writeData(data);

    return res.status(200).json({
      status: 'success',
      likes: item.likes
    });
  } catch (error) {
    next(error);
  }
};
