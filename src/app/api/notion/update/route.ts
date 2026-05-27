import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { updateNotionPageStatus } from '@/lib/notion';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { pageId, status, comment } = await request.json();

    if (!pageId || !status) {
      return NextResponse.json({ error: 'pageId e status são obrigatórios' }, { status: 400 });
    }

    const success = await updateNotionPageStatus(pageId, status, comment);

    return NextResponse.json({ success });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Erro ao atualizar Notion' }, { status: 500 });
  }
}
