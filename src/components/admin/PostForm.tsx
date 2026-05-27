'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Client, FORMAT_OPTIONS, PLATFORM_OPTIONS, PILLAR_OPTIONS, FUNNEL_OPTIONS } from '@/types';

interface Props {
  clients: Client[];
}

export default function PostForm({ clients }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');

  const [form, setForm] = useState({
    client_id: '',
    title: '',
    caption: '',
    format: 'Feed' as typeof FORMAT_OPTIONS[number],
    platform: 'Instagram' as typeof PLATFORM_OPTIONS[number],
    pillar: 'Educação' as typeof PILLAR_OPTIONS[number],
    funnel_stage: 'Topo' as typeof FUNNEL_OPTIONS[number],
    publish_date: '',
    image_url: '',
    reference_link: '',
    notion_page_id: '',
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Erro ao criar post.');
        return;
      }

      router.push('/admin');
    } catch {
      setError('Erro ao conectar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSyncNotion() {
    if (!form.client_id) {
      setSyncMsg('Selecione um cliente primeiro.');
      return;
    }
    setSyncing(true);
    setSyncMsg('');
    try {
      const res = await fetch('/api/notion/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: form.client_id }),
      });
      const data = await res.json();
      setSyncMsg(`Sincronizado! ${data.synced} posts importados do Notion.`);
    } catch {
      setSyncMsg('Erro ao sincronizar com Notion.');
    } finally {
      setSyncing(false);
    }
  }

  const selectClass = "input cursor-pointer";

  return (
    <div className="max-w-2xl">
      {/* Sync button */}
      <div className="card mb-6 flex items-center justify-between">
        <div>
          <p className="font-medium text-navy text-sm">Importar do Notion</p>
          <p className="text-nude text-xs mt-0.5">Sincroniza os posts do database do Notion para o cliente selecionado.</p>
        </div>
        <div className="flex items-center gap-3">
          {syncMsg && <p className={`text-xs ${syncMsg.includes('Erro') ? 'text-red-600' : 'text-emerald-600'}`}>{syncMsg}</p>}
          <button
            type="button"
            onClick={handleSyncNotion}
            disabled={syncing}
            className="btn-secondary text-sm px-4 py-2"
          >
            {syncing ? '⏳ Sincronizando...' : '🔄 Sync Notion'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6">
        {/* Client */}
        <div>
          <label className="label">Cliente *</label>
          <select name="client_id" value={form.client_id} onChange={handleChange} className={selectClass} required>
            <option value="">Selecione o cliente...</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Title */}
        <div>
          <label className="label">Título do post *</label>
          <input name="title" value={form.title} onChange={handleChange} className="input" placeholder="Ex: 5 sinais de que seu negócio precisa de uma gestão de redes" required />
        </div>

        {/* Caption */}
        <div>
          <label className="label">Legenda</label>
          <textarea name="caption" value={form.caption} onChange={handleChange} className="input min-h-[120px] resize-none" placeholder="Escreva a legenda completa do post..." />
        </div>

        {/* Format + Platform */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Formato *</label>
            <select name="format" value={form.format} onChange={handleChange} className={selectClass} required>
              {FORMAT_OPTIONS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Plataforma *</label>
            <select name="platform" value={form.platform} onChange={handleChange} className={selectClass} required>
              {PLATFORM_OPTIONS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>

        {/* Pillar + Funnel */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Pilar *</label>
            <select name="pillar" value={form.pillar} onChange={handleChange} className={selectClass} required>
              {PILLAR_OPTIONS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Funil *</label>
            <select name="funnel_stage" value={form.funnel_stage} onChange={handleChange} className={selectClass} required>
              {FUNNEL_OPTIONS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
        </div>

        {/* Publish date */}
        <div>
          <label className="label">Data para postar *</label>
          <input name="publish_date" type="date" value={form.publish_date} onChange={handleChange} className="input" required />
        </div>

        {/* Image URL */}
        <div>
          <label className="label">URL da imagem / capa</label>
          <input name="image_url" value={form.image_url} onChange={handleChange} className="input" placeholder="https://..." />
        </div>

        {/* Reference link */}
        <div>
          <label className="label">Link de referência</label>
          <input name="reference_link" value={form.reference_link} onChange={handleChange} className="input" placeholder="https://..." />
        </div>

        {/* Notion page ID */}
        <div>
          <label className="label">
            ID da página no Notion
            <span className="text-nude font-normal ml-1 text-xs">— para sincronização bidirecional</span>
          </label>
          <input name="notion_page_id" value={form.notion_page_id} onChange={handleChange} className="input" placeholder="Ex: 1a2b3c4d..." />
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">{error}</div>}

        <div className="flex gap-4 pt-2">
          <button type="submit" disabled={loading} className="btn-primary disabled:opacity-60">
            {loading ? 'Criando...' : 'Criar post'}
          </button>
          <button type="button" onClick={() => router.back()} className="btn-secondary">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
