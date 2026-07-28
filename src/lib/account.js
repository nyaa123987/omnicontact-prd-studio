import { supabase } from './supabaseClient';

export async function incrementGenerationCount() {
  const { error } = await supabase.rpc('increment_total_generations');
  if (error) throw error;
}

export async function updateOwnPassword({ currentPassword, newPassword, email }) {
  // Supabase has no direct "verify current password" call, so we re-authenticate
  // with it first — if that succeeds, we know it was correct — then update.
  const { error: reauthError } = await supabase.auth.signInWithPassword({
    email,
    password: currentPassword
  });
  if (reauthError) throw new Error('Current password is incorrect.');

  const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
  if (updateError) throw updateError;
}
