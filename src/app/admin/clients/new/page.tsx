import ClientForm from '@/components/admin/ClientForm';

export default function NewClientPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-navy text-3xl font-bold mb-2">Novo Cliente</h1>
        <p className="text-nude">Preencha os dados do cliente e defina o acesso ao painel.</p>
      </div>
      <ClientForm mode="create" />
    </div>
  );
}
