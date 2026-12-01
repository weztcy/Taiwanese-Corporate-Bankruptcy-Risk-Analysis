-- ============================================================================
-- 03_data_quality.sql
-- Comprehensive SQL profiling: completeness, uniqueness, zero-variance flags,
-- redundant columns, accounting identities, and unscaled (>10) sentinel counts.
-- ============================================================================

-- 1. Class imbalance and target completeness
SELECT
    "Bankrupt?" AS bankrupt_flag,
    COUNT(*) AS company_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS pct_share
FROM raw.corporate_financials
GROUP BY "Bankrupt?"
ORDER BY "Bankrupt?";

-- 2. Constant / zero-variance check on Net Income Flag
INSERT INTO analytics.data_quality_audit (check_id, stage_name, check_name, metric_value, metric_text, status)
SELECT
    3,
    '03_data_quality',
    'net_income_flag_distinct_values',
    COUNT(DISTINCT "Net Income Flag"),
    'Zero-variance constant column (=1 for all rows) - excluded from scoring',
    CASE WHEN COUNT(DISTINCT "Net Income Flag") = 1 THEN 'FLAGGED_CONSTANT' ELSE 'OK' END
FROM raw.corporate_financials;

-- 3. Identical duplicate column verification
INSERT INTO analytics.data_quality_audit (check_id, stage_name, check_name, metric_value, metric_text, status)
SELECT
    4,
    '03_data_quality',
    'duplicate_col_current_liab_to_liability_max_diff',
    MAX(ABS("Current Liabilities/Liability" - "Current Liability to Liability")),
    'Exact duplicate pair: Current Liabilities/Liability == Current Liability to Liability',
    CASE WHEN MAX(ABS("Current Liabilities/Liability" - "Current Liability to Liability")) = 0 THEN 'DUPLICATE_CONFIRMED' ELSE 'DIFF' END
FROM raw.corporate_financials;

INSERT INTO analytics.data_quality_audit (check_id, stage_name, check_name, metric_value, metric_text, status)
SELECT
    5,
    '03_data_quality',
    'duplicate_col_current_liab_to_equity_max_diff',
    MAX(ABS("Current Liabilities/Equity" - "Current Liability to Equity")),
    'Exact duplicate pair: Current Liabilities/Equity == Current Liability to Equity',
    CASE WHEN MAX(ABS("Current Liabilities/Equity" - "Current Liability to Equity")) = 0 THEN 'DUPLICATE_CONFIRMED' ELSE 'DIFF' END
FROM raw.corporate_financials;

-- 4. Accounting identity check: Debt ratio % + Net worth/Assets = 1.0
INSERT INTO analytics.data_quality_audit (check_id, stage_name, check_name, metric_value, metric_text, status)
SELECT
    6,
    '03_data_quality',
    'debt_plus_networth_identity_max_error',
    MAX(ABS(("Debt ratio %" + "Net worth/Assets") - 1.0)),
    'Complementary accounting identity (Debt ratio % + Net worth/Assets = 1.0)',
    CASE WHEN MAX(ABS(("Debt ratio %" + "Net worth/Assets") - 1.0)) < 1e-12 THEN 'IDENTITY_CONFIRMED' ELSE 'WARN' END
FROM raw.corporate_financials;

-- 5. Liability-Assets Flag (extreme insolvency indicator) profiling
INSERT INTO analytics.data_quality_audit (check_id, stage_name, check_name, metric_value, metric_text, status)
SELECT
    7,
    '03_data_quality',
    'liability_assets_flag_positive_count',
    SUM(CASE WHEN "Liability-Assets Flag" = 1 THEN 1 ELSE 0 END),
    'Companies with Liability-Assets Flag = 1 (liabilities exceed assets)',
    'INFO'
FROM raw.corporate_financials;

-- 6. Unscaled / extreme (> 10.0) anomaly prevalence across key ratio fields
SELECT
    COUNT(*) AS total_rows,
    SUM(CASE WHEN "Total Asset Growth Rate" > 10 THEN 1 ELSE 0 END) AS total_asset_growth_gt10,
    SUM(CASE WHEN "Cash Turnover Rate" > 10 THEN 1 ELSE 0 END) AS cash_turnover_gt10,
    SUM(CASE WHEN "Research and development expense rate" > 10 THEN 1 ELSE 0 END) AS rd_expense_gt10,
    SUM(CASE WHEN "Inventory Turnover Rate (times)" > 10 THEN 1 ELSE 0 END) AS inv_turnover_gt10,
    SUM(CASE WHEN "Quick Asset Turnover Rate" > 10 THEN 1 ELSE 0 END) AS quick_turnover_gt10,
    SUM(CASE WHEN "Operating Expense Rate" > 10 THEN 1 ELSE 0 END) AS op_expense_gt10,
    SUM(CASE WHEN "Current Ratio" > 10 THEN 1 ELSE 0 END) AS current_ratio_gt10,
    SUM(CASE WHEN "Total debt/Total net worth" > 10 THEN 1 ELSE 0 END) AS debt_to_networth_gt10
FROM raw.corporate_financials;
