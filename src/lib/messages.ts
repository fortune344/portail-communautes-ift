export const ERROR_MESSAGES: Record<string, string> = {
  identifiants: "L'adresse courriel ou le mot de passe est incorrect.",
  acces: "Vous n'avez pas accès à cette partie du portail.",
  formulaire: "Certaines informations sont incomplètes ou invalides. Relisez le formulaire.",
  themes: "Choisissez au moins une thématique.",
  date: "Vérifiez les dates : l'échéance ou la fin doit être postérieure au début.",
  doublon: "Un élément avec ces informations existe déjà.",
  deja: "Vous êtes déjà enregistré·e pour cet événement.",
  ferme: "L'émargement est ouvert uniquement le jour de l'événement (heure de Lomé).",
  annule: "Cet événement est annulé. L'émargement est fermé.",
  consentement: "Cochez la case de consentement pour enregistrer votre présence.",
  introuvable: "Ce lien n'est pas valide, ou la présence a déjà été supprimée.",
  notion: "La synchronisation Notion n'a pas abouti. Le détail est affiché plus bas.",
  photos: "Les photos doivent être des adresses https, ou des fichiers du dossier visuels (6 au plus).",
  motdepasse: "Le mot de passe doit contenir au moins 10 caractères, une lettre et un chiffre.",
  communaute: "Un compte responsable doit être rattaché à une communauté.",
  dernier_admin: "Il doit rester au moins un compte administrateur.",
  referent: "Indiquez au moins un référent (nom).",
  email: "L'adresse courriel n'est pas valide.",
};

export const OK_MESSAGES: Record<string, string> = {
  cree: "C'est enregistré.",
  maj: "Les modifications sont enregistrées.",
  supprime: "La suppression est faite.",
  presence: "Votre présence est enregistrée. Conservez votre code de suppression.",
  rapport: "Le compte rendu est enregistré.",
  sync: "La synchronisation Notion est terminée.",
  role: "Le compte est mis à jour. La personne doit se reconnecter si son rôle a changé.",
  bilan: "Le bilan est prêt.",
  parametres: "Les paramètres sont enregistrés.",
};

export function errorMessage(code: string | undefined) {
  if (!code) return null;
  return ERROR_MESSAGES[code] ?? "L'action n'a pas pu être terminée.";
}

export function okMessage(code: string | undefined) {
  if (!code) return null;
  return OK_MESSAGES[code] ?? null;
}
