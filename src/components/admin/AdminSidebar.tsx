'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: '📊', exact: true },
  { href: '/admin/clients', label: 'Clientes', icon: '👥', exact: false },
  { href: '/admin/posts/new', label: 'Novo Post', icon: '✍️', exact: false },
  { href: '/admin/briefings-loja', label: 'Briefings Loja', icon: '📋', exact: false },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  return (
    <aside className="fixed top-0 left-0 h-full w-64 bg-navy flex flex-col z-40">
      {/* Logo */}
      <div className="px-6 py-8 border-b border-white/10">
        <Image
          src="/logo-dark.png"
          alt="AFM"
          width={120}
          height={50}
          className="object-contain"
        />
        <p className="text-nude text-xs mt-2">Painel Administrativo</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 flex flex-col gap-1">
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-gold/20 text-gold border border-gold/30'
                  : 'text-nude hover:text-cream hover:bg-white/5'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 pb-6 border-t border-white/10 pt-4">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-nude hover:text-cream hover:bg-white/5 w-full transition-all"
        >
          <span>🚪</span>
          Sair
        </button>
        <p className="text-nude/50 text-xs px-4 mt-4">Ana Fachone Marketing</p>
      </div>
    </aside>
  );
}
