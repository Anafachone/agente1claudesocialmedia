-- ============================================================
-- AFM — Schema do Banco de Dados (Supabase)
-- Execute este SQL no Supabase: SQL Editor → New query → Cole e clique em Run
-- ============================================================

-- Tabela de clientes
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  welcome_message TEXT,
  niche TEXT,
  location TEXT,
  growth_focus TEXT,
  accent_color TEXT DEFAULT '#B89B5E',
  notion_database_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de posts
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  caption TEXT,
  format TEXT CHECK (format IN ('Feed', 'Reels', 'Carrossel', 'Story', 'Vídeo')),
  platform TEXT CHECK (platform IN ('Instagram', 'Facebook', 'TikTok', 'LinkedIn')),
  pillar TEXT CHECK (pillar IN ('Educação', 'Autoridade', 'Conversão', 'Conexão')),
  funnel_stage TEXT CHECK (funnel_stage IN ('Topo', 'Meio', 'Fundo')),
  publish_date DATE NOT NULL,
  image_url TEXT,
  reference_link TEXT,
  notion_page_id TEXT,
  current_status TEXT DEFAULT 'Pendente' CHECK (current_status IN ('Pendente', 'Aprovado', 'Alterações', 'Reprovado')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de aprovações (histórico)
CREATE TABLE IF NOT EXISTS approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('Aprovado', 'Alterações', 'Reprovado')),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_posts_client_id ON posts(client_id);
CREATE INDEX IF NOT EXISTS idx_posts_publish_date ON posts(publish_date);
CREATE INDEX IF NOT EXISTS idx_approvals_post_id ON approvals(post_id);
CREATE INDEX IF NOT EXISTS idx_approvals_client_id ON approvals(client_id);

-- Row Level Security (desabilitado — acesso controlado via service role key no backend)
ALTER TABLE clients DISABLE ROW LEVEL SECURITY;
ALTER TABLE posts DISABLE ROW LEVEL SECURITY;
ALTER TABLE approvals DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- AFM Foco — Tabela de check-ins diários (TDAH + TB)
-- Execute separadamente se o banco já existir
-- ============================================================

CREATE TABLE IF NOT EXISTS afm_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  checkin_date DATE NOT NULL DEFAULT CURRENT_DATE,
  energy_level INTEGER CHECK (energy_level BETWEEN 1 AND 5),
  mood_level INTEGER CHECK (mood_level BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (checkin_date)
);

ALTER TABLE afm_checkins DISABLE ROW LEVEL SECURITY;
