-- ============================================================================
-- 05_eda.sql
-- Exploratory Data Analysis: Univariate distributions, bivariate group
-- medians/IQRs by bankrupt_flag, and Pearson correlations.
-- PostgreSQL-compatible SQL (PERCENTILE_CONT, CORR, STDDEV_SAMP).
-- ============================================================================

-- 1. Bivariate summary of core financial ratios across Bankrupt vs Non-Bankrupt
WITH metrics_long AS (
    SELECT bankrupt_flag, 'Net Income to Total Assets' AS indicator, net_income_to_total_assets AS val FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'ROA(A) before interest & % after tax', roa_a FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Persistent EPS (Last 4 Seasons)', persistent_eps_4q FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Retained Earnings to Total Assets', retained_earnings_to_assets FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Debt ratio %', debt_ratio_pct FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Borrowing dependency', borrowing_dependency FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Equity to Liability', equity_to_liability FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Working Capital to Total Assets', working_capital_to_assets FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Current Liability to Assets', curr_liab_to_assets FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'CFO to Assets', cfo_to_assets FROM analytics.corporate_risk_features
    UNION ALL SELECT bankrupt_flag, 'Composite Bankruptcy Risk Index', bankruptcy_risk_index FROM analytics.corporate_risk_features
)
SELECT
    indicator,
    bankrupt_flag,
    COUNT(*) AS n,
    ROUND(PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY val), 4) AS p25,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY val), 4) AS median_val,
    ROUND(PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY val), 4) AS p75,
    ROUND(AVG(val), 4) AS mean_val,
    ROUND(STDDEV_SAMP(val), 4) AS stddev_val
FROM metrics_long
GROUP BY indicator, bankrupt_flag
ORDER BY indicator, bankrupt_flag;

-- 2. Pillar score correlation with bankruptcy target
SELECT
    ROUND(CORR(profitability_risk_score, bankrupt_flag), 4) AS corr_profitability_risk,
    ROUND(CORR(solvency_risk_score, bankrupt_flag), 4) AS corr_solvency_risk,
    ROUND(CORR(liquidity_risk_score, bankrupt_flag), 4) AS corr_liquidity_risk,
    ROUND(CORR(cashflow_risk_score, bankrupt_flag), 4) AS corr_cashflow_risk,
    ROUND(CORR(efficiency_risk_score, bankrupt_flag), 4) AS corr_efficiency_risk,
    ROUND(CORR(bankruptcy_risk_index, bankrupt_flag), 4) AS corr_composite_index
FROM analytics.corporate_risk_features;

-- 3. Liability-Assets Flag vs Bankruptcy crosstab
SELECT
    liability_assets_flag,
    COUNT(*) AS total_companies,
    SUM(bankrupt_flag) AS bankrupt_count,
    ROUND(100.0 * SUM(bankrupt_flag) / COUNT(*), 2) AS bankruptcy_rate_pct
FROM analytics.corporate_risk_features
GROUP BY liability_assets_flag
ORDER BY liability_assets_flag;
