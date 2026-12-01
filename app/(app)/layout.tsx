import { redirect } from "next/navigation";
import { getUserAndRole } from "@/lib/supabase/server";
import AppShell from "@/components/AppShell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user, role, name } = await getUserAndRole();
  if (!user) redirect("/login");
  let pendingCount = 0;
  if (role === "admin") {
    const { count } = await supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending");
    pendingCount = count ?? 0;
  }
  return (
    <AppShell name={name} role={role} pendingCount={pendingCount}>
      {children}
    </AppShell>
  );
}
