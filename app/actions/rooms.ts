"use server";
import { revalidatePath } from "next/cache";
import { getUserAndRole } from "@/lib/supabase/server";

type State = { error?: string; success?: string };

export async function addRoom(_: unknown, fd: FormData): Promise<State> {
  const { supabase, user, role } = await getUserAndRole();
  if (!user || role !== "admin") return { error: "Only staff admins can add rooms." };
  const name = String(fd.get("name") ?? "").trim().slice(0, 60);
  const type = String(fd.get("type") ?? "");
  const building = String(fd.get("building") ?? "").trim().slice(0, 60);
  const capacity = Number(fd.get("capacity"));
  const equipment = String(fd.get("equipment") ?? "").trim().slice(0, 120) || null;
  if (name.length < 2) return { error: "Enter a room name." };
  if (!["classroom", "lab", "seminar"].includes(type)) return { error: "Choose a room type." };
  if (building.length < 2) return { error: "Enter the building." };
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 1000) return { error: "Capacity must be between 1 and 1000." };

  const { data, error } = await supabase
    .from("rooms")
    .insert({ name, type, building, capacity, equipment })
    .select("id")
    .single();
  if (error) return { error: error.code === "23505" ? "A room with that name already exists." : "Could not add the room." };
  await supabase.from("audit_log").insert({ actor_id: user.id, action: `room_added: ${name}`, target_id: data?.id });
  revalidatePath("/admin/rooms");
  revalidatePath("/rooms");
  return { success: `${name} added.` };
}

export async function deleteRoom(fd: FormData) {
  const { supabase, user, role } = await getUserAndRole();
  if (!user || role !== "admin") throw new Error("Forbidden");
  const id = String(fd.get("id"));
  const { data: room } = await supabase.from("rooms").select("name").eq("id", id).single();
  const { error } = await supabase.from("rooms").delete().eq("id", id);
  if (!error) await supabase.from("audit_log").insert({ actor_id: user.id, action: `room_deleted: ${room?.name ?? id}` });
  revalidatePath("/admin/rooms");
  revalidatePath("/admin");
  revalidatePath("/rooms");
}
