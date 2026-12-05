import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

const VALID_OTP_TYPES: EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
];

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
  const tokenHash = searchParams.get("token_hash");
  const typeParam = searchParams.get("type");
  const nextParam = searchParams.get("next") ?? "/dashboard";
  const nextPath =
    nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/dashboard";

  const isEnglish = nextPath === "/en" || nextPath.startsWith("/en/");
  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${nextPath}`);
    }
  } else if (
    tokenHash &&
    typeParam &&
    VALID_OTP_TYPES.includes(typeParam as EmailOtpType)
  ) {
    const { error } = await supabase.auth.verifyOtp({
      type: typeParam as EmailOtpType,
      token_hash: tokenHash,
    });
    if (!error) {
      const target =
        typeParam === "recovery" && nextParam === "/dashboard"
          ? isEnglish
            ? "/en/reset-password"
            : "/reset-password"
          : nextPath;
      return NextResponse.redirect(`${origin}${target}`);
    }
  }

  const loginPath = isEnglish ? "/en/login" : "/login";
  return NextResponse.redirect(`${origin}${loginPath}?error=oauth_callback`);
}
