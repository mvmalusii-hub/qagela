import { WaitlistForm } from "@/components/marketing/WaitlistForm";

export const metadata = { title: "Join the waitlist" };

export default function WaitlistPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-20">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Join the waitlist</h1>
        <p className="mt-2 text-muted-foreground">
          Get early access to Qagela.
        </p>
      </div>
      <WaitlistForm />
    </div>
  );
}