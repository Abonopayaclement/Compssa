import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Loading from './Loading';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  // If not logged in, redirect to login page with state
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // If role is not authorized, redirect to their home portal
  if (allowedRoles) {
    const hasRole = allowedRoles.includes(user.role) || 
      (allowedRoles.includes('course_rep') && user.role === 'student' && user.is_course_rep);
    if (!hasRole) {
      const effectiveRole = (user.role === 'student' && user.is_course_rep) ? 'course_rep' : user.role;
      return <Navigate to={`/portal/${effectiveRole}`} replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
