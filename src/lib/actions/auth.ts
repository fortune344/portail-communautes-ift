"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  try {
    await signIn("credentials", { email, password, redirectTo: "/espace" });
  } catch (error) {
    if (error instanceof AuthError) redirect("/connexion?erreur=identifiants");
    throw error;
  }
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}
