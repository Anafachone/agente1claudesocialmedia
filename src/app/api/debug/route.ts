import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    env: {
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ ok' : '❌ FALTANDO',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ ok' : '❌ FALTANDO',
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅ ok' : '❌ FALTANDO',
      ADMIN_USERNAME: process.env.ADMIN_USERNAME || '(padrao: ana)',
      ADMIN_PASSWORD_PLAIN: process.env.ADMIN_PASSWORD_PLAIN ? '✅ ok' : '❌ FALTANDO',
      JWT_SECRET: process.env.JWT_SECRET ? '✅ ok' : '❌ FALTANDO',
      NOTION_API_TOKEN: process.env.NOTION_API_TOKEN ? '✅ ok' : '❌ FALTANDO',
      RESEND_API_KEY: process.env.RESEND_API_KEY ? '✅ ok' : '❌ FALTANDO',
      NODE_ENV: process.env.NODE_ENV,
    },
  });
}
