import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import Loading from '../components/Loading';

const AuthContext = createContext(null);

export const roles = {
  STUDENT: 'student',
  LECTURER: 'lecturer',
  HOD: 'hod',
  ADMIN: 'admin'
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    return localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token') || null;
  });
  
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('compssa_user') || sessionStorage.getItem('compssa_user');
    if (!savedUser || savedUser === 'undefined' || savedUser === 'null') return null;
    try {
      const parsed = JSON.parse(savedUser);
      if (typeof parsed !== 'object' || parsed === null) return null;
      return parsed;
    } catch (e) {
      console.error('[Session Restore Error] Clearing invalid cached user:', e);
      localStorage.removeItem('compssa_user');
      sessionStorage.removeItem('compssa_user');
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  /**
   * Log out user
   */
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('compssa_token');
    localStorage.removeItem('compssa_user');
    sessionStorage.removeItem('compssa_token');
    sessionStorage.removeItem('compssa_user');
  };

  // Helper to format profile photo URL safely
  const formatPhotoUrl = (rawUser) => {
    if (!rawUser || typeof rawUser !== 'object') return rawUser;
    const photo = rawUser.profile_photo || rawUser.profilePhoto;
    if (photo && typeof photo === 'string') {
      if (photo.startsWith('http://') || photo.startsWith('https://')) {
        rawUser.profile_photo = photo;
      } else {
        rawUser.profile_photo = `http://localhost:5000/uploads/${photo.replace(/^\//, '')}`;
      }
    } else {
      rawUser.profile_photo = null;
    }
    return rawUser;
  };

  // Validate session token on mount
  useEffect(() => {
    const verifyToken = async () => {
      const activeToken = localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
      if (activeToken) {
        try {
          const profile = await authService.getProfile(activeToken);
          if (profile && typeof profile === 'object') {
            const formatted = formatPhotoUrl(profile);
            setUser(formatted);
            setToken(activeToken);
          } else {
            logout();
          }
        } catch (error) {
          console.error('Session validation failed:', error.message);
          logout();
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    verifyToken();
  }, []);

  /**
   * Log in user
   */
  const login = async (email, password, rememberMe) => {
    const data = await authService.login(email, password, rememberMe);
    const { token: userToken, user: userProfile } = data;
    
    const formattedUser = formatPhotoUrl(userProfile);

    setToken(userToken);
    setUser(formattedUser);
    
    if (rememberMe) {
      localStorage.setItem('compssa_token', userToken);
      localStorage.setItem('compssa_user', JSON.stringify(formattedUser));
      sessionStorage.removeItem('compssa_token');
      sessionStorage.removeItem('compssa_user');
    } else {
      sessionStorage.setItem('compssa_token', userToken);
      sessionStorage.setItem('compssa_user', JSON.stringify(formattedUser));
      localStorage.removeItem('compssa_token');
      localStorage.removeItem('compssa_user');
    }

    return formattedUser;
  };

  /**
   * Update current user profile locally
   */
  const updateProfile = async (updatedFields) => {
    const activeToken = token || localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
    if (activeToken) {
      try {
        await authService.updateProfile(updatedFields, activeToken);
      } catch (e) {
        console.error('Failed to sync profile changes to backend:', e);
      }
    }
    const updatedUser = formatPhotoUrl({ ...user, ...updatedFields });
    setUser(updatedUser);
    if (localStorage.getItem('compssa_token')) {
      localStorage.setItem('compssa_user', JSON.stringify(updatedUser));
    } else {
      sessionStorage.setItem('compssa_user', JSON.stringify(updatedUser));
    }
  };

  if (loading) {
    return <Loading fullScreen message="Verifying session..." />;
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout, updateProfile, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
