import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, PlusCircle, Compass, Zap, LogIn, User as UserIcon, LogOut, Settings, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { User as UserType } from '../types';

interface NavbarProps {
    user: UserType | null;
    onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const location = useLocation();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const isActive = (path: string) => location.pathname === path;
  
  // Don't show navbar contents on auth page mostly, or simplified version
  const isAuthPage = location.pathname === '/auth';

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-nexus-dark/80 backdrop-blur-md"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-nexus-accent to-purple-600 flex items-center justify-center group-hover:shadow-[0_0_15px_rgba(99,102,241,0.5)] transition-all duration-300">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-wider text-white">NEXUS</span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-8">
            {!isAuthPage && (
                <>
                    <NavLink to="/" icon={<Calendar className="w-4 h-4" />} label="Events" active={isActive('/')} />
                    <NavLink to="/explore" icon={<Compass className="w-4 h-4" />} label="Explore" active={isActive('/explore')} />
                </>
            )}
          </div>

          <div className="flex items-center space-x-4">
             {/* Action Buttons */}
             {!isAuthPage && (
                 <Link to="/create" className="hidden md:block">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center space-x-2 px-4 py-2 rounded-full bg-nexus-accent hover:bg-indigo-500 text-white font-tech font-medium transition-colors shadow-lg shadow-indigo-500/20"
                    >
                        <PlusCircle className="w-4 h-4" />
                        <span>Create Event</span>
                    </motion.button>
                </Link>
             )}

             {/* User Section */}
             {user ? (
                 <div className="flex items-center gap-4 pl-4 border-l border-white/10">
                     <div className="hidden md:flex flex-col items-end">
                         <span className="text-sm font-bold text-white leading-none">{user.name}</span>
                         <span className="text-[10px] text-nexus-muted uppercase tracking-wider">Level 1</span>
                     </div>
                     <div className="relative" ref={dropdownRef}>
                        <button 
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="w-10 h-10 rounded-full bg-white/5 border border-white/10 overflow-hidden hover:border-nexus-accent transition-colors focus:outline-none focus:ring-2 focus:ring-nexus-accent/50"
                        >
                             {user.avatar ? (
                                 <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                             ) : (
                                 <div className="w-full h-full flex items-center justify-center bg-nexus-accent/20 text-nexus-accent">
                                     <UserIcon className="w-5 h-5" />
                                 </div>
                             )}
                        </button>
                        
                        {/* Dropdown Menu */}
                        <AnimatePresence>
                            {isDropdownOpen && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                    transition={{ duration: 0.2 }}
                                    className="absolute right-0 mt-2 w-56 bg-nexus-card border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50"
                                >
                                    <div className="px-4 py-3 border-b border-white/5 mb-1 md:hidden">
                                         <p className="text-white font-bold text-sm">{user.name}</p>
                                         <p className="text-xs text-nexus-muted mt-0.5">{user.email}</p>
                                    </div>
                                    
                                    <div className="py-2">
                                        <Link
                                            to="/profile"
                                            onClick={() => setIsDropdownOpen(false)}
                                            className="w-full text-left px-4 py-2.5 text-sm text-white hover:bg-white/5 flex items-center gap-3 transition-colors"
                                        >
                                            <User className="w-4 h-4" />
                                            My Profile
                                        </Link>
                                        
                                        <Link
                                            to="/settings"
                                            onClick={() => setIsDropdownOpen(false)}
                                            className="w-full text-left px-4 py-2.5 text-sm text-white hover:bg-white/5 flex items-center gap-3 transition-colors"
                                        >
                                            <Settings className="w-4 h-4" />
                                            Settings
                                        </Link>
                                        
                                        <div className="my-2 border-t border-white/5"></div>
                                        
                                        <button 
                                            onClick={() => {
                                                setIsDropdownOpen(false);
                                                onLogout();
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 flex items-center gap-3 transition-colors"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            Logout
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                     </div>
                 </div>
             ) : (
                 !isAuthPage && (
                    <Link to="/auth">
                        <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-nexus-muted hover:text-white transition-colors">
                            <LogIn className="w-4 h-4" />
                            <span>Sign In</span>
                        </button>
                    </Link>
                 )
             )}
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

interface NavLinkProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
}

const NavLink: React.FC<NavLinkProps> = ({ to, icon, label, active }) => (
  <Link to={to} className="relative group">
    <div className={`flex items-center space-x-2 text-sm font-medium transition-colors ${active ? 'text-white' : 'text-nexus-muted hover:text-white'}`}>
      {icon}
      <span>{label}</span>
    </div>
    {active && (
      <motion.div 
        layoutId="underline"
        className="absolute -bottom-6 left-0 right-0 h-0.5 bg-nexus-accent shadow-[0_0_10px_#6366f1]" 
      />
    )}
  </Link>
);

export default Navbar;