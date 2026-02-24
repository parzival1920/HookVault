import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL;
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;

// In this environment, we might not have the keys yet if the user hasn't set them.
// We'll handle this gracefully in the UI.
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// TypeScript types
export interface Hook {
  id: string;
  created_at: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  updated_at: string;
}
