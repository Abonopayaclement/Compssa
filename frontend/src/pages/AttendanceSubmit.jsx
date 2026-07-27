import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { attendanceService } from '../services/attendanceService';
import {
  GraduationCap,
  CheckCircle,
  AlertCircle,
  Clock,
  ArrowLeft,
  UserCheck,
  MapPin,
  Lock
} from 'lucide-react';
import Button from '../components/Button';

const AttendanceSubmit = () => {
  const { user, isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  // Geolocation states
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [locationStatus, setLocationStatus] = useState('idle'); // idle, loading, granted, denied

  // Submit states
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  const fetchSession = async () => {
    if (!token) {
      setFetchError('No attendance token was supplied in the link.');
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setFetchError('');
      const data = await attendanceService.getSessionDetailsByToken(token);
      setSession(data);

      // Trigger location request immediately if session requires GPS (in-person)
      if (data.gps_required) {
        requestLocation();
      }
    } catch (err) {
      console.error('Error fetching session details:', err);
      setFetchError(err.message || 'The attendance session link is invalid or has expired.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
  }, [token]);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('denied');
      return;
    }

    setLocationStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        setLocationStatus('granted');
      },
      (err) => {
        console.error('Geolocation error:', err);
        setLocationStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!isAuthenticated) {
      setSubmitError('Authentication required. Please log in first.');
      return;
    }

    if (session.gps_required && locationStatus !== 'granted') {
      setSubmitError('Location permission is required for this class. Please enable location services and try again.');
      return;
    }

    try {
      setSubmitting(true);
      const msg = await attendanceService.submitAttendance(token, latitude, longitude);
      setSubmitSuccess(msg);
    } catch (err) {
      console.error('Error submitting attendance:', err);
      setSubmitError(err.message || 'Failed to submit attendance. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center items-center gap-2 mb-6">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white">
            <GraduationCap className="text-accent" size={24} />
          </div>
          <span className="font-bold text-lg text-primary tracking-tight">KsTU COMPSSA</span>
        </div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 border border-slate-100 shadow-md rounded-3xl sm:px-10 text-left space-y-6">
          
          {loading ? (
            <div className="text-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto"></div>
              <p className="text-xs text-slate-400 font-semibold mt-3">Validating security constraints...</p>
            </div>
          ) : fetchError ? (
            <div className="space-y-6 text-center">
              <div className="mx-auto w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center">
                <AlertCircle size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-primary">Session Verification Failed</h3>
                <p className="text-xs text-slate-500 leading-relaxed px-4">{fetchError}</p>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary transition-colors"
                >
                  <ArrowLeft size={14} />
                  <span>Return to Home</span>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Context Header */}
              <div className="border-b border-slate-100 pb-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider bg-accent/15 text-accent border border-accent/20">
                    Secure Attendance Portal
                  </span>
                  <span className={`px-2 py-0.5 rounded-lg text-[8px] font-bold ${
                    session.gps_required ? 'bg-orange-50 text-orange-600 border border-orange-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                  }`}>
                    {session.gps_required ? 'In-Person Class' : 'Online / Remote'}
                  </span>
                </div>
                <h2 className="text-xl font-extrabold text-primary leading-tight">
                  {session.course_code}: {session.course_title}
                </h2>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold mt-1">
                  <Clock size={11} />
                  <span>
                    Closing at {new Date(session.expiry_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              {/* Success state */}
              {submitSuccess ? (
                <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-3 text-center">
                  <CheckCircle size={40} className="text-emerald-600 mx-auto" />
                  <h3 className="text-sm font-bold text-emerald-800">Attendance Logged Successfully!</h3>
                  <p className="text-xs text-emerald-700 leading-relaxed font-semibold">
                    {submitSuccess}
                  </p>
                  <p className="text-[10px] text-slate-400 font-semibold pt-2">
                    Verified securely via digital attendance link{session.gps_required ? ' and GPS coordinates' : ''}.
                  </p>
                </div>
              ) : !isAuthenticated ? (
                /* Authenticated Check Constraint */
                <div className="space-y-4 text-center">
                  <div className="mx-auto w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center">
                    <Lock size={22} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-700">Authentication Required</h3>
                    <p className="text-xs text-slate-500 leading-relaxed px-2">
                      You must be signed in to your COMPSSA student account to log attendance for this lecture.
                    </p>
                  </div>
                  <Button
                    onClick={() => navigate(`/login?redirectTo=${encodeURIComponent(window.location.pathname + window.location.search)}`)}
                    variant="primary"
                    className="w-full py-2.5 text-xs font-bold"
                  >
                    Login to Student Portal
                  </Button>
                </div>
              ) : (
                /* Active Form */
                <form onSubmit={handleSubmit} className="space-y-4">
                  {submitError && (
                    <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-semibold">
                      <AlertCircle size={18} className="flex-shrink-0" />
                      <p className="leading-snug">{submitError}</p>
                    </div>
                  )}

                  {/* Geolocation Status Info */}
                  {session.gps_required && (
                    <div className={`p-3.5 rounded-2xl border text-xs flex justify-between items-center ${
                      locationStatus === 'granted' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                      locationStatus === 'denied' ? 'bg-red-50 text-red-700 border-red-100' :
                      'bg-slate-50 text-slate-600 border-slate-100'
                    }`}>
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className={locationStatus === 'granted' ? 'text-emerald-600' : 'text-slate-400'} />
                        <span className="font-semibold">
                          {locationStatus === 'granted' ? 'GPS coordinates captured' :
                           locationStatus === 'loading' ? 'Locating device...' :
                           'Location access required'}
                        </span>
                      </div>
                      {locationStatus === 'denied' && (
                        <button
                          type="button"
                          onClick={requestLocation}
                          className="text-[10px] font-bold text-red-600 underline hover:text-red-700"
                        >
                          Allow GPS
                        </button>
                      )}
                    </div>
                  )}

                  {/* Logged in Identity Status */}
                  <div className="p-4 bg-slate-50/70 border border-slate-100 rounded-2xl flex items-center gap-3">
                    <UserCheck className="text-accent" size={18} />
                    <div className="text-left">
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Submitting As</span>
                      <span className="block text-xs font-extrabold text-primary">{user.name}</span>
                      <span className="block text-[9px] text-slate-400 font-semibold">{user.id}</span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    className="w-full flex justify-center py-2.5 text-xs font-bold"
                    disabled={submitting || (session.gps_required && locationStatus !== 'granted')}
                  >
                    {submitting ? 'Registering Attendance...' : 'Verify & Submit Attendance'}
                  </Button>
                </form>
              )}

              <div className="pt-2 text-center">
                <Link
                  to="/portal/student"
                  className="text-[10px] font-bold text-slate-400 hover:text-primary transition-colors"
                >
                  Go to Student Dashboard
                </Link>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
};

export default AttendanceSubmit;
