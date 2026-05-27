import { getClientById } from '@/lib/supabase';
import ClientForm from '@/components/admin/ClientForm';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await getClientById(id).catch(() => null);

  if (!client) notFound();

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-navy text-3xl font-bold mb-2">Editar Cliente</h1>
        <p className="text-nude">Atualize os dados de <strong>{client.name}</strong></p>
      </div>
      <ClientForm mode="edit" client={client} />
    </div>
  );
}
