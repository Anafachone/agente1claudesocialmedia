import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, getApprovalsByPost, getApprovalsByClient } from '@/lib/supabase';
import { getSession } from '@/lib/auth';
import { sendApprovalNotification } from '@/lib/resend';
import { updateNotionPageStatus, createNotionCalendarEntry } from '@/lib/notion';

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('postId');
    const clientId = searchParams.get('clientId');
    const month = searchParams.get('month') || undefined;

    if (postId) {
      const approvals = await getApprovalsByPost(postId);
      return NextResponse.json(approvals);
    }

    if (clientId) {
      // Clients can only see their own approvals
      const targetId = session.role === 'admin' ? clientId : session.id;
      const approvals = await getApprovalsByClient(targetId, month);
      return NextResponse.json(approvals);
    }

    return NextResponse.json({ error: 'postId ou clientId necessário' }, { status: 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Erro ao buscar aprovações' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'client') {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { post_id, status, comment } = await request.json();

    if (!post_id || !status) {
      return NextResponse.json({ error: 'post_id e status são obrigatórios' }, { status: 400 });
    }

    if ((status === 'Alterações' || status === 'Reprovado') && !comment?.trim()) {
      return NextResponse.json(
        { error: 'Comentário obrigatório para alterações ou reprovação' },
        { status: 400 }
      );
    }

    // Save approval
    const { data: approval, error } = await supabaseAdmin()
      .from('approvals')
      .insert({ post_id, client_id: session.id, status, comment: comment?.trim() || null })
      .select()
      .single();

    if (error) throw error;

    // Update post status
    await supabaseAdmin()
      .from('posts')
      .update({ current_status: status })
      .eq('id', post_id);

    // Get post details for notifications
    const { data: post } = await supabaseAdmin()
      .from('posts')
      .select('*, client:clients(*)')
      .eq('id', post_id)
      .single();

    // Background: update Notion + send email + create calendar entry
    if (post) {
      // Update Notion page status
      if (post.notion_page_id) {
        updateNotionPageStatus(post.notion_page_id, status, comment).catch(console.error);
      }

      // Send email notification to Ana
      sendApprovalNotification({
        clientName: session.name,
        postTitle: post.title,
        status: status as 'Aprovado' | 'Alterações' | 'Reprovado',
        comment,
        postId: post_id,
        clientSlug: post.client?.slug || '',
      }).catch(console.error);

      // Create Notion calendar notification entry
      if (post.client?.notion_database_id) {
        const today = new Date().toISOString().split('T')[0];
        const emojiMap: Record<string, string> = { 'Aprovado': '✅', 'Alterações': '🔵', 'Reprovado': '❌' };
        const statusEmoji = emojiMap[status] || '📣';
        createNotionCalendarEntry(
          post.client.notion_database_id,
          `${statusEmoji} ${session.name} — "${post.title}"`,
          today,
          `Status: ${status}${comment ? `\nComentário: ${comment}` : ''}`
        ).catch(console.error);
      }
    }

    return NextResponse.json(approval, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Erro ao registrar aprovação' }, { status: 500 });
  }
}
