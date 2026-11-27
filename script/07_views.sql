-- ============================================================================
-- 07_views.sql
-- Analytical Views powering the Business Intelligence Dashboard.
-- All aggregations reconcile directly to analytics.corporate_risk_features.
-- ============================================================================

CREATE OR REPLACE VIEW analytics.v_kpi_overview AS
SELECT
    COUNT(*) AS total_companies,
    SUM(bankrupt_flag) AS bankrupt_companies,
    COUNT(*) - SUM(bankrupt_flag) AS healthy_companies,
    ROUND(100.0 * SUM(bankrupt_flag) / COUNT(*), 2) AS baseline_bankruptcy_rate_pct,
    COUNT(*) FILTER (WHERE risk_tier IN ('Critical Risk', 'Elevated Risk')) AS high_watch_companies,
    SUM(bankrupt_flag) FILTER (WHERE risk_tier IN ('Critical Risk', 'Elevated Risk')) AS high_watch_bankruptcies,
    ROUND(100.0 * SUM(bankrupt_flag) FILTER (WHERE risk_tier IN ('Critical Risk', 'Elevated Risk')) / NULLIF(SUM(bankrupt_flag), 0), 2) AS high_watch_capture_pct,
    COUNT(*) FILTER (WHERE risk_tier = 'Critical Risk') AS critical_companies,
    ROUND(100.0 * SUM(bankrupt_flag) FILTER (WHERE risk_tier = 'Critical Risk') / NULLIF(COUNT(*) FILTER (WHERE risk_tier = 'Critical Risk'), 0), 2) AS critical_bankruptcy_rate_pct,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY bankruptcy_risk_index), 2) AS median_risk_index,
    ROUND(AVG(CASE WHEN bankrupt_flag = 1 THEN bankruptcy_risk_index END), 2) AS avg_risk_index_bankrupt,
    ROUND(AVG(CASE WHEN bankrupt_flag = 0 THEN bankruptcy_risk_index END), 2) AS avg_risk_index_healthy,
    COUNT(*) FILTER (WHERE liability_assets_flag = 1) AS negative_net_worth_companies,
    ROUND(100.0 * SUM(bankrupt_flag) FILTER (WHERE liability_assets_flag = 1) / NULLIF(COUNT(*) FILTER (WHERE liability_assets_flag = 1), 0), 2) AS negative_net_worth_bankruptcy_rate_pct
FROM analytics.corporate_risk_features;

CREATE OR REPLACE VIEW analytics.v_risk_tier_summary AS
SELECT
    risk_tier,
    CASE risk_tier
        WHEN 'Low Risk' THEN 1
        WHEN 'Moderate Risk' THEN 2
        WHEN 'Elevated Risk' THEN 3
        WHEN 'Critical Risk' THEN 4
    END AS tier_order,
    COUNT(*) AS company_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS portfolio_share_pct,
    SUM(bankrupt_flag) AS bankrupt_count,
    ROUND(100.0 * SUM(bankrupt_flag) / NULLIF(SUM(SUM(bankrupt_flag)) OVER (), 0), 2) AS bankruptcy_capture_pct,
    ROUND(100.0 * SUM(bankrupt_flag) / COUNT(*), 2) AS bankruptcy_rate_pct,
    ROUND(AVG(bankruptcy_risk_index), 2) AS avg_risk_index,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY debt_ratio_pct) * 100.0, 2) AS median_debt_ratio_pct,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY net_income_to_total_assets) * 100.0, 2) AS median_ni_assets_pct,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY working_capital_to_assets) * 100.0, 2) AS median_wc_assets_pct
FROM analytics.corporate_risk_features
GROUP BY risk_tier;

CREATE OR REPLACE VIEW analytics.v_decile_lift AS
WITH baseline AS (
    SELECT 1.0 * SUM(bankrupt_flag) / COUNT(*) AS base_rate
    FROM analytics.corporate_risk_features
)
SELECT
    f.risk_decile,
    COUNT(*) AS company_count,
    SUM(f.bankrupt_flag) AS bankrupt_count,
    ROUND(100.0 * SUM(f.bankrupt_flag) / COUNT(*), 2) AS bankruptcy_rate_pct,
    ROUND((1.0 * SUM(f.bankrupt_flag) / COUNT(*)) / b.base_rate, 2) AS lift_vs_baseline,
    ROUND(100.0 * SUM(SUM(f.bankrupt_flag)) OVER (ORDER BY f.risk_decile DESC) /
          SUM(SUM(f.bankrupt_flag)) OVER (), 2) AS cumulative_capture_pct,
    ROUND(MIN(f.bankruptcy_risk_index), 2) AS min_risk_index,
    ROUND(MAX(f.bankruptcy_risk_index), 2) AS max_risk_index
FROM analytics.corporate_risk_features f
CROSS JOIN baseline b
GROUP BY f.risk_decile, b.base_rate;

CREATE OR REPLACE VIEW analytics.v_pillar_comparison AS
SELECT
    'Profitability Risk' AS pillar_name,
    1 AS pillar_order,
    ROUND(AVG(CASE WHEN bankrupt_flag = 1 THEN profitability_risk_score END), 2) AS avg_bankrupt,
    ROUND(AVG(CASE WHEN bankrupt_flag = 0 THEN profitability_risk_score END), 2) AS avg_healthy,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY CASE WHEN bankrupt_flag = 1 THEN profitability_risk_score END), 2) AS median_bankrupt,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY CASE WHEN bankrupt_flag = 0 THEN profitability_risk_score END), 2) AS median_healthy,
    ROUND(CORR(profitability_risk_score, bankrupt_flag), 4) AS corr_with_bankruptcy
FROM analytics.corporate_risk_features
UNION ALL
SELECT
    'Solvency & Leverage Risk',
    2,
    ROUND(AVG(CASE WHEN bankrupt_flag = 1 THEN solvency_risk_score END), 2),
    ROUND(AVG(CASE WHEN bankrupt_flag = 0 THEN solvency_risk_score END), 2),
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY CASE WHEN bankrupt_flag = 1 THEN solvency_risk_score END), 2),
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY CASE WHEN bankrupt_flag = 0 THEN solvency_risk_score END), 2),
    ROUND(CORR(solvency_risk_score, bankrupt_flag), 4)
FROM analytics.corporate_risk_features
UNION ALL
SELECT
    'Liquidity Risk',
    3,
    ROUND(AVG(CASE WHEN bankrupt_flag = 1 THEN liquidity_risk_score END), 2),
    ROUND(AVG(CASE WHEN bankrupt_flag = 0 THEN liquidity_risk_score END), 2),
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY CASE WHEN bankrupt_flag = 1 THEN liquidity_risk_score END), 2),
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY CASE WHEN bankrupt_flag = 0 THEN liquidity_risk_score END), 2),
    ROUND(CORR(liquidity_risk_score, bankrupt_flag), 4)
FROM analytics.corporate_risk_features
UNION ALL
SELECT
    'Cash Flow Adequacy Risk',
    4,
    ROUND(AVG(CASE WHEN bankrupt_flag = 1 THEN cashflow_risk_score END), 2),
    ROUND(AVG(CASE WHEN bankrupt_flag = 0 THEN cashflow_risk_score END), 2),
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY CASE WHEN bankrupt_flag = 1 THEN cashflow_risk_score END), 2),
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY CASE WHEN bankrupt_flag = 0 THEN cashflow_risk_score END), 2),
    ROUND(CORR(cashflow_risk_score, bankrupt_flag), 4)
FROM analytics.corporate_risk_features
UNION ALL
SELECT
    'Operational & Cost Risk',
    5,
    ROUND(AVG(CASE WHEN bankrupt_flag = 1 THEN efficiency_risk_score END), 2),
    ROUND(AVG(CASE WHEN bankrupt_flag = 0 THEN efficiency_risk_score END), 2),
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY CASE WHEN bankrupt_flag = 1 THEN efficiency_risk_score END), 2),
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY CASE WHEN bankrupt_flag = 0 THEN efficiency_risk_score END), 2),
    ROUND(CORR(efficiency_risk_score, bankrupt_flag), 4)
FROM analytics.corporate_risk_features;

CREATE OR REPLACE VIEW analytics.v_top_risk_drivers AS
WITH raw_metrics AS (
    SELECT bankrupt_flag, 'Net Income to Total Assets' AS indicator, 'Profitability' AS pillar, net_income_to_total_assets AS val FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'ROA(A) Before Interest & % After Tax', 'Profitability', roa_a FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'ROA(B) Before Interest & Depr. After Tax', 'Profitability', roa_b FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Persistent EPS (Last 4 Seasons)', 'Profitability', persistent_eps_4q FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Retained Earnings to Total Assets', 'Profitability', retained_earnings_to_assets FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Net Profit Before Tax / Paid-in Capital', 'Profitability', pretax_profit_to_paid_in_capital FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Debt Ratio %', 'Solvency', debt_ratio_pct FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Borrowing Dependency', 'Solvency', borrowing_dependency FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Equity to Liability', 'Solvency', equity_to_liability FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Current Liability to Assets', 'Liquidity', curr_liab_to_assets FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Working Capital to Total Assets', 'Liquidity', working_capital_to_assets FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Current Liability to Current Assets', 'Liquidity', curr_liab_to_curr_assets FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'CFO to Assets', 'Cash Flow', cfo_to_assets FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Cash Flow to Liability', 'Cash Flow', cash_flow_to_liability FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Total Expense to Assets', 'Efficiency', total_expense_to_assets FROM analytics.corporate_risk_features
),
ranked AS (
    SELECT
        indicator,
        pillar,
        bankrupt_flag,
        val,
        PERCENT_RANK() OVER (PARTITION BY indicator ORDER BY val) AS pct_rank
    FROM raw_metrics
)
SELECT
    indicator,
    pillar,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY CASE WHEN bankrupt_flag = 0 THEN val END), 4) AS median_healthy,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY CASE WHEN bankrupt_flag = 1 THEN val END), 4) AS median_bankrupt,
    ROUND(AVG(CASE WHEN bankrupt_flag = 1 THEN pct_rank END) - AVG(CASE WHEN bankrupt_flag = 0 THEN pct_rank END), 4) AS rank_separation_score,
    ROUND(ABS(AVG(CASE WHEN bankrupt_flag = 1 THEN pct_rank END) - AVG(CASE WHEN bankrupt_flag = 0 THEN pct_rank END)), 4) AS abs_rank_separation,
    ROUND(CORR(val, bankrupt_flag), 4) AS pearson_corr
FROM ranked
GROUP BY indicator, pillar;

CREATE OR REPLACE VIEW analytics.v_stress_matrix AS
SELECT
    stress_quadrant,
    COUNT(*) AS company_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS portfolio_share_pct,
    SUM(bankrupt_flag) AS bankrupt_count,
    ROUND(100.0 * SUM(bankrupt_flag) / COUNT(*), 2) AS bankruptcy_rate_pct,
    ROUND(AVG(bankruptcy_risk_index), 2) AS avg_risk_index,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY liquidity_risk_score), 2) AS median_liquidity_risk,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY cashflow_risk_score), 2) AS median_cashflow_risk
FROM analytics.corporate_risk_features
GROUP BY stress_quadrant;

CREATE OR REPLACE VIEW analytics.v_threshold_evaluation AS
WITH thresholds AS (
    SELECT 60.0 AS threshold_score, 'Elevated+ (>= 60)' AS threshold_label
    UNION ALL SELECT 70.0, 'High Watch (>= 70)'
    UNION ALL SELECT 75.0, 'Critical (>= 75)'
    UNION ALL SELECT 80.0, 'Severe (>= 80)'
),
totals AS (
    SELECT COUNT(*) AS total_n, SUM(bankrupt_flag) AS total_pos
    FROM analytics.corporate_risk_features
)
SELECT
    t.threshold_label,
    t.threshold_score,
    COUNT(*) FILTER (WHERE f.bankruptcy_risk_index >= t.threshold_score OR f.liability_assets_flag = 1) AS flagged_companies,
    ROUND(100.0 * COUNT(*) FILTER (WHERE f.bankruptcy_risk_index >= t.threshold_score OR f.liability_assets_flag = 1) / tot.total_n, 2) AS flagged_portfolio_pct,
    SUM(f.bankrupt_flag) FILTER (WHERE f.bankruptcy_risk_index >= t.threshold_score OR f.liability_assets_flag = 1) AS true_positives,
    ROUND(100.0 * SUM(f.bankrupt_flag) FILTER (WHERE f.bankruptcy_risk_index >= t.threshold_score OR f.liability_assets_flag = 1) /
          NULLIF(COUNT(*) FILTER (WHERE f.bankruptcy_risk_index >= t.threshold_score OR f.liability_assets_flag = 1), 0), 2) AS precision_pct,
    ROUND(100.0 * SUM(f.bankrupt_flag) FILTER (WHERE f.bankruptcy_risk_index >= t.threshold_score OR f.liability_assets_flag = 1) / tot.total_pos, 2) AS recall_capture_pct
FROM thresholds t
CROSS JOIN analytics.corporate_risk_features f
CROSS JOIN totals tot
GROUP BY t.threshold_label, t.threshold_score, tot.total_n, tot.total_pos;

CREATE OR REPLACE VIEW analytics.v_company_watchlist AS
SELECT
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
    ROUND(net_income_to_total_assets * 100.0, 2) AS ni_to_assets_pct,
    ROUND(roa_a * 100.0, 2) AS roa_a_pct,
    ROUND(debt_ratio_pct * 100.0, 2) AS debt_ratio_pct_val,
    ROUND(working_capital_to_assets * 100.0, 2) AS working_capital_pct,
    ROUND(cfo_to_assets * 100.0, 2) AS cfo_to_assets_pct,
    ROUND(persistent_eps_4q, 4) AS persistent_eps_4q,
    unscaled_anomaly_flags
FROM analytics.corporate_risk_features;
