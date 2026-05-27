import { getClients } from '@/lib/supabase';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function ClientsPage() {
  const clients = await getClients();

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-navy text-3xl font-bold mb-1">Clientes</h1>
          <p className="text-nude">{clients.length} cliente{clients.length !== 1 ? 's' : ''} cadastrado{clients.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/admin/clients/new" className="btn-primary">
          + Novo Cliente
        </Link>
      </div>

      {clients.length === 0 ? (
        <div className="card text-center py-16">
          <div className="text-5xl mb-4">👥</div>
          <h2 className="font-serif text-navy text-xl mb-2">Nenhum cliente ainda</h2>
          <p className="text-nude mb-6">Cadastre seu primeiro cliente para começar.</p>
          <Link href="/admin/clients/new" className="btn-primary">
            Cadastrar cliente
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {clients.map((client) => (
            <div key={client.id} className="card flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: client.accent_color || '#B89B5E' }}
                >
                  {client.name[0].toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-navy">{client.name}</h3>
                  <p className="text-nude text-sm">
                    {client.niche}{client.location ? ` · ${client.location}` : ''} · @{client.slug}
                  </p>
                  {client.growth_focus && (
                    <p className="text-xs text-nude/70 mt-0.5">Foco: {client.growth_focus}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href={`/dashboard/${client.slug}`}
                  className="text-xs text-gold hover:underline font-medium"
                  target="_blank"
                >
                  Ver painel →
                </Link>
                <Link
                  href={`/admin/clients/${client.id}`}
                  className="btn-secondary text-sm px-4 py-2"
                >
                  Editar
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
