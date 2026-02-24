import { supabase, Hook } from '../lib/supabase';

export interface CreateHookData {
  title: string;
  content: string;
  category: string;
  tags: string[];
}

export interface UpdateHookData extends CreateHookData {
  id: string;
}

const checkSupabase = () => {
  if (!supabase) {
    throw new Error('Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }
};

// Create new hook
export const createHook = async (data: CreateHookData): Promise<Hook> => {
  checkSupabase();
  const { data: hook, error } = await supabase!
    .from('hooks')
    .insert([data])
    .select()
    .single();

  if (error) {
    console.error('Error creating hook:', error);
    throw new Error('Failed to create hook');
  }

  return hook;
};

// Get all hooks
export const getAllHooks = async (): Promise<Hook[]> => {
  checkSupabase();
  const { data, error } = await supabase!
    .from('hooks')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching hooks:', error);
    throw new Error('Failed to fetch hooks');
  }

  return data || [];
};

// Search hooks
export const searchHooks = async (query: string): Promise<Hook[]> => {
  checkSupabase();
  const { data, error } = await supabase!
    .from('hooks')
    .select('*')
    .or(`title.ilike.%${query}%,content.ilike.%${query}%`)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error searching hooks:', error);
    throw new Error('Failed to search hooks');
  }

  return data || [];
};

// Filter by category
export const getHooksByCategory = async (category: string): Promise<Hook[]> => {
  checkSupabase();
  const { data, error } = await supabase!
    .from('hooks')
    .select('*')
    .eq('category', category)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error filtering hooks:', error);
    throw new Error('Failed to filter hooks');
  }

  return data || [];
};

// Update hook
export const updateHook = async (data: UpdateHookData): Promise<Hook> => {
  checkSupabase();
  const { id, ...updateData } = data;
  
  const { data: hook, error } = await supabase!
    .from('hooks')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating hook:', error);
    throw new Error('Failed to update hook');
  }

  return hook;
};

// Delete hook
export const deleteHook = async (id: string): Promise<void> => {
  checkSupabase();
  const { error } = await supabase!
    .from('hooks')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting hook:', error);
    throw new Error('Failed to delete hook');
  }
};
