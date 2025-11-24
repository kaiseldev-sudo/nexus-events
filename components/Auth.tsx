import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Mail, User, ArrowRight, Loader2, Zap, AlertCircle, CheckCircle2 } from 'lucide-react';
import { User as UserType } from '../types';
import { supabase } from '../services/supabaseService';

interface AuthProps {
  onLogin: (user: UserType) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [email, setEmail] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  });

  // Check for auth callback (when user clicks magic link)
  useEffect(() => {
    const checkAuthCallback = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // User is authenticated, convert to app User type
        const appUser: UserType = {
          id: session.user.id,
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
          email: session.user.email || '',
          avatar: session.user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.email}`,
          onboardingCompleted: session.user.user_metadata?.onboardingCompleted || false,
        };
        onLogin(appUser);
      }
    };

    checkAuthCallback();
  }, [onLogin]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
        // Basic Validation
        if (!formData.email.includes('@')) {
            throw new Error("Invalid neural link address (email).");
        }

        // Send magic link via Supabase
        const redirectUrl = `${window.location.origin}/#/auth/callback`;
        const { error: signInError } = await supabase.auth.signInWithOtp({
          email: formData.email,
          options: {
            emailRedirectTo: redirectUrl,
            data: {
              name: !isLogin ? formData.name : undefined,
            }
          }
        });

        if (signInError) {
          throw new Error(signInError.message || "Failed to send magic link.");
        }

        // Success - show email sent message
        setEmailSent(true);
        setEmail(formData.email);
        
    } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError("Authentication Protocol Failed.");
        }
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-nexus-accent/10 blur-[120px] rounded-full pointer-events-none animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full pointer-events-none animate-pulse-slow" />

        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md relative z-10"
        >
            <div className="bg-nexus-card border border-white/10 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl">
                {/* Header */}
                <div className="p-8 pb-0 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-nexus-accent to-purple-600 mb-6 shadow-lg shadow-indigo-500/30">
                        <Zap className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-display font-bold text-white mb-2">
                        {isLogin ? 'Welcome Back' : 'Join Nexus'}
                    </h1>
                    <p className="text-nexus-muted">
                        {isLogin ? 'Enter your credentials to access the grid.' : 'Initialize your digital identity.'}
                    </p>
                </div>

                {/* Form */}
                <div className="p-8">
                    {emailSent ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center space-y-6"
                        >
                            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500/20 border-2 border-green-500/30 mb-4">
                                <CheckCircle2 className="w-10 h-10 text-green-500" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-display font-bold text-white mb-2">Check Your Email</h3>
                                <p className="text-nexus-muted mb-4">
                                    We've sent a magic link to <span className="text-nexus-accent font-medium">{email}</span>
                                </p>
                                <p className="text-sm text-nexus-muted/80">
                                    Click the link in the email to complete your {isLogin ? 'login' : 'signup'}.
                                </p>
                            </div>
                            <button
                                onClick={() => {
                                    setEmailSent(false);
                                    setEmail('');
                                    setFormData({ name: '', email: '' });
                                }}
                                className="text-sm text-nexus-accent hover:text-white transition-colors"
                            >
                                Use a different email
                            </button>
                        </motion.div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <AnimatePresence mode="popLayout">
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-red-400 text-sm"
                                    >
                                        <AlertCircle className="w-4 h-4" />
                                        {error}
                                    </motion.div>
                                )}

                                {!isLogin && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        key="name-field"
                                    >
                                        <label className="block text-xs font-medium text-nexus-muted mb-1 ml-1 uppercase tracking-wider">Display Name</label>
                                        <div className="relative group">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-nexus-muted group-focus-within:text-nexus-accent transition-colors" />
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                required={!isLogin}
                                                placeholder="e.g. Cyber Punk"
                                                className="w-full bg-nexus-dark/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-nexus-muted/50 focus:ring-1 focus:ring-nexus-accent focus:border-nexus-accent/50 outline-none transition-all"
                                            />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div>
                                <label className="block text-xs font-medium text-nexus-muted mb-1 ml-1 uppercase tracking-wider">Neural Link (Email)</label>
                                <div className="relative group">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-nexus-muted group-focus-within:text-nexus-accent transition-colors" />
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        placeholder="commander@nexus.io"
                                        className="w-full bg-nexus-dark/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-nexus-muted/50 focus:ring-1 focus:ring-nexus-accent focus:border-nexus-accent/50 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-4 rounded-xl bg-nexus-accent hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-500/20 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        <span>Sending Magic Link...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>{isLogin ? 'Send Magic Link' : 'Create Identity'}</span>
                                        <ArrowRight className="w-5 h-5" />
                                    </>
                                )}
                            </button>
                        </form>
                    )}
                </div>

                {/* Footer Toggle */}
                {!emailSent && (
                    <div className="p-6 bg-white/5 border-t border-white/5 text-center">
                        <button
                            onClick={() => {
                                setIsLogin(!isLogin);
                                setError('');
                                setFormData({ name: '', email: '' });
                            }}
                            className="text-sm text-nexus-muted hover:text-white transition-colors"
                        >
                            {isLogin ? "Don't have an identity yet?" : "Already have access?"}{" "}
                            <span className="text-nexus-accent font-bold hover:underline ml-1">
                                {isLogin ? "Sign Up" : "Log In"}
                            </span>
                        </button>
                    </div>
                )}
            </div>
        </motion.div>
    </div>
  );
};

export default Auth;