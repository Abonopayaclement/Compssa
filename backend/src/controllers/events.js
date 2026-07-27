import { prisma } from '../config/prisma.js';

/**
 * Retrieve all events from database
 */
export const getEvents = async (req, res, next) => {
  try {
    const dbEvents = await prisma.event.findMany({
      orderBy: { eventDate: 'asc' },
      include: {
        createdBy: {
          select: {
            name: true,
            role: true
          }
        }
      }
    });

    const formattedEvents = dbEvents.map(e => ({
      id: e.id,
      title: e.title,
      date: e.eventDate.toISOString().split('T')[0],
      time: e.eventTime,
      location: e.location,
      category: e.category,
      desc: e.description || '',
      organizer: e.createdBy?.name || 'Department Office'
    }));

    return res.status(200).json({
      status: 'success',
      results: formattedEvents.length,
      data: formattedEvents
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new event
 */
export const createEvent = async (req, res, next) => {
  const { title, date, time, location, category, desc } = req.body;
  const createdById = req.user.id;

  try {
    if (!title || !date || !location) {
      return res.status(400).json({ status: 'error', message: 'Title, date, and location are required' });
    }

    const newEvent = await prisma.event.create({
      data: {
        title,
        description: desc || '',
        eventDate: new Date(date),
        eventTime: time || 'TBA',
        location,
        category: category || 'General',
        createdById
      }
    });

    return res.status(201).json({
      status: 'success',
      message: 'Event created successfully',
      data: {
        id: newEvent.id,
        title: newEvent.title,
        date: newEvent.eventDate.toISOString().split('T')[0],
        time: newEvent.eventTime,
        location: newEvent.location,
        category: newEvent.category,
        desc: newEvent.description
      }
    });
  } catch (error) {
    next(error);
  }
};
export default { getEvents, createEvent };
