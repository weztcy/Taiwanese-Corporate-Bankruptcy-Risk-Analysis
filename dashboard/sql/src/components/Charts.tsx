"use client";

import React, { useState } from "react";
import type {
  DecileLiftRow,
  PillarComparisonRow,
  RiskTierRow,
  StressMatrixRow,
  ThresholdEvalRow,
  TopRiskDriverRow,
} from "@/lib/analytics-db";

const TIER_COLORS: Record<string, { bar: string; badge: string; text: string }> = {
  "Critical Risk": {
    bar: "#f43f5e",
    badge: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    text: "text-rose-400",
  },
  "Elevated Risk": {
    bar: "#f59e0b",
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    text: "text-amber-400",
  },
  "Moderate Risk": {
    bar: "#38bdf8",
    badge: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    text: "text-sky-400",
  },
  "Low Risk": {
    bar: "#10b981",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    text: "text-emerald-400",
  },
};

export function RiskTierChart({
  data,
  compact = false,
}: {
  data: RiskTierRow[];
  compact?: boolean;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const ordered = [...data].sort((a, b) => b.tier_order - a.tier_order);
  const maxRate = Math.max(...ordered.map((d) => d.bankruptcy_rate_pct), 25);

  return (
    <div className={compact ? "space-y-2" : "space-y-3"}>
      {ordered.map((row) => {
        const style = TIER_COLORS[row.risk_tier] ?? TIER_COLORS["Moderate Risk"];
        const widthPct = Math.max((row.bankruptcy_rate_pct / maxRate) * 100, 1.5);
        const isHovered = hovered === row.risk_tier;
        return (
          <div
            key={row.risk_tier}
            onMouseEnter={() => setHovered(row.risk_tier)}
            onMouseLeave={() => setHovered(null)}
            className={`rounded-lg border px-3 transition-colors ${
              compact ? "py-1.5" : "py-2.5"
            } ${
              isHovered
                ? "border-slate-600 bg-slate-800/70"
                : "border-slate-800/80 bg-[#0b101b]"
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: style.bar }}
                />
                <span className="font-semibold text-slate-100">{row.risk_tier}</span>
                <span className="text-slate-400 tabular-nums">
                  ({row.company_count.toLocaleString("id-ID")} entitas · {row.portfolio_share_pct}%)
                </span>
              </div>
              <div className="flex items-center gap-3 tabular-nums">
                <span className="text-slate-300">
                  {row.bankrupt_count} bangkrut ({row.bankruptcy_capture_pct}% total)
                </span>
                <span className={`font-bold ${style.text}`}>
                  {row.bankruptcy_rate_pct.toFixed(2)}%
                </span>
              </div>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: style.bar,
                }}
              />
            </div>
            {!compact && (
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                <span>Rata-rata Risk Index: {row.avg_risk_index.toFixed(1)}</span>
                <span>Median Debt Ratio: {row.median_debt_ratio_pct.toFixed(2)}%</span>
                <span>Median NI/Assets: {row.median_ni_assets_pct.toFixed(2)}%</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function DecileLiftChart({
  data,
  compact = false,
}: {
  data: DecileLiftRow[];
  compact?: boolean;
}) {
  const [activeDecile, setActiveDecile] = useState<number | null>(null);
  const w = 640;
  const h = compact ? 136 : 230;
  const pad = { top: compact ? 18 : 22, right: 44, bottom: compact ? 22 : 32, left: 40 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const maxRate = Math.max(...data.map((d) => d.bankruptcy_rate_pct), 25);
  const barStep = plotW / Math.max(data.length, 1);
  const barW = Math.min(barStep * 0.62, 34);

  const linePoints = data
    .map((d, idx) => {
      const x = pad.left + idx * barStep + barStep / 2;
      const y = pad.top + plotH - (d.cumulative_capture_pct / 100) * plotH;
      return `${x},${y}`;
    })
    .join(" ");

  const activeRow =
    data.find((d) => d.risk_decile === activeDecile) ?? data[data.length - 1];

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
            Bankruptcy Rate (%) per Desil
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-sky-400" />
            Cumulative Capture Top-Down (%)
          </span>
        </div>
        {activeRow && (
          <span className="rounded bg-slate-800/90 px-2 py-0.5 text-slate-200 tabular-nums">
            Desil {activeRow.risk_decile}: {activeRow.bankrupt_count} bangkrut (
            {activeRow.bankruptcy_rate_pct.toFixed(2)}% · Lift {activeRow.lift_vs_baseline}×)
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full overflow-visible"
        role="img"
        aria-label="Grafik Decile Lift dan Cumulative Capture"
      >
        {/* Horizontal Gridlines */}
        {[0, 25, 50, 75, 100].map((pct) => {
          const y = pad.top + plotH - (pct / 100) * plotH;
          return (
            <g key={pct}>
              <line
                x1={pad.left}
                x2={w - pad.right}
                y1={y}
                y2={y}
                stroke="#1e293b"
                strokeDasharray="3 3"
              />
              <text
                x={w - pad.right + 6}
                y={y + 3}
                fontSize="10"
                fill="#64748b"
                className="tabular-nums"
              >
                {pct}%
              </text>
            </g>
          );
        })}

        {/* Baseline rate line (3.23%) */}
        {(() => {
          const baseY = pad.top + plotH - (3.23 / maxRate) * plotH;
          return (
            <g>
              <line
                x1={pad.left}
                x2={w - pad.right}
                y1={baseY}
                y2={baseY}
                stroke="#f59e0b"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={pad.left - 5}
                y={baseY + 3}
                textAnchor="end"
                fontSize="9"
                fill="#fbbf24"
              >
                3.2%
              </text>
            </g>
          );
        })()}

        {/* Bars */}
        {data.map((d, idx) => {
          const barH = Math.max((d.bankruptcy_rate_pct / maxRate) * plotH, 2);
          const x = pad.left + idx * barStep + (barStep - barW) / 2;
          const y = pad.top + plotH - barH;
          const fill =
            d.risk_decile === 10
              ? "#f43f5e"
              : d.risk_decile === 9
                ? "#f59e0b"
                : d.risk_decile >= 7
                  ? "#38bdf8"
                  : "#334155";
          return (
            <g
              key={d.risk_decile}
              onMouseEnter={() => setActiveDecile(d.risk_decile)}
              onMouseLeave={() => setActiveDecile(null)}
              className="cursor-pointer"
            >
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx="4"
                fill={fill}
                opacity={activeDecile === d.risk_decile ? 1 : 0.88}
              />
              {d.bankruptcy_rate_pct >= 1 && (
                <text
                  x={x + barW / 2}
                  y={y - 5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill="#e2e8f0"
                  className="tabular-nums"
                >
                  {d.bankruptcy_rate_pct.toFixed(1)}%
                </text>
              )}
              <text
                x={x + barW / 2}
                y={h - 10}
                textAnchor="middle"
                fontSize="10"
                fill="#94a3b8"
              >
                D{d.risk_decile}
              </text>
            </g>
          );
        })}

        {/* Cumulative Capture Line */}
        <polyline
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2.2"
          points={linePoints}
        />
        {data.map((d, idx) => {
          const cx = pad.left + idx * barStep + barStep / 2;
          const cy = pad.top + plotH - (d.cumulative_capture_pct / 100) * plotH;
          return (
            <circle
              key={`pt-${d.risk_decile}`}
              cx={cx}
              cy={cy}
              r={d.risk_decile >= 9 ? 4 : 3}
              fill="#0ea5e9"
              stroke="#080c14"
              strokeWidth="1.5"
            />
          );
        })}
      </svg>
    </div>
  );
}

export function PillarComparisonChart({
  data,
  compact = false,
}: {
  data: PillarComparisonRow[];
  compact?: boolean;
}) {
  return (
    <div className={compact ? "space-y-1.5" : "space-y-3"}>
      {data.map((p) => {
        const gap = (p.median_bankrupt - p.median_healthy).toFixed(1);
        return (
          <div key={p.pillar_name} className={compact ? "space-y-0.5" : "space-y-1"}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-200">{p.pillar_name}</span>
              <div className="flex items-center gap-2 text-[11px] tabular-nums">
                <span className="text-rose-400 font-semibold">
                  Bangkrut: {p.median_bankrupt.toFixed(1)}
                </span>
                <span className="text-slate-500">vs</span>
                <span className="text-emerald-400 font-semibold">
                  Sehat: {p.median_healthy.toFixed(1)}
                </span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300">
                  +{gap}
                </span>
              </div>
            </div>
            <div className={compact ? "space-y-0.5" : "space-y-1"}>
              <div className={`${compact ? "h-1.5" : "h-2"} w-full rounded-full bg-slate-800/90`}>
                <div
                  className={`${compact ? "h-1.5" : "h-2"} rounded-full bg-rose-500/90`}
                  style={{ width: `${Math.min(p.median_bankrupt, 100)}%` }}
                />
              </div>
              <div className={`${compact ? "h-1" : "h-1.5"} w-full rounded-full bg-slate-800/90`}>
                <div
                  className={`${compact ? "h-1" : "h-1.5"} rounded-full bg-emerald-500/80`}
                  style={{ width: `${Math.min(p.median_healthy, 100)}%` }}
                />
              </div>
            </div>
          </div>
        );
      })}
      <div className="flex items-center gap-4 pt-0.5 text-[10px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-500" />
          Median Skor Kelompok Bangkrut (0–100)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Median Skor Kelompok Sehat (0–100)
        </span>
      </div>
    </div>
  );
}

export function StressMatrixGrid({
  data,
  compact = false,
}: {
  data: StressMatrixRow[];
  compact?: boolean;
}) {
  const cardMeta: Record<string, { border: string; accent: string; desc: string }> = {
    "Dual Stress (Profit + Solvency)": {
      border: "border-rose-500/40 bg-rose-950/20",
      accent: "text-rose-400",
      desc: "Profitabilitas & Solvabilitas sama-sama tertekan (≥ 65)",
    },
    "Profitability Stress Only": {
      border: "border-amber-500/30 bg-amber-950/15",
      accent: "text-amber-400",
      desc: "Hanya skor risiko Profitabilitas ≥ 65",
    },
    "Solvency Stress Only": {
      border: "border-sky-500/30 bg-sky-950/15",
      accent: "text-sky-400",
      desc: "Hanya skor risiko Solvabilitas ≥ 65",
    },
    "Balanced / Resilient": {
      border: "border-emerald-500/30 bg-emerald-950/15",
      accent: "text-emerald-400",
      desc: "Kedua pilar berada pada zona sehat (< 65)",
    },
  };

  return (
    <div className={`grid grid-cols-2 ${compact ? "gap-2" : "gap-3"}`}>
      {data.map((q) => {
        const meta = cardMeta[q.stress_quadrant] ?? cardMeta["Balanced / Resilient"];
        return (
          <div
            key={q.stress_quadrant}
            className={`rounded-xl border ${compact ? "p-2.5" : "p-3.5"} ${meta.border}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-slate-100 leading-tight">
                  {q.stress_quadrant}
                </p>
                {!compact && (
                  <p className="mt-0.5 text-[11px] text-slate-400">{meta.desc}</p>
                )}
              </div>
              <span className={`text-lg font-bold tabular-nums ${meta.accent}`}>
                {q.bankruptcy_rate_pct.toFixed(2)}%
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-300 tabular-nums">
              <span>{q.company_count.toLocaleString("id-ID")} entitas ({q.portfolio_share_pct}%)</span>
              <span className="font-medium">{q.bankrupt_count} bangkrut</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function TopDriversChart({
  data,
  compact = false,
}: {
  data: TopRiskDriverRow[];
  compact?: boolean;
}) {
  const rows = compact ? data.slice(0, 6) : data.slice(0, 10);
  const maxAbs = Math.max(...rows.map((r) => r.abs_rank_separation), 0.4);

  return (
    <div className={compact ? "space-y-1" : "space-y-2"}>
      {rows.map((r) => {
        const isRiskInc = r.rank_separation_score > 0;
        const widthPct = (r.abs_rank_separation / maxAbs) * 100;
        return (
          <div key={r.indicator} className="grid grid-cols-12 items-center gap-2 text-xs">
            <div className="col-span-6 truncate text-slate-200" title={r.indicator}>
              <span className="mr-1.5 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                {r.pillar}
              </span>
              {r.indicator}
            </div>
            <div className="col-span-4">
              <div className="h-2 w-full rounded-full bg-slate-800/90">
                <div
                  className={`h-2 rounded-full ${
                    isRiskInc ? "bg-rose-500" : "bg-sky-400"
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
            <div className="col-span-2 text-right font-mono text-[11px] text-slate-300 tabular-nums">
              {r.rank_separation_score > 0 ? "+" : ""}
              {r.rank_separation_score.toFixed(3)}
            </div>
          </div>
        );
      })}
      <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-sky-400" />
          Lebih rendah saat bangkrut (−)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-500" />
          Lebih tinggi saat bangkrut (+)
        </span>
      </div>
    </div>
  );
}

export function ThresholdTable({
  data,
  compact = false,
}: {
  data: ThresholdEvalRow[];
  compact?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
            <th className={compact ? "py-1.5 pr-2" : "py-2 pr-3"}>Ambang Batas</th>
            <th className={`${compact ? "py-1.5 px-2" : "py-2 px-3"} text-right`}>Ditandai</th>
            <th className={`${compact ? "py-1.5 px-2" : "py-2 px-3"} text-right`}>Precision</th>
            <th className={`${compact ? "py-1.5 pl-2" : "py-2 pl-3"} text-right`}>Recall Capture</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/70 tabular-nums">
          {data.map((row) => {
            const isRecommended = row.threshold_score === 70;
            return (
              <tr
                key={row.threshold_label}
                className={isRecommended ? "bg-sky-500/10" : "hover:bg-slate-800/40"}
              >
                <td className={compact ? "py-1.5 pr-2" : "py-2.5 pr-3"}>
                  <span className="font-medium text-slate-100">{row.threshold_label}</span>
                  {isRecommended && (
                    <span className="ml-1.5 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                      Optimal
                    </span>
                  )}
                </td>
                <td className={`${compact ? "py-1.5 px-2" : "py-2.5 px-3"} text-right text-slate-300`}>
                  {row.flagged_companies.toLocaleString("id-ID")} ({row.flagged_portfolio_pct}%)
                </td>
                <td className={`${compact ? "py-1.5 px-2" : "py-2.5 px-3"} text-right font-semibold text-amber-300`}>
                  {row.precision_pct.toFixed(2)}%
                </td>
                <td className={`${compact ? "py-1.5 pl-2" : "py-2.5 pl-3"} text-right font-semibold text-emerald-300`}>
                  {row.recall_capture_pct.toFixed(2)}%
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
