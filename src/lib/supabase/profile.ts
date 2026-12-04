import type { ProfileRow } from "@/types/database";

export function hasActiveProSubscription(profile: ProfileRow | null): boolean {
  if (!profile?.pro_expires_at) return false;
  return new Date(profile.pro_expires_at).getTime() > Date.now();
}
