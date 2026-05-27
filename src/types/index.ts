export interface Client {
  id: string;
  name: string;
  slug: string;
  welcome_message?: string;
  niche?: string;
  location?: string;
  growth_focus?: string;
  accent_color: string;
  notion_database_id?: string;
  created_at: string;
}

export interface Post {
  id: string;
  client_id: string;
  title: string;
  caption?: string;
  format: 'Feed' | 'Reels' | 'Carrossel' | 'Story' | 'Vídeo';
  platform: 'Instagram' | 'Facebook' | 'TikTok' | 'LinkedIn';
  pillar: 'Educação' | 'Autoridade' | 'Conversão' | 'Conexão';
  funnel_stage: 'Topo' | 'Meio' | 'Fundo';
  publish_date: string;
  image_url?: string;
  reference_link?: string;
  notion_page_id?: string;
  current_status: 'Pendente' | 'Aprovado' | 'Alterações' | 'Reprovado';
  created_at: string;
  client?: Client;
}

export interface Approval {
  id: string;
  post_id: string;
  client_id: string;
  status: 'Aprovado' | 'Alterações' | 'Reprovado';
  comment?: string;
  created_at: string;
  post?: Post;
  client?: Client;
}

export type UserRole = 'admin' | 'client';

export interface SessionUser {
  id: string;
  role: UserRole;
  name: string;
  slug?: string; // only for clients
}

export const FORMAT_OPTIONS = ['Feed', 'Reels', 'Carrossel', 'Story', 'Vídeo'] as const;
export const PLATFORM_OPTIONS = ['Instagram', 'Facebook', 'TikTok', 'LinkedIn'] as const;
export const PILLAR_OPTIONS = ['Educação', 'Autoridade', 'Conversão', 'Conexão'] as const;
export const FUNNEL_OPTIONS = ['Topo', 'Meio', 'Fundo'] as const;

export const PILLAR_COLORS: Record<string, string> = {
  'Educação': 'bg-blue-50 text-blue-700 border-blue-200',
  'Autoridade': 'bg-purple-50 text-purple-700 border-purple-200',
  'Conversão': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Conexão': 'bg-rose-50 text-rose-700 border-rose-200',
};

export const STATUS_LABELS: Record<string, { label: string; color: string; emoji: string }> = {
  'Pendente': { label: 'Pendente', color: 'status-pending', emoji: '⏳' },
  'Aprovado': { label: 'Aprovado', color: 'status-approved', emoji: '✅' },
  'Alterações': { label: 'Sugeriu Alterações', color: 'status-changes', emoji: '🔵' },
  'Reprovado': { label: 'Reprovado', color: 'status-rejected', emoji: '❌' },
};
