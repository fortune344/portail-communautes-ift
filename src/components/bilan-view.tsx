import type { BilanContent } from "@/lib/bilan";
import { formatLongDate, isoToNoon } from "@/lib/dates";

export function BilanView({
  institution,
  from,
  to,
  source,
  content,
}: {
  institution: string;
  from: string;
  to: string;
  source: string;
  content: BilanContent;
}) {
  const label = source === "ia" ? "Rédigé avec l'IA – à relire" : "Généré automatiquement à partir des données – à relire";
  return (
    <article className="space-y-8">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-ift">Bilan d'activité</p>
        <h1 className="mt-2 font-display text-4xl">{institution}</h1>
        <p className="mt-2 text-muted">
          Du {formatLongDate(isoToNoon(from))} au {formatLongDate(isoToNoon(to))}
        </p>
        <p className="mt-3 text-sm text-muted">{label}</p>
      </header>
      <Section title="Synthèse">
        <p className="leading-7">{content.synthese}</p>
      </Section>
      <Section title="Chiffres clés">
        <ul className="list-disc space-y-2 pl-5 leading-7">
          {content.chiffres.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>
      <Section title="Faits marquants">
        <ul className="list-disc space-y-2 pl-5 leading-7">
          {content.faits.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>
      <Section title="Communautés les plus actives">
        <ul className="list-disc space-y-2 pl-5 leading-7">
          {content.communautes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>
      <Section title="Recommandations">
        <ol className="list-decimal space-y-2 pl-5 leading-7">
          {content.recommandations.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </Section>
      <p className="text-xs text-muted">
        Document de travail. Les chiffres viennent du portail. Une personne identifiée par le même courriel ne compte
        qu'une fois ; une présence sans courriel compte séparément. La part des femmes est calculée parmi les personnes
        ayant indiqué leur genre. À relire avant toute diffusion.
      </p>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-2xl">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
