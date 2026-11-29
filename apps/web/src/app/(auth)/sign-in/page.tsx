import { SignInForm } from "@/components/auth/SignInForm";

export const metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <section className="mx-auto max-w-md px-4 py-20">
      <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Sign in with your Qagela account to access your dashboard.
      </p>
      <SignInForm />
    </section>
  );
}