import type { Metadata } from "next";
import { getCurrentProfile } from "@/lib/auth";
import { PlannerApp } from "@/components/planner/PlannerApp";

export const metadata: Metadata = { title: "Planificador semanal · Sazón" };

export default async function PlannerPage({ searchParams }: PageProps<"/planner">) {
  const [{ welcome }, profile] = await Promise.all([searchParams, getCurrentProfile()]);
  const prefs = profile?.preferences ?? {};
  return <PlannerApp initialPreferences={prefs} openPreferences={welcome === "1" || Object.keys(prefs).length === 0} />;
}
