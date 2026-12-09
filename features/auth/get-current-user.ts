import { createClient } from '@/lib/supabase/server'

export type CurrentUser = { id: string; email: string | null }

/** Server-verified identity from the session cookie (JWT claims are validated, not just decoded). */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getClaims()
  if (error || !data?.claims?.sub) return null
  return { id: data.claims.sub, email: data.claims.email ?? null }
}
