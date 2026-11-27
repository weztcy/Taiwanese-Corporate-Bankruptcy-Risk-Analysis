import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export interface KpiOverview {
  total_companies: number;
  bankrupt_companies: number;
  healthy_companies: number;
  baseline_bankruptcy_rate_pct: number;
  high_watch_companies: number;
  high_watch_bankruptcies: number;
  high_watch_capture_pct: number;
  critical_companies: number;
  critical_bankruptcy_rate_pct: number;
  median_risk_index: number;
  avg_risk_index_bankrupt: number;
  avg_risk_index_healthy: number;
  negative_net_worth_companies: number;
  negative_net_worth_bankruptcy_rate_pct: number;
}

export interface RiskTierRow {
  risk_tier: string;
  tier_order: number;
  company_count: number;
  portfolio_share_pct: number;
  bankrupt_count: number;
  bankruptcy_capture_pct: number;
  bankruptcy_rate_pct: number;
  avg_risk_index: number;
  median_debt_ratio_pct: number;
  median_ni_assets_pct: number;
  median_wc_assets_pct: number;
}

export interface DecileLiftRow {
  risk_decile: number;
  company_count: number;
  bankrupt_count: number;
  bankruptcy_rate_pct: number;
  lift_vs_baseline: number;
  cumulative_capture_pct: number;
  min_risk_index: number;
  max_risk_index: number;
}

export interface PillarComparisonRow {
  pillar_name: string;
  pillar_order: number;
  avg_bankrupt: number;
  avg_healthy: number;
  median_bankrupt: number;
  median_healthy: number;
  corr_with_bankruptcy: number;
}

export interface TopRiskDriverRow {
  indicator: string;
  pillar: string;
  median_healthy: number;
  median_bankrupt: number;
  rank_separation_score: number;
  abs_rank_separation: number;
  pearson_corr: number;
}

export interface StressMatrixRow {
  stress_quadrant: string;
  company_count: number;
  portfolio_share_pct: number;
  bankrupt_count: number;
  bankruptcy_rate_pct: number;
  avg_risk_index: number;
  median_liquidity_risk: number;
  median_cashflow_risk: number;
}

export interface ThresholdEvalRow {
  threshold_label: string;
  threshold_score: number;
  flagged_companies: number;
  flagged_portfolio_pct: number;
  true_positives: number;
  precision_pct: number;
  recall_capture_pct: number;
}

export interface WatchlistRow {
  company_id: number;
  bankrupt_flag: number;
  liability_assets_flag: number;
  risk_tier: string;
  risk_decile: number;
  stress_quadrant: string;
  bankruptcy_risk_index: number;
  profitability_risk_score: number;
  solvency_risk_score: number;
  liquidity_risk_score: number;
  cashflow_risk_score: number;
  efficiency_risk_score: number;
  ni_to_assets_pct: number;
  roa_a_pct: number;
  debt_ratio_pct_val: number;
  working_capital_pct: number;
  cfo_to_assets_pct: number;
  persistent_eps_4q: number;
}

export interface DashboardFilterParams {
  riskTier?: string;
  stressQuadrant?: string;
  bankruptStatus?: string;
  searchId?: string;
  limit?: number;
}

export interface DashboardPayload {
  filteredKpi: {
    total_companies: number;
    bankrupt_companies: number;
    healthy_companies: number;
    bankruptcy_rate_pct: number;
    avg_risk_index: number;
    critical_count: number;
    negative_net_worth_count: number;
  };
  portfolioKpi: KpiOverview;
  riskTiers: RiskTierRow[];
  decileLift: DecileLiftRow[];
  pillarComparison: PillarComparisonRow[];
  topDrivers: TopRiskDriverRow[];
  stressMatrix: StressMatrixRow[];
  thresholds: ThresholdEvalRow[];
  watchlist: WatchlistRow[];
  watchlistTotal: number;
}

function getDbPath(): string {
  // Resolve relative to dashboard/sql working directory -> project root dataset/
  return path.resolve(process.cwd(), "..", "..", "dataset", "bankruptcy_dashboard.sqlite");
}

function buildFilterWhere(params: DashboardFilterParams): {
  clause: string;
  bindings: (string | number)[];
} {
  const conditions: string[] = [];
  const bindings: (string | number)[] = [];

  if (params.riskTier && params.riskTier !== "ALL") {
    conditions.push("risk_tier = ?");
    bindings.push(params.riskTier);
  }
  if (params.stressQuadrant && params.stressQuadrant !== "ALL") {
    conditions.push("stress_quadrant = ?");
    bindings.push(params.stressQuadrant);
  }
  if (params.bankruptStatus === "1" || params.bankruptStatus === "0") {
    conditions.push("bankrupt_flag = ?");
    bindings.push(Number(params.bankruptStatus));
  }
  if (params.searchId && params.searchId.trim() !== "") {
    const parsed = Number(params.searchId.trim());
    if (!Number.isNaN(parsed) && Number.isInteger(parsed)) {
      conditions.push("company_id = ?");
      bindings.push(parsed);
    }
  }

  return {
    clause: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
    bindings,
  };
}

export function queryDashboardData(params: DashboardFilterParams = {}): DashboardPayload {
  const db = new DatabaseSync(getDbPath(), { readOnly: true });
  try {
    const { clause, bindings } = buildFilterWhere(params);
    const limit = Math.min(Math.max(params.limit ?? 25, 5), 100);

    const portfolioKpi = db
      .prepare("SELECT * FROM kpi_overview LIMIT 1")
      .get() as unknown as KpiOverview;

    const filteredKpi = db
      .prepare(
        `SELECT
          COUNT(*) AS total_companies,
          COALESCE(SUM(bankrupt_flag), 0) AS bankrupt_companies,
          COUNT(*) - COALESCE(SUM(bankrupt_flag), 0) AS healthy_companies,
          COALESCE(ROUND(100.0 * SUM(bankrupt_flag) / NULLIF(COUNT(*), 0), 2), 0) AS bankruptcy_rate_pct,
          COALESCE(ROUND(AVG(bankruptcy_risk_index), 2), 0) AS avg_risk_index,
          COALESCE(SUM(CASE WHEN risk_tier = 'Critical Risk' THEN 1 ELSE 0 END), 0) AS critical_count,
          COALESCE(SUM(CASE WHEN liability_assets_flag = 1 THEN 1 ELSE 0 END), 0) AS negative_net_worth_count
        FROM company_watchlist
        ${clause}`
      )
      .get(...bindings) as unknown as DashboardPayload["filteredKpi"];

    const riskTiers = db
      .prepare("SELECT * FROM risk_tier_summary ORDER BY tier_order ASC")
      .all() as unknown as RiskTierRow[];

    const decileLift = db
      .prepare("SELECT * FROM decile_lift ORDER BY risk_decile ASC")
      .all() as unknown as DecileLiftRow[];

    const pillarComparison = db
      .prepare("SELECT * FROM pillar_comparison ORDER BY pillar_order ASC")
      .all() as unknown as PillarComparisonRow[];

    const topDrivers = db
      .prepare("SELECT * FROM top_risk_drivers ORDER BY abs_rank_separation DESC LIMIT 12")
      .all() as unknown as TopRiskDriverRow[];

    const stressMatrix = db
      .prepare("SELECT * FROM stress_matrix ORDER BY bankruptcy_rate_pct DESC")
      .all() as unknown as StressMatrixRow[];

    const thresholds = db
      .prepare("SELECT * FROM threshold_evaluation ORDER BY threshold_score ASC")
      .all() as unknown as ThresholdEvalRow[];

    const watchlist = db
      .prepare(
        `SELECT
          company_id,
          bankrupt_flag,
          liability_assets_flag,
          risk_tier,
          risk_decile,
          stress_quadrant,
          bankruptcy_risk_index,
          profitability_risk_score,
          solvency_risk_score,
          liquidity_risk_score,
          cashflow_risk_score,
          efficiency_risk_score,
          ni_to_assets_pct,
          roa_a_pct,
          debt_ratio_pct_val,
          working_capital_pct,
          cfo_to_assets_pct,
          persistent_eps_4q
        FROM company_watchlist
        ${clause}
        ORDER BY bankruptcy_risk_index DESC, company_id ASC
        LIMIT ?`
      )
      .all(...bindings, limit) as unknown as WatchlistRow[];

    const countRow = db
      .prepare(`SELECT COUNT(*) AS cnt FROM company_watchlist ${clause}`)
      .get(...bindings) as unknown as { cnt: number };

    const payload: DashboardPayload = {
      filteredKpi,
      portfolioKpi,
      riskTiers,
      decileLift,
      pillarComparison,
      topDrivers,
      stressMatrix,
      thresholds,
      watchlist,
      watchlistTotal: countRow.cnt,
    };
    // node:sqlite returns null-prototype objects; normalize to plain objects for RSC serialization
    return JSON.parse(JSON.stringify(payload)) as DashboardPayload;
  } finally {
    db.close();
  }
}
