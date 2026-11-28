import { requirePageUser } from "@/lib/session";
import { AppNav } from "@/components/app/AppNav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  return (
    <div className="flex h-dvh flex-col">
      <AppNav name={user.name || user.email} isAdmin={user.role === "ADMIN"} />
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}
