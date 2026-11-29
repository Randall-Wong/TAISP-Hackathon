import { LoginForm } from "@/components/login-form";

export default function ModeratorLoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-slate-900 px-4 py-10">
      <div className="w-full max-w-md">
        <p className="mb-2 text-center">
          <span className="rounded bg-taisp-gold px-2 py-0.5 text-sm font-extrabold tracking-tight text-slate-900">TAISP</span>
        </p>
        <h1 className="mb-2 text-center text-3xl font-black tracking-tight text-white">Moderator sign-in</h1>
        <p className="mb-6 text-center text-white/70">For TAISP moderators and the TAISP Office: review contributions, see the audit log and manage moderators.</p>
        <LoginForm view="moderator" />
      </div>
    </main>
  );
}
