import { createClient } from '@supabase/supabase-js';

function getSupabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
}

function getSupabaseAnonKey() {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';
}

export const supabase = createClient(getSupabaseUrl(), getSupabaseAnonKey());

// Server-side client with service role (for admin operations)
export const supabaseAdmin = () => {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-service-key';
  return createClient(getSupabaseUrl(), serviceKey, {
    auth: { persistSession: false },
  });
};

// ---- Database helpers ----

export async function getClients() {
  const { data, error } = await supabaseAdmin()
    .from('clients')
    .select('*')
    .order('name');
  if (error) throw error;
  return data;
}

export async function getClientBySlug(slug: string) {
  const { data, error } = await supabaseAdmin()
    .from('clients')
    .select('*')
    .eq('slug', slug)
    .single();
  if (error) throw error;
  return data;
}

export async function getClientById(id: string) {
  const { data, error } = await supabaseAdmin()
    .from('clients')
    .select('*')
    .eq('id', id)
    .single();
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
  return data;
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
  return data;
}

export async function getApprovalsByClient(clientId: string, month?: string) {
  let query = supabaseAdmin()
    .from('approvals')
    .select('*, post:posts(*), client:clients(*)')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false });

  if (month) {
    const start = `${month}-01`;
    const end = `${month}-31`;
    query = query.gte('created_at', start).lte('created_at', end);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getAllPosts() {
  const { data, error } = await supabaseAdmin()
    .from('posts')
    .select('*, client:clients(*)')
    .order('publish_date');
  if (error) throw error;
  return data;
}
