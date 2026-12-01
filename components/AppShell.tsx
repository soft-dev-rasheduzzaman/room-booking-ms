"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, CalendarCheck, LayoutDashboard, Building2, LogOut } from "lucide-react";
import { logout } from "@/app/actions/auth";
import Logo from "./Logo";
import { initials } from "@/lib/time";

type Icon = React.ComponentType<{ className?: string }>;
type Item = { href: string; label: string; icon: Icon; badge?: number; exact?: boolean };

export default function AppShell({
  name,
  role,
  pendingCount,
  children,
}: {
  name?: string;
  role: string;
  pendingCount: number;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const main: Item[] = [
    { href: "/rooms", label: "Find a room", icon: LayoutGrid },
    { href: "/my-bookings", label: "My bookings", icon: CalendarCheck },
  ];
  const admin: Item[] = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, badge: pendingCount, exact: true },
    { href: "/admin/rooms", label: "Manage rooms", icon: Building2 },
  ];
  const isActive = (i: Item) => (i.exact ? path === i.href : path.startsWith(i.href));
  const all = role === "admin" ? [...main, ...admin] : main;

  const NavLink = ({ item }: { item: Item }) => {
    const Icon = item.icon;
    const active = isActive(item);
    return (
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
          active ? "bg-pine-800 text-white" : "text-pine-200 hover:bg-pine-900 hover:text-white"
        }`}
      >
        {active && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-signal" />}
        <Icon className="size-[18px]" />
        <span>{item.label}</span>
        {!!item.badge && (
          <span className="ml-auto rounded-full bg-signal px-2 py-0.5 text-xs font-bold text-pine-950">{item.badge}</span>
        )}
      </Link>
    );
  };

  return (
    <div className="min-h-screen">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-pine-950 p-4 md:flex">
        <div className="px-2 pb-6 pt-2">
          <Logo />
        </div>
        <nav className="flex flex-1 flex-col gap-1" aria-label="Main">
          {main.map((i) => <NavLink key={i.href} item={i} />)}
          {role === "admin" && (
            <>
              <p className="mb-1 mt-6 px-3 text-xs font-semibold text-pine-200/60">Staff tools</p>
              {admin.map((i) => <NavLink key={i.href} item={i} />)}
            </>
          )}
        </nav>
        <div className="flex items-center gap-3 rounded-lg bg-pine-900 p-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-signal text-sm font-bold text-pine-950">
            {initials(name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{name ?? "Account"}</p>
            <p className="text-xs text-pine-200">{role === "admin" ? "Staff admin" : "Student or club"}</p>
          </div>
          <form action={logout}>
            <button className="rounded-md p-2 text-pine-200 hover:bg-pine-800 hover:text-white" aria-label="Log out" title="Log out">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </aside>

      {/* mobile top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-pine-950 px-4 py-3 md:hidden">
        <Logo />
        <form action={logout}>
          <button className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-pine-200" aria-label="Log out">
            <LogOut className="size-4" /> Log out
          </button>
        </form>
      </header>

      <main className="px-4 pb-28 pt-6 md:ml-64 md:px-10 md:pb-12 md:pt-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>

      {/* mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-pine-800 bg-pine-950 md:hidden" aria-label="Main">
        {all.map((i) => {
          const Icon = i.icon;
          const active = isActive(i);
          return (
            <Link
              key={i.href}
              href={i.href}
              className={`relative flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium ${active ? "text-signal" : "text-pine-200"}`}
            >
              <Icon className="size-5" />
              {i.label.replace("Find a room", "Rooms").replace("Manage rooms", "Rooms+")}
              {!!i.badge && (
                <span className="absolute right-1/4 top-1.5 rounded-full bg-signal px-1.5 text-[10px] font-bold text-pine-950">{i.badge}</span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
