import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/authService';
import { GraduationCap, Key, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import Input from '../components/Input';
import Button from '../components/Button';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Password reset state
  const [isResetView, setIsResetView] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  // Target path after logging in
  const from = location.state?.from?.pathname || null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userProfile = await login(email, password, rememberMe);
      // Redirect to the appropriate role-based dashboard, mapping course_rep if applicable
      const userRole = userProfile.is_course_rep ? 'course_rep' : userProfile.role;
      const targetPath = from && (from.includes(userProfile.role) || from.includes(userRole)) ? from : `/portal/${userRole}`;
      navigate(targetPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleShortcutLogin = async (shortcutRole) => {
    setError('');
    setLoading(true);
    let shortcutEmail = '';
    const shortcutPassword = 'Password123'; // Seeded password for all mock accounts

    switch (shortcutRole) {
      case 'student':
        shortcutEmail = 'student@kstu.edu.gh';
        break;
      case 'course_rep':
        shortcutEmail = 'rep@kstu.edu.gh';
        break;
      case 'lecturer':
        shortcutEmail = 'lecturer@kstu.edu.gh';
        break;
      case 'hod':
        shortcutEmail = 'hod@kstu.edu.gh';
        break;
      case 'admin':
        shortcutEmail = 'admin@kstu.edu.gh';
        break;
      default:
        shortcutEmail = 'student@kstu.edu.gh';
    }

    setEmail(shortcutEmail);
    setPassword(shortcutPassword);

    try {
      const userProfile = await login(shortcutEmail, shortcutPassword, false);
      const userRole = userProfile.is_course_rep ? 'course_rep' : userProfile.role;
      const targetPath = from && (from.includes(userProfile.role) || from.includes(userRole)) ? from : `/portal/${userRole}`;
      navigate(targetPath, { replace: true });
    } catch (err) {
      setError(`Shortcut login failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');
    setResetLoading(true);

    try {
      const msg = await authService.requestPasswordReset(resetEmail);
      setResetSuccess(msg);
      setResetEmail('');
    } catch (err) {
      setResetError(err.message || 'Reset request failed. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-16 p-8 bg-white border border-slate-100 rounded-3xl shadow-sm space-y-8 transition-all duration-300">
      {/* Icon & Title */}
      <div className="text-center space-y-2">
        <div className="mx-auto w-14 h-14 rounded-2xl overflow-hidden border border-slate-100 flex items-center justify-center bg-white shadow-sm transition-transform hover:scale-105 duration-300">
          <img src="/compssa-logo.jpg" alt="COMPSSA Logo" className="w-full h-full object-cover" />
        </div>
        <h1 className="text-2xl font-bold text-primary">
          {isResetView ? 'Reset Password' : 'COMPSSA Portal'}
        </h1>
        <p className="text-slate-500 text-xs font-semibold px-4">
          {isResetView 
            ? 'Enter your institutional email to receive a password reset link.'
            : 'Access your digital academic records, resources, and welfare dues.'
          }
        </p>
      </div>

      {!isResetView ? (
        /* Sign-In Form */
        <form onSubmit={handleLoginSubmit} className="space-y-5">
          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs">
              <AlertCircle size={18} className="flex-shrink-0" />
              <p className="font-medium leading-relaxed">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <Input
              label="Institutional Email"
              type="email"
              placeholder="e.g., student@kstu.edu.gh"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
            
            <div className="space-y-1">
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsResetView(true);
                    setError('');
                  }}
                  className="text-xs font-semibold text-accent hover:text-accent/80 transition-colors"
                >
                  Forgot Password?
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <input
              id="remember-me"
              name="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-accent accent-accent cursor-pointer"
            />
            <label htmlFor="remember-me" className="ml-2 block text-xs font-semibold text-slate-600 cursor-pointer">
              Remember Me
            </label>
          </div>

          <Button type="submit" variant="primary" className="w-full flex justify-center py-3" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </Button>

          <div className="text-center pt-2 border-t border-slate-50">
            <span className="text-xs text-slate-400 font-semibold">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary hover:underline font-bold">
                Register here
              </Link>
            </span>
          </div>
        </form>
      ) : (
        /* Password Reset Form (Placeholder) */
        <form onSubmit={handleResetSubmit} className="space-y-5">
          {resetError && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs">
              <AlertCircle size={18} className="flex-shrink-0" />
              <p className="font-medium leading-relaxed">{resetError}</p>
            </div>
          )}

          {resetSuccess && (
            <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs">
              <CheckCircle size={18} className="flex-shrink-0 text-emerald-600" />
              <p className="font-medium leading-relaxed">{resetSuccess}</p>
            </div>
          )}

          <Input
            label="Institutional Email Address"
            type="email"
            placeholder="e.g., student@kstu.edu.gh"
            required
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            disabled={resetLoading}
          />

          <div className="space-y-3">
            <Button type="submit" variant="primary" className="w-full flex justify-center py-3" disabled={resetLoading}>
              {resetLoading ? 'Sending...' : 'Send Reset Link'}
            </Button>

            <button
              type="button"
              onClick={() => {
                setIsResetView(false);
                setResetError('');
                setResetSuccess('');
              }}
              className="w-full flex items-center justify-center gap-2 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back to Sign In</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default Login;
