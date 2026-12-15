import Link from "next/link";

export function Mark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden>
      <rect width="36" height="36" rx="8" fill="#123A8C" />
      <rect x="26" y="0" width="10" height="8" fill="#9F1D2A" />
      <text x="18" y="23" textAnchor="middle" fill="white" fontSize="13" fontFamily="Georgia, serif" fontWeight="700">
        IF
      </text>
    </svg>
  );
}

const publicLinks = [
  { href: "/communautes", label: "Communautés" },
  { href: "/evenements", label: "Événements" },
  { href: "/confidentialite", label: "Confidentialité" },
  { href: "/espace", label: "Espace" },
];

export function PublicHeader() {
  return (
    <header className="border-b border-line bg-paper/95">
      <div className="h-1 bg-ift" />
      <div className="h-0.5 bg-accent" />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="flex items-center gap-3" prefetch={false}>
          <Mark />
          <span>
            <span className="block text-xs font-medium uppercase tracking-[0.14em] text-ift">Institut français du Togo</span>
            <span className="block font-display text-lg leading-tight">Portail des communautés</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm md:flex" aria-label="Navigation principale">
          {publicLinks.map((link) => (
            <Link key={link.href} href={link.href} className="text-ink hover:text-ift" prefetch={false}>
              {link.label}
            </Link>
          ))}
        </nav>
        <details className="relative md:hidden">
          <summary className="min-h-11 cursor-pointer rounded-md border border-line bg-white px-3 py-2 text-sm">Menu</summary>
          <nav className="absolute right-0 z-20 mt-2 w-56 rounded-lg border border-line bg-white p-2 shadow-card" aria-label="Navigation mobile">
            {publicLinks.map((link) => (
              <Link key={link.href} href={link.href} className="block rounded-md px-3 py-3 text-sm hover:bg-ift-soft" prefetch={false}>
                {link.label}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>Prototype de démonstration. Personnes, communautés et chiffres sont fictifs. Ce n'est pas le site officiel de l'Institut français.</p>
        <Link href="/confidentialite" className="text-ift" prefetch={false}>
          Confidentialité et données
        </Link>
      </div>
    </footer>
  );
}

export function SkipLink() {
  return (
    <a
      href="#contenu"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2"
    >
      Aller au contenu
    </a>
  );
}
