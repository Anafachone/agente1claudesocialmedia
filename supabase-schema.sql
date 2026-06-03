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

-- Tabela de briefings de loja de produto (formulário público /briefing-loja)
CREATE TABLE IF NOT EXISTS briefings_loja (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- 01 Sobre a Marca
  nome_marca TEXT,
  nome_responsavel TEXT,
  origem_nome TEXT,
  como_nasceu TEXT,
  historia_pessoal TEXT,
  marco_importante TEXT,
  marca_como_personagem TEXT,
  valor_central TEXT,

  -- 02 Produto
  produtos_principais TEXT,
  carro_chefe TEXT,
  dificuldade_vender TEXT,
  ticket_medio TEXT,
  processo_criacao TEXT,
  diferencial_produto TEXT,
  materiais TEXT,
  lancamentos TEXT,

  -- 03 Público
  quem_e_cliente TEXT,
  faixa_etaria TEXT,
  onde_mora TEXT,
  poder_aquisitivo TEXT,
  como_descobre TEXT,
  motivacao_compra TEXT,
  o_que_elogia TEXT,
  o_que_reclama TEXT,
  persona_ideal TEXT,
  quem_nao_e TEXT,

  -- 04 Presença Digital
  redes_atuais TEXT,
  instagram_arroba TEXT,
  seguidores_ig TEXT,
  engajamento TEXT,
  quem_gerencia TEXT,
  frequencia_atual TEXT,
  melhor_conteudo TEXT,
  pior_conteudo TEXT,
  ja_fez_ads TEXT,
  orcamento_ads TEXT,
  material_visual TEXT,

  -- 05 Concorrência
  concorrentes TEXT,
  admira_neles TEXT,
  nao_quer_parecer TEXT,
  referencias_fora TEXT,
  lacuna_mercado TEXT,
  posicionamento TEXT,
  diferencial_vs_concorrentes TEXT,

  -- 06 Objetivos
  objetivo_principal TEXT,
  outros_objetivos TEXT,
  meta_seguidores TEXT,
  meta_vendas TEXT,
  prazo TEXT,
  sazonalidades TEXT,
  sonho1_ano TEXT,
  maior_medo TEXT,
  sucesso_para_voce TEXT,

  -- 07 Tom e Estética
  tres_palavras TEXT,
  tom_voz TEXT,
  escala_formal INTEGER,
  escala_visual INTEGER,
  cores_ama TEXT,
  cores_odeia TEXT,
  perfis_ref TEXT,
  nao_quer_no_conteudo TEXT,
  palavras_pode TEXT,
  palavras_nunca TEXT,

  -- 08 Experiência
  ja_trabalhou TEXT,
  o_que_funcionou TEXT,
  o_que_frustrou TEXT,
  expectativa TEXT,
  feedbacks TEXT,
  disponibilidade TEXT,
  prazo_aprovacao TEXT
);

CREATE INDEX IF NOT EXISTS idx_briefings_loja_created_at ON briefings_loja(created_at);

-- Row Level Security (desabilitado — acesso controlado via service role key no backend)
ALTER TABLE clients DISABLE ROW LEVEL SECURITY;
ALTER TABLE posts DISABLE ROW LEVEL SECURITY;
ALTER TABLE approvals DISABLE ROW LEVEL SECURITY;
ALTER TABLE briefings_loja DISABLE ROW LEVEL SECURITY;
