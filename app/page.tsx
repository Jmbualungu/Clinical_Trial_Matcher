import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white flex flex-col">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <Link href="/" aria-label="Home" className="inline-flex items-center">
          {/* Square mark on narrow screens; full lockup from sm up */}
          <Logo variant="mark" className="h-8 w-8 sm:hidden" />
          <Logo variant="primary" className="hidden h-7 w-auto sm:block" />
        </Link>
        <div className="flex gap-3">
          <Link href="/match">
            <Button variant="ghost" size="sm">Find Trials</Button>
          </Link>
          <Link href="/clinician/match">
            <Button variant="outline" size="sm">Clinician Mode</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 leading-tight mb-4">
          Find clinical trials that match you
        </h1>
        <p className="text-lg text-gray-600 mb-8 leading-relaxed">
          ClinicalMatchMate compares your health situation against thousands of
          actively recruiting trials and explains — in plain language — which ones
          you may qualify for and why.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <Link href="/match" className="w-full sm:w-auto">
            <Button size="lg" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
              Find trials for me
            </Button>
          </Link>
          <Link href="/clinician/match" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" className="w-full">
              I&apos;m a clinician
            </Button>
          </Link>
        </div>
      </section>

      {/* Trust signals */}
      <section className="border-t border-gray-100 px-6 py-12">
        <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600 mb-1">Recruiting trials</div>
            <div className="text-sm text-gray-500">sourced from the ClinicalTrials.gov registry</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600 mb-1">Plain language</div>
            <div className="text-sm text-gray-500">no medical jargon, just clear answers</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600 mb-1">Explained results</div>
            <div className="text-sm text-gray-500">see exactly why each trial is or isn&apos;t a match</div>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-100 px-6 py-6 space-y-3">
        <nav className="flex flex-wrap justify-center gap-4 text-xs text-gray-500" aria-label="Footer">
          <Link href="/privacy" className="hover:text-gray-900">Privacy</Link>
          <Link href="/terms" className="hover:text-gray-900">Terms</Link>
          <Link href="/disclaimer" className="hover:text-gray-900">Medical disclaimer</Link>
        </nav>
        <p className="text-center text-xs text-gray-400 leading-relaxed">
          ClinicalMatchMate is for informational purposes only. Always consult a healthcare provider before enrolling in a clinical trial.
        </p>
      </footer>
    </main>
  );
}
