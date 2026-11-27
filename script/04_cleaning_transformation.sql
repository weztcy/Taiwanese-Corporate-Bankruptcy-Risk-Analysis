-- ============================================================================
-- 04_cleaning_transformation.sql
-- Non-destructive cleaning and analytical feature engineering.
-- Preserves raw.corporate_financials untouched; builds:
--   1. analytics.corporate_financials_clean (standardized core indicators + flags)
--   2. analytics.corporate_risk_features (5-pillar percentile risk scores,
--      unsupervised Composite Bankruptcy Risk Index 0-100, and Risk Tiers)
-- ============================================================================

CREATE TABLE analytics.corporate_financials_clean AS
SELECT
    company_id,
    CAST("Bankrupt?" AS INTEGER) AS bankrupt_flag,
    CAST("Liability-Assets Flag" AS INTEGER) AS liability_assets_flag,

    -- Profitability & Earnings Quality
    "ROA(C) before interest and depreciation before interest" AS roa_c,
    "ROA(A) before interest and % after tax" AS roa_a,
    "ROA(B) before interest and depreciation after tax" AS roa_b,
    "Operating Gross Margin" AS operating_gross_margin,
    "Operating Profit Rate" AS operating_profit_rate,
    "Pre-tax net Interest Rate" AS pretax_net_interest_rate,
    "After-tax net Interest Rate" AS aftertax_net_interest_rate,
    "Continuous interest rate (after tax)" AS continuous_interest_rate,
    "Net Income to Total Assets" AS net_income_to_total_assets,
    "Net Income to Stockholder's Equity" AS net_income_to_equity,
    "Persistent EPS in the Last Four Seasons" AS persistent_eps_4q,
    "Per Share Net profit before tax (Yuan ¥)" AS pretax_profit_per_share,
    "Net profit before tax/Paid-in capital" AS pretax_profit_to_paid_in_capital,
    "Operating profit/Paid-in capital" AS operating_profit_to_paid_in_capital,
    "Retained Earnings to Total Assets" AS retained_earnings_to_assets,
    "Gross Profit to Sales" AS gross_profit_to_sales,
    "Net Value Per Share (A)" AS net_value_per_share_a,

    -- Solvency & Capital Structure
    "Debt ratio %" AS debt_ratio_pct,
    "Net worth/Assets" AS net_worth_to_assets,
    "Total debt/Total net worth" AS total_debt_to_net_worth,
    "Borrowing dependency" AS borrowing_dependency,
    "Equity to Liability" AS equity_to_liability,
    "Equity to Long-term Liability" AS equity_to_lt_liability,
    "Current Liabilities/Liability" AS current_liabilities_to_liability,
    "Current Liabilities/Equity" AS current_liabilities_to_equity,
    "Degree of Financial Leverage (DFL)" AS dfl,
    "Interest Expense Ratio" AS interest_expense_ratio,
    "Interest Coverage Ratio (Interest expense to EBIT)" AS interest_coverage_ratio,

    -- Liquidity & Working Capital
    "Current Ratio" AS current_ratio,
    "Quick Ratio" AS quick_ratio,
    "Working Capital to Total Assets" AS working_capital_to_assets,
    "Working Capital/Equity" AS working_capital_to_equity,
    "Current Assets/Total Assets" AS current_assets_to_assets,
    "Quick Assets/Total Assets" AS quick_assets_to_assets,
    "Cash/Total Assets" AS cash_to_assets,
    "Quick Assets/Current Liability" AS quick_assets_to_curr_liab,
    "Cash/Current Liability" AS cash_to_curr_liab,
    "Current Liability to Assets" AS curr_liab_to_assets,
    "Current Liability to Current Assets" AS curr_liab_to_curr_assets,
    "No-credit Interval" AS no_credit_interval,

    -- Cash Flow & Efficiency
    "Cash flow rate" AS cash_flow_rate,
    "Cash Flow Per Share" AS cash_flow_per_share,
    "Cash Flow to Sales" AS cash_flow_to_sales,
    "Cash Flow to Total Assets" AS cash_flow_to_assets,
    "Cash Flow to Liability" AS cash_flow_to_liability,
    "CFO to Assets" AS cfo_to_assets,
    "Cash Flow to Equity" AS cash_flow_to_equity,
    "Operating Funds to Liability" AS operating_funds_to_liability,
    "Total income/Total expense" AS total_income_to_expense,
    "Total expense/Assets" AS total_expense_to_assets,
    "Total Asset Turnover" AS total_asset_turnover,
    "Working capitcal Turnover Rate" AS working_capital_turnover,
    "Fixed Assets to Assets" AS fixed_assets_to_assets,

    -- Growth & Scale-Anomaly Audit Flags
    "Net Value Growth Rate" AS net_value_growth_rate,
    "Operating Profit Growth Rate" AS operating_profit_growth_rate,
    "After-tax Net Profit Growth Rate" AS net_profit_growth_rate,
    "Total Asset Growth Rate" AS total_asset_growth_rate,
    (
        CASE WHEN "Current Ratio" > 10 THEN 1 ELSE 0 END +
        CASE WHEN "Quick Ratio" > 10 THEN 1 ELSE 0 END +
        CASE WHEN "Total debt/Total net worth" > 10 THEN 1 ELSE 0 END +
        CASE WHEN "Cash/Current Liability" > 10 THEN 1 ELSE 0 END +
        CASE WHEN "Total Asset Growth Rate" > 10 THEN 1 ELSE 0 END +
        CASE WHEN "Cash Turnover Rate" > 10 THEN 1 ELSE 0 END
    ) AS unscaled_anomaly_flags
FROM raw.corporate_financials;

-- Build unsupervised 5-pillar risk score (0-100) using SQL PERCENT_RANK()
-- Higher score = higher financial distress / vulnerability profile.
-- Note: bankrupt_flag is strictly excluded from risk score calculation (zero target leakage).
CREATE TABLE analytics.corporate_risk_features AS
WITH ranked_indicators AS (
    SELECT
        c.*,
        -- Pillar 1: Profitability Distress (lower profitability => higher risk rank)
        (1.0 - PERCENT_RANK() OVER (ORDER BY net_income_to_total_assets)) AS r_low_ni_assets,
        (1.0 - PERCENT_RANK() OVER (ORDER BY roa_a)) AS r_low_roa_a,
        (1.0 - PERCENT_RANK() OVER (ORDER BY persistent_eps_4q)) AS r_low_eps,
        (1.0 - PERCENT_RANK() OVER (ORDER BY retained_earnings_to_assets)) AS r_low_retained_earnings,

        -- Pillar 2: Solvency & Leverage Stress (higher debt / lower equity cushion => higher risk)
        PERCENT_RANK() OVER (ORDER BY debt_ratio_pct) AS r_high_debt_ratio,
        PERCENT_RANK() OVER (ORDER BY borrowing_dependency) AS r_high_borrowing_dep,
        (1.0 - PERCENT_RANK() OVER (ORDER BY equity_to_liability)) AS r_low_equity_liab,

        -- Pillar 3: Liquidity Stress (lower working capital / higher short-term debt => higher risk)
        (1.0 - PERCENT_RANK() OVER (ORDER BY working_capital_to_assets)) AS r_low_wc_assets,
        PERCENT_RANK() OVER (ORDER BY curr_liab_to_assets) AS r_high_curr_liab_assets,
        PERCENT_RANK() OVER (ORDER BY curr_liab_to_curr_assets) AS r_high_curr_liab_ratio,
        (1.0 - PERCENT_RANK() OVER (ORDER BY cash_to_assets)) AS r_low_cash_assets,

        -- Pillar 4: Cash Flow Adequacy Stress (lower operating cash coverage => higher risk)
        (1.0 - PERCENT_RANK() OVER (ORDER BY cfo_to_assets)) AS r_low_cfo_assets,
        (1.0 - PERCENT_RANK() OVER (ORDER BY cash_flow_to_liability)) AS r_low_cf_liab,
        (1.0 - PERCENT_RANK() OVER (ORDER BY cash_flow_rate)) AS r_low_cf_rate,

        -- Pillar 5: Cost & Efficiency Stress (higher expense burden / lower income-expense ratio => higher risk)
        PERCENT_RANK() OVER (ORDER BY total_expense_to_assets) AS r_high_expense_assets,
        (1.0 - PERCENT_RANK() OVER (ORDER BY total_income_to_expense)) AS r_low_inc_exp_ratio,
        (1.0 - PERCENT_RANK() OVER (ORDER BY total_asset_turnover)) AS r_low_asset_turnover
    FROM analytics.corporate_financials_clean c
),
pillar_scores AS (
    SELECT
        *,
        ROUND(100.0 * (r_low_ni_assets + r_low_roa_a + r_low_eps + r_low_retained_earnings) / 4.0, 2) AS profitability_risk_score,
        ROUND(100.0 * (r_high_debt_ratio + r_high_borrowing_dep + r_low_equity_liab) / 3.0, 2) AS solvency_risk_score,
        ROUND(100.0 * (r_low_wc_assets + r_high_curr_liab_assets + r_high_curr_liab_ratio + r_low_cash_assets) / 4.0, 2) AS liquidity_risk_score,
        ROUND(100.0 * (r_low_cfo_assets + r_low_cf_liab + r_low_cf_rate) / 3.0, 2) AS cashflow_risk_score,
        ROUND(100.0 * (r_high_expense_assets + r_low_inc_exp_ratio + r_low_asset_turnover) / 3.0, 2) AS efficiency_risk_score
    FROM ranked_indicators
),
composite AS (
    SELECT
        *,
        -- Weighted composite index emphasizing Profitability (30%), Solvency (30%), Liquidity (20%), Cash Flow (10%), Efficiency (10%)
        ROUND(
            0.30 * profitability_risk_score +
            0.30 * solvency_risk_score +
            0.20 * liquidity_risk_score +
            0.10 * cashflow_risk_score +
            0.10 * efficiency_risk_score,
            2
        ) AS bankruptcy_risk_index
    FROM pillar_scores
)
SELECT
    *,
    NTILE(10) OVER (ORDER BY bankruptcy_risk_index ASC, company_id ASC) AS risk_decile,
    CASE
        WHEN bankruptcy_risk_index >= 75.0 OR liability_assets_flag = 1 THEN 'Critical Risk'
        WHEN bankruptcy_risk_index >= 60.0 THEN 'Elevated Risk'
        WHEN bankruptcy_risk_index >= 40.0 THEN 'Moderate Risk'
        ELSE 'Low Risk'
    END AS risk_tier,
    CASE
        WHEN profitability_risk_score >= 65.0 AND solvency_risk_score >= 65.0 THEN 'Dual Stress (Profit + Solvency)'
        WHEN profitability_risk_score >= 65.0 THEN 'Profitability Stress Only'
        WHEN solvency_risk_score >= 65.0 THEN 'Solvency Stress Only'
        ELSE 'Balanced / Resilient'
    END AS stress_quadrant
FROM composite;

INSERT INTO analytics.data_quality_audit (check_id, stage_name, check_name, metric_value, metric_text, status)
SELECT
    8,
    '04_cleaning_transformation',
    'transformed_row_reconciliation',
    COUNT(*),
    'Reconciled row count in analytics.corporate_risk_features vs raw.corporate_financials',
    CASE WHEN COUNT(*) = (SELECT COUNT(*) FROM raw.corporate_financials) THEN 'PASS' ELSE 'FAIL' END
FROM analytics.corporate_risk_features;
