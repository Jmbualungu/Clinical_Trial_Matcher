import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function safeReturnTo(value: string | undefined): string {
  if (!value) return "/match";
  if (!value.startsWith("/") || value.startsWith("//")) return "/match";
  return value;
}

async function sendMagicLink(formData: FormData): Promise<void> {
  "use server";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const returnTo = safeReturnTo(String(formData.get("returnTo") ?? ""));

  if (!email || !email.includes("@")) {
    redirect(
      `/auth/login?error=${encodeURIComponent("Enter a valid email")}&returnTo=${encodeURIComponent(returnTo)}`
    );
  }

  const supabase = await createClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const emailRedirectTo = `${appUrl}/auth/callback?returnTo=${encodeURIComponent(returnTo)}`;

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo },
  });

  if (error) {
    redirect(
      `/auth/login?error=${encodeURIComponent(error.message)}&returnTo=${encodeURIComponent(returnTo)}`
    );
  }
  redirect(`/auth/login?sent=1&returnTo=${encodeURIComponent(returnTo)}`);
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string; sent?: string; error?: string }>;
}) {
  const params = await searchParams;
  const returnTo = safeReturnTo(params.returnTo);
  const sent = params.sent === "1";
  const error = params.error;

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="border-b border-gray-100 bg-white px-6 py-4">
        <Link href="/" aria-label="Home" className="inline-flex items-center"><Logo variant="primary" className="h-7 w-auto" /></Link>
      </nav>

      <div className="flex-1 flex items-start justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <div>
              <h1 className="text-xl font-semibold text-gray-900 mb-1">Sign in</h1>
              <p className="text-sm text-gray-500">
                We&apos;ll email you a magic link. No password needed.
              </p>
            </div>

            {sent ? (
              <div className="rounded-md border border-green-200 bg-green-50 px-3 py-3 text-sm text-green-800">
                Check your email for the sign-in link. You can close this tab.
              </div>
            ) : (
              <form action={sendMagicLink} className="space-y-4">
                <input type="hidden" name="returnTo" value={returnTo} />
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    autoFocus
                    autoComplete="email"
                  />
                </div>

                {error && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded px-3 py-2">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Send magic link
                </Button>
              </form>
            )}
          </div>

          <p className="text-xs text-center text-gray-400">
            For informational purposes only. Always consult a healthcare provider.
          </p>
        </div>
      </div>
    </main>
  );
}
