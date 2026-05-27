'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Post, Approval, SessionUser } from '@/types';

interface Props {
  post: Post;
  clientSlug: string;
  session: SessionUser;
  latestApproval?: Approval;
  approvalHistory: Approval[];
}

const BUTTONS = [
  {
    status: 'Aprovado' as const,
    label: 'Aprovar',
    emoji: '✅',
    bg: 'bg-emerald-500 hover:bg-emerald-600',
    border: 'border-emerald-500',
    text: 'text-emerald-700',
    lightBg: 'bg-emerald-50',
  },
  {
    status: 'Alterações' as const,
    label: 'Sugerir Alterações',
    emoji: '🔵',
    bg: 'bg-blue-500 hover:bg-blue-600',
    border: 'border-blue-500',
    text: 'text-blue-700',
    lightBg: 'bg-blue-50',
  },
  {
    status: 'Reprovado' as const,
    label: 'Reprovar',
    emoji: '❌',
    bg: 'bg-red-500 hover:bg-red-600',
    border: 'border-red-500',
    text: 'text-red-700',
    lightBg: 'bg-red-50',
  },
];

export default function ApprovalSection({ post, clientSlug, session, latestApproval, approvalHistory }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<'Aprovado' | 'Alterações' | 'Reprovado' | null>(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isClient = session.role === 'client';
  const requiresComment = selected === 'Alterações' || selected === 'Reprovado';

  async function handleSubmit() {
    if (!selected) return;
    if (requiresComment && !comment.trim()) {
      setError('Por favor, explique o motivo das alterações ou reprovação.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post_id: post.id, status: selected, comment: comment.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Erro ao registrar aprovação.');
        return;
      }

      setSuccess(
        selected === 'Aprovado'
          ? '✅ Ótimo! Post aprovado com sucesso.'
          : selected === 'Alterações'
          ? '🔵 Alterações registradas. Vamos ajustar!'
          : '❌ Post reprovado. Vamos refazer!'
      );

      setTimeout(() => router.push(`/dashboard/${clientSlug}`), 2000);
    } catch {
      setError('Erro ao conectar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {/* Approval form */}
      {isClient && !success && (
        <div className="card mb-6">
          <h2 className="font-serif text-navy text-lg font-bold mb-2">Sua decisão</h2>
          <p className="text-nude text-sm mb-5">
            {post.current_status !== 'Pendente'
              ? 'Você já avaliou este post. Pode reavaliar se quiser.'
              : 'Revise o conteúdo ao lado e escolha uma das opções abaixo.'}
          </p>

          {/* 3 buttons */}
          <div className="flex flex-col gap-3 mb-5">
            {BUTTONS.map((btn) => (
              <button
                key={btn.status}
                type="button"
                onClick={() => setSelected(btn.status)}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 font-semibold text-sm transition-all ${
                  selected === btn.status
                    ? `${btn.border} ${btn.lightBg} ${btn.text}`
                    : 'border-nude/30 bg-white text-offblack hover:border-nude/60'
                }`}
              >
                <span className="text-xl">{btn.emoji}</span>
                <span>{btn.label}</span>
                {selected === btn.status && <span className="ml-auto">✓</span>}
              </button>
            ))}
          </div>

          {/* Comment field */}
          {selected && (
            <div className="mb-4">
              <label className="label">
                Comentário
                {requiresComment
                  ? ' *'
                  : ' (opcional)'}
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="input min-h-[100px] resize-none"
                placeholder={
                  selected === 'Aprovado'
                    ? 'Deixe um elogio ou observação (opcional)...'
                    : selected === 'Alterações'
                    ? 'Descreva o que precisa ser ajustado...'
                    : 'Explique o motivo da reprovação...'
                }
                required={requiresComment}
              />
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {selected && (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className={`w-full py-3.5 rounded-xl font-semibold text-white transition-all disabled:opacity-60 ${
                BUTTONS.find(b => b.status === selected)?.bg || 'bg-gold'
              }`}
            >
              {loading ? 'Registrando...' : `Confirmar: ${BUTTONS.find(b => b.status === selected)?.label}`}
            </button>
          )}
        </div>
      )}

      {/* Success message */}
      {success && (
        <div className="card mb-6 text-center py-8">
          <div className="text-4xl mb-3">{selected === 'Aprovado' ? '✅' : selected === 'Alterações' ? '🔵' : '❌'}</div>
          <p className="font-semibold text-navy text-lg mb-1">{success}</p>
          <p className="text-nude text-sm">Redirecionando para o calendário...</p>
        </div>
      )}

      {/* Admin: post management link */}
      {session.role === 'admin' && post.notion_page_id && (
        <div className="card mb-6">
          <p className="text-sm font-medium text-navy mb-2">Editar no Notion</p>
          <a
            href={`https://www.notion.so/${post.notion_page_id.replace(/-/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold hover:underline text-sm"
          >
            Abrir página no Notion →
          </a>
        </div>
      )}

      {/* Approval history */}
      {approvalHistory.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-navy text-sm mb-4">
            Histórico de aprovações ({approvalHistory.length})
          </h3>
          <div className="flex flex-col gap-3">
            {approvalHistory.map((approval) => {
              const badge =
                approval.status === 'Aprovado' ? 'status-approved' :
                approval.status === 'Alterações' ? 'status-changes' :
                'status-rejected';

              return (
                <div key={approval.id} className="border-l-2 border-nude/30 pl-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={badge}>{approval.status}</span>
                    <span className="text-nude text-xs">
                      {new Date(approval.created_at).toLocaleDateString('pt-BR', {
                        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
                      })}
                    </span>
                  </div>
                  {approval.comment && (
                    <p className="text-sm text-offblack/80 italic">"{approval.comment}"</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {isClient && approvalHistory.length === 0 && !success && (
        <div className="card text-center py-8 text-nude text-sm">
          Nenhuma avaliação registrada ainda.
        </div>
      )}
    </div>
  );
}
