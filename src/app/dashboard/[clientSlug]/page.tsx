import { notFound, redirect } from 'next/navigation';
import Image from 'next/image';
import { getClientBySlug, getPostsByClient } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import CalendarView from '@/components/dashboard/CalendarView';
import LogoutButton from '@/components/dashboard/LogoutButton';

export const dynamic = 'force-dynamic';

export default async function ClientDashboard({ params }: { params: Promise<{ clientSlug: string }> }) {
  const { clientSlug } = await params;
  const session = await getSession();

  if (!session) redirect('/login');

  const client = await getClientBySlug(clientSlug).catch(() => null);
  if (!client) notFound();

  // Only admin or the client itself can view
  if (session.role !== 'admin' && session.slug !== clientSlug) {
    redirect(`/dashboard/${session.slug}`);
  }

  const posts = await getPostsByClient(client.id);

  const totalPosts = posts.length;
  const pending = posts.filter((p) => p.current_status === 'Pendente').length;
  const approved = posts.filter((p) => p.current_status === 'Aprovado').length;

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-navy border-b border-white/10 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Image
            src="/logo-dark.png"
            alt="AFM"
            width={100}
            height={40}
            className="object-contain"
          />
          <div className="flex items-center gap-4">
            {session.role === 'admin' && (
              <a href="/admin" className="text-gold text-sm font-medium hover:text-gold-light transition-colors">
                ← Painel Admin
              </a>
            )}
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Welcome banner */}
        <div className="card-navy mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full border border-white/5 translate-x-16 -translate-y-16" />
          <div className="relative z-10">
            <p className="text-nude text-sm mb-1">Olá! 👋</p>
            <h1 className="font-serif text-cream text-3xl font-bold mb-3">
              {client.name}
            </h1>
            {client.welcome_message ? (
              <p className="text-nude/80 text-sm leading-relaxed max-w-2xl">{client.welcome_message}</p>
            ) : (
              <p className="text-nude/80 text-sm">
                Aqui estão seus conteúdos criados especialmente para você. Revise e aprove com calma. 💛
              </p>
            )}

            {/* Quick stats */}
            <div className="flex gap-6 mt-6">
              {[
                { label: 'Posts este mês', value: totalPosts },
                { label: 'Pendentes', value: pending },
                { label: 'Aprovados', value: approved },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl font-bold text-gold">{stat.value}</div>
                  <div className="text-nude text-xs">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Calendar */}
        <div className="card">
          <h2 className="font-serif text-navy text-xl font-bold mb-6">Calendário Editorial</h2>
          <CalendarView
            posts={posts}
            clientSlug={clientSlug}
            accentColor={client.accent_color || '#B89B5E'}
          />
        </div>

        {/* Posts list */}
        {posts.length > 0 && (
          <div className="mt-8">
            <h2 className="font-serif text-navy text-xl font-bold mb-4">Todos os Posts</h2>
            <div className="grid gap-3">
              {posts.map((post) => {
                const statusStyle =
                  post.current_status === 'Aprovado' ? 'status-approved' :
                  post.current_status === 'Alterações' ? 'status-changes' :
                  post.current_status === 'Reprovado' ? 'status-rejected' :
                  'status-pending';

                return (
                  <a
                    key={post.id}
                    href={`/dashboard/${clientSlug}/post/${post.id}`}
                    className="card flex items-center justify-between hover:border-gold/30 hover:shadow-gold transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      {post.image_url && (
                        <img
                          src={post.image_url}
                          alt={post.title}
                          className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                        />
                      )}
                      <div>
                        <h3 className="font-medium text-navy group-hover:text-gold transition-colors">{post.title}</h3>
                        <p className="text-nude text-xs mt-0.5">
                          {new Date(post.publish_date + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
                          {' · '}{post.format} · {post.platform}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className={statusStyle}>{post.current_status}</span>
                      <span className="text-nude group-hover:text-gold transition-colors text-sm">→</span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {posts.length === 0 && (
          <div className="card text-center py-16 mt-8">
            <div className="text-5xl mb-4">📅</div>
            <h3 className="font-serif text-navy text-xl mb-2">Nenhum conteúdo ainda</h3>
            <p className="text-nude">Os posts do mês serão adicionados em breve.</p>
          </div>
        )}
      </main>
    </div>
  );
}
