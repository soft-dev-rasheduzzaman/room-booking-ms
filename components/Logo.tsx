export default function Logo({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
        <rect width="30" height="30" rx="8" fill="#F2A900" />
        <rect x="7" y="8" width="11" height="3.5" rx="1.75" fill="#0A2E2D" />
        <rect x="11" y="13.25" width="12" height="3.5" rx="1.75" fill="#0A2E2D" />
        <rect x="7" y="18.5" width="8" height="3.5" rx="1.75" fill="#0A2E2D" />
      </svg>
      <span className={`font-display text-xl font-bold ${tone === "light" ? "text-white" : "text-pine-950"}`}>
        RoomSync
      </span>
    </div>
  );
}
