import { getClients, getAllPosts } from '@/lib/supabase';
import Link from 'next/link';
import { STATUS_LABELS } from '@/types';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const [clients, posts] = await Promise.all([getClients(), getAllPosts()]);

  const pendingPosts = posts.filter((p) => p.current_status === 'Pendente');
  const approvedPosts = posts.filter((p) => p.current_status === 'Aprovado');
  const changesPosts = posts.filter((p) => p.current_status === 'Alterações');

  const stats = [
    { label: 'Clientes ativos', value: clients.length, icon: '👥', color: 'border-navy' },
    { label: 'Posts pendentes', value: pendingPosts.length, icon: '⏳', color: 'border-nude' },
    { label: 'Posts aprovados', value: approvedPosts.length, icon: '✅', color: 'border-emerald-400' },
    { label: 'Com alterações', value: changesPosts.length, icon: '🔵', color: 'border-blue-400' },
  ];

  // Group posts by client
  const postsByClient = clients.map((client) => ({
    client,
    posts: posts.filter((p) => p.client_id === client.id),
    pending: posts.filter((p) => p.client_id === client.id && p.current_status === 'Pendente').length,
  })).filter((g) => g.posts.length > 0);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-navy text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-nude">Visão geral do mês de maio/junho 2026</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map((stat) => (
          <div key={stat.label} className={`card border-l-4 ${stat.color}`}>
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-3xl font-bold text-navy">{stat.value}</div>
            <div className="text-nude text-sm mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="flex gap-4 mb-10">
        <Link href="/admin/clients/new" className="btn-primary">
          + Novo Cliente
        </Link>
        <Link href="/admin/posts/new" className="btn-secondary">
          + Novo Post
        </Link>
      </div>

      {/* Clients overview */}
      <div className="mb-8">
        <h2 className="font-serif text-navy text-xl font-bold mb-4">Clientes e Posts</h2>
        <div className="grid gap-4">
          {postsByClient.map(({ client, posts: clientPosts, pending }) => (
            <div key={client.id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-navy text-lg">{client.name}</h3>
                  <p className="text-nude text-sm">{client.niche} · {client.location}</p>
                </div>
                <div className="flex gap-2">
                  {pending > 0 && (
                    <span className="status-pending">{pending} pendente{pending > 1 ? 's' : ''}</span>
                  )}
                  <Link
                    href={`/dashboard/${client.slug}`}
                    className="text-xs text-gold hover:underline font-medium"
                    target="_blank"
                  >
                    Ver painel →
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {clientPosts.slice(0, 8).map((post) => {
                  const statusInfo = STATUS_LABELS[post.current_status] || STATUS_LABELS['Pendente'];
                  return (
                    <div key={post.id} className="bg-cream rounded-lg p-3 border border-nude/20">
                      <div className="text-xs text-nude mb-1">
                        {new Date(post.publish_date + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                      </div>
                      <div className="text-xs font-medium text-offblack truncate mb-2">{post.title}</div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        post.current_status === 'Aprovado' ? 'bg-emerald-50 text-emerald-700' :
                        post.current_status === 'Alterações' ? 'bg-blue-50 text-blue-700' :
                        post.current_status === 'Reprovado' ? 'bg-red-50 text-red-700' :
                        'bg-nude/20 text-nude'
                      }`}>
                        {statusInfo.emoji} {post.current_status}
                      </span>
                    </div>
                  );
                })}
              </div>

              {clientPosts.length > 8 && (
                <p className="text-nude text-xs mt-2">+{clientPosts.length - 8} posts</p>
              )}
            </div>
          ))}

          {postsByClient.length === 0 && (
            <div className="card text-center py-12">
              <p className="text-nude text-lg mb-4">Nenhum post criado ainda.</p>
              <Link href="/admin/posts/new" className="btn-primary">
                Criar primeiro post
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
