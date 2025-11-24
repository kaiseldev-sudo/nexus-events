import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bell, Shield, Moon, Globe, Mail, Lock, Trash2, Save, Check } from 'lucide-react';
import { User as UserType } from '../types';
import { supabase } from '../services/supabaseService';

interface SettingsProps {
  user: UserType;
  onUserUpdate: (user: UserType) => void;
}

const Settings: React.FC<SettingsProps> = ({ user, onUserUpdate }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: false,
      events: true,
      updates: true,
    },
    privacy: {
      profileVisibility: 'public' as 'public' | 'private' | 'friends',
      showEmail: false,
      showActivity: true,
    },
    appearance: {
      theme: 'dark' as 'dark' | 'light' | 'auto',
      language: 'en' as 'en' | 'es' | 'fr' | 'de',
    },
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
            settings: settings,
          }
        });
      }

      // Update local user state
      const updatedUser: UserType = {
        ...user,
      };
      onUserUpdate(updatedUser);
      
      // Show success message
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleNotification = (key: keyof typeof settings.notifications) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      }
    }));
  };

  const togglePrivacy = (key: keyof typeof settings.privacy) => {
    if (key === 'profileVisibility') {
      const options: ('public' | 'private' | 'friends')[] = ['public', 'private', 'friends'];
      const currentIndex = options.indexOf(settings.privacy.profileVisibility);
      const nextIndex = (currentIndex + 1) % options.length;
      setSettings(prev => ({
        ...prev,
        privacy: {
          ...prev.privacy,
          [key]: options[nextIndex],
        }
      }));
    } else {
      setSettings(prev => ({
        ...prev,
        privacy: {
          ...prev.privacy,
          [key]: !prev.privacy[key],
        }
      }));
    }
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
          <h1 className="text-4xl font-display font-bold text-white">Settings</h1>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-nexus-accent hover:bg-indigo-500 text-white font-medium transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Notifications Section */}
        <div className="bg-nexus-card border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-nexus-accent/20 flex items-center justify-center">
                <Bell className="w-5 h-5 text-nexus-accent" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">Notifications</h2>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <SettingToggle
              label="Email Notifications"
              description="Receive notifications via email"
              icon={<Mail className="w-4 h-4" />}
              enabled={settings.notifications.email}
              onToggle={() => toggleNotification('email')}
            />
            <SettingToggle
              label="Push Notifications"
              description="Receive browser push notifications"
              icon={<Bell className="w-4 h-4" />}
              enabled={settings.notifications.push}
              onToggle={() => toggleNotification('push')}
            />
            <SettingToggle
              label="Event Updates"
              description="Get notified about events you're interested in"
              icon={<Bell className="w-4 h-4" />}
              enabled={settings.notifications.events}
              onToggle={() => toggleNotification('events')}
            />
            <SettingToggle
              label="Platform Updates"
              description="Receive updates about new features"
              icon={<Bell className="w-4 h-4" />}
              enabled={settings.notifications.updates}
              onToggle={() => toggleNotification('updates')}
            />
          </div>
        </div>

        {/* Privacy Section */}
        <div className="bg-nexus-card border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-600/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-purple-400" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">Privacy</h2>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-nexus-muted" />
                <div>
                  <p className="text-white font-medium">Profile Visibility</p>
                  <p className="text-sm text-nexus-muted">Who can see your profile</p>
                </div>
              </div>
              <button
                onClick={() => togglePrivacy('profileVisibility')}
                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white font-medium capitalize transition-colors border border-white/10"
              >
                {settings.privacy.profileVisibility}
              </button>
            </div>
            <SettingToggle
              label="Show Email"
              description="Display your email on your profile"
              icon={<Mail className="w-4 h-4" />}
              enabled={settings.privacy.showEmail}
              onToggle={() => togglePrivacy('showEmail')}
            />
            <SettingToggle
              label="Show Activity"
              description="Display your event activity"
              icon={<Bell className="w-4 h-4" />}
              enabled={settings.privacy.showActivity}
              onToggle={() => togglePrivacy('showActivity')}
            />
          </div>
        </div>

        {/* Appearance Section */}
        <div className="bg-nexus-card border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-600/20 flex items-center justify-center">
                <Moon className="w-5 h-5 text-indigo-400" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">Appearance</h2>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3">
                <Moon className="w-5 h-5 text-nexus-muted" />
                <div>
                  <p className="text-white font-medium">Theme</p>
                  <p className="text-sm text-nexus-muted">Choose your preferred theme</p>
                </div>
              </div>
              <select
                value={settings.appearance.theme}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  appearance: { ...prev.appearance, theme: e.target.value as 'dark' | 'light' | 'auto' }
                }))}
                className="px-4 py-2 rounded-lg bg-nexus-dark border border-white/10 text-white font-medium focus:outline-none focus:ring-2 focus:ring-nexus-accent"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
                <option value="auto">Auto</option>
              </select>
            </div>
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-nexus-muted" />
                <div>
                  <p className="text-white font-medium">Language</p>
                  <p className="text-sm text-nexus-muted">Select your preferred language</p>
                </div>
              </div>
              <select
                value={settings.appearance.language}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  appearance: { ...prev.appearance, language: e.target.value as 'en' | 'es' | 'fr' | 'de' }
                }))}
                className="px-4 py-2 rounded-lg bg-nexus-dark border border-white/10 text-white font-medium focus:outline-none focus:ring-2 focus:ring-nexus-accent"
              >
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
              </select>
            </div>
          </div>
        </div>

        {/* Account Section */}
        <div className="bg-nexus-card border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-600/20 flex items-center justify-center">
                <Lock className="w-5 h-5 text-red-400" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">Account</h2>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <button className="w-full flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-colors group">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-nexus-muted group-hover:text-white transition-colors" />
                <div>
                  <p className="text-white font-medium">Change Password</p>
                  <p className="text-sm text-nexus-muted">Update your account password</p>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-nexus-muted group-hover:text-white rotate-180 transition-colors" />
            </button>
            <button className="w-full flex items-center justify-between p-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-left transition-colors group">
              <div className="flex items-center gap-3">
                <Trash2 className="w-5 h-5 text-red-400 group-hover:text-red-300 transition-colors" />
                <div>
                  <p className="text-red-400 font-medium group-hover:text-red-300">Delete Account</p>
                  <p className="text-sm text-red-400/70">Permanently delete your account</p>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-red-400/70 group-hover:text-red-300 rotate-180 transition-colors" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

interface SettingToggleProps {
  label: string;
  description: string;
  icon: React.ReactNode;
  enabled: boolean;
  onToggle: () => void;
}

const SettingToggle: React.FC<SettingToggleProps> = ({ label, description, icon, enabled, onToggle }) => {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
      <div className="flex items-center gap-3">
        <div className="text-nexus-muted">{icon}</div>
        <div>
          <p className="text-white font-medium">{label}</p>
          <p className="text-sm text-nexus-muted">{description}</p>
        </div>
      </div>
      <button
        onClick={onToggle}
        className={`relative w-12 h-6 rounded-full transition-colors ${
          enabled ? 'bg-nexus-accent' : 'bg-white/10'
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
};

export default Settings;

