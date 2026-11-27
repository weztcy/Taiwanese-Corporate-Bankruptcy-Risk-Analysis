-- ============================================================================
-- 06_analysis.sql
-- Core Analytical Queries answering Business Questions 1-6:
--   Q1: Overall portfolio risk & bankruptcy rate KPIs
--   Q2: Risk Tier segmentation & concentration of bankruptcies
--   Q3: Decile Lift Analysis (NTILE(10) on unsupervised Risk Index)
--   Q4: Multi-Pillar Stress Matrix (Profitability vs Solvency)
--   Q5: Top Financial Risk Drivers (Non-parametric Rank Separation & Pearson)
--   Q6: Early Warning Threshold Calibration (Precision, Recall, Lift)
-- ============================================================================

-- Q1: Portfolio KPI Summary
SELECT
    COUNT(*) AS total_companies,
    SUM(bankrupt_flag) AS bankrupt_companies,
    COUNT(*) - SUM(bankrupt_flag) AS healthy_companies,
    ROUND(100.0 * SUM(bankrupt_flag) / COUNT(*), 2) AS baseline_bankruptcy_rate_pct,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY bankruptcy_risk_index), 2) AS median_risk_index,
    ROUND(AVG(CASE WHEN bankrupt_flag = 1 THEN bankruptcy_risk_index END), 2) AS avg_risk_index_bankrupt,
    ROUND(AVG(CASE WHEN bankrupt_flag = 0 THEN bankruptcy_risk_index END), 2) AS avg_risk_index_healthy
FROM analytics.corporate_risk_features;

-- Q2: Risk Tier Segmentation
SELECT
    risk_tier,
    COUNT(*) AS company_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS pct_of_portfolio,
    SUM(bankrupt_flag) AS bankrupt_count,
    ROUND(100.0 * SUM(bankrupt_flag) / NULLIF(SUM(SUM(bankrupt_flag)) OVER (), 0), 2) AS share_of_all_bankruptcies_pct,
    ROUND(100.0 * SUM(bankrupt_flag) / COUNT(*), 2) AS tier_bankruptcy_rate_pct,
    ROUND(AVG(bankruptcy_risk_index), 2) AS avg_risk_index,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY debt_ratio_pct), 4) AS median_debt_ratio,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY net_income_to_total_assets), 4) AS median_ni_to_assets
FROM analytics.corporate_risk_features
GROUP BY risk_tier
ORDER BY tier_bankruptcy_rate_pct DESC;

-- Q3: Decile Lift Analysis
WITH baseline AS (
    SELECT 1.0 * SUM(bankrupt_flag) / COUNT(*) AS base_rate
    FROM analytics.corporate_risk_features
)
SELECT
    f.risk_decile,
    COUNT(*) AS companies,
    SUM(f.bankrupt_flag) AS bankrupt_count,
    ROUND(100.0 * SUM(f.bankrupt_flag) / COUNT(*), 2) AS bankruptcy_rate_pct,
    ROUND((1.0 * SUM(f.bankrupt_flag) / COUNT(*)) / b.base_rate, 2) AS lift_vs_baseline,
    ROUND(100.0 * SUM(SUM(f.bankrupt_flag)) OVER (ORDER BY f.risk_decile DESC) /
          SUM(SUM(f.bankrupt_flag)) OVER (), 2) AS cumulative_capture_from_top_pct,
    ROUND(MIN(f.bankruptcy_risk_index), 2) AS min_index,
    ROUND(MAX(f.bankruptcy_risk_index), 2) AS max_index
FROM analytics.corporate_risk_features f
CROSS JOIN baseline b
GROUP BY f.risk_decile, b.base_rate
ORDER BY f.risk_decile;

-- Q4: Stress Quadrant Matrix (Profitability vs Solvency)
SELECT
    stress_quadrant,
    COUNT(*) AS company_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS portfolio_share_pct,
    SUM(bankrupt_flag) AS bankrupt_count,
    ROUND(100.0 * SUM(bankrupt_flag) / COUNT(*), 2) AS bankruptcy_rate_pct,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY liquidity_risk_score), 2) AS median_liquidity_risk,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY cashflow_risk_score), 2) AS median_cashflow_risk
FROM analytics.corporate_risk_features
GROUP BY stress_quadrant
ORDER BY bankruptcy_rate_pct DESC;

-- Q6: Early Warning Threshold Evaluation
WITH thresholds AS (
    SELECT 60.0 AS threshold_score, 'Elevated+ (>= 60)' AS label
    UNION ALL SELECT 70.0, 'High Watch (>= 70)'
    UNION ALL SELECT 75.0, 'Critical (>= 75)'
    UNION ALL SELECT 80.0, 'Severe (>= 80)'
),
totals AS (
    SELECT COUNT(*) AS total_n, SUM(bankrupt_flag) AS total_pos
    FROM analytics.corporate_risk_features
)
SELECT
    t.label AS threshold_label,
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
GROUP BY t.label, t.threshold_score, tot.total_n, tot.total_pos
ORDER BY t.threshold_score;
