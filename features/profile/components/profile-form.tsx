'use client'

import { useActionState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { updateDisplayName, type UpdateProfileState } from '../actions'
import type { Profile } from '../profile'

const initialState: UpdateProfileState = { status: 'idle' }

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'medium' })

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, isPending] = useActionState(updateDisplayName, initialState)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-medium text-lg tracking-normal">프로필</CardTitle>
        <CardDescription>다른 사람에게는 보이지 않는 내 계정 정보예요.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="flex flex-col gap-6">
          <div className="grid gap-2">
            <Label htmlFor="email">이메일</Label>
            <Input id="email" type="email" value={profile.email} readOnly disabled />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="displayName">표시 이름</Label>
            <Input
              id="displayName"
              name="displayName"
              maxLength={50}
              defaultValue={profile.displayName ?? ''}
              placeholder="이름을 입력하세요"
            />
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <dt>가입일</dt>
            <dd data-testid="profile-created-at">{formatTime(profile.createdAt)}</dd>
            <dt>마지막 수정</dt>
            <dd data-testid="profile-updated-at">{formatTime(profile.updatedAt)}</dd>
          </dl>
          {state.status === 'error' && <p className="text-sm text-destructive">{state.message}</p>}
          {state.status === 'saved' && <p className="text-sm text-muted-foreground">저장했어요.</p>}
          <Button type="submit" disabled={isPending} className="self-start">
            {isPending ? '저장 중…' : '저장'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
