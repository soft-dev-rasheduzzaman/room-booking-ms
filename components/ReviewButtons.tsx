"use client";
import { Check, X } from "lucide-react";
import { reviewBooking } from "@/app/actions/bookings";
import SubmitButton from "./SubmitButton";

export default function ReviewButtons({ id }: { id: string }) {
  return (
    <form action={reviewBooking} className="flex gap-2">
      <input type="hidden" name="id" value={id} />
      <SubmitButton name="status" value="approved" className="rounded-md bg-ok px-3.5 py-2 text-sm font-semibold text-white hover:brightness-95">
        <Check className="size-4" /> Approve
      </SubmitButton>
      <SubmitButton name="status" value="rejected" className="rounded-md border border-line bg-white px-3.5 py-2 text-sm font-semibold text-bad hover:bg-bad-soft">
        <X className="size-4" /> Reject
      </SubmitButton>
    </form>
  );
}
