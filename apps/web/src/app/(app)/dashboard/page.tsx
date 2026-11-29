import { redirect } from "next/navigation";

import { requireSession } from "@/lib/auth";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  let user;
  try {
    user = await requireSession();
  } catch {
    redirect("/sign-in?redirectTo=/dashboard");
  }
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Signed in as {user.name ?? user.email} ({user.email})
      </p>
    </section>
  );
}