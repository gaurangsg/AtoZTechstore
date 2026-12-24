import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const missingVariables = [
  !url && 'VITE_SUPABASE_URL',
  !publishableKey && 'VITE_SUPABASE_PUBLISHABLE_KEY'
].filter(Boolean);

if (missingVariables.length > 0) {
  console.error(
    `Supabase client not initialized. Missing required environment variable(s): ${missingVariables.join(', ')}.`
  );
}

export const supabase = missingVariables.length === 0
  ? createClient(url, publishableKey)
  : null;

export function isSupabaseConfigured() {
  return Boolean(supabase);
}
