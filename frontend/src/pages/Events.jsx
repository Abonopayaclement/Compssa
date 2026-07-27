import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Tag, Search, Users, Clock, CheckCircle } from 'lucide-react';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import Modal from '../components/Modal';
import { publicContentService } from '../services/publicContentService';

const Events = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [interestedEvents, setInterestedEvents] = useState(() => {
    const saved = localStorage.getItem('compssa_interested_events');
    return saved ? JSON.parse(saved) : {};
  });

  // Registration Modal States
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isRegModalOpen, setIsRegModalOpen] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  const fetchContent = async () => {
    try {
      const data = await publicContentService.getPublicContent();
      setContent(data);
    } catch (err) {
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const defaultEvents = [
    {
      id: 'event-1',
      title: 'Introduction to Full-Stack Node.js',
      date: '2026-07-12',
      time: '10:00 AM - 1:00 PM',
      location: 'KsTU ICT Lab A',
      category: 'Workshop',
      organizer: 'COMPSSA Academic Committee',
      desc: 'A hands-on coding session covering Express and MySQL server setups in KsTU ICT Lab A. Recommended for level 200 and 300 students.',
      image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=800',
      registrationEnabled: true
    },
    {
      id: 'event-2',
      title: 'AI & Cybersecurity in Africa',
      date: '2026-07-28',
      time: '2:00 PM - 5:00 PM',
      location: 'KsTU Great Hall',
      category: 'Seminar',
      organizer: 'Computer Science Department Office',
      desc: 'Distinguished guest lecture discussing career paths, ethical AI, and threat defenses. Open to the public.',
      image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800',
      registrationEnabled: false
    }
  ];

  const events = content?.events || defaultEvents;

  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleInterest = (eventId) => {
    const updated = {
      ...interestedEvents,
      [eventId]: !interestedEvents[eventId]
    };
    setInterestedEvents(updated);
    localStorage.setItem('compssa_interested_events', JSON.stringify(updated));
  };

  const handleOpenRegister = (event) => {
    setSelectedEvent(event);
    setStudentName('');
    setStudentEmail('');
    setRegError('');
    setRegSuccess('');
    setIsRegModalOpen(true);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');

    if (!studentName.trim() || !studentEmail.trim()) {
      setRegError('Please fill out all fields.');
      return;
    }

    try {
      await publicContentService.registerForEvent(selectedEvent.id, {
        studentName: studentName.trim(),
        studentEmail: studentEmail.trim()
      });
      setRegSuccess('You have successfully registered for this event!');
      // Re-fetch events to pull updated registration counts if needed
      fetchContent();
      setTimeout(() => {
        setIsRegModalOpen(false);
      }, 2000);
    } catch (err) {
      setRegError(err.message || 'Registration failed.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-12 bg-slate-50/50">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary">Departmental & COMPSSA Events</h1>
        <p className="text-slate-500 text-base">
          Join our coding bootcamps, technical workshops, tech seminars, and social activities.
        </p>
      </div>

      {/* Filter / Search Bar */}
      <div className="max-w-md mx-auto relative">
        <Input
          placeholder="Search events by title or category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pr-10"
        />
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400">
          <Search size={18} />
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredEvents.map((event) => {
          const isInterested = interestedEvents[event.id];
          return (
            <div
              key={event.id}
              className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Banner Image */}
                {event.image && (
                  <div className="w-full h-48 overflow-hidden relative">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 right-4 bg-primary/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-accent">
                      {event.category}
                    </div>
                  </div>
                )}

                <div className="p-6 space-y-4">
                  <h3 className="font-bold text-primary text-xl leading-snug">{event.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{event.desc || event.description}</p>
                  
                  {/* Event Meta */}
                  <div className="space-y-2 text-xs font-semibold text-slate-500 border-t border-slate-50 pt-4">
                    <div className="flex items-center gap-2">
                      <Calendar size={15} className="text-accent" />
                      <span>{event.date} • {event.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={15} className="text-accent" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users size={15} className="text-accent" />
                      <span>Organized by: <strong className="text-slate-700">{event.organizer}</strong></span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-6 pt-0 flex gap-3 border-t border-slate-50/50 mt-4">
                <Button
                  variant={isInterested ? "primary" : "outline"}
                  size="sm"
                  className="flex-1 justify-center gap-1.5 transition-all duration-200"
                  onClick={() => toggleInterest(event.id)}
                >
                  {isInterested ? '★ Interested' : '☆ Interested'}
                </Button>
                {event.registrationEnabled ? (
                  <Button
                    variant="accent"
                    size="sm"
                    className="flex-1 justify-center hover:shadow-lg hover:shadow-accent/15 transition-all duration-200"
                    onClick={() => handleOpenRegister(event)}
                  >
                    Register
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 justify-center border-slate-200 text-slate-400 bg-slate-50 cursor-not-allowed"
                    disabled
                  >
                    Reg. Closed
                  </Button>
                )}
              </div>
            </div>
          );
        })}
        {filteredEvents.length === 0 && (
          <div className="col-span-2 text-center text-slate-400 py-12 border border-dashed border-slate-200 rounded-3xl bg-white">
            No events match your search term.
          </div>
        )}
      </div>

      {/* Registration Modal */}
      {selectedEvent && (
        <Modal
          isOpen={isRegModalOpen}
          onClose={() => setIsRegModalOpen(false)}
          title={`Register for ${selectedEvent.title}`}
        >
          {regSuccess ? (
            <div className="text-center py-6 space-y-3">
              <CheckCircle size={48} className="text-accent mx-auto" />
              <p className="text-slate-700 font-bold">{regSuccess}</p>
            </div>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 block">Full Name</label>
                <Input
                  placeholder="Enter your full name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 block">Student Email</label>
                <Input
                  type="email"
                  placeholder="Enter your student email"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  required
                />
              </div>

              {regError && <p className="text-xs text-red-500 font-medium">{regError}</p>}

              <div className="pt-2 flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setIsRegModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="accent" className="flex-1">
                  Submit
                </Button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
};

export default Events;
