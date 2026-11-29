import Link from "next/link";
import { HeartHandshake, Lock, Scale, ShieldCheck } from "lucide-react";

const items = [
  { icon: Scale, label: "Licence application in progress", href: "/trust#licensing" },
  { icon: ShieldCheck, label: "Fair resolution", href: "/trust#resolution" },
  { icon: HeartHandshake, label: "Responsible gambling", href: "/trust#responsible-gambling" },
  { icon: Lock, label: "POPIA privacy", href: "/legal#privacy" },
];

export function TrustStrip() {
  return (
    <section className="border-y bg-muted/40">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-8 sm:grid-cols-4">
        {items.map(({ icon: Icon, label, href }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <Icon className="h-4 w-4 text-emerald-700" />
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
}