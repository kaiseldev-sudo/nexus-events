import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Calendar, Briefcase, Users, Edit2, Save, X, Camera, Check } from 'lucide-react';
import { User as UserType } from '../types';
import { supabase } from '../services/supabaseService';

interface ProfileProps {
  user: UserType;
  onUserUpdate: (user: UserType) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onUserUpdate }) => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    role: user.role || 'attendee',
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Update Supabase user metadata
      const { data: { user: supabaseUser } } = await supabase.auth.getUser();
      if (supabaseUser) {
        await supabase.auth.updateUser({
          data: {
            ...supabaseUser.user_metadata,
            name: formData.name,
            role: formData.role,
          }
        });
      }

      // Update local user state
      const updatedUser: UserType = {
        ...user,
        name: formData.name,
        role: formData.role as 'organizer' | 'attendee',
      };
      onUserUpdate(updatedUser);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role || 'attendee',
    });
    setIsEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      {/* Header */}
      <div className="mb-8">
        <Link
          to="/"
          className="inline-flex items-center text-nexus-muted hover:text-nexus-accent mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-display font-bold text-white">My Profile</h1>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-nexus-accent hover:bg-indigo-500 text-white font-medium transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={handleCancel}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white font-medium transition-colors disabled:opacity-50"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-nexus-accent hover:bg-indigo-500 text-white font-medium transition-colors disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {isSaving ? 'Saving...' : 'Save'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-nexus-card border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        {/* Avatar Section */}
        <div className="relative bg-gradient-to-r from-nexus-accent/20 to-purple-600/20 p-8 border-b border-white/10">
          <div className="flex items-center gap-6">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full bg-white/5 border-4 border-white/10 overflow-hidden">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-nexus-accent/20 text-nexus-accent">
                    <User className="w-12 h-12" />
                  </div>
                )}
              </div>
              {isEditing && (
                <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-nexus-accent hover:bg-indigo-500 flex items-center justify-center border-2 border-nexus-dark transition-colors">
                  <Camera className="w-4 h-4 text-white" />
                </button>
              )}
            </div>
            <div className="flex-1">
              {isEditing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="text-3xl font-display font-bold text-white bg-transparent border-b-2 border-nexus-accent focus:outline-none mb-2"
                  placeholder="Your Name"
                />
              ) : (
                <h2 className="text-3xl font-display font-bold text-white mb-2">{user.name}</h2>
              )}
              <div className="flex items-center gap-2 text-nexus-muted">
                <Mail className="w-4 h-4" />
                <span>{user.email}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="p-8 space-y-6">
          {/* Role */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-nexus-accent/20 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-nexus-accent" />
              </div>
              <div>
                <p className="text-xs text-nexus-muted uppercase tracking-wider mb-1">Role</p>
                {isEditing ? (
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as 'organizer' | 'attendee' })}
                    className="text-white font-medium bg-nexus-dark border border-white/10 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-nexus-accent"
                  >
                    <option value="attendee">Attendee</option>
                    <option value="organizer">Organizer</option>
                  </select>
                ) : (
                  <p className="text-white font-medium capitalize">{user.role || 'Attendee'}</p>
                )}
              </div>
            </div>
          </div>

          {/* Member Since */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-600/20 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-nexus-muted uppercase tracking-wider mb-1">Member Since</p>
                <p className="text-white font-medium">
                  {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
          </div>

          {/* Preferences */}
          {user.preferences && user.preferences.length > 0 && (
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-600/20 flex items-center justify-center">
                  <Users className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <p className="text-xs text-nexus-muted uppercase tracking-wider mb-1">Interests</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {user.preferences.map((pref, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 rounded-full bg-nexus-accent/20 text-nexus-accent text-sm font-medium border border-nexus-accent/30"
                  >
                    {pref}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Stats Section */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
            <div className="text-center p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-2xl font-display font-bold text-white mb-1">0</p>
              <p className="text-xs text-nexus-muted uppercase tracking-wider">Events Created</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-2xl font-display font-bold text-white mb-1">0</p>
              <p className="text-xs text-nexus-muted uppercase tracking-wider">Events Attended</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Profile;

