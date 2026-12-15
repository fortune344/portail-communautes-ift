import {
  AGE_RANGES,
  COMMUNES,
  EVENT_STATUSES,
  EVENT_TYPES,
  GENDERS,
  THEMES,
  type AgeRange,
  type EventStatus,
  type EventType,
  type Gender,
  type Theme,
} from "@/lib/constants";
import { isIsoDate } from "@/lib/dates";
import { parseDateTimeLocal } from "@/lib/dates";
import type { Role } from "@/lib/roles";
import { safeImageSrc } from "@/lib/utils";

export type ReferentInput = { name: string; roleTitle: string; email: string; phone: string };

export type CommunityInput = {
  name: string;
  description: string;
  themes: Theme[];
  status: "active" | "veille";
  website: string;
  linkedin: string;
  facebook: string;
  referents: ReferentInput[];
};

export type EventInput = {
  communityId: string;
  title: string;
  startsAt: Date;
  endsAt: Date | null;
  location: string;
  type: EventType;
  description: string;
  status: EventStatus;
  photoUrls: string[];
};

export type ConventionInput = {
  communityId: string;
  object: string;
  signedAt: string;
  expiresAt: string;
  pdfUrl: string;
};

export type UserInput = {
  name: string;
  email: string;
  role: Role;
  communityId: string;
  password: string;
};

export type PresenceInput = {
  code: string;
  fullName: string;
  email: string;
  ageRange: AgeRange;
  gender: Gender | null;
  commune: string;
  consent: boolean;
};

type Fail = { ok: false; error: string };
type Ok<T> = { ok: true; data: T };

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function optionalUrl(value: string) {
  if (!value) return "";
  if (value.length > 300) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return value;
  } catch {
    return null;
  }
}

function optionalEmail(value: string) {
  if (!value) return "";
  if (value.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return null;
  return value.toLowerCase();
}

function referent(formData: FormData, prefix: string): ReferentInput | null | Fail {
  const name = text(formData, `${prefix}_name`);
  const roleTitle = text(formData, `${prefix}_role`);
  const email = optionalEmail(text(formData, `${prefix}_email`));
  const phone = text(formData, `${prefix}_phone`);
  if (!name && !roleTitle && !email && !phone) return null;
  if (email === null) return { ok: false, error: "email" };
  if (name.length < 2 || name.length > 120) return { ok: false, error: "referent" };
  if (phone.length > 40) return { ok: false, error: "formulaire" };
  return { name, roleTitle, email, phone };
}

export function parseCommunityForm(formData: FormData): Ok<CommunityInput> | Fail {
  const name = text(formData, "name");
  const description = text(formData, "description");
  const status = text(formData, "status");
  const themes = formData
    .getAll("themes")
    .map((value) => String(value))
    .filter((value): value is Theme => (THEMES as readonly string[]).includes(value));
  const website = optionalUrl(text(formData, "website"));
  const linkedin = optionalUrl(text(formData, "linkedin"));
  const facebook = optionalUrl(text(formData, "facebook"));
  if (name.length < 2 || name.length > 120) return { ok: false, error: "formulaire" };
  if (description.length < 10 || description.length > 2000) return { ok: false, error: "formulaire" };
  if (status !== "active" && status !== "veille") return { ok: false, error: "formulaire" };
  if (themes.length < 1 || themes.length > 5) return { ok: false, error: "themes" };
  if (website === null || linkedin === null || facebook === null) return { ok: false, error: "formulaire" };
  const referents: ReferentInput[] = [];
  for (const prefix of ["ref1", "ref2"]) {
    const parsed = referent(formData, prefix);
    if (parsed && "ok" in parsed) return parsed;
    if (parsed) referents.push(parsed);
  }
  if (referents.length === 0) return { ok: false, error: "referent" };
  return {
    ok: true,
    data: { name, description, themes, status, website, linkedin, facebook, referents },
  };
}

export function parsePhotoUrls(raw: string): Ok<string[]> | Fail {
  const lines = raw
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length > 6) return { ok: false, error: "photos" };
  const urls: string[] = [];
  for (const line of lines) {
    if (line.startsWith("/visuels/") && !line.includes("..") && line.length < 200) {
      urls.push(line);
      continue;
    }
    if (!safeImageSrc(line) || line.length > 500) return { ok: false, error: "photos" };
    urls.push(line);
  }
  return { ok: true, data: urls };
}

export function parseEventForm(formData: FormData): Ok<EventInput> | Fail {
  const communityId = text(formData, "communityId");
  const title = text(formData, "title");
  const startsAt = parseDateTimeLocal(text(formData, "startsAt"));
  const endsRaw = text(formData, "endsAt");
  const endsAt = endsRaw ? parseDateTimeLocal(endsRaw) : null;
  const location = text(formData, "location");
  const type = text(formData, "type");
  const description = text(formData, "description");
  const status = text(formData, "status");
  const photos = parsePhotoUrls(text(formData, "photos"));
  if (!/^[0-9a-f-]{36}$/i.test(communityId)) return { ok: false, error: "formulaire" };
  if (title.length < 3 || title.length > 160) return { ok: false, error: "formulaire" };
  if (!startsAt) return { ok: false, error: "date" };
  if (endsRaw && !endsAt) return { ok: false, error: "date" };
  if (endsAt && endsAt < startsAt) return { ok: false, error: "date" };
  if (location.length < 2 || location.length > 200) return { ok: false, error: "formulaire" };
  if (!(EVENT_TYPES as readonly string[]).includes(type)) return { ok: false, error: "formulaire" };
  if (!(EVENT_STATUSES as readonly string[]).includes(status)) return { ok: false, error: "formulaire" };
  if (description.length < 10 || description.length > 4000) return { ok: false, error: "formulaire" };
  if (!photos.ok) return photos;
  return {
    ok: true,
    data: {
      communityId,
      title,
      startsAt,
      endsAt,
      location,
      type: type as EventType,
      description,
      status: status as EventStatus,
      photoUrls: photos.data,
    },
  };
}

export function parseConventionForm(formData: FormData): Ok<ConventionInput> | Fail {
  const communityId = text(formData, "communityId");
  const object = text(formData, "object");
  const signedAt = text(formData, "signedAt");
  const expiresAt = text(formData, "expiresAt");
  const pdfUrl = optionalUrl(text(formData, "pdfUrl"));
  if (!/^[0-9a-f-]{36}$/i.test(communityId)) return { ok: false, error: "formulaire" };
  if (object.length < 8 || object.length > 500) return { ok: false, error: "formulaire" };
  if (!isIsoDate(signedAt) || !isIsoDate(expiresAt) || expiresAt < signedAt) return { ok: false, error: "date" };
  if (pdfUrl === null) return { ok: false, error: "formulaire" };
  return { ok: true, data: { communityId, object, signedAt, expiresAt, pdfUrl } };
}

export function validPassword(password: string) {
  return password.length >= 10 && password.length <= 200 && /[A-Za-zÀ-ÿ]/.test(password) && /\d/.test(password);
}

export function parseUserForm(formData: FormData, mode: "create" | "edit"): Ok<UserInput> | Fail {
  const name = text(formData, "name");
  const email = optionalEmail(text(formData, "email"));
  const role = text(formData, "role");
  const communityId = text(formData, "communityId");
  const password = text(formData, "password");
  if (name.length < 2 || name.length > 120) return { ok: false, error: "formulaire" };
  if (!email) return { ok: false, error: "email" };
  if (role !== "ADMIN_INSTITUT" && role !== "RESPONSABLE_COMMUNAUTE") return { ok: false, error: "formulaire" };
  if (role === "RESPONSABLE_COMMUNAUTE" && !/^[0-9a-f-]{36}$/i.test(communityId)) {
    return { ok: false, error: "communaute" };
  }
  if (mode === "create" || password) {
    if (!validPassword(password)) return { ok: false, error: "motdepasse" };
  }
  return { ok: true, data: { name, email, role, communityId, password } };
}

export function parsePresenceForm(formData: FormData): Ok<PresenceInput> | Fail {
  const code = text(formData, "code");
  const fullName = text(formData, "nom").replace(/\s+/g, " ");
  const email = optionalEmail(text(formData, "email"));
  const ageRange = text(formData, "age");
  const genderRaw = text(formData, "genre");
  const communeChoice = text(formData, "commune");
  const communeOther = text(formData, "commune_autre");
  const consent = formData.get("consentement") === "oui";
  if (!/^[A-Za-z0-9_-]{4,32}$/.test(code)) return { ok: false, error: "introuvable" };
  if (!consent) return { ok: false, error: "consentement" };
  if (fullName.length < 2 || fullName.length > 120) return { ok: false, error: "formulaire" };
  if (email === null) return { ok: false, error: "email" };
  if (!(AGE_RANGES as readonly string[]).includes(ageRange)) return { ok: false, error: "formulaire" };
  if (genderRaw && !(GENDERS as readonly string[]).includes(genderRaw)) return { ok: false, error: "formulaire" };
  let commune = communeChoice;
  if (communeChoice === "Autre") {
    if (communeOther.length < 2 || communeOther.length > 80) return { ok: false, error: "formulaire" };
    commune = communeOther;
  } else if (!(COMMUNES as readonly string[]).includes(communeChoice)) {
    return { ok: false, error: "formulaire" };
  }
  return {
    ok: true,
    data: {
      code,
      fullName,
      email,
      ageRange: ageRange as AgeRange,
      gender: genderRaw ? (genderRaw as Gender) : null,
      commune,
      consent,
    },
  };
}

export function parseSettingsForm(formData: FormData): Ok<{ institutionName: string; alertDays: number }> | Fail {
  const institutionName = text(formData, "institutionName");
  const alertDays = Number(text(formData, "alertDays"));
  if (institutionName.length < 2 || institutionName.length > 120) return { ok: false, error: "formulaire" };
  if (!Number.isInteger(alertDays) || alertDays < 1 || alertDays > 180) return { ok: false, error: "formulaire" };
  return { ok: true, data: { institutionName, alertDays } };
}
