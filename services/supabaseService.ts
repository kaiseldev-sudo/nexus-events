import { createClient } from '@supabase/supabase-js';

// Get Supabase credentials from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials are missing. Please check your .env file.');
}

// Create and export the Supabase client
// Note: For HashRouter, we don't set redirectTo in client config
// Instead, we pass it in the signInWithOtp options
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true, // This is important for hash routing
  },
});

// Export types for better TypeScript support
export type { User as SupabaseUser } from '@supabase/supabase-js';

