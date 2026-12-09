// Server-only public API: profile reads go through the server Supabase client under RLS.
export { ProfileForm } from "./components/profile-form";
export { getProfile, type Profile } from "./profile";
