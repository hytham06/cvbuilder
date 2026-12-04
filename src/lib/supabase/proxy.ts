import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import type { Database } from "@/types/database";

const PROTECTED_PREFIXES = ["/dashboard", "/editor", "/admin"];
const AUTH_PREFIXES = ["/login", "/signup", "/forgot-password"];

function stripLocalePrefix(pathname: string): {
  locale: string;
  strippedPath: string;
} {
  for (const locale of routing.locales) {
    if (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)) {
      const stripped = pathname.slice(locale.length + 1) || "/";
      return { locale, strippedPath: stripped };
    }
  }
  return { locale: routing.defaultLocale, strippedPath: pathname || "/" };
}

function buildLocalizedUrl(
  request: NextRequest,
  locale: string,
  targetPath: string
): URL {
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  return new URL(`${prefix}${targetPath}`, request.url);
}

export async function updateSessionAndGuard(
  request: NextRequest,
  response: NextResponse
): Promise<NextResponse> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return response;
  }

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  let user = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    // Allow public routes to render cleanly if Supabase is unreachable/unconfigured
    user = null;
  }

  const { locale, strippedPath } = stripLocalePrefix(request.nextUrl.pathname);

  const isProtectedRoute = PROTECTED_PREFIXES.some(
    (prefix) =>
      strippedPath === prefix || strippedPath.startsWith(`${prefix}/`)
  );
  const isAdminRoute =
    strippedPath === "/admin" || strippedPath.startsWith("/admin/");
  const isAuthRoute = AUTH_PREFIXES.some(
    (prefix) =>
      strippedPath === prefix || strippedPath.startsWith(`${prefix}/`)
  );

  if (!user && isProtectedRoute) {
    const loginUrl = buildLocalizedUrl(request, locale, "/login");
    loginUrl.searchParams.set("redirectTo", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && isAuthRoute) {
    return NextResponse.redirect(buildLocalizedUrl(request, locale, "/dashboard"));
  }

  if (user && isAdminRoute) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== "admin") {
      return NextResponse.redirect(
        buildLocalizedUrl(request, locale, "/dashboard")
      );
    }
  }

  return response;
}
