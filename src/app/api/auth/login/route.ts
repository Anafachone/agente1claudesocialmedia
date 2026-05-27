import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';

const SECRET_KEY = process.env.JWT_SECRET || 'afm-default-secret-2026-producao';
const JWT_SECRET = new TextEncoder().encode(SECRET_KEY);
const COOKIE_NAME = 'afm-session';

async function signToken(payload: object): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json({ error: 'Usuário e senha são obrigatórios.' }, { status: 400 });
    }

    // Admin login
    const adminUsername = process.env.ADMIN_USERNAME || 'ana';
    const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH || '';
    const adminPasswordPlain = process.env.ADMIN_PASSWORD_PLAIN || 'afm2026';

    if (username.toLowerCase() === adminUsername.toLowerCase()) {
      let isValid = false;

      if (adminPasswordHash && adminPasswordHash.startsWith('$2')) {
        isValid = await bcrypt.compare(password, adminPasswordHash);
      } else {
        isValid = password === adminPasswordPlain;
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
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });

      return response;
    }

    // Client login — dynamic import to avoid module-level Supabase issues
    const { createClient } = await import('@supabase/supabase-js');
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: 'Usuário ou senha incorretos.' }, { status: 401 });
    }

    const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

    const { data: client, error } = await supabase
      .from('clients')
      .select('*')
      .eq('slug', username.toLowerCase())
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
    return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 });
  }
}
