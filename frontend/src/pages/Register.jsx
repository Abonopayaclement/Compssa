import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { UserPlus, ShieldAlert, CheckCircle, ArrowLeft, Key, User, Mail, Shield, BookOpen } from 'lucide-react';
import Input from '../components/Input';
import Button from '../components/Button';

const Register = () => {
  const navigate = useNavigate();

  // Registration Form State
  const [formData, setFormData] = useState({
    id: '',
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'student', // student, course_rep, lecturer
    department: 'Computer Science',
    programme: 'B.Tech Computer Science',
    level: 'L-100'
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Department configurations
  const departments = ['Computer Science'];
  const programmes = [
    'B.Tech Computer Science',
    'HND Computer Science',
    'Diploma in Hardware & Networking',
    'Diploma in Information Technology',
    'Artificial Intelligence'
  ];
  const levels = ['L-100', 'L-200', 'L-300', 'L-400'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const { id, firstName, middleName, lastName, email, password, confirmPassword, phone, role, department, programme, level } = formData;

    // 1. Client-Side Validations
    if (!id || !firstName || !lastName || !email || !password || !confirmPassword || !role || !department || !phone) {
      setError('Please fill in all required fields.');
      return;
    }

    if ((role === 'student' || role === 'course_rep') && (!programme || !level)) {
      setError('Please specify your academic programme and level.');
      return;
    }

    // Email pattern check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    // Password strength check
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    // Password Match check
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        id,
        firstName,
        middleName,
        lastName,
        email,
        phone,
        password,
        role,
        department,
        programme: (role === 'student' || role === 'course_rep') ? programme : undefined,
        level: (role === 'student' || role === 'course_rep') ? level : undefined
      };

      const res = await authService.register(payload);
      setSuccess(res.message || 'Account registered successfully!');
      
      // Auto-redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-left">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="p-3 bg-primary text-white rounded-2xl shadow-md">
            <UserPlus size={36} />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-black text-primary">
          Create Account
        </h2>
        <p className="mt-2 text-center text-xs text-slate-500 font-semibold">
          COMPSSA Digital Hub - Computer Science Department (KsTU)
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-4 shadow-xl border border-slate-100 sm:rounded-3xl sm:px-10">
          
          {/* Back to Login link */}
          <div className="mb-6">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-primary transition-colors">
              <ArrowLeft size={14} /> Back to Login
            </Link>
          </div>

          {/* Feedback panels */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-bold flex items-center gap-2.5 animate-fadeIn">
              <ShieldAlert size={18} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-emerald-700 text-xs font-bold flex items-center gap-2.5 animate-fadeIn">
              <CheckCircle size={18} className="flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleRegisterSubmit}>
            
            {/* Role selection row */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Register As</label>
              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-1 rounded-xl border border-slate-200">
                {[
                  { id: 'student', label: 'Student' },
                  { id: 'course_rep', label: 'Course Rep' },
                  { id: 'lecturer', label: 'Lecturer' }
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, role: option.id })}
                    className={`py-2 text-[11px] font-bold rounded-lg transition-all ${
                      formData.role === option.id
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ID & Phone Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label={formData.role === 'lecturer' ? 'Staff ID' : 'Index Number'}
                placeholder={formData.role === 'lecturer' ? 'EMP-CS-123' : '00524354003443'}
                name="id"
                value={formData.id}
                onChange={handleChange}
                required
              />
              <Input
                label="Phone Number"
                placeholder="+233 54 817 9263"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            {/* Names Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="First Name"
                placeholder="John"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
              <Input
                label="Middle Name"
                placeholder="Kofi (Optional)"
                name="middleName"
                value={formData.middleName}
                onChange={handleChange}
              />
              <Input
                label="Last Name"
                placeholder="Mensah"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>

            <Input
              label="Email Address"
              placeholder={formData.role === 'lecturer' ? 'jane.doe@kstu.edu.gh' : 'k.mensah@kstu.edu.gh'}
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            {/* Passwords grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <Input
                label="Confirm Password"
                type="password"
                placeholder="••••••••"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

            {/* Department row */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase block">Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="w-full px-3 py-2.5 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600 text-xs"
              >
                {departments.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            {/* Student specific fields */}
            {(formData.role === 'student' || formData.role === 'course_rep') && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Programme</label>
                  <select
                    name="programme"
                    value={formData.programme}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600 text-xs"
                  >
                    {programmes.map((prog) => (
                      <option key={prog} value={prog}>{prog}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Current Level</label>
                  <select
                    name="level"
                    value={formData.level}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 border border-slate-200 bg-white rounded-xl focus:outline-none font-semibold text-slate-600 text-xs"
                  >
                    {levels.map((lvl) => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-4">
              <Button
                type="submit"
                variant="primary"
                className="w-full justify-center h-11"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Register Account'}
              </Button>
            </div>

            <div className="text-center pt-2">
              <span className="text-xs text-slate-400 font-semibold">
                Already have an account?{' '}
                <Link to="/login" className="text-primary hover:underline font-bold">
                  Login here
                </Link>
              </span>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
