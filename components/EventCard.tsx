import React from 'react';
import { Event } from '../types';
import { Calendar, MapPin, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

interface EventCardProps {
  event: Event;
  index: number;
}

const EventCard: React.FC<EventCardProps> = ({ event, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="group relative bg-nexus-card border border-white/5 rounded-2xl overflow-hidden hover:border-nexus-accent/50 transition-colors duration-300 flex flex-col"
    >
      {/* Image Container */}
      <div className="relative h-48 overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-gradient-to-t from-nexus-card to-transparent z-10" />
        <img 
          src={event.imageUrl} 
          alt={event.title} 
          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute top-4 right-4 z-20 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-tech text-nexus-accent border border-nexus-accent/30">
          {event.category}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 relative z-20 -mt-8 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-4">
            <div className="bg-nexus-dark/90 backdrop-blur border border-white/10 rounded-lg px-3 py-2 text-center min-w-[60px]">
                <span className="block text-xs text-nexus-muted uppercase font-bold">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                <span className="block text-xl font-display font-bold text-white">{new Date(event.date).getDate()}</span>
            </div>
            <div className="flex items-center space-x-1 text-xs text-nexus-muted bg-white/5 px-2 py-1 rounded-full">
                <Users className="w-3 h-3" />
                <span>{event.attendees} going</span>
            </div>
        </div>

        <h3 className="text-xl font-display font-bold text-white mb-1 line-clamp-1 group-hover:text-nexus-accent transition-colors">
          {event.title}
        </h3>
        
        <p className="text-xs text-nexus-muted mb-4 font-medium">
          Hosted by <span className="text-nexus-accent/80">{event.organizer}</span>
        </p>
        
        <div className="space-y-2 mb-4">
            <div className="flex items-center space-x-2 text-sm text-nexus-muted">
                <MapPin className="w-4 h-4 text-nexus-accent" />
                <span className="truncate">{event.location}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-nexus-muted">
                <Calendar className="w-4 h-4 text-nexus-accent" />
                <span>{event.time}</span>
            </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
            {event.tags && event.tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-white/5 text-nexus-muted border border-white/5">
                    {tag}
                </span>
            ))}
            {event.tags && event.tags.length > 3 && (
                <span className="text-[10px] px-2 py-0.5 text-nexus-muted">+{event.tags.length - 3}</span>
            )}
        </div>

        <div className="mt-auto">
            <Link to={`/event/${event.id}`}>
                <button className="w-full py-2 rounded-lg bg-white/5 hover:bg-nexus-accent/20 border border-white/10 hover:border-nexus-accent/50 text-sm font-medium text-white transition-all duration-300">
                View Details
                </button>
            </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default EventCard;