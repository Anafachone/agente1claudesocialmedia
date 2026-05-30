import CheckinCard from '@/components/admin/afm/CheckinCard';
import BrainDump from '@/components/admin/afm/BrainDump';
import PriorityList from '@/components/admin/afm/PriorityList';
import PendingPostsPanel from '@/components/admin/afm/PendingPostsPanel';
import PomodoroTimer from '@/components/admin/afm/PomodoroTimer';

export const dynamic = 'force-dynamic';

async function getData() {
  try {
    const { getTodayCheckin, getAllPosts } = await import('@/lib/supabase');
    const [checkin, posts] = await Promise.all([
      getTodayCheckin().catch(() => null),
      getAllPosts().catch(() => []),
    ]);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pendingPosts = (posts as any[])
      .filter((p: any) => p.current_status === 'Pendente')
      .sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .slice(0, 5);
    return { checkin, pendingPosts };
  } catch {
    return { checkin: null, pendingPosts: [] };
  }
}

export default async function AfmFoco() {
  const { checkin, pendingPosts } = await getData();

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="font-serif text-navy text-3xl font-bold mb-2">🧠 AFM Foco</h1>
        <p className="text-nude">Olá, Ana. Como você está hoje?</p>
      </div>

      {/* Check-in diário */}
      <CheckinCard initialCheckin={checkin} />

      {/* Conteúdo principal */}
      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        {/* Esquerda: Brain Dump */}
        <BrainDump />

        {/* Direita: Prioridades + Timer + Posts */}
        <div className="flex flex-col gap-6">
          <PriorityList />
          <PomodoroTimer />
          <PendingPostsPanel posts={pendingPosts} />
        </div>
      </div>
    </div>
  );
}
