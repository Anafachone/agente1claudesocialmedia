import { getClients } from '@/lib/supabase';
import PostForm from '@/components/admin/PostForm';

export const dynamic = 'force-dynamic';

export default async function NewPostPage() {
  const clients = await getClients();

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-navy text-3xl font-bold mb-2">Novo Post</h1>
        <p className="text-nude">Crie um post para o calendário editorial de um cliente.</p>
      </div>
      <PostForm clients={clients} />
    </div>
  );
}
