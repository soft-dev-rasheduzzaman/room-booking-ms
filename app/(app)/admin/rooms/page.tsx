import { redirect } from "next/navigation";
import { getUserAndRole } from "@/lib/supabase/server";
import AddRoomForm from "@/components/AddRoomForm";
import DeleteRoomButton from "@/components/DeleteRoomButton";
import { one } from "@/lib/relation";

const typeLabel: Record<string, string> = { classroom: "Classroom", lab: "Lab", seminar: "Seminar room" };

export default async function ManageRooms() {
  const { supabase, user, role } = await getUserAndRole();
  if (!user || role !== "admin") redirect("/rooms");
  const { data: rooms } = await supabase.from("rooms").select("*, bookings(count)").order("name");

  return (
    <>
      <h1 className="text-3xl font-bold md:text-4xl">Manage rooms</h1>
      <p className="mt-1.5 text-muted">Add the rooms students and clubs can request. New rooms show up on the room list straight away.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <section className="overflow-hidden rounded-xl border border-line bg-white" aria-label="All rooms">
          <div className="border-b border-line bg-pine-50 px-5 py-3 text-sm font-semibold">{rooms?.length ?? 0} rooms</div>
          <ul>
            {rooms?.map((r) => {
              const n = Number((one(r.bookings) as { count?: number } | undefined)?.count ?? 0);
              return (
                <li key={r.id} className="flex items-center gap-4 border-b border-line px-5 py-3.5 last:border-b-0">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-sm text-muted">
                      {typeLabel[r.type]} in {r.building}, {r.capacity} seats
                    </p>
                  </div>
                  <span className="hidden text-sm text-muted sm:block">{n} booking{n === 1 ? "" : "s"}</span>
                  <DeleteRoomButton id={r.id} name={r.name} bookings={n} />
                </li>
              );
            })}
          </ul>
        </section>
        <section className="h-fit rounded-xl border border-line bg-white p-5" aria-label="Add a room">
          <h2 className="mb-4 text-lg font-bold">Add a room</h2>
          <AddRoomForm />
        </section>
      </div>
    </>
  );
}
