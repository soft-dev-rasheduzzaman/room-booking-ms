"use client";
import { useActionState, useRef, useState } from "react";
import { AlertTriangle, CircleCheck, FlaskConical, Loader2, Presentation, School, Users, X } from "lucide-react";
import { createBooking } from "@/app/actions/bookings";

export type Segment = { startMin: number; endMin: number; status: string };
export type Room = { id: string; name: string; type: string; building: string; capacity: number; equipment: string | null };

export const RIBBON_START = 8 * 60;
export const RIBBON_END = 20 * 60;
const SPAN = RIBBON_END - RIBBON_START;

const typeMeta: Record<string, { label: string; Icon: React.ComponentType<{ className?: string }> }> = {
  classroom: { label: "Classroom", Icon: School },
  lab: { label: "Lab", Icon: FlaskConical },
  seminar: { label: "Seminar room", Icon: Presentation },
};

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
const options = (from: number, to: number) => {
  const out: string[] = [];
  for (let m = from; m <= to; m += 30) out.push(hhmm(m));
  return out;
};

const field =
  "w-full rounded-md border border-line bg-white px-3 py-2 text-sm focus:border-pine-600 focus:outline-none focus:ring-2 focus:ring-pine-600/20";

function BookingForm({ room, date, dateLabel, segments, nowMin, onDone }: {
  room: Room; date: string; dateLabel: string; segments: Segment[]; nowMin: number | null; onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(createBooking, {});
  const firstFree = nowMin === null ? RIBBON_START + 60 : Math.min(RIBBON_END - 60, Math.ceil((nowMin + 1) / 30) * 30);
  const [start, setStart] = useState(hhmm(firstFree));
  const [end, setEnd] = useState(hhmm(Math.min(RIBBON_END, firstFree + 60)));
  const [purpose, setPurpose] = useState("");

  const s = toMin(start);
  const e = toMin(end);
  const clash = segments.some((g) => g.startMin < e && g.endMin > s);
  const passed = nowMin !== null && s <= nowMin;

  if (state.success) {
    return (
      <div className="px-6 py-10 text-center">
        <CircleCheck className="mx-auto size-12 text-ok" />
        <h3 className="mt-4 text-xl font-bold">Request sent</h3>
        <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
          {room.name} on {dateLabel}, {start} to {end}. Staff will approve or reject it. Track it in My bookings.
        </p>
        <button onClick={onDone} className="mt-6 rounded-md bg-pine-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-pine-800">
          Done
        </button>
      </div>
    );
  }

  return (
    <form
      className="space-y-4 px-6 pb-6"
      action={(fd) => {
        fd.set("start", new Date(`${date}T${start}:00+06:00`).toISOString());
        fd.set("end", new Date(`${date}T${end}:00+06:00`).toISOString());
        formAction(fd);
      }}
    >
      <input type="hidden" name="room_id" value={room.id} />
      <div className="rounded-md bg-pine-50 px-3.5 py-2.5 text-sm">
        <span className="font-semibold">{dateLabel}</span>
        <span className="text-muted"> (change the day on the room list)</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`s-${room.id}`} className="mb-1.5 block text-sm font-semibold">From</label>
          <select
            id={`s-${room.id}`}
            value={start}
            onChange={(ev) => {
              setStart(ev.target.value);
              if (toMin(end) <= toMin(ev.target.value)) setEnd(hhmm(Math.min(RIBBON_END, toMin(ev.target.value) + 60)));
            }}
            className={field}
          >
            {options(RIBBON_START, RIBBON_END - 30).map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`e-${room.id}`} className="mb-1.5 block text-sm font-semibold">To</label>
          <select id={`e-${room.id}`} value={end} onChange={(ev) => setEnd(ev.target.value)} className={field}>
            {options(s + 30, RIBBON_END).map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor={`p-${room.id}`} className="mb-1.5 block text-sm font-semibold">What is it for?</label>
        <textarea
          id={`p-${room.id}`}
          name="purpose"
          required
          minLength={3}
          maxLength={200}
          rows={3}
          value={purpose}
          onChange={(ev) => setPurpose(ev.target.value)}
          placeholder="Club meeting, exam revision, workshop"
          className={field}
        />
        <p className="mt-1 text-right text-xs text-muted">{purpose.length}/200</p>
      </div>

      {clash && (
        <p className="flex items-start gap-2 rounded-md bg-signal-soft px-3 py-2.5 text-sm text-signal-deep">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          This time overlaps a booking that is already waiting or approved. The server will reject it.
        </p>
      )}
      {passed && !clash && (
        <p className="flex items-start gap-2 rounded-md bg-signal-soft px-3 py-2.5 text-sm text-signal-deep">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          That start time has already passed.
        </p>
      )}
      {state.error && (
        <p role="alert" className="flex items-start gap-2 rounded-md bg-bad-soft px-3 py-2.5 text-sm text-bad">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          {state.error}
        </p>
      )}

      <button
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-md bg-pine-900 py-2.5 text-sm font-semibold text-white hover:bg-pine-800 disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        Send request
      </button>
    </form>
  );
}

export default function RoomRow({ room, segments, date, dateLabel, busyNow, nowMin }: {
  room: Room; segments: Segment[]; date: string; dateLabel: string; busyNow: boolean | null; nowMin: number | null;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [formKey, setFormKey] = useState(0);
  const meta = typeMeta[room.type] ?? typeMeta.classroom;
  const Icon = meta.Icon;
  const close = () => {
    ref.current?.close();
    setFormKey((k) => k + 1);
  };
  const pct = (m: number) => ((Math.min(Math.max(m, RIBBON_START), RIBBON_END) - RIBBON_START) / SPAN) * 100;

  return (
    <li className="grid items-center gap-x-6 gap-y-3 border-b border-line px-5 py-4 last:border-b-0 md:grid-cols-[minmax(0,1.15fr)_minmax(0,2fr)_auto]">
      <div className="flex items-start gap-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-pine-100 text-pine-700">
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold">{room.name}</h3>
          <p className="text-sm text-muted">{meta.label} in {room.building}</p>
          <p className="mt-1 flex items-center gap-3 text-xs text-muted">
            <span className="flex items-center gap-1"><Users className="size-3.5" />{room.capacity} seats</span>
            {room.equipment && <span className="truncate">{room.equipment}</span>}
          </p>
        </div>
      </div>

      <div>
        <div
          className="relative h-7 overflow-hidden rounded-md bg-pine-50 ring-1 ring-inset ring-line"
          role="img"
          aria-label={
            segments.length === 0
              ? `${room.name} has no bookings on ${dateLabel}`
              : `${room.name} is booked ${segments.map((g) => `${hhmm(g.startMin)} to ${hhmm(g.endMin)}`).join(", ")} on ${dateLabel}`
          }
        >
          {[2, 4, 6, 8, 10].map((h) => (
            <span key={h} className="absolute inset-y-0 w-px bg-line" style={{ left: `${(h / 12) * 100}%` }} />
          ))}
          {segments.map((g, i) => (
            <span
              key={i}
              title={`${hhmm(g.startMin)} to ${hhmm(g.endMin)}, ${g.status === "approved" ? "approved" : "waiting for staff"}`}
              className={`absolute inset-y-1 rounded-sm ${g.status === "approved" ? "bg-pine-700" : "hatch"}`}
              style={{ left: `${pct(g.startMin)}%`, width: `${Math.max(pct(g.endMin) - pct(g.startMin), 1.5)}%` }}
            />
          ))}
          {nowMin !== null && nowMin >= RIBBON_START && nowMin <= RIBBON_END && (
            <span className="absolute inset-y-0 w-0.5 bg-bad" style={{ left: `${pct(nowMin)}%` }} title="Now" />
          )}
        </div>
        <p className="mt-1.5 text-xs text-muted">
          {segments.length === 0 ? "Free all day" : `${segments.length} booking${segments.length > 1 ? "s" : ""} on this day`}
          {busyNow !== null && (
            <span className={`ml-2 font-semibold ${busyNow ? "text-bad" : "text-ok"}`}>{busyNow ? "In use now" : "Free now"}</span>
          )}
        </p>
      </div>

      <div className="md:justify-self-end">
        <button
          onClick={() => ref.current?.showModal()}
          className="w-full rounded-md bg-pine-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pine-800 md:w-auto"
        >
          Request
        </button>
      </div>

      <dialog
        ref={ref}
        onClick={(e) => e.target === ref.current && close()}
        className="m-auto w-[min(28rem,92vw)] rounded-xl bg-white p-0 text-pine-950 shadow-2xl"
      >
        <div className="flex items-start justify-between px-6 pb-4 pt-6">
          <div>
            <h3 className="text-xl font-bold">Request {room.name}</h3>
            <p className="text-sm text-muted">{room.building}, up to {room.capacity} people</p>
          </div>
          <button onClick={close} aria-label="Close" className="rounded-md p-1.5 text-muted hover:bg-pine-50">
            <X className="size-5" />
          </button>
        </div>
        <BookingForm key={formKey} room={room} date={date} dateLabel={dateLabel} segments={segments} nowMin={nowMin} onDone={close} />
      </dialog>
    </li>
  );
}
