'use server'

import { revalidatePath } from 'next/cache'

import { createClient } from '@/lib/supabase/server'

export type UpdateProfileState = { status: 'idle' | 'saved' | 'error'; message?: string }

const MAX_DISPLAY_NAME = 50

export async function updateDisplayName(
  _prev: UpdateProfileState,
  formData: FormData
): Promise<UpdateProfileState> {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()
  const userId = auth?.claims?.sub
  if (!userId) return { status: 'error', message: '로그인이 필요해요.' }

  const raw = String(formData.get('displayName') ?? '').trim()
  if (raw.length > MAX_DISPLAY_NAME) {
    return { status: 'error', message: `표시 이름은 ${MAX_DISPLAY_NAME}자 이하로 입력하세요.` }
  }

  // RLS limits the update to the caller's own row; updated_at is moved by a DB trigger.
  const { data, error } = await supabase
    .from('profiles')
    .update({ display_name: raw || null })
    .eq('id', userId)
    .select('id')
  if (error || !data?.length) return { status: 'error', message: '저장하지 못했어요.' }

  revalidatePath('/settings')
  return { status: 'saved' }
}
