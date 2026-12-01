"use server";
import { revalidatePath } from "next/cache";
import { getUserAndRole } from "@/lib/supabase/server";

type State = { error?: string; success?: string };

export async function createBooking(_: unknown, fd: FormData): Promise<State> {
  const { supabase, user } = await getUserAndRole();
  if (!user) return { error: "Please log in." };
  const room_id = String(fd.get("room_id"));
  const start = new Date(String(fd.get("start")));
  const end = new Date(String(fd.get("end")));
  const purpose = String(fd.get("purpose") ?? "").trim().slice(0, 200);
  if (isNaN(+start) || isNaN(+end)) return { error: "Pick valid start and end times." };
  if (end <= start) return { error: "End time must be after start time." };
  if (start < new Date()) return { error: "You cannot book a time in the past." };
  if (purpose.length < 3) return { error: "Please enter a purpose." };

  const { error } = await supabase.from("bookings").insert({
    room_id,
    user_id: user.id,
    start_time: start.toISOString(),
    end_time: end.toISOString(),
    purpose,
  });
  if (error)
    return {
      error:
        error.code === "23P01"
          ? "That slot clashes with an existing pending or approved booking."
          : "Could not create the booking.",
    };
  revalidatePath("/rooms");
  revalidatePath("/my-bookings");
  revalidatePath("/admin");
  return { success: "Request sent. Waiting for admin approval." };
}

export async function cancelBooking(fd: FormData) {
  const { supabase, user } = await getUserAndRole();
  if (!user) return;
  await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", String(fd.get("id")))
    .eq("user_id", user.id)
    .in("status", ["pending", "approved"]);
  revalidatePath("/my-bookings");
  revalidatePath("/rooms");
  revalidatePath("/admin");
}

export async function reviewBooking(fd: FormData) {
  const { supabase, user, role } = await getUserAndRole();
  if (!user || role !== "admin") throw new Error("Forbidden");
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  if (!["approved", "rejected"].includes(status)) throw new Error("Bad status");
  const { error } = await supabase
    .from("bookings")
    .update({ status, reviewed_by: user.id })
    .eq("id", id)
    .eq("status", "pending");
  if (!error)
    await supabase
      .from("audit_log")
      .insert({ actor_id: user.id, action: `booking_${status}`, target_id: id });
  revalidatePath("/admin");
  revalidatePath("/rooms");
  revalidatePath("/my-bookings");
}
