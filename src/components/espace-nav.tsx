"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

export function EspaceNav({
  links,
  name,
  roleLabel,
}: {
  links: { href: string; label: string; badge?: number }[];
  name: string;
  roleLabel: string;
}) {
  const pathname = usePathname();
  const active = (href: string) => (href === "/espace" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
  const items = links.map((link) => (
    <Link
      key={link.href}
      href={link.href}
      aria-current={active(link.href) ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center justify-between gap-2 rounded-md px-3 py-2 text-sm",
        active(link.href) ? "bg-ift text-white" : "text-ink hover:bg-ift-soft",
      )}
    >
      <span>{link.label}</span>
      {link.badge ? (
        <span className={cn("rounded-full px-2 text-xs", active(link.href) ? "bg-white/20" : "bg-ochre-soft text-ochre")}>
          {link.badge}
        </span>
      ) : null}
    </Link>
  ));

  return (
    <div className="no-print border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/espace" className="font-display text-lg">
          Espace Institut
        </Link>
        <div className="flex items-center gap-2">
          <p className="hidden text-right text-sm sm:block">
            <span className="block font-medium">{name}</span>
            <span className="text-muted">{roleLabel}</span>
          </p>
          <form action={logout}>
            <button className="min-h-11 rounded-md px-3 py-2 text-sm text-muted hover:text-ink" type="submit">
              Se déconnecter
            </button>
          </form>
          <details className="relative md:hidden">
            <summary className="min-h-11 cursor-pointer rounded-md border border-line px-3 py-2 text-sm">Menu</summary>
            <nav className="absolute right-0 z-20 mt-2 w-64 rounded-lg border border-line bg-white p-2 shadow-card" aria-label="Navigation de l'espace">
              {items}
              <Link href="/" className="block rounded-md px-3 py-3 text-sm text-muted" prefetch={false}>
                Voir le site public
              </Link>
            </nav>
          </details>
        </div>
      </div>
      <nav className="mx-auto hidden max-w-6xl gap-1 px-4 pb-3 md:flex" aria-label="Navigation de l'espace">
        {items}
        <Link href="/" className="ml-auto flex min-h-11 items-center px-3 text-sm text-muted" prefetch={false}>
          Site public
        </Link>
      </nav>
    </div>
  );
}
