import { NextRequest, NextResponse } from "next/server";
import { queryDashboardData } from "@/lib/analytics-db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const payload = queryDashboardData({
      riskTier: sp.get("riskTier") ?? "ALL",
      stressQuadrant: sp.get("stressQuadrant") ?? "ALL",
      bankruptStatus: sp.get("bankruptStatus") ?? "ALL",
      searchId: sp.get("searchId") ?? "",
      limit: Number(sp.get("limit") ?? "20"),
    });
    return NextResponse.json(payload);
  } catch (err) {
    console.error("Dashboard data error:", err);
    return NextResponse.json(
      { error: "Gagal memuat data analitik portofolio." },
      { status: 500 }
    );
  }
}
