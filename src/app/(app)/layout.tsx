import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth";
import { AppNav } from "@/components/app/AppNav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  return (
    <div className="flex h-dvh flex-col">
      <AppNav name={profile.full_name ?? profile.email} isAdmin={profile.role === "ADMIN"} />
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}
