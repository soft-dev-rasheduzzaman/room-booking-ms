"use client";
import { useActionState, useState } from "react";
import { AlertTriangle, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { login, register } from "@/app/actions/auth";
import Logo from "@/components/Logo";

type Block = { day: number; from: number; to: number; room: string; kind: "ok" | "wait" };
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu"];
const START = 9; // timetable starts at 9:00
const HOUR = 44; // px per hour
const BLOCKS: Block[] = [
  { day: 0, from: 10, to: 12, room: "Lab 3", kind: "ok" },
  { day: 0, from: 13, to: 15, room: "Room 401", kind: "wait" },
  { day: 1, from: 9, to: 12, room: "Seminar Hall A", kind: "ok" },
  { day: 1, from: 14, to: 16, room: "Lab 1", kind: "ok" },
  { day: 2, from: 11, to: 13, room: "Room 305", kind: "ok" },
  { day: 2, from: 15, to: 17, room: "Lab 3", kind: "wait" },
  { day: 3, from: 9, to: 10, room: "Conf. Room", kind: "ok" },
  { day: 3, from: 12, to: 14, room: "Room 402", kind: "ok" },
  { day: 4, from: 10, to: 13, room: "Lab 2", kind: "ok" },
  { day: 4, from: 14, to: 16, room: "Seminar B", kind: "wait" },
];

function Timetable() {
  return (
    <div aria-hidden="true" className="rounded-xl border border-pine-700 bg-pine-900/60 p-4">
      <div className="grid grid-cols-[2.5rem_repeat(5,1fr)] gap-x-2">
        <span />
        {DAYS.map((d) => (
          <span key={d} className="pb-2 text-center text-xs font-semibold text-pine-200">{d}</span>
        ))}
        <div className="relative" style={{ height: 8 * HOUR }}>
          {[9, 11, 13, 15].map((h) => (
            <span key={h} className="absolute right-1 text-xs text-pine-200/70" style={{ top: (h - START) * HOUR - 8 }}>
              {h}:00
            </span>
          ))}
        </div>
        {DAYS.map((d, di) => (
          <div key={d} className="relative border-l border-pine-700/70" style={{ height: 8 * HOUR }}>
            {[2, 4, 6].map((o) => (
              <div key={o} className="absolute inset-x-0 border-t border-pine-700/40" style={{ top: o * HOUR }} />
            ))}
            {BLOCKS.map((b, i) =>
              b.day === di ? (
                <div
                  key={i}
                  className={`slot-in absolute inset-x-0.5 overflow-hidden rounded px-1.5 py-1 text-[11px] font-semibold leading-tight ${
                    b.kind === "ok" ? "bg-white text-pine-950" : "hatch text-pine-950"
                  }`}
                  style={{
                    top: (b.from - START) * HOUR + 2,
                    height: (b.to - b.from) * HOUR - 4,
                    animationDelay: `${300 + i * 110}ms`,
                  }}
                >
                  {b.room}
                </div>
              ) : null
            )}
          </div>
        ))}
      </div>
      <div className="mt-4 flex gap-5 text-xs text-pine-200">
        <span className="flex items-center gap-2"><i className="inline-block size-3 rounded-sm bg-white" /> Approved</span>
        <span className="flex items-center gap-2"><i className="hatch inline-block size-3 rounded-sm" /> Waiting for staff</span>
      </div>
    </div>
  );
}

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

const input =
  "w-full rounded-md border border-line bg-white px-3.5 py-2.5 text-[15px] text-pine-950 placeholder:text-muted/70 focus:border-pine-600 focus:outline-none focus:ring-2 focus:ring-pine-600/20";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [show, setShow] = useState(false);
  const [pw, setPw] = useState("");
  const [lState, lAction, lPending] = useActionState(login, {});
  const [rState, rAction, rPending] = useActionState(register, {});
  const state = mode === "login" ? lState : rState;
  const pending = lPending || rPending;
  const score = strength(pw);
  const meter = ["Too short", "Weak", "Okay", "Good", "Strong"][pw ? score : 0];

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="hidden flex-col justify-between bg-pine-950 p-12 lg:flex">
        <Logo />
        <div className="max-w-xl">
          <h1 className="text-5xl font-extrabold leading-[1.05] text-white">
            Every class, lab and club meeting gets a room.
          </h1>
          <p className="mt-5 max-w-md text-lg text-pine-200">
            Request a slot, staff approve it, and the system makes sure two groups never get the same room at the same time.
          </p>
          <div className="mt-10">
            <Timetable />
          </div>
        </div>
        <p className="text-sm text-pine-200/70">Presidency University room booking, built by CSE_WIZARDS.</p>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo tone="dark" />
          </div>
          <h2 className="text-3xl font-bold">{mode === "login" ? "Welcome back" : "Create your account"}</h2>
          <p className="mt-2 text-muted">
            {mode === "login"
              ? "Log in to request rooms or review requests."
              : "Students and clubs can register here. Staff accounts are set up by an administrator."}
          </p>

          <div role="tablist" aria-label="Account" className="mt-7 grid grid-cols-2 rounded-lg bg-pine-100 p-1">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                role="tab"
                type="button"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={`rounded-md py-2 text-sm font-semibold transition-colors ${
                  mode === m ? "bg-white text-pine-950 shadow-sm" : "text-pine-700 hover:text-pine-950"
                }`}
              >
                {m === "login" ? "Log in" : "Register"}
              </button>
            ))}
          </div>

          <form action={mode === "login" ? lAction : rAction} className="mt-6 space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label htmlFor="full_name" className="mb-1.5 block text-sm font-semibold">Full name</label>
                  <input id="full_name" name="full_name" autoComplete="name" required placeholder="Nafisa Ahmed" className={input} />
                </div>
                <div>
                  <label htmlFor="club_name" className="mb-1.5 block text-sm font-semibold">
                    Club <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <input id="club_name" name="club_name" placeholder="PU Cyber Security Club" className={input} />
                </div>
              </>
            )}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">University email</label>
              <input id="email" name="email" type="email" autoComplete="email" required placeholder="you@pu.edu.bd" className={input} />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={show ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                  minLength={8}
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  placeholder="At least 8 characters"
                  className={`${input} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-muted hover:text-pine-950"
                >
                  {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </button>
              </div>
              {mode === "register" && (
                <div className="mt-2.5" aria-live="polite">
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4].map((n) => (
                      <span
                        key={n}
                        className={`h-1.5 flex-1 rounded-full ${
                          pw && score >= n ? (score <= 1 ? "bg-bad" : score === 2 ? "bg-signal" : "bg-ok") : "bg-line"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-muted">Password strength: {meter}</p>
                </div>
              )}
            </div>

            {state.error && (
              <div role="alert" className="flex items-start gap-2.5 rounded-md bg-bad-soft px-3.5 py-3 text-sm text-bad">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <span>{state.error}</span>
              </div>
            )}

            <button
              disabled={pending}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-pine-900 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-pine-800 disabled:opacity-60"
            >
              {pending && <Loader2 className="size-4 animate-spin" />}
              {pending ? "Please wait" : mode === "login" ? "Log in" : "Create account"}
            </button>
          </form>

          <div className="mt-8 flex items-start gap-3 rounded-lg border border-line bg-white p-4 text-sm text-muted">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-pine-600" />
            <p>
              Your session is protected by role-based access, database row-level security and login rate limiting.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
