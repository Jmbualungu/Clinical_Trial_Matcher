"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Sentry hooks into Next's onRequestError on the server side; this is the
    // client-side fallback. Logging here so it's visible in browser devtools.
    console.error("[error-boundary]", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-gray-900">Something went wrong</h1>
          <p className="text-gray-600 leading-relaxed">
            We hit an unexpected error. Your search wasn&apos;t saved.
            Please try again, or return home and start over.
          </p>
          {error.digest && (
            <p className="text-xs text-gray-400 font-mono pt-2">Ref: {error.digest}</p>
          )}
        </div>

        <div className="flex gap-3 justify-center">
          <Button
            onClick={reset}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Try again
          </Button>
          <Link href="/">
            <Button variant="outline">Go home</Button>
          </Link>
        </div>

        <p className="text-xs text-gray-400 leading-relaxed pt-4 border-t border-gray-100">
          For informational purposes only. Always consult a healthcare provider
          before enrolling in a clinical trial.
        </p>
      </div>
    </main>
  );
}
