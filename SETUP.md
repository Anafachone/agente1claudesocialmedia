# 🚀 Guia de Configuração — AFM Aprovações

> **Para Ana:** Este guia te leva do zero ao app funcionando online em ~40 minutos. Siga os passos em ordem.

---

## 1. Supabase (banco de dados) — ~10 min

**O que é:** Banco de dados gratuito onde ficam salvos os clientes, posts e aprovações.

**Passos:**

1. Acesse **[supabase.com](https://supabase.com)** → clique em "Start your project"
2. Faça login com o Google
3. Clique em "New project"
4. Preencha:
   - **Name:** `afm-aprovacoes`
   - **Database Password:** anote essa senha (guarda bem)
   - **Region:** `South America (São Paulo)`
5. Clique em "Create new project" — aguarde ~2 minutos
6. No menu lateral, vá em **Settings → API**
7. Copie os três valores:
   - `Project URL` → vai em `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → vai em `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role secret` → vai em `SUPABASE_SERVICE_ROLE_KEY`

**Criar o banco:**

8. No menu lateral, vá em **SQL Editor**
9. Clique em "New query"
10. Abra o arquivo `supabase-schema.sql` desta pasta, copie todo o conteúdo e cole no editor
11. Clique em **Run** — deve aparecer "Success. No rows returned"

✅ Pronto! Banco criado.

---

## 2. Notion Integration Token — ~5 min

**O que é:** Chave que permite o app ler e atualizar seus posts no Notion automaticamente.

**Passos:**

1. Acesse **[notion.so/profile/integrations](https://www.notion.so/profile/integrations)**
2. Clique em **"New integration"**
3. Preencha:
   - **Name:** `AFM Aprovações`
   - **Associated workspace:** seu workspace do Notion
4. Clique em "Submit"
5. Copie o **"Internal Integration Secret"** que começa com `secret_...`
   → vai em `NOTION_API_TOKEN`

**Conectar ao database:**

6. Abra seu database de aprovações no Notion: [link](https://www.notion.so/ae59f138b2d345ee9cc1f6bdf05aa6ec)
7. Clique nos **3 pontinhos** (⋯) no canto superior direito
8. Clique em **"Add connections"**
9. Procure e selecione **"AFM Aprovações"**
10. Confirme

✅ Pronto! Notion conectado.

---

## 3. Vercel (hospedagem) — ~15 min

**O que é:** Servidor gratuito onde o app fica online com um link permanente.

**Passos:**

1. Acesse **[vercel.com](https://vercel.com)** → "Sign Up" → "Continue with GitHub"
2. Autorize o Vercel a acessar seus repositórios
3. Clique em **"Add New → Project"**
4. Procure e selecione o repositório `agente1claudesocialmedia`
5. Na tela de configuração, **não mude nada** — clique em "Deploy"
6. O primeiro deploy vai falhar (sem as variáveis de ambiente) — tudo bem!

**Configurar variáveis de ambiente:**

7. No painel do projeto, vá em **Settings → Environment Variables**
8. Adicione cada variável abaixo (clique em "Add" para cada uma):

| Nome | Valor |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anon do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key do Supabase |
| `NOTION_API_TOKEN` | Token do Notion |
| `NOTION_DEFAULT_DATABASE_ID` | `ae59f138b2d345ee9cc1f6bdf05aa6ec` |
| `RESEND_API_KEY` | Sua chave do Resend |
| `ADMIN_USERNAME` | `ana` |
| `ADMIN_PASSWORD_PLAIN` | sua senha (ex: `afm2026`) |
| `ADMIN_EMAIL` | `afmarketingdigital14@gmail.com` |
| `JWT_SECRET` | Qualquer texto longo e aleatório (ex: `afm-jwt-secret-2026-producao-segura`) |
| `NEXT_PUBLIC_APP_URL` | URL do Vercel (você descobre depois do deploy) |

9. Após adicionar todas, vá em **Deployments** e clique em "Redeploy" no último deploy

✅ Pronto! App online.

---

## 4. Resend (email) — já tem, só copiar a chave

**O que é:** Serviço de envio de email — você já tem conta.

1. Acesse **[resend.com](https://resend.com)** → entre na sua conta
2. Vá em **API Keys**
3. Copie a chave → vai em `RESEND_API_KEY`

---

## Acessando o app

Após configurar tudo, acesse a URL do Vercel.

**Login como Ana (admin):**
- Usuário: `ana`
- Senha: a que você configurou em `ADMIN_PASSWORD_PLAIN`

**Primeiro passo:**
1. Entre como admin
2. Vá em **Clientes → Novo Cliente**
3. Cadastre seu primeiro cliente real
4. Vá em **Novo Post** e crie ou sincronize do Notion
5. Compartilhe o link e a senha com o cliente

---

## Notificações no celular

Quando um cliente aprovar/reprovar, você recebe:
1. **Email** no afmarketingdigital14@gmail.com — ativa as notificações push do Gmail no celular
2. **Notion atualizado** — se você tem o app Notion no celular e ativou notificações do database, recebe alerta direto no celular

Para ativar no Notion mobile:
- Abra o app Notion → perfil → Notificações → ative "Database updates"

---

## Suporte

Qualquer dúvida, volte ao Claude Code e me pergunte!
