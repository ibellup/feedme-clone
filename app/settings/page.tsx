import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/server";
import { getProfile, ProfileForm } from "@/features/profile/server";

export default async function SettingsPage() {
  // The proxy only does an optimistic redirect; authorize here from server-verified identity.
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login?next=/settings");

  const profile = await getProfile(user.id);
  if (!profile) throw new Error("프로필을 불러오지 못했어요.");

  return (
    <main className="mx-auto w-full max-w-lg pt-4">
      <h1 className="mb-4 font-heading text-2xl font-semibold tracking-tight">설정</h1>
      <ProfileForm profile={profile} />
    </main>
  );
}
