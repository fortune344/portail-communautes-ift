export const AUDIT_LABELS: Record<string, string> = {
  CONVENTION_CREATION: "Création d'une convention",
  CONVENTION_MODIFICATION: "Modification d'une convention",
  CONVENTION_SUPPRESSION: "Suppression d'une convention",
  ROLE_CHANGEMENT: "Changement de rôle",
  EXPORT_DONNEES: "Export de données",
  PARTICIPANT_SUPPRESSION: "Suppression d'une présence",
  UTILISATEUR_CREATION: "Création d'un compte",
  EVENEMENT_SUPPRESSION: "Suppression d'un événement",
  NOTION_SYNCHRONISATION: "Synchronisation Notion",
  BILAN_GENERATION: "Génération d'un bilan",
  MOT_DE_PASSE_REINITIALISE: "Réinitialisation d'un mot de passe",
  SEED_INITIALISATION: "Initialisation des données de démonstration",
};

export function auditRow(entry: {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  return {
    actorId: entry.actorId,
    action: entry.action,
    entityType: entry.entityType,
    entityId: entry.entityId ?? null,
    metadata: entry.metadata ?? {},
  };
}
