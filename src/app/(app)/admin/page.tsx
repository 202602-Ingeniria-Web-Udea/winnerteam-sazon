import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth";
import { AdminApp } from "@/components/admin/AdminApp";

export const metadata: Metadata = { title: "Administración · Sazón" };

export default async function AdminPage() {
  const profile = await getCurrentProfile();
  if (profile?.role !== "ADMIN") redirect("/chat");
  return <AdminApp currentUserId={profile.id} />;
}
