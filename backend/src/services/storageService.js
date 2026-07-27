import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.resolve(__dirname, '../../uploads');

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

export const storageService = {
  /**
   * Save a file to storage (local implementation)
   * @param {Object} file - Multer file object
   * @returns {Promise<string>} Unique filename identifier
   */
  async saveFile(file) {
    // Under local storage, multer writes this synchronously. We return the filename.
    return file.filename;
  },

  /**
   * Get the absolute path for file download/retrieval
   * @param {string} filename - Unique file name identifier
   * @returns {string} Absolute path
   */
  getFilePath(filename) {
    return path.join(uploadDir, filename);
  },

  /**
   * Delete a file from storage
   * @param {string} filename - Unique file name identifier
   * @returns {Promise<void>}
   */
  async deleteFile(filename) {
    const filePath = path.join(uploadDir, filename);
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
  }
};

export default storageService;
