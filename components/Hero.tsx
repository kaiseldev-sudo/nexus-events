import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Hero: React.FC = () => {
  return (
    <div className="relative overflow-hidden py-24 sm:py-32 isolate">
      {/* Background Video */}
      <div className="absolute inset-0 -z-10 w-full h-full overflow-hidden">
        <div className="absolute inset-0 bg-nexus-dark/80 z-10" />
        <video
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover opacity-60"
        >
          <source src="https://assets.mixkit.co/videos/preview/mixkit-abstract-technology-network-lines-2766-large.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-nexus-accent/20 blur-[120px] rounded-full pointer-events-none -z-10" />
      
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full border border-nexus-accent/30 bg-nexus-accent/10 text-nexus-accent text-sm font-tech font-medium tracking-wide mb-6 backdrop-blur-sm">
            THE FUTURE OF EVENTS
          </span>
          
          <h1 className="text-5xl md:text-7xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-nexus-accent mb-6 leading-tight drop-shadow-lg">
            Discover the <br /> Extraordinary
          </h1>
          
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-nexus-muted mb-10 font-light leading-relaxed drop-shadow-md">
            Nexus is the premier platform for futuristic gatherings, tech summits, and immersive cultural experiences. Connect with the next generation of event organizers.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/explore">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-nexus-accent text-white font-bold tracking-wide shadow-lg shadow-indigo-500/25 flex items-center justify-center space-x-2 z-20"
              >
                <span>Explore Events</span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </Link>
            <Link to="/create">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full sm:w-auto px-8 py-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white font-medium backdrop-blur-sm transition-colors z-20"
              >
                Organize Event
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Hero;