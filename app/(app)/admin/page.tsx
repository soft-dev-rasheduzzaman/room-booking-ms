import { redirect } from "next/navigation";
import { Inbox } from "lucide-react";
import { getUserAndRole } from "@/lib/supabase/server";
import ReviewButtons from "@/components/ReviewButtons";
import StatusPill from "@/components/StatusPill";
import { one } from "@/lib/relation";
import { fmtDay, fmtTime, fmtWhen, initials } from "@/lib/time";

const FK_USER = "profiles!bookings_user_id_fkey";

export default async function AdminPage() {
  const { supabase, user, role, name } = await getUserAndRole();
  if (!user || role !== "admin") redirect("/rooms");

  const now = new Date().toISOString();
  const weekEnd = new Date(Date.now() + 7 * 864e5).toISOString();

  const [pendingRes, recentRes, weekRes, roomsRes, usersRes, logsRes] = await Promise.all([
    supabase
      .from("bookings")
      .select(`id,start_time,end_time,purpose,rooms(name,building),${FK_USER}(full_name,club_name)`)
      .eq("status", "pending")
      .order("start_time"),
    supabase
      .from("bookings")
      .select(`id,status,start_time,end_time,rooms(name),${FK_USER}(full_name)`)
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("bookings")
      .select("room_id,start_time,end_time,rooms(name)")
      .eq("status", "approved")
      .gte("start_time", now)
      .lt("start_time", weekEnd),
    supabase.from("rooms").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase
      .from("audit_log")
      .select("id,action,created_at,profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const pending = pendingRes.data ?? [];
  const week = weekRes.data ?? [];

  const hours = new Map<string, number>();
  week.forEach((b) => {
    const n = one(b.rooms)?.name ?? "Room";
    hours.set(n, (hours.get(n) ?? 0) + (new Date(b.end_time).getTime() - new Date(b.start_time).getTime()) / 36e5);
  });
  const usage = [...hours.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxHours = Math.max(1, ...usage.map((u) => u[1]));

  const kpis = [
    { label: "Waiting for a decision", value: pending.length },
    { label: "Approved, next 7 days", value: week.length },
    { label: "Rooms", value: roomsRes.count ?? 0 },
    { label: "Registered users", value: usersRes.count ?? 0 },
  ];

  return (
    <>
      <h1 className="text-3xl font-bold md:text-4xl">Dashboard</h1>
      <p className="mt-1.5 text-muted">Hello {name?.split(" ")[0]}. {pending.length ? `${pending.length} request${pending.length > 1 ? "s need" : " needs"} a decision.` : "You are all caught up."}</p>

      <dl className="mt-6 grid grid-cols-2 divide-x divide-y divide-line overflow-hidden rounded-xl border border-line bg-white lg:grid-cols-4 lg:divide-y-0">
        {kpis.map((k) => (
          <div key={k.label} className="px-5 py-4">
            <dd className="font-display text-4xl font-extrabold">{k.value}</dd>
            <dt className="mt-0.5 text-sm text-muted">{k.label}</dt>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section aria-labelledby="queue" className="overflow-hidden rounded-xl border border-line bg-white">
            <h2 id="queue" className="border-b border-line bg-pine-50 px-5 py-3 text-base font-bold">Needs your decision</h2>
            {pending.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <Inbox className="mx-auto size-10 text-pine-200" />
                <p className="mt-3 font-semibold">No pending requests</p>
                <p className="mt-1 text-sm text-muted">New requests from students and clubs will appear here.</p>
              </div>
            ) : (
              <ul>
                {pending.map((b) => {
                  const room = one(b.rooms);
                  const who = one(b.profiles as { full_name?: string; club_name?: string } | { full_name?: string; club_name?: string }[] | null);
                  return (
                    <li key={b.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line px-5 py-4 last:border-b-0">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-pine-100 text-sm font-bold text-pine-700">
                        {initials(who?.full_name)}
                      </span>
                      <div className="min-w-0 flex-1 basis-60">
                        <p className="font-semibold">
                          {who?.full_name ?? "Unknown"}
                          {who?.club_name && <span className="ml-2 rounded-full bg-pine-100 px-2 py-0.5 text-xs font-medium text-pine-700">{who.club_name}</span>}
                        </p>
                        <p className="text-sm">
                          {room?.name}, {room?.building}
                        </p>
                        <p className="text-sm text-muted">
                          {fmtDay(b.start_time)}, {fmtTime(b.start_time)} to {fmtTime(b.end_time)}
                        </p>
                        <p className="mt-1 text-sm italic text-muted">&ldquo;{b.purpose}&rdquo;</p>
                      </div>
                      <ReviewButtons id={b.id} />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="recent" className="overflow-hidden rounded-xl border border-line bg-white">
            <h2 id="recent" className="border-b border-line bg-pine-50 px-5 py-3 text-base font-bold">Latest requests</h2>
            <ul>
              {(recentRes.data ?? []).map((b) => {
                const who = one(b.profiles as { full_name?: string } | { full_name?: string }[] | null);
                return (
                  <li key={b.id} className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3 text-sm last:border-b-0">
                    <span className="min-w-0 flex-1 basis-48">
                      <span className="font-semibold">{one(b.rooms)?.name}</span>
                      <span className="text-muted"> for {who?.full_name}, {fmtDay(b.start_time)} {fmtTime(b.start_time)}</span>
                    </span>
                    <StatusPill status={b.status} />
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <div className="space-y-6">
          <section aria-labelledby="usage" className="rounded-xl border border-line bg-white p-5">
            <h2 id="usage" className="text-base font-bold">Busiest rooms this week</h2>
            <p className="text-sm text-muted">Approved hours, next 7 days</p>
            {usage.length === 0 ? (
              <p className="mt-5 text-sm text-muted">No approved bookings yet.</p>
            ) : (
              <ul className="mt-4 space-y-3.5">
                {usage.map(([room, h]) => (
                  <li key={room}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium">{room}</span>
                      <span className="text-muted">{h % 1 ? h.toFixed(1) : h} h</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-pine-50">
                      <div className="h-full rounded-full bg-pine-700" style={{ width: `${(h / maxHours) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="activity" className="rounded-xl border border-line bg-white p-5">
            <h2 id="activity" className="text-base font-bold">Admin activity</h2>
            <p className="text-sm text-muted">Every decision is logged</p>
            {(logsRes.data ?? []).length === 0 ? (
              <p className="mt-5 text-sm text-muted">No activity yet.</p>
            ) : (
              <ol className="mt-4 space-y-3 border-l border-line pl-4">
                {(logsRes.data ?? []).map((l) => (
                  <li key={l.id} className="relative text-sm">
                    <span className="absolute -left-[1.3rem] top-1.5 size-2 rounded-full bg-signal" />
                    <p className="font-medium">{l.action.replace("booking_", "Booking ").replace("room_", "Room ").replace("_", " ")}</p>
                    <p className="text-xs text-muted">{one(l.profiles as { full_name?: string } | { full_name?: string }[] | null)?.full_name}, {fmtWhen(l.created_at)}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
