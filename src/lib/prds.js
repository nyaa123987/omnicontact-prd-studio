import { supabase } from './supabaseClient';

export async function fetchPRDs() {
  const { data, error } = await supabase
    .from('prds')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function fetchPRDById(id) {
  const { data, error } = await supabase.from('prds').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function createPRDRecord({ title, notes, vertical, channel, markdown }) {
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('prds')
    .insert({ title, notes, vertical, channel, markdown, user_id: user.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updatePRDRecord(id, updates) {
  const { data, error } = await supabase
    .from('prds')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deletePRDRecord(id) {
  const { error } = await supabase.from('prds').delete().eq('id', id);
  if (error) throw error;
}
