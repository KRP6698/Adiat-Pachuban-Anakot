
const { SUPABASE_URL, SUPABASE_ANON_KEY } = window.env || {};
export const sb = supabase.createClient(SUPABASE_URL || 'https://YOUR_PROJECT.supabase.co', SUPABASE_ANON_KEY || 'YOUR_ANON_PUBLIC_KEY');
export async function currentUser(){ const { data:{ user } } = await sb.auth.getUser(); return user || null; }
