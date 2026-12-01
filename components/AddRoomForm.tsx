"use client";
import { useActionState, useEffect, useRef } from "react";
import { AlertTriangle, CircleCheck, Plus } from "lucide-react";
import { addRoom } from "@/app/actions/rooms";
import SubmitButton from "./SubmitButton";

const field =
  "w-full rounded-md border border-line bg-white px-3 py-2 text-sm focus:border-pine-600 focus:outline-none focus:ring-2 focus:ring-pine-600/20";

export default function AddRoomForm() {
  const [state, action] = useActionState(addRoom, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.success) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} action={action} className="space-y-3.5">
      <div>
        <label htmlFor="r-name" className="mb-1.5 block text-sm font-semibold">Room name</label>
        <input id="r-name" name="name" required maxLength={60} placeholder="Lab 5 (AI)" className={field} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="r-type" className="mb-1.5 block text-sm font-semibold">Type</label>
          <select id="r-type" name="type" defaultValue="classroom" className={field}>
            <option value="classroom">Classroom</option>
            <option value="lab">Lab</option>
            <option value="seminar">Seminar room</option>
          </select>
        </div>
        <div>
          <label htmlFor="r-cap" className="mb-1.5 block text-sm font-semibold">Seats</label>
          <input id="r-cap" name="capacity" type="number" min={1} max={1000} required placeholder="40" className={field} />
        </div>
      </div>
      <div>
        <label htmlFor="r-building" className="mb-1.5 block text-sm font-semibold">Building</label>
        <input id="r-building" name="building" required maxLength={60} placeholder="CSE Building" className={field} />
      </div>
      <div>
        <label htmlFor="r-eq" className="mb-1.5 block text-sm font-semibold">
          Equipment <span className="font-normal text-muted">(optional)</span>
        </label>
        <input id="r-eq" name="equipment" maxLength={120} placeholder="Projector, 40 PCs" className={field} />
      </div>
      {state.error && (
        <p role="alert" className="flex items-start gap-2 rounded-md bg-bad-soft px-3 py-2.5 text-sm text-bad">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {state.error}
        </p>
      )}
      {state.success && (
        <p className="flex items-start gap-2 rounded-md bg-ok-soft px-3 py-2.5 text-sm text-ok">
          <CircleCheck className="mt-0.5 size-4 shrink-0" /> {state.success}
        </p>
      )}
      <SubmitButton className="w-full rounded-md bg-pine-900 py-2.5 text-sm font-semibold text-white hover:bg-pine-800">
        <Plus className="size-4" /> Add room
      </SubmitButton>
    </form>
  );
}
