import { prisma } from '../config/prisma.js';

export const createNotification = async (userId, title, message, category = 'system') => {
  try {
    return await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        category,
        read: false
      }
    });
  } catch (error) {
    console.error(`Failed to create notification for ${userId}:`, error);
  }
};
