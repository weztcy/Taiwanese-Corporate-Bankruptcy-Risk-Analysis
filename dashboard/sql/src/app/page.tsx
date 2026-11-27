import DashboardClient from "@/components/DashboardClient";
import { queryDashboardData } from "@/lib/analytics-db";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ canvas?: string }>;
}) {
  const sp = await searchParams;
  const initialData = queryDashboardData({ limit: 25 });
  const landscapeMode = sp?.canvas === "landscape";

  return (
    <DashboardClient initialData={initialData} landscapeMode={landscapeMode} />
  );
}
