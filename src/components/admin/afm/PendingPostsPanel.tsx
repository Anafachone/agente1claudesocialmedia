import Link from 'next/link';

interface Post {
  id: string;
  title: string;
  current_status: string;
  publish_date: string;
  client: { name: string; slug: string } | null;
}

interface Props {
  posts: Post[];
}

export default function PendingPostsPanel({ posts }: Props) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-navy text-base">⏳ Posts Pendentes</h2>
          <p className="text-nude text-xs mt-0.5">
            {posts.length === 0 ? 'Nenhum pendente!' : `${posts.length} aguardando aprovação`}
          </p>
        </div>
        {posts.length > 0 && (
          <span className="bg-nude/20 text-nude text-xs font-bold px-2.5 py-1 rounded-full">
            {posts.length}
          </span>
        )}
      </div>

      {posts.length === 0 ? (
        <p className="text-emerald-600 text-sm text-center py-3">✅ Tudo em dia!</p>
      ) : (
        <div className="flex flex-col gap-2">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex items-center gap-3 p-2.5 bg-cream rounded-lg border border-nude/20"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-offblack truncate">{post.title}</p>
                <p className="text-xs text-nude">
                  {post.client?.name ?? '—'} ·{' '}
                  {new Date(post.publish_date + 'T12:00:00').toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'short',
                  })}
                </p>
              </div>
              {post.client && (
                <Link
                  href={`/dashboard/${post.client.slug}`}
                  target="_blank"
                  className="text-xs text-gold hover:underline font-medium whitespace-nowrap"
                >
                  Ver →
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
