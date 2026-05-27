import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSession } from '@/lib/auth';
import { supabaseAdmin, getClients } from '@/lib/supabase';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }
  const clients = await getClients();
  return NextResponse.json(clients);
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { name, slug, password, welcome_message, niche, location, growth_focus, accent_color, notion_database_id } = body;

    if (!name || !slug || !password) {
      return NextResponse.json({ error: 'Nome, slug e senha são obrigatórios.' }, { status: 400 });
    }

    const password_hash = await bcrypt.hash(password, 12);

    const { data, error } = await supabaseAdmin()
      .from('clients')
      .insert({ name, slug, password_hash, welcome_message, niche, location, growth_focus, accent_color, notion_database_id })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ error: 'Esse usuário já existe. Escolha outro.' }, { status: 409 });
      }
      throw error;
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Erro ao criar cliente.' }, { status: 500 });
  }
}
