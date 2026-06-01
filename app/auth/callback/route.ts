import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function safeReturnTo(value: string | null): string {
  if (!value) return "/match";
  if (!value.startsWith("/") || value.startsWith("//")) return "/match";
  return value;
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const returnTo = safeReturnTo(url.searchParams.get("returnTo"));

  if (!code) {
    return NextResponse.redirect(
      new URL(
        `/auth/login?error=${encodeURIComponent("Missing auth code")}&returnTo=${encodeURIComponent(returnTo)}`,
        req.url
      )
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      new URL(
        `/auth/login?error=${encodeURIComponent(error.message)}&returnTo=${encodeURIComponent(returnTo)}`,
        req.url
      )
    );
  }

  return NextResponse.redirect(new URL(returnTo, req.url));
}
