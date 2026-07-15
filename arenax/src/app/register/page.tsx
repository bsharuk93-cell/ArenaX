import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";
import Link from "next/link";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <AuthShell
      title="Join ArenaX"
      subtitle="Create your free account and start competing"
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="text-brand-purple-300 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
