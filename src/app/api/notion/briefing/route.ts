import { NextRequest, NextResponse } from 'next/server';
import { Client } from '@notionhq/client';

const notion = new Client({ auth: process.env.NOTION_API_TOKEN });

export async function POST(request: NextRequest) {
  try {
    const { title, summary, dbId } = await request.json();

    if (!title) {
      return NextResponse.json({ success: false, message: 'Título obrigatório.' }, { status: 400 });
    }

    // Build markdown blocks
    const lines = summary.split('\n');
    const children: object[] = [];

    for (const line of lines) {
      if (line.startsWith('### ')) {
        children.push({
          object: 'block',
          type: 'heading_3',
          heading_3: { rich_text: [{ type: 'text', text: { content: line.replace('### ', '') } }] },
        });
      } else if (line.startsWith('- **')) {
        const content = line.replace(/^- \*\*(.+?)\*\*: /, '$1: ');
        children.push({
          object: 'block',
          type: 'bulleted_list_item',
          bulleted_list_item: { rich_text: [{ type: 'text', text: { content } }] },
        });
      } else if (line.trim()) {
        children.push({
          object: 'block',
          type: 'paragraph',
          paragraph: { rich_text: [{ type: 'text', text: { content: line } }] },
        });
      }
    }

    const page = await notion.pages.create({
      parent: { type: 'page_id', page_id: process.env.NOTION_BRIEFINGS_PAGE_ID || '' },
      properties: {
        title: { title: [{ type: 'text', text: { content: title } }] },
      },
      children: children.slice(0, 100) as Parameters<typeof notion.pages.create>[0]['children'],
    });

    // Optionally add row to database
    if (dbId) {
      const [nome, segmento, data] = [
        title.replace(/^Briefing — /, '').replace(/ \(.*\)$/, ''),
        '',
        new Date().toISOString().split('T')[0],
      ];
      await notion.pages.create({
        parent: { type: 'database_id', database_id: dbId },
        properties: {
          Nome: { title: [{ type: 'text', text: { content: nome } }] },
          Segmento: { rich_text: [{ type: 'text', text: { content: segmento } }] },
          Data: { date: { start: data } },
          Status: { select: { name: 'Novo' } },
        },
      }).catch(() => null); // database row is best-effort
    }

    const url = 'url' in page ? (page as { url: string }).url : '';
    return NextResponse.json({ success: true, message: 'Página criada com sucesso!', url });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro desconhecido';
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
