import { createClient } from '@supabase/supabase-js';

// TODO: Generate types from Supabase schema using: npx supabase gen types typescript --local > types/supabase.ts
type Database = any;

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://kxmnlhazkwtoeogahyro.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_VdJv_-12PpiFkX4CvnISVg_RUGxxQAs';

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});

export default supabase;
