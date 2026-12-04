import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { updateSessionAndGuard } from "./lib/supabase/proxy";

const intlMiddleware = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const intlResponse = intlMiddleware(request);
  return updateSessionAndGuard(request, intlResponse);
}

export const config = {
  matcher: ["/((?!api|trpc|auth/callback|_next|_vercel|.*\\..*).*)"],
};
