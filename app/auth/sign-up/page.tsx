import { SignUpForm } from "@/features/auth";

export default function Page() {
  return (
    <main className="flex justify-center pt-10">
      <div className="w-full max-w-sm">
        <SignUpForm />
      </div>
    </main>
  );
}
