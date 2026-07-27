import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, GraduationCap, ChevronRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/Button';

const PublicLayout = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'About Department', href: '/about' },
    { name: 'Programs', href: '/programs' },
    { name: 'Staff', href: '/staff' },
    { name: 'Events', href: '/events' },
    { name: 'Gallery', href: '/gallery' },
    { name: 'Achievements', href: '/achievements' },
    { name: 'Contact', href: '/contact' },
  ];

  const isActive = (path) => location.pathname === path;

  const userRole = user?.is_course_rep ? 'course_rep' : (user?.role || 'student');

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Bar / Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">
            {/* Logo */}
            <div className="flex items-center">
              <Link to="/" className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden shadow-sm border border-slate-100 flex items-center justify-center bg-white">
                  <img src="/compssa-logo.jpg" alt="COMPSSA Logo" className="w-full h-full object-cover" />
                </div>
                <div>
                  <span className="text-xl font-bold tracking-tight text-primary">COMPSSA</span>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-accent leading-none">KsTU Digital</span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${isActive(item.href)
                      ? 'text-primary bg-slate-50'
                      : 'text-slate-600 hover:text-primary hover:bg-slate-50/50'
                    }`}
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            {/* Portal Actions */}
            <div className="hidden lg:flex items-center gap-4">
              {user ? (
                <Link to={`/portal/${userRole}`}>
                  <Button variant="primary" size="sm" className="gap-2">
                    Portal Dashboard <ChevronRight size={16} />
                  </Button>
                </Link>
              ) : (
                <Link to="/login">
                  <Button variant="outline" size="sm">
                    Student / Staff Login
                  </Button>
                </Link>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-primary hover:bg-slate-50 focus:outline-none transition-colors"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu, show/hide based on menu state. */}
        {isMenuOpen && (
          <div className="lg:hidden border-b border-slate-100 bg-white/95 backdrop-blur-md">
            <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block px-4 py-2.5 rounded-lg text-base font-semibold transition-all duration-200 ${isActive(item.href)
                      ? 'text-primary bg-slate-50'
                      : 'text-slate-600 hover:text-primary hover:bg-slate-50/50'
                    }`}
                >
                  {item.name}
                </Link>
              ))}
              <div className="pt-4 pb-2 border-t border-slate-100 mt-2 px-4">
                {user ? (
                  <Link to={`/portal/${userRole}`} onClick={() => setIsMenuOpen(false)}>
                    <Button variant="primary" size="md" className="w-full justify-between">
                      <span>Portal Dashboard</span>
                      <ChevronRight size={18} />
                    </Button>
                  </Link>
                ) : (
                  <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="outline" size="md" className="w-full">
                      Student / Staff Login
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-primary text-slate-300">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-1 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/10 flex items-center justify-center bg-white">
                  <img src="/compssa-logo.jpg" alt="COMPSSA Logo" className="w-full h-full object-cover" />
                </div>
                <span className="text-lg font-bold tracking-tight text-white">COMPSSA KsTU</span>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
                Computer Science Students' Association (COMPSSA) at Kumasi Technical University. Connecting students, staff, and tech innovators.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-white text-xs font-extrabold tracking-wider uppercase mb-4">Quick Links</h3>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><Link to="/about" className="hover:text-accent transition-colors">About Us</Link></li>
                <li><Link to="/programs" className="hover:text-accent transition-colors">Academic Programs</Link></li>
                <li><Link to="/staff" className="hover:text-accent transition-colors">Our Lecturers</Link></li>
                <li><Link to="/achievements" className="hover:text-accent transition-colors">Achievements</Link></li>
              </ul>
            </div>

            {/* Contact Information */}
            <div>
              <h3 className="text-white text-xs font-extrabold tracking-wider uppercase mb-4">Contact Info</h3>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>Department of Computer Science</li>
                <li>Kumasi Technical University (KsTU)</li>
                <li>Email: <a href="mailto:cs.dept@kstu.edu.gh" className="hover:text-accent transition-colors">cs.dept@kstu.edu.gh</a></li>
                <li>Phone: <a href="tel:+233322022388" className="hover:text-accent transition-colors">+233 32 202 2388</a></li>
              </ul>
            </div>

            {/* Social Media */}
            <div>
              <h3 className="text-white text-xs font-extrabold tracking-wider uppercase mb-4">Social Media</h3>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><a href="https://twitter.com/compssa_kstu" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">X (Twitter)</a></li>
                <li><a href="https://facebook.com/compssa_kstu" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">Facebook</a></li>
                <li><a href="https://linkedin.com/company/compssa-kstu" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">LinkedIn</a></li>
                <li><a href="https://instagram.com/compssa_kstu" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">Instagram</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-slate-500">
            <p>&copy; {new Date().getFullYear()} COMPSSA KsTU. All rights reserved.</p>
            <p>Kumasi, Ghana • Designed for Excellence</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
