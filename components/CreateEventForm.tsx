import React, { useState, useRef } from 'react';
import { Event, EventCategory } from '../types';
import { generateEventDescription, suggestEventTags, TagSuggestion } from '../services/geminiService';
import { motion, AnimatePresence } from 'framer-motion';
import { Wand2, Loader2, Calendar, MapPin, Type, Image as ImageIcon, Tag, Plus, X, User, Clock, Upload, RefreshCw, Users, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface CreateEventFormProps {
  onEventCreated: (event: Event) => void;
}

const CreateEventForm: React.FC<CreateEventFormProps> = ({ onEventCreated }) => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [loadingAI, setLoadingAI] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [suggestedTags, setSuggestedTags] = useState<TagSuggestion[]>([]);
  const [tagInput, setTagInput] = useState('');
  
  const [formData, setFormData] = useState<{
    title: string;
    organizer: string;
    date: string;
    time: string;
    duration: string;
    registrationDeadline: string;
    location: string;
    category: EventCategory;
    description: string;
    imageUrl: string;
    price: number;
    capacity: number;
    status: 'active' | 'draft' | 'archived';
    vibe: string;
    tags: string[];
  }>({
    title: '',
    organizer: '',
    date: '',
    time: '',
    duration: '',
    registrationDeadline: '',
    location: '',
    category: EventCategory.TECH,
    description: '',
    imageUrl: '',
    price: 0,
    capacity: 0,
    status: 'active',
    vibe: 'Futuristic and energetic',
    tags: []
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    // Client-side validation for numeric inputs
    if ((name === 'price' || name === 'capacity') && value !== '') {
        const numValue = parseFloat(value);
        if (numValue < 0) return; // Prevent negative numbers
    }

    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerateDescription = async () => {
    if (!formData.title || !formData.date) {
      alert("Please enter at least a title and date to generate a description.");
      return;
    }

    setLoadingAI(true);
    try {
      const description = await generateEventDescription({
        title: formData.title,
        date: formData.date,
        location: formData.location || 'TBD',
        category: formData.category,
        vibe: formData.vibe
      });
      
      setFormData(prev => ({ ...prev, description }));
      
      // Generate tags based on the new description
      const tags = await suggestEventTags(description);
      // Filter out tags that are already selected
      const newSuggestions = tags.filter(item => !formData.tags.includes(item.tag));
      setSuggestedTags(newSuggestions);

    } catch (error) {
      console.error(error);
      alert("Failed to generate description. Please check your API key.");
    } finally {
      setLoadingAI(false);
    }
  };

  const addTag = (tag: string) => {
    const formattedTag = tag.trim();
    if (formattedTag && !formData.tags.includes(formattedTag)) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, formattedTag] }));
      setSuggestedTags(prev => prev.filter(t => t.tag !== formattedTag));
    }
    setTagInput('');
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tagToRemove) }));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag(tagInput);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setUploadProgress(1); // Start at 1% immediately to trigger progress bar UI instead of spinner

      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 95) return prev;
          return prev + 5;
        });
      }, 100);

      // Simulate upload delay/processing
      setTimeout(() => {
        clearInterval(interval);
        setUploadProgress(100);
        
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
          setIsUploading(false);
          setUploadProgress(0);
        };
        reader.readAsDataURL(file);
      }, 1500);
    }
  };

  const handleRandomImage = () => {
    setIsUploading(true);
    setUploadProgress(0); // Explicitly 0 to trigger spinner
    setTimeout(() => {
        setFormData(prev => ({ 
            ...prev, 
            imageUrl: `https://picsum.photos/800/600?random=${Date.now()}` 
        }));
        setIsUploading(false);
    }, 500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation for location
    if (!formData.location.trim()) {
      alert("Location is required.");
      return;
    }

    // Final safety check for negative values
    if (Number(formData.price) < 0) {
        alert("Price cannot be negative.");
        return;
    }

    // Validation for capacity
    if (Number(formData.capacity) < 0) {
        alert("Capacity must be a positive number (or 0 for unlimited).");
        return;
    }

    const newEvent: Event = {
      id: Date.now().toString(),
      ...formData,
      duration: formData.duration || 'TBD',
      imageUrl: formData.imageUrl || `https://picsum.photos/800/600?random=${Date.now()}`,
      attendees: 0,
      organizer: formData.organizer || 'Local Organizer',
      price: Number(formData.price),
      capacity: Number(formData.capacity),
      registrationDeadline: formData.registrationDeadline || formData.date, // Default to event date if empty
      status: formData.status
    };
    onEventCreated(newEvent);
    navigate('/explore');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto px-4 py-12"
    >
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-display font-bold text-white">Create New Event</h1>
        <p className="text-nexus-muted">Use our AI tools to launch your event in seconds.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-nexus-card border border-white/5 rounded-2xl p-6 md:p-8 shadow-2xl space-y-6">
        
        {/* Basic Info Group */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Type className="w-4 h-4 text-nexus-accent" /> Basic Details
          </h3>
          
          <div>
            <label className="block text-sm text-nexus-muted mb-1">Event Title</label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Neon Horizon Gala"
              className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 text-white focus:ring-1 focus:ring-nexus-accent outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-nexus-muted mb-1">Organizer Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nexus-muted" />
                <input
                  type="text"
                  name="organizer"
                  required
                  value={formData.organizer}
                  onChange={handleChange}
                  placeholder="e.g. Cyber Corp"
                  className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 pl-9 text-white focus:ring-1 focus:ring-nexus-accent outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-nexus-muted mb-1">Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 text-white focus:ring-1 focus:ring-nexus-accent outline-none"
              >
                {Object.values(EventCategory).map(cat => (
                  <option key={cat} value={cat} className="bg-nexus-dark">{cat}</option>
                ))}
              </select>
            </div>
             <div>
              <label className="block text-sm text-nexus-muted mb-1">Status</label>
              <div className="relative">
                <Activity className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nexus-muted" />
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 pl-9 text-white focus:ring-1 focus:ring-nexus-accent outline-none"
                >
                  <option value="active" className="bg-nexus-dark">Active</option>
                  <option value="draft" className="bg-nexus-dark">Draft</option>
                  <option value="archived" className="bg-nexus-dark">Archived</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Date & Location Group */}
        <div className="space-y-4 pt-4 border-t border-white/5">
           <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-nexus-accent" /> Date & Time
          </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-nexus-muted mb-1">Date</label>
              <input
                type="date"
                name="date"
                required
                value={formData.date}
                onChange={handleChange}
                className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 text-white focus:ring-1 focus:ring-nexus-accent outline-none [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-sm text-nexus-muted mb-1">Time</label>
              <input
                type="time"
                name="time"
                required
                value={formData.time}
                onChange={handleChange}
                className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 text-white focus:ring-1 focus:ring-nexus-accent outline-none [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-sm text-nexus-muted mb-1">Duration</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nexus-muted" />
                <input
                  type="text"
                  name="duration"
                  required
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="e.g. 2 hours"
                  className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 pl-9 text-white focus:ring-1 focus:ring-nexus-accent outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-nexus-muted mb-1">Registration Deadline</label>
              <input
                type="date"
                name="registrationDeadline"
                required
                value={formData.registrationDeadline}
                onChange={handleChange}
                className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 text-white focus:ring-1 focus:ring-nexus-accent outline-none [color-scheme:dark]"
              />
            </div>
          </div>
           <div>
              <label className="block text-sm text-nexus-muted mb-1">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nexus-muted" />
                <input
                  type="text"
                  name="location"
                  required
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. 123 Future Blvd, Tech City"
                  className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 pl-9 text-white focus:ring-1 focus:ring-nexus-accent outline-none"
                />
              </div>
            </div>
        </div>

        {/* AI Description Generation */}
        <div className="space-y-4 pt-4 border-t border-white/5">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Wand2 className="w-4 h-4 text-nexus-accent" /> Description & Tags
                </h3>
                <button
                    type="button"
                    onClick={handleGenerateDescription}
                    disabled={loadingAI}
                    className="text-xs bg-gradient-to-r from-nexus-accent to-purple-600 text-white px-3 py-1.5 rounded-full flex items-center gap-1 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {loadingAI ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                    {loadingAI ? 'Generating...' : 'Auto-Generate with AI'}
                </button>
            </div>
            
            <div>
                <label className="block text-sm text-nexus-muted mb-1">Desired Vibe (for AI)</label>
                <input
                  type="text"
                  name="vibe"
                  value={formData.vibe}
                  onChange={handleChange}
                  placeholder="e.g. Professional, Cyberpunk, Relaxed"
                  className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-2 text-sm text-white mb-2 focus:ring-1 focus:ring-nexus-accent outline-none"
                />
            </div>

            <textarea
                name="description"
                rows={5}
                required
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your event..."
                className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 text-white focus:ring-1 focus:ring-nexus-accent outline-none resize-none"
            />

            {/* Tags Section */}
            <div className="mt-4">
              <label className="block text-sm text-nexus-muted mb-2">Tags</label>
              
              <div className="flex flex-wrap items-center gap-2 mb-3 bg-nexus-dark/30 p-2 rounded-lg border border-white/5 min-h-[50px]">
                {formData.tags.map(tag => (
                  <span key={tag} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-nexus-accent text-white shadow-sm shadow-nexus-accent/20 animate-in fade-in zoom-in duration-200">
                    #{tag}
                    <button type="button" onClick={() => removeTag(tag)} className="ml-1.5 hover:text-red-200">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                
                <input 
                  type="text" 
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagInputKeyDown}
                  placeholder={formData.tags.length === 0 ? "Type tag & enter..." : "Add tag..."}
                  className="bg-transparent text-sm text-white outline-none placeholder:text-nexus-muted/50 min-w-[100px] flex-grow"
                />
              </div>

              {/* Suggested Tags Area */}
              <AnimatePresence>
                {suggestedTags.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center gap-2 mb-2">
                       <Wand2 className="w-3 h-3 text-nexus-accent" />
                       <span className="text-xs text-nexus-muted font-medium">AI Suggestions (with Confidence Score):</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {suggestedTags.map((suggestion, i) => (
                         <motion.button
                            key={suggestion.tag}
                            type="button"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                            onClick={() => addTag(suggestion.tag)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-white/5 border border-white/10 text-nexus-muted hover:text-white hover:border-nexus-accent/50 hover:bg-nexus-accent/10 transition-all cursor-pointer group"
                         >
                            <Plus className="w-3 h-3" />
                            <span>{suggestion.tag}</span>
                            <span className={`ml-1 text-[9px] px-1 rounded-sm ${suggestion.confidence > 85 ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-nexus-muted'}`}>
                                {suggestion.confidence}%
                            </span>
                         </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
        </div>

        {/* Media & Price/Capacity */}
        <div className="space-y-4 pt-4 border-t border-white/5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm text-nexus-muted mb-1">Cover Image</label>
                    {/* Hidden File Input */}
                    <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileSelect}
                    />
                    
                    {!formData.imageUrl ? (
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploading}
                                className="flex-1 h-32 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center text-nexus-muted hover:border-nexus-accent/50 hover:text-nexus-accent hover:bg-white/5 transition-all group disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden"
                            >
                                {isUploading && uploadProgress > 0 ? (
                                    <div className="w-full max-w-[120px] flex flex-col items-center gap-2 relative z-10">
                                        <div className="w-full h-1 bg-nexus-dark rounded-full overflow-hidden">
                                            <motion.div 
                                                className="h-full bg-nexus-accent"
                                                initial={{ width: 0 }}
                                                animate={{ width: `${uploadProgress}%` }}
                                            />
                                        </div>
                                        <span className="text-xs font-mono text-nexus-accent">{Math.round(uploadProgress)}%</span>
                                    </div>
                                ) : isUploading ? (
                                     <Loader2 className="w-6 h-6 animate-spin mb-2" />
                                ) : (
                                    <>
                                        <Upload className="w-6 h-6 mb-2 group-hover:scale-110 transition-transform" />
                                        <span className="text-xs font-medium">Upload Image</span>
                                    </>
                                )}
                            </button>
                            
                            <button
                                type="button"
                                onClick={handleRandomImage}
                                disabled={isUploading}
                                className="w-12 h-32 border border-white/10 rounded-xl flex flex-col items-center justify-center text-nexus-muted hover:border-nexus-accent/50 hover:text-white hover:bg-white/5 transition-all"
                                title="Generate Random Image"
                            >
                               <RefreshCw className={`w-4 h-4 ${isUploading && uploadProgress === 0 ? 'animate-spin' : ''}`} />
                            </button>
                        </div>
                    ) : (
                         <div className="relative h-32 rounded-xl overflow-hidden group border border-white/10">
                            <img src={formData.imageUrl} alt="Cover" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-sm">
                                 <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-2 rounded-full bg-white/10 hover:bg-nexus-accent text-white transition-colors"
                                    title="Change Image"
                                 >
                                    <Upload className="w-4 h-4" />
                                 </button>
                                  <button
                                    type="button"
                                    onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
                                    className="p-2 rounded-full bg-white/10 hover:bg-red-500 text-white transition-colors"
                                     title="Remove Image"
                                 >
                                    <X className="w-4 h-4" />
                                 </button>
                            </div>
                        </div>
                    )}
                </div>
                 
                 <div className="space-y-4">
                    <div>
                        <label className="block text-sm text-nexus-muted mb-1">Price ($)</label>
                        <input
                            type="number"
                            name="price"
                            min="0"
                            step="0.01"
                            value={formData.price}
                            onChange={handleChange}
                            onKeyDown={(e) => {
                                if (['-', 'e', 'E'].includes(e.key)) {
                                    e.preventDefault();
                                }
                            }}
                            className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 text-white focus:ring-1 focus:ring-nexus-accent outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-nexus-muted mb-1">Capacity</label>
                        <div className="relative">
                            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nexus-muted" />
                            <input
                                type="number"
                                name="capacity"
                                min="0"
                                value={formData.capacity}
                                onChange={handleChange}
                                placeholder="0 for unlimited"
                                onKeyDown={(e) => {
                                    if (['-', 'e', 'E'].includes(e.key)) {
                                        e.preventDefault();
                                    }
                                }}
                                className="w-full bg-nexus-dark/50 border border-white/10 rounded-lg p-3 pl-9 text-white focus:ring-1 focus:ring-nexus-accent outline-none"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div className="pt-6">
            <button
                type="submit"
                className="w-full bg-nexus-accent hover:bg-indigo-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-500/20 transition-all transform hover:scale-[1.01] active:scale-[0.99]"
            >
                Launch Event
            </button>
        </div>
      </form>
    </motion.div>
  );
};

export default CreateEventForm;