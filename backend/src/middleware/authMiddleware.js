import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ status: 'error', message: 'Not authorized, token missing' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'compssa_secret_jwt_key_2026');
    
    // Fetch full user from database
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ status: 'error', message: 'User belonging to this token no longer exists' });
    }

    if (user.status !== 'Active') {
      return res.status(401).json({ status: 'error', message: 'This user account is inactive' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ status: 'error', message: 'Not authorized, token invalid or expired' });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    const hasRole = req.user && (
      roles.includes(req.user.role) ||
      (roles.includes('course_rep') && req.user.is_course_rep)
    );

    if (!hasRole) {
      return res.status(403).json({
        status: 'error',
        message: `Forbidden: Role '${req.user?.role || 'anonymous'}' is not authorized to access this resource`
      });
    }
    next();
  };
};
