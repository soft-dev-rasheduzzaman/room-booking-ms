import { getUserAndRole } from "@/lib/supabase/server";
import BookingsView, { type MyBooking } from "@/components/BookingsView";
import { one } from "@/lib/relation";
import { dhaka, fmtTime } from "@/lib/time";

export default async function MyBookings() {
  const { supabase, user } = await getUserAndRole();
  const { data } = await supabase
    .from("bookings")
    .select("id,start_time,end_time,purpose,status,rooms(name,building)")
    .eq("user_id", user!.id)
    .order("start_time", { ascending: true });

  const now = Date.now();
  const bookings: MyBooking[] = (data ?? []).map((b) => {
    const room = one(b.rooms);
    const d = dhaka(b.start_time);
    return {
      id: b.id,
      status: b.status,
      purpose: b.purpose,
      roomName: room?.name ?? "Room",
      building: room?.building ?? "",
      day: String(d.getUTCDate()),
      month: d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }),
      weekday: d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }),
      time: `${fmtTime(b.start_time)} to ${fmtTime(b.end_time)}`,
      ended: new Date(b.end_time).getTime() < now,
    };
  });

  const waiting = bookings.filter((b) => b.status === "pending" && !b.ended).length;
  const approved = bookings.filter((b) => b.status === "approved" && !b.ended).length;

  return (
    <>
      <h1 className="text-3xl font-bold md:text-4xl">My bookings</h1>
      <p className="mt-1.5 text-muted">
        {waiting} waiting for staff, {approved} approved and coming up.
      </p>
      <div className="mt-6">
        <BookingsView bookings={bookings} />
      </div>
    </>
  );
}
