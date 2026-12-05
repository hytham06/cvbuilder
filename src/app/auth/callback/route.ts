import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

const VALID_OTP_TYPES: EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
];

function resolveAppOrigin(request: NextRequest): string {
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

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin = resolveAppOrigin(request);

  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const typeParam = searchParams.get("type");
  const authError = searchParams.get("error");
  const nextParam = searchParams.get("next") ?? "/dashboard";
  const nextPath =
    nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/dashboard";

  const isEnglish = nextPath === "/en" || nextPath.startsWith("/en/");
  const isResetTarget =
    nextPath === "/reset-password" || nextPath === "/en/reset-password";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    const loginPath = isEnglish ? "/en/login" : "/login";
    return NextResponse.redirect(`${origin}${loginPath}?error=oauth_callback`);
  }

  // Collect cookies written by Supabase so they are explicitly attached to the redirect response
  const pendingCookies: Array<{
    name: string;
    value: string;
    options?: Record<string, unknown>;
  }> = [];

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          pendingCookies.push({
            name,
            value,
            options: options as Record<string, unknown> | undefined,
          });
        });
      },
    },
  });

  function redirectWithCookies(targetPath: string) {
    const response = NextResponse.redirect(`${origin}${targetPath}`);
    pendingCookies.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options);
    });
    return response;
  }

  // 1. PKCE authorization code flow (OAuth, signup, password recovery)
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return redirectWithCookies(nextPath);
    }
    console.error("[auth/callback] exchangeCodeForSession failed:", error.message);
  }

  // 2. Email OTP / token_hash flow (works across different browsers/tabs without PKCE cookie)
  if (tokenHash) {
    const otpType: EmailOtpType =
      typeParam && VALID_OTP_TYPES.includes(typeParam as EmailOtpType)
        ? (typeParam as EmailOtpType)
        : isResetTarget
          ? "recovery"
          : "email";

    const { error } = await supabase.auth.verifyOtp({
      type: otpType,
      token_hash: tokenHash,
    });

    if (!error) {
      const target =
        otpType === "recovery" && nextParam === "/dashboard"
          ? isEnglish
            ? "/en/reset-password"
            : "/reset-password"
          : nextPath;
      return redirectWithCookies(target);
    }
    console.error("[auth/callback] verifyOtp failed:", error.message);
  }

  // 3. Implicit hash-fragment recovery fallback:
  // If Supabase redirected to /auth/callback?next=/reset-password#access_token=...&type=recovery,
  // the server cannot see the URL hash. Redirecting to /reset-password preserves the hash in the browser.
  if (!code && !tokenHash && !authError && isResetTarget) {
    return NextResponse.redirect(`${origin}${nextPath}`);
  }

  if (isResetTarget) {
    const resetPath = isEnglish ? "/en/reset-password" : "/reset-password";
    return NextResponse.redirect(`${origin}${resetPath}?error=expired`);
  }

  const loginPath = isEnglish ? "/en/login" : "/login";
  return NextResponse.redirect(`${origin}${loginPath}?error=oauth_callback`);
}
