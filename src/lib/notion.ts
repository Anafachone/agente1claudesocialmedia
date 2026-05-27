import { Client } from '@notionhq/client';

const notion = new Client({
  auth: process.env.NOTION_API_TOKEN,
});

export const DEFAULT_DATABASE_ID = process.env.NOTION_DEFAULT_DATABASE_ID || 'ae59f138b2d345ee9cc1f6bdf05aa6ec';

// Map Notion page to Post format
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapNotionPageToPost(page: any) {
  const props = page.properties;

  const getTextProp = (prop: any): string => {
    if (!prop) return '';
    if (prop.type === 'title') return prop.title?.[0]?.plain_text || '';
    if (prop.type === 'rich_text') return prop.rich_text?.[0]?.plain_text || '';
    return '';
  };

  const getSelectProp = (prop: any): string => {
    return prop?.select?.name || '';
  };

  const getDateProp = (prop: any): string => {
    return prop?.date?.start || '';
  };

  const getUrlProp = (prop: any): string => {
    return prop?.url || '';
  };

  return {
    notion_page_id: page.id,
    title: getTextProp(props['Título'] || props['Title'] || props['Nome']),
    caption: getTextProp(props['Legenda'] || props['Caption']),
    format: getSelectProp(props['Formato'] || props['Format']),
    platform: getSelectProp(props['Plataforma'] || props['Platform']),
    pillar: getSelectProp(props['Pilar'] || props['Pillar']),
    funnel_stage: getSelectProp(props['Funil'] || props['Funnel']),
    publish_date: getDateProp(props['Data para postar'] || props['Data'] || props['Date']),
    reference_link: getUrlProp(props['Link de Referência'] || props['Reference']),
    current_status: getSelectProp(props['Status Aprovação'] || props['Status']) || 'Pendente',
    image_url: page.cover?.external?.url || page.cover?.file?.url || '',
  };
}

export async function getNotionPosts(databaseId: string = DEFAULT_DATABASE_ID) {
  try {
    const response = await notion.databases.query({
      database_id: databaseId,
      sorts: [{ property: 'Data para postar', direction: 'ascending' }],
    });
    return response.results.map(mapNotionPageToPost);
  } catch (error) {
    console.error('Notion sync error:', error);
    return [];
  }
}

export async function updateNotionPageStatus(
  pageId: string,
  status: string,
  comment?: string
) {
  try {
    const statusMap: Record<string, string> = {
      'Aprovado': '✅ Aprovado',
      'Alterações': '🔵 Alterações Solicitadas',
      'Reprovado': '❌ Reprovado',
    };

    const properties: Record<string, any> = {
      'Status Aprovação': {
        select: { name: statusMap[status] || status },
      },
    };

    if (comment) {
      properties['Comentário do Cliente'] = {
        rich_text: [{ text: { content: comment } }],
      };
    }

    await notion.pages.update({ page_id: pageId, properties });
    return true;
  } catch (error) {
    console.error('Failed to update Notion page:', error);
    return false;
  }
}

export async function createNotionCalendarEntry(
  databaseId: string = DEFAULT_DATABASE_ID,
  title: string,
  date: string,
  description: string
) {
  try {
    await notion.pages.create({
      parent: { database_id: databaseId },
      properties: {
        'Título': { title: [{ text: { content: title } }] },
        'Data para postar': { date: { start: date } },
        'Legenda': { rich_text: [{ text: { content: description } }] },
        'Status Aprovação': { select: { name: '📣 Notificação' } },
      },
    });
    return true;
  } catch (error) {
    console.error('Failed to create Notion calendar entry:', error);
    return false;
  }
}

export { notion };
