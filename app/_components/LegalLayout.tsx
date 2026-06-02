import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export function LegalLayout({
  title,
  lastUpdated,
  children,
}: {
  title: string;
  lastUpdated: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-white flex flex-col">
      <nav className="border-b border-gray-100 px-6 py-4">
        <Link href="/" aria-label="Home" className="inline-flex items-center">
          <Logo variant="primary" className="h-7 w-auto" />
        </Link>
      </nav>

      <article className="flex-1 max-w-2xl mx-auto px-6 py-12 space-y-6 text-gray-700 leading-relaxed">
        <header className="space-y-2 border-b border-gray-100 pb-4">
          <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          <p className="text-sm text-gray-500">Last updated: {lastUpdated}</p>
          <p className="text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded px-3 py-2 mt-2">
            <strong>Draft</strong> — pending legal review. Do not rely on this
            document for binding terms before counsel approval.
          </p>
        </header>

        <div className="space-y-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-gray-900 [&_h2]:mt-6 [&_h2]:mb-2 [&_p]:my-3 [&_ul]:list-disc [&_ul]:ml-6 [&_ul]:space-y-1 [&_li]:my-1 [&_a]:text-blue-600 [&_a:hover]:underline">
          {children}
        </div>
      </article>

      <footer className="border-t border-gray-100 px-6 py-4 text-center text-xs text-gray-400">
        ClinicalMatchMate is for informational purposes only. Always consult a
        healthcare provider before enrolling in a clinical trial.
      </footer>
    </main>
  );
}
