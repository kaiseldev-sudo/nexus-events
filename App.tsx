import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useLocation, useParams, Link, Navigate, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import EventCard from './components/EventCard';
import CreateEventForm from './components/CreateEventForm';
import Auth from './components/Auth';
import Onboarding from './components/Onboarding';
import Profile from './components/Profile';
import Settings from './components/Settings';
import { MOCK_EVENTS } from './constants';
import { Event, EventCategory, Attendee, User } from './types';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Search, X, Check, Loader2, Zap, Twitter, Github, Linkedin, Instagram, Users, AlertTriangle, ShieldAlert } from 'lucide-react';
import { supabase } from './services/supabaseService';

// Wrapper to handle scroll on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [events, setEvents] = useState<Event[]>([]);
  const [user, setUser] = useState<User | null>(null);

  // Initialize data and check Supabase session
  useEffect(() => {
    const initializeData = async () => {
      // Simulate initialization time for a smoother "app-like" feel
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const savedEvents = localStorage.getItem('nexus_events');
      if (savedEvents) {
        try {
          setEvents(JSON.parse(savedEvents));
        } catch (e) {
          console.error("Failed to parse events from local storage", e);
          setEvents(MOCK_EVENTS);
        }
      } else {
        setEvents(MOCK_EVENTS);
      }

      // Check for Supabase session
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // Convert Supabase user to app User type
        const appUser: User = {
          id: session.user.id,
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
          email: session.user.email || '',
          avatar: session.user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.email}`,
          onboardingCompleted: session.user.user_metadata?.onboardingCompleted || false,
          role: session.user.user_metadata?.role,
          preferences: session.user.user_metadata?.preferences,
        };
        setUser(appUser);
        localStorage.setItem('nexus_user', JSON.stringify(appUser));
      } else {
        // Fallback to localStorage if no Supabase session
        const savedUser = localStorage.getItem('nexus_user');
        if (savedUser) {
          try {
            setUser(JSON.parse(savedUser));
          } catch (e) {
            console.error("Failed to parse user session", e);
            localStorage.removeItem('nexus_user');
          }
        }
      }

      setIsLoading(false);
    };

    initializeData();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const appUser: User = {
          id: session.user.id,
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
          email: session.user.email || '',
          avatar: session.user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.email}`,
          onboardingCompleted: session.user.user_metadata?.onboardingCompleted || false,
          role: session.user.user_metadata?.role,
          preferences: session.user.user_metadata?.preferences,
        };
        setUser(appUser);
        localStorage.setItem('nexus_user', JSON.stringify(appUser));
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        localStorage.removeItem('nexus_user');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Persist events to localStorage whenever they change
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('nexus_events', JSON.stringify(events));
    }
  }, [events, isLoading]);

  const addEvent = (newEvent: Event) => {
    setEvents(prev => [newEvent, ...prev]);
  };

  const handleRegister = (eventId: string, attendee: Attendee) => {
    setEvents(prevEvents => prevEvents.map(event => {
      if (event.id === eventId) {
        return {
          ...event,
          attendees: event.attendees + 1,
          attendeesList: [...(event.attendeesList || []), attendee]
        };
      }
      return event;
    }));
  };

  const handleCancelEvent = (eventId: string) => {
    setEvents(prevEvents => prevEvents.map(event => {
      if (event.id === eventId) {
        return { ...event, status: 'cancelled' };
      }
      return event;
    }));
  };

  const handleLogin = (loggedInUser: User) => {
      setUser(loggedInUser);
      localStorage.setItem('nexus_user', JSON.stringify(loggedInUser));
  };

  const handleLogout = async () => {
      await supabase.auth.signOut();
      setUser(null);
      localStorage.removeItem('nexus_user');
  };

  const handleCompleteOnboarding = async (data: { role: 'organizer' | 'attendee'; preferences: string[] }) => {
    if (user) {
      // Update Supabase user metadata
      const { data: { user: supabaseUser } } = await supabase.auth.getUser();
      if (supabaseUser) {
        await supabase.auth.updateUser({
          data: {
            ...supabaseUser.user_metadata,
            role: data.role,
            preferences: data.preferences,
            onboardingCompleted: true,
          }
        });
      }

      const updatedUser: User = { 
        ...user, 
        role: data.role, 
        preferences: data.preferences,
        onboardingCompleted: true 
      };
      setUser(updatedUser);
      localStorage.setItem('nexus_user', JSON.stringify(updatedUser));
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-nexus-dark flex flex-col items-center justify-center relative overflow-hidden">
           {/* Background glow */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-nexus-accent/10 blur-[100px] rounded-full pointer-events-none" />
           
           <div className="relative z-10 flex flex-col items-center">
              <div className="relative w-20 h-20 mb-6">
                  <div className="absolute inset-0 rounded-full border-4 border-nexus-accent/20"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-t-nexus-accent animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                      <Zap className="w-8 h-8 text-nexus-accent fill-nexus-accent animate-pulse" />
                  </div>
              </div>
              <h2 className="text-2xl font-display font-bold text-white mb-2 tracking-widest">NEXUS</h2>
              <p className="text-nexus-muted font-tech text-sm animate-pulse">SYSTEM INITIALIZING...</p>
           </div>
      </div>
    );
  }

  return (
    <Router>
      <ScrollToTop />
      <div className="min-h-screen bg-nexus-dark text-nexus-text font-sans selection:bg-nexus-accent selection:text-white pb-20">
        <Navbar user={user} onLogout={handleLogout} />
        <div className="pt-16">
          <AnimatePresence mode="wait">
            <Routes>
              {/* If user logged in but not onboarded, redirect to onboarding from root */}
              <Route path="/" element={
                  user && !user.onboardingCompleted 
                  ? <Navigate to="/onboarding" replace /> 
                  : <Home events={events} />
              } />
              
              <Route path="/explore" element={<Explore events={events} />} />
              
              {/* Protected Route for Create */}
              <Route 
                path="/create" 
                element={
                    user ? (
                        user.onboardingCompleted 
                        ? <CreateEventForm onEventCreated={addEvent} />
                        : <Navigate to="/onboarding" replace />
                    ) : (
                        <Navigate to="/auth" replace />
                    )
                } 
              />
              
              <Route path="/event/:id" element={<EventDetails events={events} onRegister={handleRegister} onCancel={handleCancelEvent} user={user} />} />
              
              <Route path="/auth" element={
                !user 
                ? <Auth onLogin={handleLogin} /> 
                : <Navigate to={user.onboardingCompleted ? "/" : "/onboarding"} />
              } />
              
              <Route path="/auth/callback" element={<AuthCallback onLogin={handleLogin} />} />

              <Route path="/onboarding" element={
                user && !user.onboardingCompleted 
                ? <Onboarding onComplete={(data) => {
                    handleCompleteOnboarding(data);
                    // Force navigation is tricky inside here since Onboarding is child, 
                    // but state update triggers re-render of Routes which redirects /onboarding to / or /explore if we protect it.
                    // Actually, let's wrap logic in Onboarding component or use a specialized wrapper.
                    // For MVP, App state update triggers re-render, we need to handle navigation after update.
                    // We can't access navigate() here easily without wrapper. 
                    // Let's assume Onboarding component handles UI and we rely on Route conditional to redirect *away* from /onboarding when complete.
                  }} />
                : <Navigate to="/" replace />
              } />

              {/* Protected Routes for Profile and Settings */}
              <Route 
                path="/profile" 
                element={
                  user 
                  ? <Profile user={user} onUserUpdate={handleLogin} />
                  : <Navigate to="/auth" replace />
                } 
              />
              
              <Route 
                path="/settings" 
                element={
                  user 
                  ? <Settings user={user} onUserUpdate={handleLogin} />
                  : <Navigate to="/auth" replace />
                } 
              />

            </Routes>
          </AnimatePresence>
        </div>
        
        {/* Industry Standard Footer */}
        <footer className="mt-24 border-t border-white/10 bg-black/40 backdrop-blur-lg pt-16 pb-8">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
              
              {/* Brand Column */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-nexus-accent to-purple-600 flex items-center justify-center">
                      <Zap className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-display font-bold text-xl tracking-wider text-white">NEXUS</span>
                </div>
                <p className="text-nexus-muted text-sm leading-relaxed">
                  The next generation event platform for the future creators. Connect, experience, and innovate with AI-powered tools.
                </p>
                <div className="flex space-x-4 pt-2">
                   <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-nexus-muted hover:text-white transition-colors"><Twitter className="w-4 h-4" /></a>
                   <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-nexus-muted hover:text-white transition-colors"><Github className="w-4 h-4" /></a>
                   <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-nexus-muted hover:text-white transition-colors"><Linkedin className="w-4 h-4" /></a>
                   <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-nexus-muted hover:text-white transition-colors"><Instagram className="w-4 h-4" /></a>
                </div>
              </div>

              {/* Product Links */}
              <div>
                <h3 className="font-display font-bold text-white mb-6">Product</h3>
                <ul className="space-y-3 text-sm text-nexus-muted">
                  <li><Link to="/explore" className="hover:text-nexus-accent transition-colors">Explore Events</Link></li>
                  <li><Link to="/create" className="hover:text-nexus-accent transition-colors">Create Event</Link></li>
                  <li><a href="#" className="hover:text-nexus-accent transition-colors">Features</a></li>
                  <li><a href="#" className="hover:text-nexus-accent transition-colors">Pricing</a></li>
                  <li><a href="#" className="hover:text-nexus-accent transition-colors">API Access</a></li>
                </ul>
              </div>

              {/* Company Links */}
              <div>
                <h3 className="font-display font-bold text-white mb-6">Company</h3>
                <ul className="space-y-3 text-sm text-nexus-muted">
                  <li><a href="#" className="hover:text-nexus-accent transition-colors">About Us</a></li>
                  <li><a href="#" className="hover:text-nexus-accent transition-colors">Careers</a></li>
                  <li><a href="#" className="hover:text-nexus-accent transition-colors">Blog</a></li>
                  <li><a href="#" className="hover:text-nexus-accent transition-colors">Press Kit</a></li>
                  <li><a href="#" className="hover:text-nexus-accent transition-colors">Contact</a></li>
                </ul>
              </div>

               {/* Legal Links */}
              <div>
                <h3 className="font-display font-bold text-white mb-6">Legal</h3>
                <ul className="space-y-3 text-sm text-nexus-muted">
                  <li><a href="#" className="hover:text-nexus-accent transition-colors">Privacy Policy</a></li>
                  <li><a href="#" className="hover:text-nexus-accent transition-colors">Terms of Service</a></li>
                  <li><a href="#" className="hover:text-nexus-accent transition-colors">Cookie Policy</a></li>
                  <li><a href="#" className="hover:text-nexus-accent transition-colors">Code of Conduct</a></li>
                </ul>
              </div>
            </div>

            {/* Bottom Bar */}
            <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-nexus-muted text-sm">
                &copy; {new Date().getFullYear()} Nexus Inc. All rights reserved.
              </p>
              <div className="flex items-center space-x-6 text-sm text-nexus-muted">
                 <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div> Systems Operational</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
};

// --- Sub-pages ---

const Home: React.FC<{ events: Event[] }> = ({ events }) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <Hero />
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-display font-bold text-white mb-2">Featured Events</h2>
          <p className="text-nexus-muted">Handpicked experiences for you.</p>
        </div>
        <LinkButton to="/explore" text="View All" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {events.filter(e => e.status !== 'cancelled' && e.status !== 'draft' && e.status !== 'archived').slice(0, 3).map((event, index) => (
          <EventCard key={event.id} event={event} index={index} />
        ))}
      </div>
    </section>
  </motion.div>
);

const Explore: React.FC<{ events: Event[] }> = ({ events }) => {
  const [filter, setFilter] = useState<string>('All');
  const [search, setSearch] = useState('');

  const filteredEvents = events.filter(e => {
    const isVisible = e.status !== 'cancelled' && e.status !== 'draft' && e.status !== 'archived';
    const matchesFilter = filter === 'All' || e.category === filter;
    const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase()) || 
                          e.description.toLowerCase().includes(search.toLowerCase());
    return isVisible && matchesFilter && matchesSearch;
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-display font-bold text-white mb-4">Explore Events</h1>
        <p className="text-nexus-muted max-w-xl mx-auto">Find the perfect event that matches your vibe, from tech summits to underground music gatherings.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-nexus-muted" />
          <input 
            type="text" 
            placeholder="Search events..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-nexus-card border border-white/10 rounded-lg py-3 pl-10 pr-4 text-white focus:ring-2 focus:ring-nexus-accent focus:border-transparent outline-none transition-all"
          />
        </div>
        
        <div className="flex overflow-x-auto pb-2 md:pb-0 gap-2 no-scrollbar">
          {['All', ...Object.values(EventCategory)].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`whitespace-nowrap px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                filter === cat 
                  ? 'bg-nexus-accent text-white shadow-lg shadow-indigo-500/25' 
                  : 'bg-nexus-card text-nexus-muted hover:text-white hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredEvents.length > 0 ? (
          filteredEvents.map((event, index) => (
            <EventCard key={event.id} event={event} index={index} />
          ))
        ) : (
          <div className="col-span-full text-center py-20">
            <Filter className="w-12 h-12 text-nexus-muted mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-bold text-white">No events found</h3>
            <p className="text-nexus-muted">Try adjusting your search or filters.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

const EventDetails: React.FC<{ 
    events: Event[], 
    onRegister: (id: string, attendee: Attendee) => void,
    onCancel: (id: string) => void,
    user: User | null
}> = ({ events, onRegister, onCancel, user }) => {
  const { id } = useParams<{ id: string }>();
  const event = events.find(e => e.id === id);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: user?.name || '', email: user?.email || '' });
  const [isRegistered, setIsRegistered] = useState(false);

  // Update default form data if user logs in while on page
  useEffect(() => {
    if (user && !formData.name) {
        setFormData({ name: user.name, email: user.email });
    }
  }, [user]);

  if (!event) return <div className="text-center py-20">Event not found</div>;

  const isCancelled = event.status === 'cancelled';

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    const newAttendee: Attendee = {
      name: formData.name,
      email: formData.email,
      timestamp: new Date().toISOString()
    };

    onRegister(id, newAttendee);
    setIsRegistered(true);
    
    // Reset and close after delay
    setTimeout(() => {
        setIsModalOpen(false);
        setIsRegistered(false); 
        // Keep user data if logged in, otherwise clear
        setFormData({ name: user?.name || '', email: user?.email || '' });
    }, 1500);
  };

  const confirmCancel = () => {
    if (window.confirm("Are you sure you want to cancel this event? This action cannot be undone and all attendees will be notified.")) {
        onCancel(event.id);
        alert("Event has been cancelled. Attendees have been notified.");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
        <Link to="/explore" className="inline-flex items-center text-nexus-muted hover:text-nexus-accent mb-6 transition-colors">
            &larr; Back to Explore
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="relative rounded-2xl overflow-hidden h-[400px] lg:h-[500px]">
                <div className="absolute inset-0 bg-gradient-to-t from-nexus-dark to-transparent z-10" />
                <img 
                    src={event.imageUrl} 
                    alt={event.title} 
                    className={`w-full h-full object-cover transition-all duration-500 ${isCancelled ? 'grayscale brightness-50' : ''}`} 
                />
                
                {isCancelled && (
                    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                        <div className="bg-red-500/90 text-white px-8 py-4 rounded-xl border-2 border-white/20 transform -rotate-12 shadow-2xl">
                            <h2 className="text-3xl font-display font-black uppercase tracking-widest">Cancelled</h2>
                        </div>
                    </div>
                )}

                <div className="absolute bottom-6 left-6 z-20">
                    <span className="px-3 py-1 rounded-full bg-nexus-accent text-white text-xs font-bold tracking-wide uppercase">{event.category}</span>
                </div>
            </div>

            <div className="flex flex-col justify-center">
                <h1 className={`text-4xl md:text-5xl font-display font-bold text-white mb-6 leading-tight ${isCancelled ? 'opacity-60 line-through decoration-red-500/50' : ''}`}>
                    {event.title}
                </h1>
                
                <div className="grid grid-cols-2 gap-6 mb-8">
                    <div className="p-4 rounded-xl bg-nexus-card border border-white/5">
                        <p className="text-xs text-nexus-muted uppercase tracking-wider mb-1">Date & Time</p>
                        <p className="text-lg font-bold text-white">{new Date(event.date).toLocaleDateString()}</p>
                        <div className="flex items-center gap-2 text-sm text-nexus-muted mt-1">
                            <span>{event.time}</span>
                            {event.duration && (
                                <>
                                    <span className="w-1 h-1 rounded-full bg-nexus-muted/50" />
                                    <span>{event.duration}</span>
                                </>
                            )}
                        </div>
                        {event.registrationDeadline && (
                            <div className="mt-3 pt-3 border-t border-white/5">
                                 <p className="text-xs text-nexus-muted uppercase tracking-wider mb-1">Registration Deadline</p>
                                 <p className="text-sm font-medium text-nexus-accent">{new Date(event.registrationDeadline).toLocaleDateString()}</p>
                            </div>
                        )}
                    </div>
                    <div className="p-4 rounded-xl bg-nexus-card border border-white/5">
                        <p className="text-xs text-nexus-muted uppercase tracking-wider mb-1">Location</p>
                        <p className="text-lg font-bold text-white truncate">{event.location}</p>
                        <p className="text-sm text-nexus-muted">Get Directions</p>
                    </div>
                </div>

                <div className="prose prose-invert prose-lg mb-8">
                    <p className="text-nexus-muted">{event.description}</p>
                </div>
                
                {event.tags && event.tags.length > 0 && (
                   <div className="flex flex-wrap gap-2 mb-8">
                      {event.tags.map(tag => (
                          <span key={tag} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-nexus-muted uppercase tracking-wide">
                              #{tag}
                          </span>
                      ))}
                   </div>
                )}

                <div className="flex items-center justify-between p-6 rounded-2xl bg-gradient-to-r from-nexus-card to-white/5 border border-white/10">
                    <div>
                        <p className="text-sm text-nexus-muted">Price per ticket</p>
                        <p className="text-3xl font-display font-bold text-white">
                            {event.price === 0 ? 'Free' : `$${event.price}`}
                        </p>
                        <div className="flex items-center gap-2 mt-2 text-sm text-nexus-muted">
                            <Users className="w-4 h-4" />
                            <span>{event.attendees} / {event.capacity > 0 ? event.capacity : 'Unlimited'}</span>
                        </div>
                    </div>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        disabled={isCancelled}
                        className={`px-8 py-3 rounded-xl font-bold transition-colors shadow-lg ${
                            isCancelled 
                            ? 'bg-white/10 text-white/50 cursor-not-allowed border border-white/5'
                            : 'bg-nexus-accent text-white hover:bg-indigo-500 shadow-indigo-500/20'
                        }`}
                    >
                        {isCancelled ? 'Registration Closed' : 'Register Now'}
                    </button>
                </div>

                {/* Organizer Controls */}
                {!isCancelled && user && ( // Ideally check if user is organizer, but for MVP user is enough
                    <div className="mt-12 pt-8 border-t border-white/5">
                        <h4 className="flex items-center gap-2 text-sm font-bold text-nexus-muted mb-4">
                            <ShieldAlert className="w-4 h-4" /> Organizer Zone
                        </h4>
                        <div className="flex gap-4">
                            <button 
                                onClick={confirmCancel}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500 border border-red-500/30 hover:border-red-500 text-red-500 hover:text-white transition-all text-sm font-medium"
                            >
                                <AlertTriangle className="w-4 h-4" />
                                Cancel Event
                            </button>
                             {/* Placeholder for Edit (future feature) */}
                             <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-nexus-muted text-sm font-medium cursor-not-allowed opacity-50">
                                Edit Event
                             </div>
                        </div>
                    </div>
                )}
            </div>
        </div>

        {/* Registration Modal */}
        <AnimatePresence>
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        exit={{ opacity: 0 }}
                        onClick={() => setIsModalOpen(false)}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className="relative w-full max-w-md bg-nexus-card border border-white/10 rounded-2xl p-8 shadow-2xl overflow-hidden"
                    >
                         {/* Decorative Background */}
                         <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-nexus-accent/20 blur-3xl rounded-full pointer-events-none" />

                        <div className="relative z-10">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-2xl font-display font-bold text-white">Join Event</h3>
                                <button onClick={() => setIsModalOpen(false)} className="text-nexus-muted hover:text-white transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {isRegistered ? (
                                <div className="flex flex-col items-center justify-center py-8 text-center animate-in fade-in duration-300">
                                    <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                                        <Check className="w-8 h-8 text-green-500" />
                                    </div>
                                    <h4 className="text-xl font-bold text-white mb-2">You're In!</h4>
                                    <p className="text-nexus-muted">See you at {event.title}.</p>
                                </div>
                            ) : (
                                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                                    <div>
                                        <label className="block text-sm text-nexus-muted mb-1">Full Name</label>
                                        <input 
                                            type="text" 
                                            required
                                            value={formData.name}
                                            onChange={e => setFormData({...formData, name: e.target.value})}
                                            className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 text-white focus:ring-1 focus:ring-nexus-accent outline-none"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-nexus-muted mb-1">Email Address</label>
                                        <input 
                                            type="email" 
                                            required
                                            value={formData.email}
                                            onChange={e => setFormData({...formData, email: e.target.value})}
                                            className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 text-white focus:ring-1 focus:ring-nexus-accent outline-none"
                                            placeholder="john@example.com"
                                        />
                                    </div>
                                    
                                    <div className="pt-2">
                                        <button 
                                            type="submit"
                                            className="w-full py-3 rounded-xl bg-nexus-accent hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-500/20 transition-all"
                                        >
                                            Confirm Registration
                                        </button>
                                    </div>
                                    <p className="text-center text-xs text-nexus-muted mt-4">
                                        By registering, you agree to our Terms of Service.
                                    </p>
                                </form>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    </motion.div>
  );
};

const LinkButton: React.FC<{ to: string, text: string }> = ({ to, text }) => (
    <Link to={to} className="text-nexus-accent hover:text-white transition-colors font-medium text-sm flex items-center gap-1 group">
        {text} <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
    </Link>
)

// Auth Callback component to handle magic link redirect
const AuthCallback: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    let subscription: { unsubscribe: () => void } | null = null;

    const handleAuthCallback = async () => {
      try {
        console.log('Auth callback - Current URL:', window.location.href);
        console.log('Auth callback - Hash:', window.location.hash);

        // With HashRouter, the URL structure is: #/auth/callback#access_token=...&refresh_token=...
        // We need to extract tokens from the nested hash fragment
        // The hash looks like: "#/auth/callback#access_token=...&refresh_token=...&type=recovery"
        const fullHash = window.location.hash;
        
        // Split by '#' and get the last part which should contain the tokens
        const hashParts = fullHash.split('#');
        const tokenString = hashParts[hashParts.length - 1]; // Get the last part after all # symbols
        
        console.log('Token string:', tokenString);
        
        // Parse the token string as URLSearchParams
        const tokenParams = new URLSearchParams(tokenString);
        const accessToken = tokenParams.get('access_token');
        const refreshToken = tokenParams.get('refresh_token');
        const type = tokenParams.get('type');

        console.log('Extracted tokens:', { accessToken: !!accessToken, refreshToken: !!refreshToken, type });

        // Set up auth state change listener first
        const { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
          console.log('Auth state change:', event, newSession?.user?.email);
          
          if (event === 'SIGNED_IN' && newSession?.user) {
            const appUser: User = {
              id: newSession.user.id,
              name: newSession.user.user_metadata?.name || newSession.user.email?.split('@')[0] || 'User',
              email: newSession.user.email || '',
              avatar: newSession.user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${newSession.user.email}`,
              onboardingCompleted: newSession.user.user_metadata?.onboardingCompleted || false,
              role: newSession.user.user_metadata?.role,
              preferences: newSession.user.user_metadata?.preferences,
            };
            
            onLogin(appUser);
            setIsLoading(false);
            
            // Clear the URL hash
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
            
            setTimeout(() => {
              navigate(appUser.onboardingCompleted ? '/' : '/onboarding', { replace: true });
            }, 500);
            
            // Unsubscribe after successful login
            if (authSubscription) {
              authSubscription.unsubscribe();
            }
          }
        });

        subscription = authSubscription;

        // If we have tokens in the hash, set the session manually
        // Magic links can have type 'recovery' or 'magiclink'
        if (accessToken && refreshToken) {
          console.log('Setting session from hash tokens...');
          const { data: { session }, error: setSessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (setSessionError) {
            console.error('Error setting session:', setSessionError);
            throw new Error(setSessionError.message);
          }

          if (session?.user) {
            const appUser: User = {
              id: session.user.id,
              name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
              email: session.user.email || '',
              avatar: session.user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.email}`,
              onboardingCompleted: session.user.user_metadata?.onboardingCompleted || false,
              role: session.user.user_metadata?.role,
              preferences: session.user.user_metadata?.preferences,
            };
            
            onLogin(appUser);
            setIsLoading(false);
            
            // Clear the URL hash
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
            
            setTimeout(() => {
              navigate(appUser.onboardingCompleted ? '/' : '/onboarding', { replace: true });
            }, 500);
            
            // Unsubscribe after successful login
            if (subscription && typeof subscription.unsubscribe === 'function') {
              subscription.unsubscribe();
            }
            return;
          }
        }

        // Also try to get session immediately (in case it's already processed)
        const checkSession = async () => {
          console.log('Checking for session...');
          const { data: { session }, error: sessionError } = await supabase.auth.getSession();
          
          if (sessionError) {
            console.error('Session error:', sessionError);
          }

          console.log('Session found:', session?.user?.email || 'none');

          if (session?.user) {
            const appUser: User = {
              id: session.user.id,
              name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
              email: session.user.email || '',
              avatar: session.user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.email}`,
              onboardingCompleted: session.user.user_metadata?.onboardingCompleted || false,
              role: session.user.user_metadata?.role,
              preferences: session.user.user_metadata?.preferences,
            };
            
            onLogin(appUser);
            setIsLoading(false);
            
            // Clear the URL hash
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
            
            setTimeout(() => {
              navigate(appUser.onboardingCompleted ? '/' : '/onboarding', { replace: true });
            }, 500);
            
            if (subscription && typeof subscription.unsubscribe === 'function') {
              subscription.unsubscribe();
            }
            return;
          }

          // If no session after 5 seconds, show error
          timeoutId = setTimeout(() => {
            if (isLoading) {
              setIsLoading(false);
              setError('Authentication timeout. Please try again.');
              if (subscription && typeof subscription.unsubscribe === 'function') {
                subscription.unsubscribe();
              }
              setTimeout(() => {
                navigate('/auth', { replace: true });
              }, 2000);
            }
          }, 5000);
        };

        // Wait a moment for Supabase to process the hash, then check
        setTimeout(checkSession, 1000);
        
      } catch (err) {
        console.error('Auth callback error:', err);
        setIsLoading(false);
        setError(err instanceof Error ? err.message : 'Authentication failed');
        if (subscription && typeof subscription.unsubscribe === 'function') {
          subscription.unsubscribe();
        }
        setTimeout(() => {
          navigate('/auth', { replace: true });
        }, 2000);
      }
    };

    handleAuthCallback();

    // Cleanup
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (subscription && typeof subscription.unsubscribe === 'function') {
        subscription.unsubscribe();
      }
    };
  }, [navigate, onLogin, isLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-nexus-dark flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-nexus-accent/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center">
          <div className="relative w-20 h-20 mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-nexus-accent/20"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-nexus-accent animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Zap className="w-8 h-8 text-nexus-accent fill-nexus-accent animate-pulse" />
            </div>
          </div>
          <h2 className="text-2xl font-display font-bold text-white mb-2 tracking-widest">VERIFYING...</h2>
          <p className="text-nexus-muted font-tech text-sm animate-pulse">Completing authentication...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-nexus-dark flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center text-center max-w-md px-4">
          <AlertTriangle className="w-16 h-16 text-red-500 mb-4" />
          <h2 className="text-2xl font-display font-bold text-white mb-2">Authentication Failed</h2>
          <p className="text-nexus-muted mb-4">{error}</p>
          <p className="text-sm text-nexus-muted">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  // Default loading state (shouldn't reach here, but just in case)
  return (
    <div className="min-h-screen bg-nexus-dark flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-nexus-accent/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative w-20 h-20 mb-6">
          <div className="absolute inset-0 rounded-full border-4 border-nexus-accent/20"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-nexus-accent animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap className="w-8 h-8 text-nexus-accent fill-nexus-accent animate-pulse" />
          </div>
        </div>
        <h2 className="text-2xl font-display font-bold text-white mb-2 tracking-widest">PROCESSING...</h2>
        <p className="text-nexus-muted font-tech text-sm animate-pulse">Please wait...</p>
      </div>
    </div>
  );
};

export default App;