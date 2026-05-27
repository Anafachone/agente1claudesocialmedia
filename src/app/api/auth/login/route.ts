import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { signToken, COOKIE_NAME } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json({ error: 'Usuário e senha são obrigatórios.' }, { status: 400 });
    }

    // Check if it's the admin
    const adminUsername = process.env.ADMIN_USERNAME || 'ana';
    const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH || '';

    if (username === adminUsername) {
      let isValid = false;

      if (adminPasswordHash) {
        isValid = await bcrypt.compare(password, adminPasswordHash);
      } else {
        // Fallback for first setup — compare plain text (remove in production)
        isValid = password === (process.env.ADMIN_PASSWORD_PLAIN || 'afm2026');
      }

      if (!isValid) {
        return NextResponse.json({ error: 'Usuário ou senha incorretos.' }, { status: 401 });
      }

      const token = await signToken({ id: 'admin', role: 'admin', name: 'Ana Fachone' });

      const response = NextResponse.json({ role: 'admin', name: 'Ana Fachone' });
      response.cookies.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
      });

      return response;
    }

    // Check if it's a client
    const { data: client, error } = await supabaseAdmin()
      .from('clients')
      .select('*')
      .eq('slug', username)
      .single();

    if (error || !client) {
      return NextResponse.json({ error: 'Usuário ou senha incorretos.' }, { status: 401 });
    }

    const isValid = await bcrypt.compare(password, client.password_hash);
    if (!isValid) {
      return NextResponse.json({ error: 'Usuário ou senha incorretos.' }, { status: 401 });
    }

    const token = await signToken({
      id: client.id,
      role: 'client',
      name: client.name,
      slug: client.slug,
    });

    const response = NextResponse.json({
      role: 'client',
      name: client.name,
      slug: client.slug,
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 });
  }
}
