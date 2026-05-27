'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Client } from '@/types';

interface Props {
  client?: Client;
  mode: 'create' | 'edit';
}

export default function ClientForm({ client, mode }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    name: client?.name || '',
    slug: client?.slug || '',
    password: '',
    welcome_message: client?.welcome_message || '',
    niche: client?.niche || '',
    location: client?.location || '',
    growth_focus: client?.growth_focus || '',
    accent_color: client?.accent_color || '#B89B5E',
    notion_database_id: client?.notion_database_id || '',
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    // Auto-generate slug from name
    if (name === 'name' && mode === 'create') {
      const slug = value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
      setForm((prev) => ({ ...prev, name: value, slug }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const url = mode === 'create' ? '/api/admin/clients' : `/api/admin/clients/${client?.id}`;
      const method = mode === 'create' ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Erro ao salvar cliente.');
        return;
      }

      if (mode === 'create') {
        router.push('/admin/clients');
      } else {
        setSuccess('Cliente atualizado com sucesso!');
      }
    } catch {
      setError('Erro ao conectar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!client || !confirm(`Tem certeza que quer deletar "${client.name}"? Isso vai apagar todos os posts do cliente.`)) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/clients/${client.id}`, { method: 'DELETE' });
      if (res.ok) router.push('/admin/clients');
      else setError('Erro ao deletar cliente.');
    } catch {
      setError('Erro ao conectar.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl">
      <div className="grid gap-6">
        {/* Name + Slug */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Nome do cliente *</label>
            <input name="name" value={form.name} onChange={handleChange} className="input" placeholder="Ex: Clínica Bella Vita" required />
          </div>
          <div>
            <label className="label">
              Usuário (login) *
              <span className="text-nude font-normal ml-1 text-xs">— gerado automaticamente</span>
            </label>
            <input name="slug" value={form.slug} onChange={handleChange} className="input" placeholder="clinica-bella-vita" required pattern="[a-z0-9-]+" />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="label">
            Senha {mode === 'edit' && <span className="text-nude font-normal">(deixe em branco para não alterar)</span>}
            {mode === 'create' && ' *'}
          </label>
          <input
            name="password"
            type="text"
            value={form.password}
            onChange={handleChange}
            className="input"
            placeholder="Ex: bella2026"
            required={mode === 'create'}
          />
          <p className="text-nude text-xs mt-1">Use algo fácil de lembrar — você vai passar pro cliente.</p>
        </div>

        {/* Niche + Location */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Nicho</label>
            <input name="niche" value={form.niche} onChange={handleChange} className="input" placeholder="Ex: Clínica de Estética" />
          </div>
          <div>
            <label className="label">Localização</label>
            <input name="location" value={form.location} onChange={handleChange} className="input" placeholder="Ex: Cuiabá-MT" />
          </div>
        </div>

        {/* Growth focus */}
        <div>
          <label className="label">Foco de crescimento</label>
          <input name="growth_focus" value={form.growth_focus} onChange={handleChange} className="input" placeholder="Ex: Aumentar agendamentos de procedimentos estéticos" />
        </div>

        {/* Welcome message */}
        <div>
          <label className="label">Mensagem de boas-vindas personalizada</label>
          <textarea
            name="welcome_message"
            value={form.welcome_message}
            onChange={handleChange}
            className="input min-h-[100px] resize-none"
            placeholder="Ex: Olá! Aqui estão seus conteúdos de junho criados especialmente para a Clínica Bella Vita. Revise com calma e use os botões para aprovar ou sugerir ajustes. 💛"
          />
        </div>

        {/* Notion Database ID */}
        <div>
          <label className="label">
            ID do Database Notion
            <span className="text-nude font-normal ml-1 text-xs">— para sincronização</span>
          </label>
          <input name="notion_database_id" value={form.notion_database_id} onChange={handleChange} className="input" placeholder="Ex: ae59f138b2d345ee9cc1f6bdf05aa6ec" />
          <p className="text-nude text-xs mt-1">Encontre esse ID na URL do seu database no Notion.</p>
        </div>

        {/* Accent color */}
        <div>
          <label className="label">Cor de destaque</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              name="accent_color"
              value={form.accent_color}
              onChange={handleChange}
              className="w-12 h-10 rounded cursor-pointer border border-nude/40"
            />
            <input
              name="accent_color"
              value={form.accent_color}
              onChange={handleChange}
              className="input"
              placeholder="#B89B5E"
              pattern="#[0-9a-fA-F]{6}"
            />
          </div>
        </div>

        {/* Errors / success */}
        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">{error}</div>}
        {success && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-4 py-3 rounded-lg">{success}</div>}

        {/* Actions */}
        <div className="flex items-center gap-4 pt-2">
          <button type="submit" disabled={loading} className="btn-primary disabled:opacity-60">
            {loading ? 'Salvando...' : mode === 'create' ? 'Cadastrar cliente' : 'Salvar alterações'}
          </button>
          <button type="button" onClick={() => router.back()} className="btn-secondary">
            Cancelar
          </button>
          {mode === 'edit' && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="ml-auto text-red-500 hover:text-red-700 text-sm font-medium transition-colors"
            >
              Deletar cliente
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
