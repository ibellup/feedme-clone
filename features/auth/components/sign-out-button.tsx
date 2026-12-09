'use client'

import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

export function SignOutButton() {
  const router = useRouter()

  const signOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    // The shared header is server-rendered; refresh it to drop the old session.
    router.refresh()
  }

  return (
    <Button variant="ghost" size="sm" onClick={signOut}>
      로그아웃
    </Button>
  )
}
