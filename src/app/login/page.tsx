'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Usuário ou senha incorretos.');
        return;
      }

      if (data.role === 'admin') {
        router.push('/admin');
      } else {
        router.push(`/dashboard/${data.slug}`);
      }
    } catch {
      setError('Erro ao conectar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left side — brand panel */}
      <div className="hidden md:flex md:w-1/2 bg-navy flex-col items-center justify-center p-12 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-[-80px] right-[-80px] w-[320px] h-[320px] rounded-full border border-gold/10" />
        <div className="absolute bottom-[-60px] left-[-60px] w-[240px] h-[240px] rounded-full border border-gold/15" />
        <div className="absolute top-[40%] left-[10%] w-[160px] h-[160px] rounded-full bg-gold/5" />

        {/* Logo */}
        <div className="relative z-10 flex flex-col items-center text-center gap-8">
          <Image
            src="/logo-dark.png"
            alt="Ana Fachone Marketing Digital"
            width={180}
            height={80}
            className="object-contain"
            priority
          />
          <div className="h-px w-16 bg-gold/40" />
          <div>
            <h1 className="font-serif text-cream text-3xl font-bold leading-tight mb-3">
              Portal de Aprovações
            </h1>
            <p className="text-nude text-sm leading-relaxed max-w-xs">
              Seu espaço exclusivo para revisar e aprovar os conteúdos criados especialmente para você.
            </p>
          </div>

          <div className="mt-4 flex flex-col gap-3 w-full max-w-xs">
            {[
              { emoji: '📅', text: 'Calendário editorial do mês' },
              { emoji: '✅', text: 'Aprovação com um clique' },
              { emoji: '💬', text: 'Histórico de feedbacks' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 text-left">
                <span className="text-xl">{item.emoji}</span>
                <span className="text-nude text-sm">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right side — login form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-cream min-h-screen">
        {/* Mobile logo */}
        <div className="md:hidden mb-10 text-center">
          <Image
            src="/logo-light.png"
            alt="Ana Fachone Marketing Digital"
            width={160}
            height={70}
            className="object-contain mx-auto"
            priority
          />
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="font-serif text-navy text-3xl font-bold mb-2">Bem-vindo(a)</h2>
            <p className="text-nude text-sm">Acesse seu painel de aprovações</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label htmlFor="username" className="label">
                Usuário
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="seu-usuario"
                className="input"
                required
                autoFocus
                autoComplete="username"
              />
            </div>

            <div>
              <label htmlFor="password" className="label">
                Senha
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input"
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Entrando...
                </>
              ) : (
                'Entrar →'
              )}
            </button>
          </form>

          <p className="text-nude text-xs text-center mt-8">
            Precisa de ajuda? Entre em contato com a Ana.
          </p>
        </div>
      </div>
    </div>
  );
}
