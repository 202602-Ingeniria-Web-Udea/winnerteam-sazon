import type { Metadata } from "next";
import { requirePageUser } from "@/lib/session";
import { PlannerApp } from "@/components/planner/PlannerApp";

export const metadata: Metadata = { title: "Planificador semanal · Sazón" };

export default async function PlannerPage({ searchParams }: PageProps<"/planner">) {
  const [{ welcome }, user] = await Promise.all([searchParams, requirePageUser()]);
  const prefs = user.preferences ?? {};
  return <PlannerApp initialPreferences={prefs} openPreferences={welcome === "1" || Object.keys(prefs).length === 0} />;
}
