import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 'placeholder-resend-key');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'afmarketingdigital14@gmail.com';
const FROM_EMAIL = 'AFM Aprovações <no-reply@afmarketingdigital.com.br>';

export async function sendApprovalNotification(params: {
  clientName: string;
  postTitle: string;
  status: 'Aprovado' | 'Alterações' | 'Reprovado';
  comment?: string;
  postId: string;
  clientSlug: string;
}) {
  const { clientName, postTitle, status, comment, postId, clientSlug } = params;

  const statusEmoji = {
    'Aprovado': '✅',
    'Alterações': '🔵',
    'Reprovado': '❌',
  }[status];

  const statusText = {
    'Aprovado': 'aprovou',
    'Alterações': 'solicitou alterações em',
    'Reprovado': 'reprovou',
  }[status];

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const postUrl = `${appUrl}/dashboard/${clientSlug}/post/${postId}`;

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: `${statusEmoji} ${clientName} ${statusText} "${postTitle}"`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #F6F1EC; padding: 24px; border-radius: 12px;">
          <div style="background: #253142; padding: 24px; border-radius: 8px; text-align: center; margin-bottom: 24px;">
            <h1 style="color: #B89B5E; font-size: 20px; margin: 0; font-family: Georgia, serif;">AFM — Nova Atividade de Aprovação</h1>
          </div>

          <div style="background: white; padding: 24px; border-radius: 8px; margin-bottom: 16px;">
            <p style="color: #1D1D1B; font-size: 16px; margin: 0 0 16px;">
              <strong>${clientName}</strong> ${statusText} o post:
            </p>
            <p style="color: #253142; font-size: 18px; font-weight: bold; margin: 0 0 16px; padding: 12px; background: #F6F1EC; border-radius: 6px; border-left: 4px solid #B89B5E;">
              ${statusEmoji} ${postTitle}
            </p>
            ${comment ? `
            <div style="margin-top: 16px;">
              <p style="color: #A5948A; font-size: 12px; margin: 0 0 8px; text-transform: uppercase; letter-spacing: 1px;">Comentário do cliente:</p>
              <p style="color: #1D1D1B; margin: 0; padding: 12px; background: #f9f9f9; border-radius: 6px; font-style: italic;">"${comment}"</p>
            </div>
            ` : ''}
          </div>

          <div style="text-align: center; margin-top: 20px;">
            <a href="${postUrl}" style="background: #B89B5E; color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
              Ver Post no App →
            </a>
          </div>

          <p style="color: #A5948A; font-size: 12px; text-align: center; margin-top: 20px;">
            AFM — Ana Fachone Marketing Digital
          </p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error('Failed to send email notification:', error);
    return false;
  }
}

export { resend };
