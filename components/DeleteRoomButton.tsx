"use client";
import { Trash2 } from "lucide-react";
import { deleteRoom } from "@/app/actions/rooms";

export default function DeleteRoomButton({ id, name, bookings }: { id: string; name: string; bookings: number }) {
  return (
    <form
      action={deleteRoom}
      onSubmit={(e) => {
        const extra = bookings ? ` Its ${bookings} booking${bookings > 1 ? "s" : ""} will be deleted too.` : "";
        if (!confirm(`Delete ${name}?${extra}`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="rounded-md p-2 text-muted hover:bg-bad-soft hover:text-bad" aria-label={`Delete ${name}`} title="Delete room">
        <Trash2 className="size-4" />
      </button>
    </form>
  );
}
