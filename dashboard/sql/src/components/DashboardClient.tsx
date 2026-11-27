"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Compass,
  Filter,
  Layers,
  ListFilter,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import type { DashboardPayload } from "@/lib/analytics-db";
import {
  DecileLiftChart,
  PillarComparisonChart,
  RiskTierChart,
  StressMatrixGrid,
  ThresholdTable,
  TopDriversChart,
} from "@/components/Charts";

type SectionTab = "overview" | "segmentation" | "drivers" | "watchlist";

interface Props {
  initialData: DashboardPayload;
  landscapeMode?: boolean;
}

export default function DashboardClient({
  initialData,
  landscapeMode = false,
}: Props) {
  const [data, setData] = useState<DashboardPayload>(initialData);
  const [activeTab, setActiveTab] = useState<SectionTab>("overview");
  const [riskTier, setRiskTier] = useState("ALL");
  const [stressQuadrant, setStressQuadrant] = useState("ALL");
  const [bankruptStatus, setBankruptStatus] = useState("ALL");
  const [searchId, setSearchId] = useState("");
  const [loading, setLoading] = useState(false);

  const hasFilters =
    riskTier !== "ALL" ||
    stressQuadrant !== "ALL" ||
    bankruptStatus !== "ALL" ||
    searchId.trim() !== "";

  useEffect(() => {
    if (!hasFilters) {
      setData(initialData);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams({
      riskTier,
      stressQuadrant,
      bankruptStatus,
      searchId: searchId.trim(),
      limit: "25",
    });
    fetch(`/api/dashboard?${params.toString()}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((json: DashboardPayload) => {
        if (json && json.filteredKpi) {
          setData(json);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [riskTier, stressQuadrant, bankruptStatus, searchId, hasFilters, initialData]);

  const resetFilters = () => {
    setRiskTier("ALL");
    setStressQuadrant("ALL");
    setBankruptStatus("ALL");
    setSearchId("");
  };

  const { filteredKpi, portfolioKpi } = data;

  // Compact Landscape Export Canvas (fits complete executive dashboard cleanly in 16:9 / 16:10)
  if (landscapeMode) {
    return (
      <div className="min-h-screen w-full bg-[#080c14] p-3 text-slate-100">
        <div className="mx-auto flex max-w-[1920px] flex-col gap-2.5">
          {/* Header */}
          <header className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0f1623] px-4 py-2">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-lg font-bold tracking-tight text-white">
                  Taiwanese Corporate Bankruptcy Risk Analysis
                </h1>
                <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
                  Periode Analisis: 2026
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Pemantauan Risiko Kebangkrutan Korporasi Berbasis 5 Pilar Kesehatan Keuangan · Cakupan: 6.819 Entitas Perusahaan · Sumber: Rasio Keuangan Perusahaan Taiwan
              </p>
            </div>
            <div className="flex items-center gap-3 text-right text-xs tabular-nums">
              <div className="rounded-lg border border-slate-800 bg-[#0b101b] px-3 py-1">
                <span className="text-slate-400">Baseline Default:</span>{" "}
                <span className="font-bold text-rose-400">
                  {portfolioKpi.baseline_bankruptcy_rate_pct}%
                </span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0b101b] px-3 py-1">
                <span className="text-slate-400">Insolvensi Neraca (Flag=1):</span>{" "}
                <span className="font-bold text-rose-400">
                  {portfolioKpi.negative_net_worth_bankruptcy_rate_pct}% (6/8)
                </span>
              </div>
            </div>
          </header>

          {/* 5 KPI Cards */}
          <section className="grid grid-cols-5 gap-2.5">
            <KpiCard
              title="Total Entitas Portofolio"
              value={portfolioKpi.total_companies.toLocaleString("id-ID")}
              sub={`${portfolioKpi.healthy_companies.toLocaleString("id-ID")} sehat · ${portfolioKpi.bankrupt_companies} bangkrut`}
              accent="sky"
              compact
            />
            <KpiCard
              title="Baseline Bankruptcy Rate"
              value={`${portfolioKpi.baseline_bankruptcy_rate_pct.toFixed(2)}%`}
              sub="220 kasus kebangkrutan aktual"
              accent="amber"
              compact
            />
            <KpiCard
              title="High Watch Capture (Recall)"
              value={`${portfolioKpi.high_watch_capture_pct.toFixed(2)}%`}
              sub={`${portfolioKpi.high_watch_bankruptcies}/220 kasus di Elevated+Critical`}
              accent="emerald"
              compact
            />
            <KpiCard
              title="Critical Risk Bankruptcy Rate"
              value={`${portfolioKpi.critical_bankruptcy_rate_pct.toFixed(2)}%`}
              sub={`7,02× baseline (${portfolioKpi.critical_companies} entitas)`}
              accent="rose"
              compact
            />
            <KpiCard
              title="Gap Indeks Risiko Rata-rata"
              value={`${portfolioKpi.avg_risk_index_bankrupt.toFixed(1)} vs ${portfolioKpi.avg_risk_index_healthy.toFixed(1)}`}
              sub="Kelompok bangkrut vs sehat (+31,7 poin)"
              accent="rose"
              compact
            />
          </section>

          {/* Main Analytical Bento Grid */}
          <section className="grid grid-cols-12 gap-2.5">
            <div className="col-span-5 rounded-xl border border-slate-800 bg-[#0f1623] p-3">
              <SectionHeader
                title="Segmentasi Risk Tier & Konsentrasi Kebangkrutan"
                subtitle="10,73% entitas Critical Risk menanggung 75,45% total kasus bangkrut"
                compact
              />
              <RiskTierChart data={data.riskTiers} compact />
            </div>

            <div className="col-span-7 rounded-xl border border-slate-800 bg-[#0f1623] p-3">
              <SectionHeader
                title="Decile Lift & Cumulative Capture Curve"
                subtitle="Decile 10 mencatat 24,08% default (7,46× lift); 2 desil teratas menangkap 90,45% kebangkrutan"
                compact
              />
              <DecileLiftChart data={data.decileLift} compact />
            </div>

            <div className="col-span-4 rounded-xl border border-slate-800 bg-[#0f1623] p-3">
              <SectionHeader
                title="Profil 5 Pilar Risiko (Median Skor)"
                subtitle="Profitabilitas (91,3) & Solvabilitas (90,7) paling membedakan"
                compact
              />
              <PillarComparisonChart data={data.pillarComparison} compact />
            </div>

            <div className="col-span-4 rounded-xl border border-slate-800 bg-[#0f1623] p-3">
              <SectionHeader
                title="Matriks Stres Kuadran (Profit × Solvency)"
                subtitle="Dual Stress (16% portofolio) menyumbang 79,55% kebangkrutan"
                compact
              />
              <StressMatrixGrid data={data.stressMatrix} compact />
            </div>

            <div className="col-span-4 rounded-xl border border-slate-800 bg-[#0f1623] p-3">
              <SectionHeader
                title="Top Penggerak Risiko (Rank Separation)"
                subtitle="Pemisahan distribusi non-parametrik antar-kelompok"
                compact
              />
              <TopDriversChart data={data.topDrivers} compact />
            </div>
          </section>

          {/* Bottom Row: Thresholds + Insights & Recommendations */}
          <section className="grid grid-cols-12 gap-2.5">
            <div className="col-span-4 rounded-xl border border-slate-800 bg-[#0f1623] p-3">
              <SectionHeader
                title="Kalibrasi Ambang Batas Peringatan Dini"
                subtitle="Cutoff ≥ 70 menangkap 86,82% kasus pada 17,03% portofolio"
                compact
              />
              <ThresholdTable data={data.thresholds} compact />
            </div>

            <div className="col-span-4 rounded-xl border border-rose-500/20 bg-[#0f1623] p-3">
              <SectionHeader
                title="Temuan Kunci (Key Insights)"
                subtitle="Asosiasi terukur dari 6.819 entitas korporasi"
                compact
              />
              <ul className="space-y-1 text-[11px] leading-snug text-slate-300">
                <li>
                  • <strong className="text-white">Efek Stres Ganda:</strong> Tingkat kebangkrutan melonjak dari{" "}
                  <span className="text-emerald-400 font-semibold">0,03%</span> (Resilient) menjadi{" "}
                  <span className="text-rose-400 font-semibold">16,00%</span> saat profitabilitas dan solvabilitas tertekan bersamaan.
                </li>
                <li>
                  • <strong className="text-white">Sinyal Laba &amp; Utang:</strong> <span className="text-sky-300">Persistent EPS</span> (−0,389) dan{" "}
                  <span className="text-sky-300">Net Income/Assets</span> (−0,383) memisahkan risiko lebih tajam dibanding arus kas.
                </li>
                <li>
                  • <strong className="text-white">Insolvensi Ekstrem:</strong> Entitas dengan kewajiban melampaui aset memiliki rasio gagal bayar{" "}
                  <span className="text-rose-400 font-semibold">75,00%</span> (6 dari 8).
                </li>
              </ul>
            </div>

            <div className="col-span-4 rounded-xl border border-emerald-500/20 bg-[#0f1623] p-3">
              <SectionHeader
                title="Rekomendasi Aksi Prioritas"
                subtitle="Berbasis bukti risiko tanpa klaim kausalitas"
                compact
              />
              <ul className="space-y-1 text-[11px] leading-snug text-slate-300">
                <li>
                  • <strong className="text-rose-300">[P1] Eskalasi Cepat:</strong> Audit segera 8 entitas insolvensi neraca dan 732 entitas <span className="text-white">Critical Risk</span> (75,45% cakupan risiko).
                </li>
                <li>
                  • <strong className="text-amber-300">[P2] Ambang Watchlist ≥ 70:</strong> Tetapkan skor ≥ 70 untuk tinjauan kredit kuartalan (menangkap <span className="text-white">86,82%</span> kasus dengan beban review 17%).
                </li>
                <li>
                  • <strong className="text-sky-300">[P3] Pemantauan Dual Stress:</strong> Wajibkan rencana pengurangan leverage jika margin laba turun bersamaan dengan naiknya <span className="text-white">Debt Ratio</span>.
                </li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#080c14] text-slate-100">
      {/* Sidebar Navigation */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-800/80 bg-[#0b101b] p-5 lg:flex">
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 text-sky-400">
              <ShieldAlert className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-widest">
                Risk Intelligence
              </span>
            </div>
            <h2 className="mt-2 text-sm font-bold leading-snug text-white">
              Taiwanese Corporate Bankruptcy Risk Analysis
            </h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Pemantauan Kesehatan Keuangan &amp; Peringatan Dini Korporasi
            </p>
          </div>

          <nav className="space-y-1.5">
            <SidebarBtn
              active={activeTab === "overview"}
              onClick={() => setActiveTab("overview")}
              icon={<Compass className="h-4 w-4" />}
              label="Ringkasan Eksekutif"
            />
            <SidebarBtn
              active={activeTab === "segmentation"}
              onClick={() => setActiveTab("segmentation")}
              icon={<Layers className="h-4 w-4" />}
              label="Segmentasi & Desil"
            />
            <SidebarBtn
              active={activeTab === "drivers"}
              onClick={() => setActiveTab("drivers")}
              icon={<BarChart3 className="h-4 w-4" />}
              label="Pilar & Penggerak Risiko"
            />
            <SidebarBtn
              active={activeTab === "watchlist"}
              onClick={() => setActiveTab("watchlist")}
              icon={<ListFilter className="h-4 w-4" />}
              label="Daftar Pantau Entitas"
            />
          </nav>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-800 bg-[#0f1623] p-3.5 text-xs">
          <p className="font-semibold text-slate-200">Konteks Portofolio</p>
          <div className="space-y-1.5 text-[11px] text-slate-400 tabular-nums">
            <div className="flex justify-between">
              <span>Total Entitas</span>
              <span className="font-medium text-slate-200">6.819</span>
            </div>
            <div className="flex justify-between">
              <span>Kasus Bangkrut</span>
              <span className="font-medium text-rose-400">220 (3,23%)</span>
            </div>
            <div className="flex justify-between">
              <span>Periode Analisis</span>
              <span className="font-medium text-slate-200">2026</span>
            </div>
            <div className="flex justify-between">
              <span>Sumber</span>
              <span className="font-medium text-slate-300">dataset/data.csv</span>
            </div>
          </div>
          <p className="border-t border-slate-800 pt-2 text-[10px] leading-relaxed text-slate-500">
            Catatan: Data bersifat cross-sectional tanpa ID perusahaan atau tahun historis; asosiasi statistik tidak menyiratkan kausalitas tunggal.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1440px] space-y-6">
          {/* Top Header */}
          <header className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-[#0f1623] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Taiwanese Corporate Bankruptcy Risk Analysis
                </h1>
                <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-medium text-sky-300">
                  Periode: 2026
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                Evaluasi risiko gagal bayar korporasi di Taiwan pada 6.819 entitas berdasarkan 5 pilar rasio keuangan (Profitabilitas, Solvabilitas, Likuiditas, Arus Kas, dan Efisiensi).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 lg:hidden">
              {(["overview", "segmentation", "drivers", "watchlist"] as SectionTab[]).map(
                (t) => (
                  <button
                    key={t}
                    onClick={() => setActiveTab(t)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                      activeTab === t
                        ? "bg-sky-500 text-slate-950"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {t === "overview"
                      ? "Ringkasan"
                      : t === "segmentation"
                        ? "Desil"
                        : t === "drivers"
                          ? "Penggerak"
                          : "Watchlist"}
                  </button>
                )
              )}
            </div>
          </header>

          {/* Global Filters */}
          <section className="rounded-2xl border border-slate-800 bg-[#0f1623] p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <Filter className="h-4 w-4 text-sky-400" />
                <span>Filter Portofolio:</span>
              </div>

              <select
                value={riskTier}
                onChange={(e) => setRiskTier(e.target.value)}
                aria-label="Filter Risk Tier"
                className="rounded-lg border border-slate-700 bg-[#0b101b] px-3 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
              >
                <option value="ALL">Semua Risk Tier</option>
                <option value="Critical Risk">Critical Risk</option>
                <option value="Elevated Risk">Elevated Risk</option>
                <option value="Moderate Risk">Moderate Risk</option>
                <option value="Low Risk">Low Risk</option>
              </select>

              <select
                value={stressQuadrant}
                onChange={(e) => setStressQuadrant(e.target.value)}
                aria-label="Filter Kuadran Stres"
                className="rounded-lg border border-slate-700 bg-[#0b101b] px-3 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
              >
                <option value="ALL">Semua Kuadran Stres</option>
                <option value="Dual Stress (Profit + Solvency)">
                  Dual Stress (Profit + Solvency)
                </option>
                <option value="Profitability Stress Only">
                  Profitability Stress Only
                </option>
                <option value="Solvency Stress Only">Solvency Stress Only</option>
                <option value="Balanced / Resilient">Balanced / Resilient</option>
              </select>

              <select
                value={bankruptStatus}
                onChange={(e) => setBankruptStatus(e.target.value)}
                aria-label="Filter Status Kebangkrutan"
                className="rounded-lg border border-slate-700 bg-[#0b101b] px-3 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
              >
                <option value="ALL">Semua Status Aktual</option>
                <option value="1">Bangkrut Aktual (1)</option>
                <option value="0">Sehat / Tidak Bangkrut (0)</option>
              </select>

              <input
                type="text"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="Cari Company ID (mis. 42)"
                aria-label="Cari Company ID"
                className="w-48 rounded-lg border border-slate-700 bg-[#0b101b] px-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />

              {hasFilters && (
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}

              <span className="ml-auto text-xs text-slate-400 tabular-nums">
                {loading
                  ? "Memperbarui..."
                  : `Menampilkan ${filteredKpi.total_companies.toLocaleString("id-ID")} dari ${portfolioKpi.total_companies.toLocaleString("id-ID")} entitas`}
              </span>
            </div>
          </section>

          {/* 5 KPI Cards (Dynamic to filters!) */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <KpiCard
              title="Entitas dalam Cakupan"
              value={filteredKpi.total_companies.toLocaleString("id-ID")}
              sub={`${filteredKpi.healthy_companies.toLocaleString("id-ID")} sehat · ${filteredKpi.bankrupt_companies} bangkrut`}
              accent="sky"
            />
            <KpiCard
              title="Tingkat Kebangkrutan"
              value={`${filteredKpi.bankruptcy_rate_pct.toFixed(2)}%`}
              sub={`Baseline portofolio: ${portfolioKpi.baseline_bankruptcy_rate_pct.toFixed(2)}%`}
              accent={filteredKpi.bankruptcy_rate_pct >= 10 ? "rose" : "amber"}
            />
            <KpiCard
              title="Rata-rata Risk Index"
              value={filteredKpi.avg_risk_index.toFixed(2)}
              sub={`Bangkrut: ${portfolioKpi.avg_risk_index_bankrupt} vs Sehat: ${portfolioKpi.avg_risk_index_healthy}`}
              accent={filteredKpi.avg_risk_index >= 60 ? "rose" : "sky"}
            />
            <KpiCard
              title="Entitas Critical Risk"
              value={filteredKpi.critical_count.toLocaleString("id-ID")}
              sub={`Menangkap ${portfolioKpi.high_watch_capture_pct}% di Elevated+Critical`}
              accent="rose"
            />
            <KpiCard
              title="Insolvensi Neraca (Flag=1)"
              value={filteredKpi.negative_net_worth_count.toLocaleString("id-ID")}
              sub={`Default rate: ${portfolioKpi.negative_net_worth_bankruptcy_rate_pct}% (6/8 portofolio)`}
              accent="emerald"
            />
          </section>

          {/* Tab Views */}
          {(activeTab === "overview" || activeTab === "segmentation") && (
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
              <div className="rounded-2xl border border-slate-800 bg-[#0f1623] p-5 xl:col-span-5">
                <SectionHeader
                  title="Segmentasi Risk Tier & Konsentrasi Kebangkrutan"
                  subtitle="75,45% kasus kebangkrutan terkonsentrasi pada segmen Critical Risk (10,73% portofolio)"
                />
                <RiskTierChart data={data.riskTiers} />
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0f1623] p-5 xl:col-span-7">
                <SectionHeader
                  title="Decile Lift & Cumulative Capture Curve"
                  subtitle="Decile 10 memiliki 7,46× lipat risiko dasar (24,08%); 2 desil teratas menangkap 90,45% kasus bangkrut"
                />
                <DecileLiftChart data={data.decileLift} />
              </div>
            </section>
          )}

          {(activeTab === "overview" || activeTab === "drivers") && (
            <>
              <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                <div className="rounded-2xl border border-slate-800 bg-[#0f1623] p-5 xl:col-span-6">
                  <SectionHeader
                    title="Perbandingan 5 Pilar Risiko (Bangkrut vs Sehat)"
                    subtitle="Skor persentil 0–100; profitabilitas dan solvabilitas menunjukkan jurang median terbesar"
                  />
                  <PillarComparisonChart data={data.pillarComparison} />
                </div>

                <div className="rounded-2xl border border-slate-800 bg-[#0f1623] p-5 xl:col-span-6">
                  <SectionHeader
                    title="Matriks Stres Kuadran (Profitabilitas × Solvabilitas)"
                    subtitle="Kombinasi tekanan ganda (Dual Stress) meningkatkan risiko menjadi 16,00% vs 0,03% pada zona tangguh"
                  />
                  <StressMatrixGrid data={data.stressMatrix} />
                </div>
              </section>

              <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                <div className="rounded-2xl border border-slate-800 bg-[#0f1623] p-5 xl:col-span-7">
                  <SectionHeader
                    title="Top Penggerak Risiko Keuangan (Rank Separation Score)"
                    subtitle="Indikator dengan pemisahan peringkat terkuat antara perusahaan bangkrut dan sehat"
                  />
                  <TopDriversChart data={data.topDrivers} />
                </div>

                <div className="rounded-2xl border border-slate-800 bg-[#0f1623] p-5 xl:col-span-5">
                  <SectionHeader
                    title="Kalibrasi Ambang Batas Peringatan Dini"
                    subtitle="Trade-off antara beban investigasi portofolio (Precision) dan cakupan deteksi (Recall)"
                  />
                  <ThresholdTable data={data.thresholds} />
                </div>
              </section>
            </>
          )}

          {(activeTab === "overview" || activeTab === "watchlist") && (
            <section className="rounded-2xl border border-slate-800 bg-[#0f1623] p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <SectionHeader
                  title="Daftar Pantau Prioritas (High-Risk Watchlist)"
                  subtitle={`Menampilkan 25 entitas teratas berdasarkan Composite Risk Index (dari ${data.watchlistTotal.toLocaleString("id-ID")} entitas terfilter)`}
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-2.5 pr-3">ID</th>
                      <th className="py-2.5 px-3">Risk Tier</th>
                      <th className="py-2.5 px-3 text-right">Risk Index</th>
                      <th className="py-2.5 px-3">Kuadran Stres</th>
                      <th className="py-2.5 px-3 text-right">Profit Risk</th>
                      <th className="py-2.5 px-3 text-right">Solvency Risk</th>
                      <th className="py-2.5 px-3 text-right">Debt Ratio</th>
                      <th className="py-2.5 px-3 text-right">NI / Assets</th>
                      <th className="py-2.5 pl-3 text-center">Status Aktual</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 tabular-nums">
                    {data.watchlist.slice(0, activeTab === "watchlist" ? 25 : 12).map((row) => (
                      <tr key={row.company_id} className="hover:bg-slate-800/40">
                        <td className="py-2.5 pr-3 font-mono font-semibold text-slate-200">
                          #{row.company_id}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                              row.risk_tier === "Critical Risk"
                                ? "border-rose-500/30 bg-rose-500/15 text-rose-300"
                                : row.risk_tier === "Elevated Risk"
                                  ? "border-amber-500/30 bg-amber-500/15 text-amber-300"
                                  : row.risk_tier === "Moderate Risk"
                                    ? "border-sky-500/30 bg-sky-500/15 text-sky-300"
                                    : "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                            }`}
                          >
                            {row.risk_tier}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-white">
                          {row.bankruptcy_risk_index.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-slate-300">{row.stress_quadrant}</td>
                        <td className="py-2.5 px-3 text-right text-slate-300">
                          {row.profitability_risk_score.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-300">
                          {row.solvency_risk_score.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-300">
                          {row.debt_ratio_pct_val.toFixed(2)}%
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-300">
                          {row.ni_to_assets_pct.toFixed(2)}%
                        </td>
                        <td className="py-2.5 pl-3 text-center">
                          {row.bankrupt_flag === 1 ? (
                            <span className="inline-flex items-center gap-1 rounded bg-rose-500/20 px-2 py-0.5 text-[11px] font-semibold text-rose-300">
                              <AlertTriangle className="h-3 w-3" /> Bangkrut
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                              <CheckCircle2 className="h-3 w-3" /> Sehat
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Business Insights & Recommendations */}
          {activeTab === "overview" && (
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-rose-500/25 bg-[#0f1623] p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-rose-400" />
                  <h3 className="text-sm font-bold text-white">
                    Temuan Bisnis Utama (Evidence-Backed Insights)
                  </h3>
                </div>
                <ul className="space-y-2.5 text-xs leading-relaxed text-slate-300">
                  <li>
                    <strong className="text-white">1. Konsentrasi Risiko Sangat Tajam:</strong> Hanya{" "}
                    <span className="font-semibold text-rose-300">10,73%</span> portofolio (732 entitas Critical Risk) yang menanggung{" "}
                    <span className="font-semibold text-rose-300">75,45%</span> dari seluruh 220 kasus kebangkrutan, dengan tingkat kejadian 22,68% (7,02× rata-rata dasar).
                  </li>
                  <li>
                    <strong className="text-white">2. Sinergi Risiko Ganda (Dual Stress):</strong> Entitas yang mengalami tekanan profitabilitas saja (2,15%) atau solvabilitas saja (1,52%) memiliki risiko moderat, tetapi pertemuan keduanya pada kuadran Dual Stress melonjakkan risiko hingga{" "}
                    <span className="font-semibold text-rose-300">16,00%</span> (175 dari 220 kasus bangkrut).
                  </li>
                  <li>
                    <strong className="text-white">3. Dominasi Erosi Laba &amp; Beban Utang:</strong> Indikator dengan daya pisah terkuat adalah{" "}
                    <span className="text-sky-300">Persistent EPS</span> (−0,389) dan{" "}
                    <span className="text-sky-300">Net Income to Total Assets</span> (−0,383), diikuti oleh{" "}
                    <span className="text-sky-300">Borrowing Dependency</span> (+0,363) dan{" "}
                    <span className="text-sky-300">Debt Ratio %</span> (+0,355).
                  </li>
                  <li>
                    <strong className="text-white">4. Sinyal Kritis Insolvensi Neraca:</strong> Ketika kewajiban melebihi aset (Liability-Assets Flag = 1), tingkat kebangkrutan mencapai{" "}
                    <span className="font-semibold text-rose-300">75,00%</span> (6 dari 8 entitas).
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-emerald-500/25 bg-[#0f1623] p-5">
                <div className="mb-3 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">
                    Rekomendasi Strategis &amp; Rencana Aksi
                  </h3>
                </div>
                <ul className="space-y-2.5 text-xs leading-relaxed text-slate-300">
                  <li>
                    <strong className="text-rose-300">[Prioritas 1] Tinjauan Khusus Zona Critical &amp; Insolvensi:</strong>{" "}
                    Fokuskan audit kredit segera pada 8 entitas insolvensi neraca dan 732 entitas Critical Risk untuk meninjau kecukupan agunan dan restrukturisasi eksposur.
                  </li>
                  <li>
                    <strong className="text-amber-300">[Prioritas 2] Operasionalisasi Cutoff High Watch ≥ 70:</strong>{" "}
                    Gunakan skor indeks ≥ 70 sebagai ambang batas pemicu peringatan dini standar; hanya menandai 17,03% portofolio (1.161 entitas) namun mampu menangkap{" "}
                    <span className="font-semibold text-emerald-300">86,82%</span> seluruh kasus bangkrut.
                  </li>
                  <li>
                    <strong className="text-sky-300">[Prioritas 3] Mitigasi Awal Kuadran Dual Stress:</strong>{" "}
                    Terapkan pembatasan penambahan utang baru (covenant leverage) bagi perusahaan yang sudah menunjukkan penurunan Persistent EPS dan ROA(A) berturut-turut.
                  </li>
                  <li>
                    <strong className="text-slate-200">[Tata Kelola Data] Pengayaan Atribut Longitudinal:</strong>{" "}
                    Tambahkan timestamp pelaporan, sektor industri, dan ID perusahaan unik pada periode berikutnya untuk mendukung analisis tren waktu dan validasi out-of-time.
                  </li>
                </ul>
              </div>
            </section>
          )}

          {/* Footer / Definitions */}
          <footer className="rounded-2xl border border-slate-800/80 bg-[#0b101b] px-5 py-3.5 text-[11px] text-slate-400">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong className="text-slate-300">Definisi Indeks:</strong> Composite Bankruptcy Risk Index (0–100) menggabungkan persentil risiko Profitabilitas (30%), Solvabilitas (30%), Likuiditas (20%), Arus Kas (10%), dan Efisiensi (10%) tanpa melibatkan variabel target.
              </span>
              <span>Cakupan: 6.819 observasi · Periode Analisis: 2026</span>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}

function SidebarBtn({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
        active
          ? "border border-sky-500/30 bg-sky-500/15 text-sky-300"
          : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function SectionHeader({
  title,
  subtitle,
  compact = false,
}: {
  title: string;
  subtitle: string;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "mb-2" : "mb-3"}>
      <h3 className="text-sm font-bold text-white">{title}</h3>
      <p className="mt-0.5 text-[11px] text-slate-400">{subtitle}</p>
    </div>
  );
}

function KpiCard({
  title,
  value,
  sub,
  accent,
  compact = false,
}: {
  title: string;
  value: string;
  sub: string;
  accent: "sky" | "rose" | "emerald" | "amber";
  compact?: boolean;
}) {
  const accentMap = {
    sky: "border-t-sky-500 text-sky-400",
    rose: "border-t-rose-500 text-rose-400",
    emerald: "border-t-emerald-500 text-emerald-400",
    amber: "border-t-amber-500 text-amber-400",
  };

  return (
    <div
      className={`rounded-xl border border-slate-800 border-t-2 bg-[#0f1623] ${
        compact ? "px-3.5 py-2.5" : "p-4"
      } ${accentMap[accent].split(" ")[0]}`}
    >
      <p className="text-[11px] font-medium text-slate-400">{title}</p>
      <p
        className={`mt-1 font-bold tracking-tight text-white tabular-nums ${
          compact ? "text-xl" : "text-2xl"
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-[11px] text-slate-400 tabular-nums">{sub}</p>
    </div>
  );
}
