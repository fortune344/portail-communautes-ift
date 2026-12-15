export type PresenceKey = { emailHash: string | null; cookieHash: string | null };

/** Anti-doublon : même courriel hashé ou même cookie, sur un même événement. */
export function isDuplicatePresence(existing: PresenceKey[], input: PresenceKey) {
  return existing.some(
    (row) =>
      (input.emailHash !== null && row.emailHash !== null && row.emailHash === input.emailHash) ||
      (input.cookieHash !== null && row.cookieHash !== null && row.cookieHash === input.cookieHash),
  );
}
