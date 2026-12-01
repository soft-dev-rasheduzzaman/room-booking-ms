"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isLimited, recordFail, clearFails } from "@/lib/ratelimit";

type State = { error?: string };

export async function login(_: unknown, fd: FormData): Promise<State> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const h = await headers();
  const ip = h.get("cf-connecting-ip") ?? h.get("x-forwarded-for") ?? "local";
  const key = `${ip}:${email}`;
  if (isLimited(key)) return { error: "Too many failed attempts. Try again in 15 minutes." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    recordFail(key);
    return { error: "Invalid email or password." };
  }
  clearFails(key);
  redirect("/rooms");
}

export async function register(_: unknown, fd: FormData): Promise<State> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const full_name = String(fd.get("full_name") ?? "").trim().slice(0, 80);
  const club_name = String(fd.get("club_name") ?? "").trim().slice(0, 80);
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (full_name.length < 2) return { error: "Enter your full name." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name, club_name } },
  });
  if (error) return { error: error.message };
  redirect("/rooms");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
