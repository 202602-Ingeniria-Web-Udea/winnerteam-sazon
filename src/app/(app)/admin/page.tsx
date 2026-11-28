import type { Metadata } from "next";
import { requirePageUser } from "@/lib/session";
import { AdminApp } from "@/components/admin/AdminApp";

export const metadata: Metadata = { title: "Administración · Sazón" };

export default async function AdminPage() {
  const user = await requirePageUser("ADMIN");
  return <AdminApp currentUserId={user.id} />;
}
