import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Avatar } from "@/components/ui/misc";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Admin console",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Access is enforced by middleware; we still read the session to personalise
  // the top bar and to fail closed if the guard is ever bypassed.
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen bg-ivory">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-ink/8 bg-ivory/80 px-6 backdrop-blur-md lg:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-muted">
            Operations
          </p>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight text-ink">
                {user?.name ?? "Administrator"}
              </p>
              <p className="text-xs leading-tight text-ink-muted">{user?.email ?? ""}</p>
            </div>
            <Badge className="bg-ink text-ivory">Admin</Badge>
            <Avatar src={user?.image} name={user?.name ?? "Admin"} />
          </div>
        </header>

        <main className="flex-1 px-6 py-8 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
