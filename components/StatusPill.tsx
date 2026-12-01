const styles: Record<string, string> = {
  pending: "bg-signal-soft text-signal-deep",
  approved: "bg-ok-soft text-ok",
  rejected: "bg-bad-soft text-bad",
  cancelled: "bg-gone-soft text-gone",
};
const labels: Record<string, string> = {
  pending: "Waiting for staff",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export default function StatusPill({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status] ?? styles.cancelled}`}>
      {labels[status] ?? status}
    </span>
  );
}
