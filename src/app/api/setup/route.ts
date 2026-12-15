import path from "node:path";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { runSeed } from "@/lib/db/seed";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = process.env.SETUP_SECRET;
  if (!secret || request.headers.get("x-setup-secret") !== secret) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  if (!process.env.DATABASE_URL || !process.env.AUTH_SECRET) {
    return NextResponse.json({ error: "DATABASE_URL et AUTH_SECRET sont requis." }, { status: 400 });
  }
  await migrate(getDb(), { migrationsFolder: path.join(process.cwd(), "drizzle") });
  const result = await runSeed({ force: false });
  return NextResponse.json(result);
}
