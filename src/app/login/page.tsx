import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-taisp-blue px-4 py-10">
      <div className="w-full max-w-md">
        <h1 className="mb-2 text-center text-4xl font-black tracking-tight text-taisp-gold">WELCOME TO TAISP</h1>
        <p className="mb-6 text-center text-white/80">Your interactive guide, from freshie to final year.</p>
        <LoginForm view="scholar" />
      </div>
    </main>
  );
}
