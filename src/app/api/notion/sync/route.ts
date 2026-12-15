import { NextResponse } from "next/server";
import { syncNotion } from "@/lib/notion";
import { currentUser } from "@/lib/session";

export const runtime = "nodejs";

export async function POST() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  const result = await syncNotion(user);
  return NextResponse.json(result, { status: result.ok ? 200 : user.role === "ADMIN_INSTITUT" ? 422 : 403 });
}
