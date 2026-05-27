import { notFound, redirect } from 'next/navigation';
import { getPostById, getApprovalsByPost, getClientBySlug } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import ApprovalSection from '@/components/dashboard/ApprovalSection';
import { PILLAR_COLORS, STATUS_LABELS } from '@/types';
import Link from 'next/link';
import Image from 'next/image';

export const dynamic = 'force-dynamic';

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ clientSlug: string; postId: string }>;
}) {
  const { clientSlug, postId } = await params;
  const session = await getSession();

  if (!session) redirect('/login');

  const [post, client] = await Promise.all([
    getPostById(postId).catch(() => null),
    getClientBySlug(clientSlug).catch(() => null),
  ]);

  if (!post || !client) notFound();

  // Auth check
  if (session.role !== 'admin' && session.slug !== clientSlug) {
    redirect(`/dashboard/${session.slug}`);
  }

  const approvals = await getApprovalsByPost(postId);
  const latestApproval = approvals[0];

  const statusInfo = STATUS_LABELS[post.current_status] || STATUS_LABELS['Pendente'];
  const pillarColor = PILLAR_COLORS[post.pillar] || 'bg-nude/20 text-nude border-nude/30';

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-navy border-b border-white/10 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href={`/dashboard/${clientSlug}`} className="flex items-center gap-2 text-gold hover:text-gold-light transition-colors text-sm font-medium">
            ← Voltar ao calendário
          </Link>
          <Image src="/logo-dark.png" alt="AFM" width={80} height={30} className="object-contain" />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Left: Post details */}
          <div>
            {/* Cover image */}
            {post.image_url && (
              <div className="rounded-xl overflow-hidden mb-6 aspect-square bg-nude/20">
                <img
                  src={post.image_url}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="card">
              {/* Status badge */}
              <div className="flex items-center justify-between mb-4">
                <span className={`status-badge ${
                  post.current_status === 'Aprovado' ? 'status-approved' :
                  post.current_status === 'Alterações' ? 'status-changes' :
                  post.current_status === 'Reprovado' ? 'status-rejected' :
                  'status-pending'
                }`}>
                  {statusInfo.emoji} {statusInfo.label}
                </span>
                <span className="text-nude text-xs">
                  {new Date(post.publish_date + 'T12:00:00').toLocaleDateString('pt-BR', {
                    weekday: 'long', day: '2-digit', month: 'long',
                  })}
                </span>
              </div>

              <h1 className="font-serif text-navy text-2xl font-bold mb-4">{post.title}</h1>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                <span className={`status-badge border ${pillarColor}`}>{post.pillar}</span>
                <span className="status-badge bg-nude/10 text-nude border border-nude/20">{post.format}</span>
                <span className="status-badge bg-nude/10 text-nude border border-nude/20">{post.platform}</span>
                <span className="status-badge bg-nude/10 text-nude border border-nude/20">Funil: {post.funnel_stage}</span>
              </div>

              {/* Caption */}
              {post.caption && (
                <div>
                  <p className="text-xs font-semibold text-nude uppercase tracking-wide mb-2">Legenda</p>
                  <div className="bg-cream rounded-lg p-4 text-sm text-offblack leading-relaxed whitespace-pre-wrap border border-nude/20">
                    {post.caption}
                  </div>
                </div>
              )}

              {/* Reference link */}
              {post.reference_link && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-nude uppercase tracking-wide mb-2">Referência</p>
                  <a
                    href={post.reference_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gold hover:underline text-sm break-all"
                  >
                    {post.reference_link}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right: Approval */}
          <div>
            <ApprovalSection
              post={post}
              clientSlug={clientSlug}
              session={session}
              latestApproval={latestApproval}
              approvalHistory={approvals}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
