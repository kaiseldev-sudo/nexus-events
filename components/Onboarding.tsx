import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Zap, Compass, Briefcase, Sparkles, Music, Cpu, Palette, Users, Monitor, Gamepad2 } from 'lucide-react';
import { EventCategory } from '../types';

interface OnboardingProps {
  onComplete: (data: { role: 'organizer' | 'attendee'; preferences: string[] }) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<'organizer' | 'attendee' | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalSteps = 3;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const toggleCategory = (cat: string) => {
    setSelectedCategories(prev => 
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    if (role) {
      onComplete({ role, preferences: selectedCategories });
    }
  };

  // Icon mapping for categories
  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case EventCategory.TECH: return <Cpu className="w-5 h-5" />;
      case EventCategory.MUSIC: return <Music className="w-5 h-5" />;
      case EventCategory.ART: return <Palette className="w-5 h-5" />;
      case EventCategory.BUSINESS: return <Briefcase className="w-5 h-5" />;
      case EventCategory.GAMING: return <Gamepad2 className="w-5 h-5" />;
      default: return <Sparkles className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden bg-nexus-dark">
       {/* Background Elements */}
       <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
          <motion.div 
            className="h-full bg-nexus-accent"
            initial={{ width: '0%' }}
            animate={{ width: `${(step / totalSteps) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
       </div>
       
       <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-nexus-accent/5 blur-[100px] rounded-full pointer-events-none" />

       <motion.div 
         layout
         className="w-full max-w-2xl bg-nexus-card border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl relative z-10"
       >
         <AnimatePresence mode="wait">
            {/* STEP 1: WELCOME */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/5 border border-white/10 mb-8 animate-pulse-slow">
                   <Zap className="w-10 h-10 text-nexus-accent" />
                </div>
                <h1 className="text-4xl font-display font-bold text-white mb-4">Initialize Nexus ID</h1>
                <p className="text-nexus-muted text-lg mb-10 max-w-lg mx-auto">
                  Welcome to the grid. Before we grant you access to the event network, we need to calibrate your digital profile.
                </p>
                <button 
                  onClick={handleNext}
                  className="px-10 py-4 rounded-xl bg-nexus-accent hover:bg-indigo-500 text-white font-bold tracking-wide shadow-lg shadow-indigo-500/20 transition-all transform hover:scale-105"
                >
                  Begin Calibration
                </button>
              </motion.div>
            )}

            {/* STEP 2: ROLE */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <h2 className="text-3xl font-display font-bold text-white mb-2">Select Your Role</h2>
                <p className="text-nexus-muted mb-8">How do you intend to interact with the Nexus?</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                  <button
                    onClick={() => setRole('attendee')}
                    className={`p-6 rounded-2xl border-2 text-left transition-all ${
                      role === 'attendee' 
                      ? 'border-nexus-accent bg-nexus-accent/10' 
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${role === 'attendee' ? 'bg-nexus-accent text-white' : 'bg-white/10 text-nexus-muted'}`}>
                      <Compass className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Explorer</h3>
                    <p className="text-sm text-nexus-muted">I want to discover events, buy tickets, and connect with communities.</p>
                  </button>

                  <button
                    onClick={() => setRole('organizer')}
                    className={`p-6 rounded-2xl border-2 text-left transition-all ${
                      role === 'organizer' 
                      ? 'border-nexus-accent bg-nexus-accent/10' 
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${role === 'organizer' ? 'bg-nexus-accent text-white' : 'bg-white/10 text-nexus-muted'}`}>
                      <Monitor className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Architect</h3>
                    <p className="text-sm text-nexus-muted">I want to create events, manage attendees, and build experiences.</p>
                  </button>
                </div>

                <div className="flex justify-end">
                   <button 
                     onClick={handleNext}
                     disabled={!role}
                     className="flex items-center gap-2 px-8 py-3 rounded-xl bg-white text-nexus-dark font-bold hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                   >
                     Continue <ChevronRight className="w-4 h-4" />
                   </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: PREFERENCES */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <h2 className="text-3xl font-display font-bold text-white mb-2">Define Interests</h2>
                <p className="text-nexus-muted mb-8">Select the data streams you wish to subscribe to.</p>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
                   {Object.values(EventCategory).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => toggleCategory(cat)}
                        className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                          selectedCategories.includes(cat)
                          ? 'border-nexus-accent bg-nexus-accent text-white shadow-lg shadow-nexus-accent/20'
                          : 'border-white/10 bg-white/5 text-nexus-muted hover:bg-white/10 hover:text-white'
                        }`}
                      >
                         {getCategoryIcon(cat)}
                         <span className="font-medium text-sm">{cat}</span>
                      </button>
                   ))}
                </div>

                <div className="flex justify-end">
                   <button 
                     onClick={handleNext}
                     disabled={selectedCategories.length === 0 || isSubmitting}
                     className="flex items-center gap-2 px-8 py-3 rounded-xl bg-nexus-accent hover:bg-indigo-500 text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/20"
                   >
                     {isSubmitting ? 'Finalizing...' : 'Enter Nexus'} 
                     {!isSubmitting && <ChevronRight className="w-4 h-4" />}
                   </button>
                </div>
              </motion.div>
            )}
         </AnimatePresence>
       </motion.div>
    </div>
  );
};

export default Onboarding;
