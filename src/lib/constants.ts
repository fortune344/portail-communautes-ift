export const CONSENT_TEXT =
  "J'accepte que l'Institut français du Togo enregistre ma présence à cet événement (nom, commune, tranche d'âge, et courriel si je le fournis) afin de mesurer l'impact de ses actions auprès de la jeunesse, conformément à la loi togolaise n° 2019-014 relative à la protection des données à caractère personnel et au RGPD. Ces données ne sont pas publiées. Je peux demander leur suppression à tout moment grâce au code qui me sera remis.";

export const THEMES = [
  "Développement web",
  "Data",
  "Cybersécurité",
  "Design",
  "AgriTech",
  "Intelligence artificielle",
  "Robotique",
  "Inclusion",
  "Entrepreneuriat",
] as const;

export type Theme = (typeof THEMES)[number];

export const EVENT_TYPES = ["atelier", "meetup", "formation", "hackathon", "conference", "autre"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  atelier: "Atelier",
  meetup: "Meetup",
  formation: "Formation",
  hackathon: "Hackathon",
  conference: "Conférence",
  autre: "Autre",
};

export const EVENT_STATUSES = ["prevu", "realise", "annule"] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  prevu: "Prévu",
  realise: "Réalisé",
  annule: "Annulé",
};

export const AGE_RANGES = ["15_17", "18_24", "25_34", "35_44", "45_plus"] as const;
export type AgeRange = (typeof AGE_RANGES)[number];

export const AGE_LABELS: Record<AgeRange, string> = {
  "15_17": "15-17 ans",
  "18_24": "18-24 ans",
  "25_34": "25-34 ans",
  "35_44": "35-44 ans",
  "45_plus": "45 ans et plus",
};

export const GENDERS = ["femme", "homme", "autre"] as const;
export type Gender = (typeof GENDERS)[number];

export const GENDER_LABELS: Record<Gender, string> = {
  femme: "Femme",
  homme: "Homme",
  autre: "Autre",
};

export const COMMUNES = [
  "Agoè-Nyivé",
  "Bè",
  "Tokoin",
  "Adidogomé",
  "Hédzranawoé",
  "Baguida",
  "Kégué",
  "Nyékonakpoè",
  "Djidjolé",
  "Kodjoviakopé",
  "Amoutivé",
  "Cacaveli",
  "Tsévié",
  "Aného",
] as const;

export const SUGGESTED_PLACES = [
  "IFT – Salle Lomé",
  "IFT – Salle Kara",
  "IFT – Médiathèque",
  "IFT – Auditorium",
  "Université de Lomé",
  "En ligne",
];

export const SMALL_CELL = 5;

export function isTheme(value: string): value is Theme {
  return (THEMES as readonly string[]).includes(value);
}
