import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { draftBilan } from "@/lib/ai-server";
import { canManageEvent, conventionAccess, conventionScope } from "@/lib/authz";
import { bilanFromStats } from "@/lib/bilan";
import { conventionStatus } from "@/lib/convention-status";
import { isCheckInOpen, parsePeriod } from "@/lib/dates";
import { withFallback } from "@/lib/fallback";
import type { ImpactStats } from "@/lib/impact";
import { parsePresenceForm } from "@/lib/parsers";
import { isDuplicatePresence } from "@/lib/presence-rules";
import { isAdminPath } from "@/lib/roles";
import { stripObviousPii } from "@/lib/utils";

const now = new Date("2026-12-15T10:00:00.000Z");

const stats: ImpactStats = {
  from: "2026-01-01",
  to: "2026-12-15",
  communitiesActive: 7,
  eventsRealized: 29,
  eventsPlanned: 6,
  eventsCancelled: 3,
  participations: 380,
  uniqueParticipants: 210,
  womenCount: 120,
  genderedCount: 260,
  womenPercent: 46.2,
  ages: [{ key: "18_24", label: "18-24 ans", count: 140 }],
  themes: [{ theme: "Développement web", events: 12, participations: 160 }],
  monthly: [{ month: "2026-03", label: "mars 26", events: 4, participations: 70 }],
  topCommunities: [{ name: "Lomé Dev Circle", events: 6, participations: 90 }],
  topCommunes: [],
  conventions: { active: 4, renew: 1, expired: 1 },
  communitiesWithoutConvention: ["Design & Produit TG"],
};

describe("statut des conventions", () => {
  it("distingue expirée, à renouveler et active", () => {
    expect(conventionStatus(new Date("2026-12-14T12:00:00.000Z"), now)).toBe("expiree");
    expect(conventionStatus(new Date("2026-12-15T12:00:00.000Z"), now)).toBe("a_renouveler");
    expect(conventionStatus(new Date("2027-01-13T12:00:00.000Z"), now)).toBe("a_renouveler");
    expect(conventionStatus(new Date("2027-01-14T12:00:00.000Z"), now)).toBe("active");
    expect(conventionStatus(new Date("2027-06-01T12:00:00.000Z"), now, 30)).toBe("active");
  });
});

describe("autorisations", () => {
  const admin = { role: "ADMIN_INSTITUT" as const, communityId: null };
  const responsable = { role: "RESPONSABLE_COMMUNAUTE" as const, communityId: "comm-a" };

  it("ferme le registre des conventions", () => {
    expect(conventionAccess(null, "comm-a")).toBe("none");
    expect(conventionAccess(admin, "comm-b")).toBe("write");
    expect(conventionAccess(responsable, "comm-a")).toBe("read");
    expect(conventionAccess(responsable, "comm-b")).toBe("none");
    expect(conventionScope(admin)).toBe("all");
    expect(conventionScope(responsable)).toBe("comm-a");
    expect(conventionScope(null)).toBe("none");
  });

  it("limite la gestion d'un événement à sa communauté", () => {
    expect(canManageEvent(admin, "comm-b")).toBe(true);
    expect(canManageEvent(responsable, "comm-a")).toBe(true);
    expect(canManageEvent(responsable, "comm-b")).toBe(false);
    expect(canManageEvent(null, "comm-a")).toBe(false);
  });

  it("reconnaît les chemins d'administration", () => {
    expect(isAdminPath("/espace/utilisateurs")).toBe(true);
    expect(isAdminPath("/espace/utilisateurs/abc")).toBe(true);
    expect(isAdminPath("/espace/conventions")).toBe(false);
    expect(isAdminPath("/espace")).toBe(false);
  });
});

describe("émargement", () => {
  it("ouvre seulement le jour de l'événement", () => {
    expect(isCheckInOpen(new Date("2026-12-15T23:00:00.000Z"), new Date("2026-12-15T23:30:00.000Z"))).toBe(true);
    expect(isCheckInOpen(new Date("2026-12-15T23:00:00.000Z"), new Date("2026-12-16T00:30:00.000Z"))).toBe(false);
  });

  it("bloque le doublon par courriel ou cookie, pas les deux vides", () => {
    expect(isDuplicatePresence([{ emailHash: "a", cookieHash: null }], { emailHash: "a", cookieHash: null })).toBe(true);
    expect(isDuplicatePresence([{ emailHash: null, cookieHash: "c" }], { emailHash: null, cookieHash: "c" })).toBe(true);
    expect(isDuplicatePresence([{ emailHash: null, cookieHash: null }], { emailHash: null, cookieHash: null })).toBe(false);
    expect(isDuplicatePresence([{ emailHash: "a", cookieHash: "c" }], { emailHash: "b", cookieHash: null })).toBe(false);
  });

  it("exige le consentement", () => {
    const form = new FormData();
    form.set("code", "IFT01AB");
    form.set("nom", "Ama Test");
    form.set("age", "18_24");
    form.set("commune", "Bè");
    expect(parsePresenceForm(form).ok).toBe(false);
    form.set("consentement", "oui");
    expect(parsePresenceForm(form).ok).toBe(true);
  });
});

describe("fallback IA", () => {
  it("n'appelle pas le modèle sans clé", async () => {
    const run = vi.fn(async () => "texte");
    const result = await withFallback({ enabled: false, run, fallback: () => "gabarit" });
    expect(result).toEqual({ value: "gabarit", source: "gabarit" });
    expect(run).not.toHaveBeenCalled();
  });

  it("retombe sur le gabarit si le modèle échoue", async () => {
    const result = await withFallback({
      enabled: true,
      run: async () => {
        throw new Error("quota");
      },
      fallback: () => "gabarit",
    });
    expect(result.source).toBe("gabarit");
  });

  it("produit un bilan chiffré sans données personnelles", async () => {
    const content = bilanFromStats(stats);
    expect(content.synthese).toContain("29");
    expect(content.synthese).toContain("Lomé Dev Circle");
    expect(JSON.stringify(content)).not.toMatch(/@/);
    delete process.env.GEMINI_API_KEY;
    const drafted = await draftBilan(stats);
    expect(drafted.source).toBe("gabarit");
    process.env.GEMINI_API_KEY = "invalid";
    vi.stubGlobal("fetch", vi.fn(async () => new Response("quota", { status: 429 })));
    const failed = await draftBilan(stats);
    expect(failed.source).toBe("gabarit");
    expect(failed.content.recommandations.length).toBeGreaterThan(0);
    vi.unstubAllGlobals();
    delete process.env.GEMINI_API_KEY;
  });

  it("retire les coordonnées des notes", () => {
    expect(stripObviousPii("Écrire à ada@exemple.tg ou au +228 90 12 13 14")).not.toMatch(/@|90 12/);
  });
});

describe("période", () => {
  it("refuse une période incohérente", () => {
    expect(parsePeriod("2026-12-01", "2026-01-01", now)).toEqual(parsePeriod(undefined, undefined, now));
  });
});

describe("pages publiques", () => {
  it("n'affichent pas les noms des participants", () => {
    const eventPage = readFileSync("src/app/(public)/evenements/[slug]/page.tsx", "utf8");
    const home = readFileSync("src/app/(public)/page.tsx", "utf8");
    expect(eventPage).not.toContain("fullName");
    expect(home).not.toContain("fullName");
  });
});
