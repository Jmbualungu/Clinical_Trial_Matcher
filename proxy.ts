/**
 * Next.js 16 Proxy (renamed from middleware) — session refresh + auth gate.
 *
 * Protects the patient + clinician match flows and their server actions.
 * Skipped entirely when DEV_BYPASS_AUTH=true so local dev stays frictionless.
 *
 * Per Next 16 docs: never rely on Proxy alone for authorization. The API
 * routes at /api/match/* perform their own auth checks; this layer just
 * refreshes the Supabase session cookie and short-circuits page renders for
 * unauthenticated users so the UX is right.
 */

import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export const config = {
  matcher: [
    "/match/:path*",
    "/clinician/match/:path*",
    "/api/match/:path*",
  ],
};

export async function proxy(req: NextRequest) {
  if (process.env.DEV_BYPASS_AUTH === "true") {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request: req });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            req.cookies.set(name, value)
          );
          response = NextResponse.next({ request: req });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const { pathname, search } = req.nextUrl;
    const returnTo = encodeURIComponent(pathname + search);

    // API requests get JSON 401; page requests get redirected to login.
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/auth/login";
    loginUrl.search = `?returnTo=${returnTo}`;
    return NextResponse.redirect(loginUrl);
  }

  return response;
}
