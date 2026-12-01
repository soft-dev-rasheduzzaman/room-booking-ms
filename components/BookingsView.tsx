"use client";
import Link from "next/link";
import { useState } from "react";
import { CalendarX2, Clock3 } from "lucide-react";
import { cancelBooking } from "@/app/actions/bookings";
import StatusPill from "./StatusPill";

export type MyBooking = {
  id: string;
  status: string;
  purpose: string;
  roomName: string;
  building: string;
  day: string;
  month: string;
  weekday: string;
  time: string;
  ended: boolean;
};

const tabs = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
  { id: "closed", label: "Cancelled and rejected" },
] as const;

export default function BookingsView({ bookings }: { bookings: MyBooking[] }) {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("upcoming");
  const matches = (id: string, b: MyBooking) =>
    id === "upcoming"
      ? ["pending", "approved"].includes(b.status) && !b.ended
      : id === "past"
        ? b.status === "approved" && b.ended
        : ["cancelled", "rejected"].includes(b.status) || (b.status === "pending" && b.ended);
  const list = bookings.filter((b) => matches(tab, b));
  const count = (id: string) => bookings.filter((b) => matches(id, b)).length;

  return (
    <>
      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              tab === t.id ? "border-signal text-pine-950" : "border-transparent text-muted hover:text-pine-950"
            }`}
          >
            {t.label} <span className="ml-1 text-muted">{count(t.id)}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <CalendarX2 className="mx-auto size-10 text-pine-200" />
          <p className="mt-3 font-semibold">
            {tab === "upcoming" ? "Nothing booked yet" : tab === "past" ? "No past bookings" : "Nothing cancelled or rejected"}
          </p>
          {tab === "upcoming" && (
            <>
              <p className="mt-1 text-sm text-muted">Find a free slot and send your first request.</p>
              <Link href="/rooms" className="mt-5 inline-block rounded-md bg-pine-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-pine-800">
                Find a room
              </Link>
            </>
          )}
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {list.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-line bg-white p-4">
              <div className="grid w-16 shrink-0 place-items-center rounded-lg bg-pine-950 py-2 text-white">
                <span className="text-xs text-pine-200">{b.weekday}</span>
                <span className="font-display text-2xl font-bold leading-none">{b.day}</span>
                <span className="text-xs text-pine-200">{b.month}</span>
              </div>
              <div className="min-w-0 flex-1 basis-56">
                <h3 className="text-base font-bold">{b.roomName}</h3>
                <p className="text-sm text-muted">{b.building}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm">
                  <Clock3 className="size-3.5 text-muted" />
                  {b.time}
                </p>
                <p className="mt-1 text-sm text-muted">{b.purpose}</p>
              </div>
              <div className="flex items-center gap-4">
                <StatusPill status={b.status} />
                {["pending", "approved"].includes(b.status) && !b.ended && (
                  <form
                    action={cancelBooking}
                    onSubmit={(e) => {
                      if (!confirm(`Cancel your booking for ${b.roomName}?`)) e.preventDefault();
                    }}
                  >
                    <input type="hidden" name="id" value={b.id} />
                    <button className="rounded-md border border-line px-3.5 py-1.5 text-sm font-semibold text-bad hover:bg-bad-soft">
                      Cancel booking
                    </button>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
