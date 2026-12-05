import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function resolveAppOrigin(request: Request): string {
  const isDev = process.env.NODE_ENV === "development";
  if (!isDev) {
    const forwardedHost = request.headers.get("x-forwarded-host");
    const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";
    if (forwardedHost) {
      return `${forwardedProto}://${forwardedHost}`;
    }

    const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(
      /\/+$/,
      ""
    );
    if (configuredUrl) {
      return configuredUrl;
    }
  }

  return new URL(request.url).origin;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = resolveAppOrigin(request);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/dashboard";
  const nextPath =
    nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${nextPath}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=oauth_callback`);
}
