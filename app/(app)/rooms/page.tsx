import Link from "next/link";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import RoomRow, { RIBBON_END, RIBBON_START, type Segment } from "@/components/RoomRow";
import { addDays, dayEndIso, dayStartIso, fmtDateLabel, isValidDate, minutesOfDay, todayDhaka } from "@/lib/time";

type SP = { type?: string; q?: string; min?: string; date?: string };

export default async function RoomsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const today = todayDhaka();
  const date = sp.date && isValidDate(sp.date) && sp.date >= today ? sp.date : today;
  const type = ["classroom", "lab", "seminar"].includes(sp.type ?? "") ? sp.type : undefined;
  const q = (sp.q ?? "").replace(/[%_,()]/g, "").slice(0, 40);
  const min = Math.max(0, Number(sp.min) || 0);

  const supabase = await createClient();
  let query = supabase.from("rooms").select("*").order("name");
  if (type) query = query.eq("type", type);
  if (q) query = query.ilike("name", `%${q}%`);
  if (min) query = query.gte("capacity", min);
  const { data: rooms } = await query;

  const { data: slots } = await supabase
    .from("bookings")
    .select("room_id,start_time,end_time,status")
    .in("status", ["pending", "approved"])
    .lt("start_time", dayEndIso(date))
    .gt("end_time", dayStartIso(date))
    .order("start_time");

  const nowMin = date === today ? minutesOfDay(new Date().toISOString()) : null;
  const dayStart = new Date(dayStartIso(date)).getTime();
  const toDayMin = (iso: string) => Math.round((new Date(iso).getTime() - dayStart) / 60000);

  const href = (over: Partial<SP>) => {
    const p = new URLSearchParams();
    const merged = { type, q: q || undefined, min: min ? String(min) : undefined, date, ...over };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, String(v)));
    return `/rooms?${p.toString()}`;
  };

  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const types = [
    { v: undefined, l: "All rooms" },
    { v: "classroom", l: "Classrooms" },
    { v: "lab", l: "Labs" },
    { v: "seminar", l: "Seminar rooms" },
  ];

  return (
    <>
      <h1 className="text-3xl font-bold md:text-4xl">Find a room</h1>
      <p className="mt-1.5 text-muted">Pick a day, check the timeline, then send a request.</p>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Day">
        {days.map((d, i) => (
          <Link
            key={d}
            href={href({ date: d })}
            aria-current={d === date ? "date" : undefined}
            className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              d === date ? "bg-pine-900 text-white" : "bg-white text-pine-700 ring-1 ring-inset ring-line hover:bg-pine-50"
            }`}
          >
            {i === 0 ? "Today" : fmtDateLabel(d)}
          </Link>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Room type">
          {types.map((t) => (
            <Link
              key={t.l}
              href={href({ type: t.v })}
              aria-current={t.v === type ? "true" : undefined}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                t.v === type ? "bg-signal text-pine-950" : "bg-pine-100 text-pine-700 hover:bg-pine-200"
              }`}
            >
              {t.l}
            </Link>
          ))}
        </div>
        <form className="ml-auto flex gap-2" action="/rooms">
          <input type="hidden" name="date" value={date} />
          {type && <input type="hidden" name="type" value={type} />}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search by name"
              aria-label="Search rooms by name"
              className="w-44 rounded-md border border-line bg-white py-2 pl-9 pr-3 text-sm focus:border-pine-600 focus:outline-none focus:ring-2 focus:ring-pine-600/20"
            />
          </div>
          <input
            name="min"
            type="number"
            min={0}
            defaultValue={min || ""}
            placeholder="Seats"
            aria-label="Minimum seats"
            className="w-20 rounded-md border border-line bg-white px-3 py-2 text-sm focus:border-pine-600 focus:outline-none focus:ring-2 focus:ring-pine-600/20"
          />
          <button className="rounded-md bg-pine-900 px-4 py-2 text-sm font-semibold text-white hover:bg-pine-800">Apply</button>
        </form>
      </div>

      <section className="mt-6 overflow-hidden rounded-xl border border-line bg-white" aria-label="Rooms">
        <div className="hidden items-end gap-x-6 border-b border-line bg-pine-50 px-5 py-2.5 text-xs font-semibold text-muted md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,2fr)_auto]">
          <span>{rooms?.length ?? 0} rooms on {fmtDateLabel(date)}</span>
          <div className="flex justify-between">
            {[8, 10, 12, 14, 16, 18, 20].map((h) => (
              <span key={h}>{h}:00</span>
            ))}
          </div>
          <span className="w-[5.5rem]" />
        </div>
        {rooms?.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-semibold">No rooms match those filters</p>
            <p className="mt-1 text-sm text-muted">Try a different type or lower the seat count.</p>
            <Link href="/rooms" className="mt-4 inline-block text-sm font-semibold text-pine-700 underline">Clear filters</Link>
          </div>
        ) : (
          <ul>
            {rooms?.map((r) => {
              const segs: Segment[] = (slots ?? [])
                .filter((s) => s.room_id === r.id)
                .map((s) => ({ startMin: toDayMin(s.start_time), endMin: toDayMin(s.end_time), status: s.status }))
                .filter((s) => s.endMin > RIBBON_START && s.startMin < RIBBON_END);
              const busyNow = nowMin === null ? null : segs.some((s) => s.startMin <= nowMin && s.endMin > nowMin);
              return (
                <RoomRow key={r.id} room={r} segments={segs} date={date} dateLabel={fmtDateLabel(date)} busyNow={busyNow} nowMin={nowMin} />
              );
            })}
          </ul>
        )}
      </section>

      <div className="mt-4 flex flex-wrap gap-5 text-xs text-muted">
        <span className="flex items-center gap-2"><i className="inline-block h-3 w-5 rounded-sm bg-pine-700" /> Approved</span>
        <span className="flex items-center gap-2"><i className="hatch inline-block h-3 w-5 rounded-sm" /> Waiting for staff</span>
        <span className="flex items-center gap-2"><i className="inline-block h-3 w-0.5 bg-bad" /> Current time</span>
      </div>
    </>
  );
}
