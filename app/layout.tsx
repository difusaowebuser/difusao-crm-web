import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";
import { AuthGuard } from "@/components/AuthGuard";
import { LogoutButton } from "@/components/LogoutButton";

export const metadata: Metadata = {
  title: "Difusão CRM · Matriz RFV",
  description: "Segmentação de clientes por recência, frequência e valor.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="7" cy="8" r="2.5" />
                  <circle cx="17" cy="8" r="2.5" />
                  <circle cx="12" cy="17" r="2.5" />
                  <path d="M9 9.5l2 5M15 9.5l-2 5" />
                </svg>
              </span>
              <span className="text-lg font-semibold">Difusão CRM</span>
            </div>
            <nav className="flex gap-1 text-sm font-medium">
              <Link
                href="/"
                className="rounded-md px-3 py-2 text-muted hover:bg-brand-soft hover:text-brand"
              >
                Matriz RFV
              </Link>
              <Link
                href="/customers"
                className="rounded-md px-3 py-2 text-muted hover:bg-brand-soft hover:text-brand"
              >
                Clientes
              </Link>
              <Link href="/orders" className="rounded-md px-3 py-2 text-muted hover:bg-brand-soft hover:text-brand">
                Pedidos
              </Link>
              <LogoutButton />
            </nav>
          </div>
        </header>
        <AuthGuard>
          <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
        </AuthGuard>
      </body>
    </html>
  );
}
