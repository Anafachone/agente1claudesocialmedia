import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AFM — Aprovações de Conteúdo",
  description: "Plataforma privada de aprovação de conteúdo editorial · Ana Fachone Marketing Digital",
  icons: {
    icon: '/logo-light.png',
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full bg-cream text-offblack">{children}</body>
    </html>
  );
}
