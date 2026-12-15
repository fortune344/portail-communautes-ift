import { createHash, randomBytes } from "node:crypto";

export function hashSecret(value: string) {
  const pepper = process.env.AUTH_SECRET;
  if (!pepper) throw new Error("AUTH_SECRET manquant");
  return createHash("sha256").update(`${pepper}:${value}`).digest("hex");
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function hashEmail(email: string) {
  return hashSecret(normalizeEmail(email));
}

export function newToken(bytes = 18) {
  return randomBytes(bytes).toString("base64url");
}
