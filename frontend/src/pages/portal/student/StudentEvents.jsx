import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, User, ChevronRight, CheckCircle2, RefreshCw, AlertCircle } from 'lucide-react';
import Button from '../../../components/Button';

const StudentEvents = () => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [registeredEvents, setRegisteredEvents] = useState([1]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
      const response = await fetch('http://localhost:5000/api/events', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!response.ok || data.status === 'error') {
        throw new Error(data.message || 'Failed to fetch events');
      }
      setEvents(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleRegisterClick = (eventId) => {
    if (registeredEvents.includes(eventId)) {
      setRegisteredEvents(registeredEvents.filter(id => id !== eventId));
    } else {
      setRegisteredEvents([...registeredEvents, eventId]);
    }
  };

  const formatEvent = (e) => {
    const todayStr = new Date().toISOString().split('T')[0];
    let status = 'upcoming';
    if (e.date < todayStr) status = 'past';
    else if (e.date === todayStr) status = 'ongoing';

    let banner = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=640&fit=crop';
    if (e.category?.toLowerCase().includes('code') || e.category?.toLowerCase().includes('workshop')) {
      banner = 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=640&fit=crop';
    } else if (e.category?.toLowerCase().includes('blockchain') || e.category?.toLowerCase().includes('fintech')) {
      banner = 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?q=80&w=640&fit=crop';
    }

    return {
      id: e.id,
      title: e.title,
      description: e.desc,
      date: e.date,
      time: e.time,
      venue: e.location,
      organizer: e.organizer,
      status,
      banner
    };
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <RefreshCw className="animate-spin text-primary" size={36} />
        <p className="text-slate-500 text-sm font-semibold">Loading events...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-100 p-8 rounded-3xl text-center space-y-4 max-w-lg mx-auto mt-12">
        <div className="p-3 bg-red-100/60 rounded-2xl w-fit mx-auto text-red-600">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-xl font-bold text-red-950">Connection Error</h2>
        <p className="text-red-800 text-sm leading-relaxed">{error}</p>
        <button 
          onClick={fetchEvents}
          className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
        >
          Try Again
        </button>
      </div>
    );
  }

  const formattedEvents = events.map(formatEvent);

  const filteredEvents = formattedEvents.filter(event => {
    if (activeFilter === 'all') return true;
    return event.status === activeFilter;
  });

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Department Events</h1>
        <p className="text-slate-500 text-sm">
          Browse upcoming conferences, technical programming workshops, and official student assemblies.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex border-b border-slate-100">
        {[
          { id: 'all', label: 'All Events' },
          { id: 'ongoing', label: 'Ongoing Now' },
          { id: 'upcoming', label: 'Upcoming' },
          { id: 'past', label: 'Completed Past' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`pb-4 px-6 font-bold text-sm transition-all duration-200 border-b-2 -mb-[2px] ${
              activeFilter === tab.id
                ? 'border-accent text-accent'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredEvents.length === 0 ? (
          <div className="col-span-full text-center py-16 bg-white border border-slate-100 rounded-3xl">
            <Calendar className="mx-auto text-slate-300 mb-4" size={48} />
            <h3 className="font-bold text-slate-700 text-base">No events in this category</h3>
            <p className="text-slate-400 text-xs mt-1">Check back later for new updates.</p>
          </div>
        ) : (
          filteredEvents.map((evt) => {
            const isRegistered = registeredEvents.includes(evt.id);
            return (
              <div 
                key={evt.id} 
                className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300"
              >
                {/* Banner Image */}
                <div className="h-48 overflow-hidden relative">
                  <img 
                    src={evt.banner} 
                    alt={evt.title} 
                    className="w-full h-full object-cover transition-transform hover:scale-105 duration-500" 
                  />
                  {/* Status Badge */}
                  <span className={`absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    evt.status === 'ongoing' ? 'bg-red-500 text-white animate-pulse' :
                    evt.status === 'upcoming' ? 'bg-accent text-white' :
                    'bg-slate-200 text-slate-500'
                  }`}>
                    {evt.status}
                  </span>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4 flex-grow flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-primary leading-tight">{evt.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-medium">
                      {evt.description}
                    </p>
                  </div>

                  {/* Metadata & Actions */}
                  <div className="pt-4 border-t border-slate-50 space-y-4">
                    <div className="grid grid-cols-2 gap-3 text-xs text-slate-500 font-semibold">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-accent" />
                        <span>{evt.date}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-accent" />
                        <span className="truncate">{evt.time}</span>
                      </div>

                      <div className="flex items-center gap-2 col-span-2">
                        <MapPin size={14} className="text-accent" />
                        <span className="truncate">{evt.venue}</span>
                      </div>

                      <div className="flex items-center gap-2 col-span-2">
                        <User size={14} className="text-accent" />
                        <span className="truncate">Organizer: {evt.organizer}</span>
                      </div>
                    </div>

                    {/* Submit Registration button (only for upcoming/ongoing events) */}
                    {evt.status !== 'past' && (
                      <Button
                        variant={isRegistered ? 'success' : 'outline'}
                        onClick={() => handleRegisterClick(evt.id)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 font-bold"
                      >
                        {isRegistered ? (
                          <>
                            <CheckCircle2 size={15} />
                            <span>Going (Cancel RSVN)</span>
                          </>
                        ) : (
                          <>
                            <span>Register Seat Interest</span>
                            <ChevronRight size={15} />
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default StudentEvents;
