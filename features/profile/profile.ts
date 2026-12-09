import { createClient } from '@/lib/supabase/server'

export type Profile = {
  id: string
  email: string
  displayName: string | null
  createdAt: string
  updatedAt: string
}

/** Reads a profile under RLS: only the signed-in owner gets a row back. */
export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, display_name, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle()
  if (error || !data) return null
  return {
    id: data.id,
    email: data.email,
    displayName: data.display_name,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  }
}
