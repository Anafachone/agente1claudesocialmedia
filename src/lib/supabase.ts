import { createClient, SupabaseClient } from '@supabase/supabase-js';

function getUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || '';
}

function getAnonKey() {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
}

function getServiceKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || getAnonKey() || '';
}

// Lazy singleton
let _adminClient: SupabaseClient | null = null;

export function supabaseAdmin(): SupabaseClient {
  if (!_adminClient) {
    const url = getUrl();
    const key = getServiceKey();
    if (!url || !key) {
      throw new Error('Supabase env vars not set. Check NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.');
    }
    _adminClient = createClient(url, key, { auth: { persistSession: false } });
  }
  return _adminClient;
}

export async function getClients() {
  const { data, error } = await supabaseAdmin().from('clients').select('*').order('name');
  if (error) throw error;
  return data ?? [];
}

export async function getClientBySlug(slug: string) {
  const { data, error } = await supabaseAdmin().from('clients').select('*').eq('slug', slug).single();
  if (error) throw error;
  return data;
}

export async function getClientById(id: string) {
  const { data, error } = await supabaseAdmin().from('clients').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function getPostsByClient(clientId: string) {
  const { data, error } = await supabaseAdmin()
    .from('posts')
    .select('*, client:clients(*)')
    .eq('client_id', clientId)
    .order('publish_date');
  if (error) throw error;
  return data ?? [];
}

export async function getPostById(id: string) {
  const { data, error } = await supabaseAdmin()
    .from('posts')
    .select('*, client:clients(*)')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function getApprovalsByPost(postId: string) {
  const { data, error } = await supabaseAdmin()
    .from('approvals')
    .select('*, client:clients(*)')
    .eq('post_id', postId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getApprovalsByClient(clientId: string, month?: string) {
  let query = supabaseAdmin()
    .from('approvals')
    .select('*, post:posts(*), client:clients(*)')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false });

  if (month) {
    query = query.gte('created_at', `${month}-01`).lte('created_at', `${month}-31`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getAllPosts() {
  const { data, error } = await supabaseAdmin()
    .from('posts')
    .select('*, client:clients(*)')
    .order('publish_date');
  if (error) throw error;
  return data ?? [];
}

export async function getTodayCheckin() {
  const today = new Date().toISOString().split('T')[0];
  const { data } = await supabaseAdmin()
    .from('afm_checkins')
    .select('*')
    .eq('checkin_date', today)
    .maybeSingle();
  return data ?? null;
}
