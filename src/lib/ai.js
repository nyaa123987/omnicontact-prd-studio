import { supabase } from './supabaseClient';

/**
 * Frontend half of AI generation. Invokes the `generate-prd` Supabase Edge
 * Function (see supabase/functions/generate-prd/index.ts), which holds the
 * actual Gemini API call and your API key.
 */
export async function generatePRD({ notes, vertical, channel }) {
  const { data, error } = await supabase.functions.invoke('generate-prd', {
    body: { notes, vertical, channel }
  });

  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data.markdown;
}

/**
 * The "pessimistic QA engineer" pass — a separate model call that critiques
 * an existing draft and returns a markdown section of 5 edge cases to append.
 * See supabase/functions/generate-edge-cases/index.ts.
 */
export async function generateEdgeCases({ draftMarkdown }) {
  const { data, error } = await supabase.functions.invoke('generate-edge-cases', {
    body: { draftMarkdown }
  });

  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data.markdown;
}