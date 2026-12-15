import { syncNotionAction } from "@/lib/actions/notion";
import { Flash } from "@/components/flash";
import { SubmitButton } from "@/components/submit-button";
import { PageTitle } from "@/components/ui";
import { formatDateTime } from "@/lib/dates";
import { requireAdmin } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { one } from "@/lib/utils";

export const metadata = { title: "Notion" };

const COLUMNS = [
  ["Nom", "Titre", "oui"],
  ["Date", "Date", "oui"],
  ["Communauté", "Sélection ou texte", "oui, nom exact d'une communauté du portail"],
  ["Type", "Sélection", "Atelier, Meetup, Formation, Hackathon, Conférence, Autre"],
  ["Lieu", "Texte", "non"],
  ["Description", "Texte", "non"],
  ["Statut", "Sélection", "Prévu, Réalisé, Annulé"],
  ["Compte rendu", "Texte", "non"],
];

export default async function NotionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const settings = await getSettings();
  const configured = Boolean(process.env.NOTION_TOKEN && process.env.NOTION_DATABASE_ID);
  return (
    <div className="max-w-3xl">
      <PageTitle title="Synchroniser depuis Notion" />
      <div className="mt-4">
        <Flash erreur={one((await searchParams).erreur)} ok={one((await searchParams).ok)} />
      </div>
      <p className="mt-2 text-sm leading-6 text-muted">
        {configured
          ? "La base est configurée. La synchronisation crée ou met à jour les événements déjà liés à une page Notion. Elle n'efface rien."
          : "Renseignez NOTION_TOKEN et NOTION_DATABASE_ID, invitez l'intégration sur la base, puis revenez ici."}
      </p>
      <form action={syncNotionAction} className="mt-4">
        <SubmitButton pendingLabel="Synchronisation…">Synchroniser depuis Notion</SubmitButton>
      </form>
      {settings.notionLast ? (
        <p className="mt-4 text-sm">
          Dernier essai le {formatDateTime(new Date(settings.notionLast.at))} : {settings.notionLast.message}
        </p>
      ) : null}
      <h2 className="mt-8 font-display text-2xl">Colonnes attendues</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-muted">
              <th className="py-2">Propriété</th>
              <th>Type</th>
              <th>Détail</th>
            </tr>
          </thead>
          <tbody>
            {COLUMNS.map((column) => (
              <tr key={column[0]} className="border-t border-line">
                <td className="py-2 font-medium">{column[0]}</td>
                <td>{column[1]}</td>
                <td>{column[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
