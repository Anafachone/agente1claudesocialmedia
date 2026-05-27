import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getNotionPosts } from '@/lib/notion';
import { supabaseAdmin, getClientBySlug, getClientById } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { clientId, databaseId } = body;

    // Get client to determine which database to sync
    let targetDatabaseId = databaseId;
    let targetClientId = clientId;

    if (clientId && !databaseId) {
      const client = await getClientById(clientId);
      targetDatabaseId = client?.notion_database_id;
    }

    if (!targetDatabaseId) {
      targetDatabaseId = process.env.NOTION_DEFAULT_DATABASE_ID || 'ae59f138b2d345ee9cc1f6bdf05aa6ec';
    }

    const notionPosts = await getNotionPosts(targetDatabaseId);

    let synced = 0;
    let errors = 0;

    for (const notionPost of notionPosts) {
      if (!notionPost.title || !notionPost.publish_date) continue;

      try {
        // Try to find existing post by notion_page_id
        const { data: existing } = await supabaseAdmin()
          .from('posts')
          .select('id')
          .eq('notion_page_id', notionPost.notion_page_id)
          .single();

        const postData = {
          title: notionPost.title,
          caption: notionPost.caption || null,
          format: notionPost.format || 'Feed',
          platform: notionPost.platform || 'Instagram',
          pillar: notionPost.pillar || 'Educação',
          funnel_stage: notionPost.funnel_stage || 'Topo',
          publish_date: notionPost.publish_date,
          image_url: notionPost.image_url || null,
          reference_link: notionPost.reference_link || null,
          notion_page_id: notionPost.notion_page_id,
          current_status: notionPost.current_status || 'Pendente',
          ...(targetClientId && { client_id: targetClientId }),
        };

        if (existing) {
          await supabaseAdmin()
            .from('posts')
            .update(postData)
            .eq('id', existing.id);
        } else if (targetClientId) {
          await supabaseAdmin()
            .from('posts')
            .insert({ ...postData, client_id: targetClientId });
        }

        synced++;
      } catch {
        errors++;
      }
    }

    return NextResponse.json({
      success: true,
      synced,
      errors,
      total: notionPosts.length,
    });
  } catch (error) {
    console.error('Notion sync error:', error);
    return NextResponse.json({ error: 'Erro na sincronização' }, { status: 500 });
  }
}
