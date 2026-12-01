# Taiwanese Corporate Bankruptcy Risk Analysis

![Project Banner](screenshots/banner.webp)

![Project Type](https://img.shields.io/badge/Project_Type-Code--Based_Analytics-blue)
![Primary Language](https://img.shields.io/badge/Primary_Language-SQL-blue)
![Analytics Tools](https://img.shields.io/badge/Analytics_Tools-DuckDB_%7C_SQLite-orange)
![Data Processing](https://img.shields.io/badge/Data_Processing-SQL_%7C_Python-informational)
![Visualization Tools](https://img.shields.io/badge/Visualization_Tools-Custom_SVG_%7C_Canva-purple)
![Dashboard Platform](https://img.shields.io/badge/Dashboard_Platform-Next.js_SQL_Dashboard-red)
![Dataset Format](https://img.shields.io/badge/Dataset_Format-CSV_%2F_DuckDB_%2F_SQLite-green)
![Project Status](https://img.shields.io/badge/Project_Status-Completed-success)
![Project Year](https://img.shields.io/badge/Project_Year-2026-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## Project Overview

This project delivers an end-to-end, reproducible SQL analytics pipeline and executive intelligence suite for evaluating corporate bankruptcy risk across 6,819 Taiwanese company observations. By transforming 95 financial ratios into an unsupervised, zero-leakage five-pillar Composite Bankruptcy Risk Index (`0–100`), the repository bridges raw balance-sheet indicators with actionable credit watchlist triage, a dark-mode interactive SQL dashboard, and a 15-slide executive presentation.

## Business Understanding

Corporate bankruptcy poses acute credit-loss and counterparty risks for commercial lenders, institutional investors, and corporate treasury teams. In the analyzed portfolio, bankruptcies represent a heavily imbalanced minority class—only 220 of 6,819 observations (`3.23%`, roughly `1 : 30`)—making naive classification accuracy misleading and unstructured manual audits operationally infeasible.

- **Problem Statement**: Credit risk analysts lack a transparent, auditable SQL framework to isolate high-risk entities from thousands of firms, quantify multi-pillar financial distress interactions, and calibrate early-warning watchlist cutoffs against finite review capacity.
- **Objective 1 — Baseline & Risk Separation**: Establish portfolio-wide bankruptcy baselines and compare core profitability, solvency, liquidity, cash flow, and operational efficiency distributions between bankrupt and healthy firms.
- **Objective 2 — Unsupervised Composite Scoring**: Construct a `0–100` Composite Bankruptcy Risk Index using SQL `PERCENT_RANK()` across five financial pillars with strict zero target leakage (`Bankrupt?` excluded from scoring).
- **Objective 3 — Concentration & Interaction Quantification**: Measure risk concentration across Risk Tiers and `NTILE(10)` Risk Deciles, and quantify the compounding effect of simultaneous profitability and solvency distress (`Dual Stress`).
- **Objective 4 — Watchlist Threshold Calibration**: Evaluate precision, recall capture, and portfolio review load across candidate score cutoffs (`>= 60`, `>= 70`, `>= 75`, `>= 80`) to support capacity-constrained credit monitoring.

## Dataset & Data Sources

The primary dataset originates from [dataset/data.csv](dataset/data.csv) (`10.93 MB`), containing cross-sectional financial ratio snapshots and binary bankruptcy labels (`Bankrupt?`) for Taiwanese corporations. Because the source file omits entity names, industry codes, and reporting timestamps, deterministic surrogate keys (`company_id`) are assigned at ingestion, and analytical derivatives are materialized in DuckDB, SQLite, and CSV formats.

| Dataset | Source | Period | Rows | Columns | Format |
|---|---|---|---:|---:|---|
| [data.csv](dataset/data.csv) | Raw Taiwanese corporate bankruptcy dataset | 2026 (Cross-sectional) | 6,819 | 96 | CSV |
| [data_cleaned.csv](dataset/data_cleaned.csv) | Cleaned analytical table (`analytics.corporate_financials_clean`) | 2026 (Cross-sectional) | 6,819 | 61 | CSV |
| [data_transformed_risk.csv](dataset/data_transformed_risk.csv) | Engineered risk features (`analytics.corporate_risk_features`) | 2026 (Cross-sectional) | 6,819 | 87 | CSV |
| `dataset/bankruptcy_analysis.duckdb` | Full SQL analytical warehouse (`raw` & `analytics` schemas) | 2026 (Cross-sectional) | 6,819 | 87 | DuckDB |
| `dataset/bankruptcy_dashboard.sqlite` | Pre-aggregated analytical views & indexed watchlist mirror | 2026 (Cross-sectional) | 6,819 | 17 | SQLite |

## Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| Query & Analytics Engine | PostgreSQL-Compatible SQL / DuckDB | Non-destructive data ingestion, quality auditing, window-function scoring (`PERCENT_RANK`, `NTILE`), and analytical views |
| Embedded Serving Store | SQLite (`node:sqlite`) | Indexed analytical summary tables and `company_watchlist` serving parameterized dashboard queries |
| Pipeline Orchestration | Python | Automated end-to-end execution of SQL scripts `01`–`07`, CSV derivative exports, and DuckDB-to-SQLite materialization |
| Interactive Dashboard | Next.js / React / TypeScript / Tailwind CSS | Dark-mode single-page analytical dashboard with server-side SQL filtering and custom SVG charts |
| Executive Presentation | Canva / PowerPoint / PDF | 15-slide executive storytelling deck exported in `.pptx` and `.pdf` formats |

## Analytical Workflow

All ten standard Data Analytics stages were executed sequentially and documented in dedicated Markdown reports inside [reports/](reports/).

| No. | Workflow | Status | Documentation |
|---:|---|---|---|
| 1 | Business Understanding | Mandatory (Completed) | [01. Business Understanding.md](reports/01.%20Business%20Understanding.md) — Business context, 1:30 class imbalance framing, KPIs, and scope |
| 2 | Data Understanding & Inspection | Mandatory (Completed) | [02. Data Understanding.md](reports/02.%20Data%20Understanding.md) — Schema inventory across 96 columns, 6 financial domains, and data types |
| 3 | Data Profiling & Quality Assessment | Mandatory (Completed) | [03. Data Profiling & Quality Assessment.md](reports/03.%20Data%20Profiling%20%26%20Quality%20Assessment.md) — Completeness, duplicate columns, complementary identities, and `>10` scale anomalies |
| 4 | Data Cleaning | Conditional (Performed) | [04. Data Cleaning.md](reports/04.%20Data%20Cleaning.md) — Non-destructive `snake_case` standardization, removal of 3 redundant/constant columns, and anomaly audit flags |
| 5 | Data Transformation & Preparation | Conditional (Performed) | [05. Data Transformation.md](reports/05.%20Data%20Transformation.md) — `PERCENT_RANK()` pillar normalization, `0–100` Composite Index, Risk Tiers, Deciles, and Stress Quadrants |
| 6 | Exploratory Data Analysis (EDA) | Mandatory (Completed) | [06. Exploratory Data Analysis.md](reports/06.%20Exploratory%20Data%20Analysis.md) — Quartile separation, pillar correlations, multicollinearity checks, and insolvency flag profiling |
| 7 | Statistical Analysis | Conditional (Performed) | [07. Data Analysis.md](reports/07.%20Data%20Analysis.md) — `NTILE(10)` decile lift, dual-stress quadrant matrix, rank-separation drivers, and threshold calibration |
| 8 | Data Visualization | Mandatory (Completed) | [08. Data Visualization.md](reports/08.%20Data%20Visualization.md) — Dark-mode Next.js SQL dashboard architecture, custom SVG visuals, and PNG export QA |
| 9 | Insight Generation & Interpretation | Mandatory (Completed) | [09. Business Insights & Recommendations.md](reports/09.%20Business%20Insights%20%26%20Recommendations.md) — Evidence-backed insights, limitations, and prioritized P1–P4 action plan |
| 10 | Reporting & Business Recommendation | Mandatory (Completed) | [10. Data Analysis Presentation.md](reports/10.%20Data%20Analysis%20Presentation.md) — 15-slide executive presentation structure and `.pptx`/`.pdf` export verification |

## Data Cleaning

Data cleaning is implemented non-destructively in [scripts/04_cleaning_transformation.sql](scripts/04_cleaning_transformation.sql), preserving all 6,819 raw observations and 220 bankruptcies in `raw.corporate_financials` while producing a clean, SQL-safe analytical schema (`analytics.corporate_financials_clean`).

| Issue Identified | Scope / Evidence | Cleaning Action | Outcome |
|---|---|---|---|
| Special characters & spaces in column names | 96 raw columns with `?`, `%`, `/`, `()` | Standardized 59 core indicators to consistent `snake_case` | Queryable schema without quoting errors |
| Zero-variance constant column | `Net Income Flag` = `1` across all 6,819 rows | Excluded from `analytics.corporate_financials_clean` | Eliminated non-informative constant feature |
| Exact duplicate column pairs | `Current Liabilities/Liability` == `Current Liability to Liability`; `Current Liabilities/Equity` == `Current Liability to Equity` (max diff `0.0`) | Dropped duplicate counterparts while keeping primary ratios | Removed schema redundancy (`0` data loss) |
| Complementary accounting identity | `Debt ratio % + Net worth/Assets = 1.0` (max error `1.11e-15`) | Retained both in clean table; excluded `net_worth_to_assets` from scoring | Prevented double-counting solvency weight |
| Unscaled extreme values (`> 10.0`) | 24 turnover/growth columns reaching `~10^10` | Preserved all rows; added `unscaled_anomaly_flags` (`0–6`) audit column | 100% row retention with full anomaly traceability |

1. Assign deterministic `company_id` (`1..6819`) via `ROW_NUMBER() OVER ()` during ingestion in [scripts/02_load_data.sql](scripts/02_load_data.sql).
2. Explicitly cast `Bankrupt?` and `Liability-Assets Flag` to `INTEGER` (`bankrupt_flag`, `liability_assets_flag`) while keeping continuous ratios in `DOUBLE` precision.
3. Exclude `Net Income Flag` and the two exact duplicate liability columns from `analytics.corporate_financials_clean`.
4. Compute `unscaled_anomaly_flags` across six extreme-scale-prone ratios (`Current Ratio`, `Quick Ratio`, `Total debt/Total net worth`, `Cash/Current Liability`, `Total Asset Growth Rate`, `Cash Turnover Rate`) and verify exact row reconciliation (`6,819 == 6,819`, audit `check_id = 8`).

## Data Transformation & Preparation

Because 24 source ratios exhibit severe right-skewness and mixed scaling up to `10^10`, [scripts/04_cleaning_transformation.sql](scripts/04_cleaning_transformation.sql) applies non-parametric rank normalization (`PERCENT_RANK()`) across 17 validated, scale-clean core indicators to build `analytics.corporate_risk_features` with zero target leakage.

| Transformation | Formula / Rule | Output Field | Analytical Purpose |
|---|---|---|---|
| Directional Rank Normalization | `1 - PERCENT_RANK()` (healthy indicators) or `PERCENT_RANK()` (stress indicators) | 17 rank sub-scores (`0–1`) | Harmonizes higher values to higher financial distress |
| 5-Pillar Risk Scores | Equal-weight pillar average × `100` across core ratios | `profitability_risk_score`, `solvency_risk_score`, `liquidity_risk_score`, `cashflow_risk_score`, `efficiency_risk_score` | Quantifies distress across five distinct balance-sheet dimensions |
| Composite Bankruptcy Risk Index | `0.30*Profit + 0.30*Solvency + 0.20*Liquidity + 0.10*CashFlow + 0.10*Efficiency` | `bankruptcy_risk_index` (`3.24–95.98`) | Single auditable `0–100` triage score without target leakage |
| Risk Decile | `NTILE(10) OVER (ORDER BY bankruptcy_risk_index ASC, company_id ASC)` | `risk_decile` (`1–10`) | Enables top-down lift and cumulative capture analysis |
| Risk Tier | `Critical` (`>=75` or `liability_assets_flag=1`), `Elevated` (`60–74.99`), `Moderate` (`40–59.99`), `Low` (`<40`) | `risk_tier` | Actionable portfolio segmentation with balance-sheet insolvency override |
| Stress Quadrant | `>= 65.0` cutoffs on `profitability_risk_score` and `solvency_risk_score` | `stress_quadrant` (4 quadrants) | Captures compounding dual-stress distress effects |

1. Normalize 17 core indicators across Profitability (4), Solvency (3), Liquidity (4), Cash Flow (3), and Efficiency (3) using SQL window functions.
2. Aggregate pillar averages into `0–100` scores rounded to two decimal places.
3. Combine pillar scores into the weighted `bankruptcy_risk_index` (`0–100`) and partition entities into `risk_decile`, `risk_tier`, and `stress_quadrant`.
4. Materialize seven analytical views in [scripts/07_views.sql](scripts/07_views.sql) and export derivatives to [dataset/data_transformed_risk.csv](dataset/data_transformed_risk.csv) and `dataset/bankruptcy_dashboard.sqlite`.

## Statistical Analysis

Non-parametric distribution separation (`rank_separation_score = AVG(pct_rank | bankrupt=1) - AVG(pct_rank | bankrupt=0)`), Pearson correlation (`CORR()`), `NTILE(10)` decile lift, dual-stress interaction cross-tabulation, and threshold precision-recall evaluation are computed in [scripts/06_analysis.sql](scripts/06_analysis.sql) and [scripts/07_views.sql](scripts/07_views.sql).

| Analytical Method | Key Variables | Observed Result | Statistical Role |
|---|---|---|---|
| Pillar Correlation & Median Gap | 5 pillar scores + `bankruptcy_risk_index` vs `bankrupt_flag` | Composite `r = 0.2911`; Bankrupt mean `80.56` vs Healthy `48.85` (`+31.71` pts) | Confirms multi-pillar aggregation outperforms any single pillar (`r = 0.1444–0.2385`) |
| Non-Parametric Rank Separation | 17 core indicators in `v_top_risk_drivers` | Top drivers: `Persistent EPS` (`-0.3889`), `Net Income/Total Assets` (`-0.3829`), `Borrowing Dependency` (`+0.3634`) | Scale-invariant ranking equivalent to Mann-Whitney U / Cliff's delta direction |
| Decile Lift (`NTILE(10)`) | `risk_decile` vs baseline `3.23%` | Decile 10 rate `24.08%` (`7.46x` lift); Top 2 deciles capture `90.45%` (`199/220`) | Quantifies monotonic concentration of distress in upper score deciles |
| Dual-Stress Interaction Matrix | `stress_quadrant` (`Profit >= 65` × `Solvency >= 65`) | `Dual Stress`: `16.00%` rate (`175/220` cases) vs `Balanced`: `0.03%` (`533x` ratio) | Demonstrates compounding risk when earnings erosion meets leverage |
| Threshold Calibration | Cutoffs `>=60`, `>=70`, `>=75`, `>=80` (+ insolvency flag) | `High Watch >= 70`: flags `17.03%` (`1,161` firms) with `86.82%` recall and `16.45%` precision | Balances false-positive audit workload against bankruptcy capture |

```sql
-- Representative non-parametric rank separation & threshold evaluation (scripts/07_views.sql)
SELECT
    indicator,
    pillar,
    ROUND(AVG(CASE WHEN bankrupt_flag = 1 THEN pct_rank END) -
          AVG(CASE WHEN bankrupt_flag = 0 THEN pct_rank END), 4) AS rank_separation_score,
    ROUND(CORR(val, bankrupt_flag), 4) AS pearson_corr
FROM ranked
GROUP BY indicator, pillar
ORDER BY ABS(rank_separation_score) DESC;
```

## Data Dictionary

Key fields in `analytics.corporate_risk_features` ([dataset/data_transformed_risk.csv](dataset/data_transformed_risk.csv)) and `company_watchlist` (`dataset/bankruptcy_dashboard.sqlite`):

| Field | Data Type | Description |
|---|---|---|
| `company_id` | `INTEGER` | Deterministic surrogate entity identifier (`1..6819`) assigned from source row order |
| `bankrupt_flag` | `INTEGER` | Target binary bankruptcy status (`1` = Bankrupt, `0` = Healthy) |
| `liability_assets_flag` | `INTEGER` | Balance-sheet insolvency indicator (`1` when total liabilities exceed total assets; `8` entities) |
| `profitability_risk_score` | `DOUBLE` | Percentile-derived profitability distress score (`0–100`) from ROA(A), Net Income/Assets, Persistent EPS, and Retained Earnings |
| `solvency_risk_score` | `DOUBLE` | Percentile-derived leverage stress score (`0–100`) from Debt Ratio %, Borrowing Dependency, and Equity/Liability |
| `liquidity_risk_score` | `DOUBLE` | Percentile-derived short-term liquidity risk score (`0–100`) from Working Capital, Current Liabilities, and Cash/Assets |
| `cashflow_risk_score` | `DOUBLE` | Percentile-derived operating cash coverage risk score (`0–100`) from CFO/Assets, Cash Flow/Liability, and Cash Flow Rate |
| `efficiency_risk_score` | `DOUBLE` | Percentile-derived cost and asset turnover stress score (`0–100`) from Expense/Assets, Income/Expense, and Asset Turnover |
| `bankruptcy_risk_index` | `DOUBLE` | Weighted `0–100` composite risk score (`30%` Profit, `30%` Solvency, `20%` Liquidity, `10%` Cash Flow, `10%` Efficiency) |
| `risk_decile` | `INTEGER` | Equal-count portfolio decile (`1` = lowest risk, `10` = highest risk) via `NTILE(10)` |
| `risk_tier` | `VARCHAR` | Actionable risk tier (`Critical Risk`, `Elevated Risk`, `Moderate Risk`, `Low Risk`) with insolvency override |
| `stress_quadrant` | `VARCHAR` | 2×2 interaction class combining Profitability Risk (`>= 65`) and Solvency Risk (`>= 65`) |
| `unscaled_anomaly_flags` | `INTEGER` | Count (`0–6`) of scale-sensitive ratios exceeding `10.0` for audit transparency |

## SQL Queries

PostgreSQL-compatible analytical SQL scripts reside in [scripts/](scripts/) and are validated locally against DuckDB and SQLite. Below is a representative excerpt from [scripts/06_analysis.sql](scripts/06_analysis.sql) computing `NTILE(10)` decile lift and top-down cumulative bankruptcy capture:

```sql
-- Q3: Decile Lift & Cumulative Bankruptcy Capture (scripts/06_analysis.sql)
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
          SUM(SUM(f.bankrupt_flag)) OVER (), 2) AS cumulative_capture_from_top_pct
FROM analytics.corporate_risk_features f
CROSS JOIN baseline b
GROUP BY f.risk_decile, b.base_rate
ORDER BY f.risk_decile;
```

- [01_schema.sql](scripts/01_schema.sql) — Idempotent schema DDL (`raw`, `analytics`) and `data_quality_audit` table creation.
- [02_load_data.sql](scripts/02_load_data.sql) — Raw CSV ingestion with deterministic `company_id` assignment and load reconciliation.
- [03_data_quality.sql](scripts/03_data_quality.sql) — Automated profiling of missing values, exact duplicates, accounting identities, and `>10` anomalies.
- [04_cleaning_transformation.sql](scripts/04_cleaning_transformation.sql) — Non-destructive cleaning, `PERCENT_RANK()` pillar scoring, `bankruptcy_risk_index`, and tiering.
- [05_eda.sql](scripts/05_eda.sql) & [06_analysis.sql](scripts/06_analysis.sql) — Quartile distribution comparison, correlations, decile lift, stress matrix, and cutoff calibration.
- [07_views.sql](scripts/07_views.sql) — Seven analytical BI views (`v_kpi_overview` through `v_company_watchlist`) powering the dashboard.

## Data Pipeline & ETL

The reproducible pipeline orchestrated by [scripts/run_sql_pipeline.py](scripts/run_sql_pipeline.py) ingests raw CSV records into DuckDB, executes quality audits and non-parametric transformations, exports CSV derivatives, and materializes indexed SQLite tables served via Next.js API routes.

```mermaid
flowchart LR
    A["dataset/data.csv (6,819 x 96)"] --> B["01_schema & 02_load_data.sql (DuckDB raw)"]
    B --> C["03_data_quality.sql (Audit Log)"]
    C --> D["04_cleaning_transformation.sql (5 Pillars + Index)"]
    D --> E["05_eda, 06_analysis & 07_views.sql"]
    E --> F["CSV Derivatives (data_cleaned & data_transformed_risk)"]
    E --> G["dataset/bankruptcy_dashboard.sqlite"]
    G --> H["Next.js /api/dashboard (node:sqlite)"]
    H --> I["Interactive Dark-Mode Risk Dashboard"]
```

1. **Extract & Load**: [scripts/02_load_data.sql](scripts/02_load_data.sql) reads [dataset/data.csv](dataset/data.csv) into `raw.corporate_financials` with surrogate `company_id` keys.
2. **Audit & Clean**: [scripts/03_data_quality.sql](scripts/03_data_quality.sql) and [scripts/04_cleaning_transformation.sql](scripts/04_cleaning_transformation.sql) log quality checks and materialize `analytics.corporate_financials_clean`.
3. **Transform & Score**: Window-function percentile ranks generate five pillar scores, `bankruptcy_risk_index`, `risk_decile`, `risk_tier`, and `stress_quadrant` in `analytics.corporate_risk_features`.
4. **Serve & Visualize**: [scripts/run_sql_pipeline.py](scripts/run_sql_pipeline.py) exports indexed tables to `dataset/bankruptcy_dashboard.sqlite`, queried dynamically by [dashboard/sql/src/lib/analytics-db.ts](dashboard/sql/src/lib/analytics-db.ts).

## Dashboard

The interactive analytics dashboard provides credit risk committees and financial analysts with full-portfolio visibility into corporate distress concentration, pillar drivers, threshold trade-offs, and entity-level watchlist prioritization. Built as a dark-mode Next.js application backed by parameterized SQL queries against SQLite, it bridges SQL modeling with operational credit triage.

![Taiwanese Corporate Bankruptcy Risk Analysis Dashboard](dashboard/exports/dashboard_full-page.png)

The full-page dashboard layout opens with a global portfolio filter bar and five top-row KPI cards (`Entities in Scope`, `Baseline Bankruptcy Rate`, `Average Risk Index`, `Critical Risk Entities`, and `Balance-Sheet Insolvency Flag=1`). Directly below, paired analytical canvases display Risk Tier segmentation alongside the `NTILE(10)` Decile Lift and Cumulative Capture curve, followed by the 5-Pillar Risk Comparison, the 2×2 Profitability × Solvency Stress Quadrant Matrix, Top Financial Risk Drivers (`rank_separation_score`), Early-Warning Threshold Calibration, the top-25 Priority Watchlist table, and synthesized insights and recommendations.

**Key Performance Indicators (KPIs):**
- **Total Entities & Baseline Bankruptcy Rate**: `6,819` companies with `220` bankruptcies (`3.23%` baseline rate; `1 : 30` imbalance).
- **Average Composite Risk Index**: `49.87` portfolio average, separating bankrupt (`80.56`) from healthy (`48.85`) firms by `+31.71` points.
- **High Watch Capture Rate (Recall)**: `94.09%` (`207/220` bankruptcies) captured within `Elevated + Critical Risk` (`Index >= 60` or `liability_assets_flag = 1`).
- **Critical Risk Default Rate**: `22.68%` (`166/732` firms; `7.02x` baseline), accounting for `75.45%` of all portfolio bankruptcies.
- **Balance-Sheet Insolvency Default Rate (`Flag = 1`)**: `75.00%` (`6/8` firms) when total liabilities exceed total assets (`23.87x` non-flagged rate).

**Interactive Features & Slicers:**
- **Global Portfolio Filters**: Real-time server-side SQL filtering by `Risk Tier`, `Stress Quadrant`, `Actual Status` (`Bankrupt` / `Healthy`), and `Company ID` search with instant reset.
- **Sidebar Section Navigation**: Quick-jump navigation across `Executive Summary`, `Segmentation & Deciles`, `Pillars & Risk Drivers`, and `Entity Watchlist`.
- **Interactive Decile Lift Hover Readout**: Hovering over any decile bar updates the active readout with exact bankrupt count, bankruptcy rate, and lift multiple.

**Deliverable & Access Links:**
- **Full-Page Export**: [dashboard_full-page.png](dashboard/exports/dashboard_full-page.png) (`2880 × 5602` px)
- **Dashboard Application Source**: [dashboard/sql/src/app/page.tsx](dashboard/sql/src/app/page.tsx) & [dashboard/sql/src/components/DashboardClient.tsx](dashboard/sql/src/components/DashboardClient.tsx)
- **Server-Side SQL Data Layer**: [dashboard/sql/src/lib/analytics-db.ts](dashboard/sql/src/lib/analytics-db.ts) & [dashboard/sql/src/app/api/dashboard/route.ts](dashboard/sql/src/app/api/dashboard/route.ts)

## Data Visualizations

The analytical narrative and empirical findings are presented sequentially across 15 dark-mode visual slides (`Slide 01` through `Slide 15`) designed to communicate methodology, statistical separation, threshold calibration, and strategic recommendations.

### Slide 01 — Cover Slide & Analytical Framing

![Slide 01 — Cover Slide & Analytical Framing](screenshots/Slide%2001.webp)

The opening slide introduces the *Taiwanese Corporate Bankruptcy Risk Analysis* study as a transparent risk-intelligence framework for early-warning prioritization. It establishes the 2026 analysis year and authorship attribution while setting the dark analytical visual theme shared across the executive deck and dashboard.

### Slide 02 — Executive Summary & Portfolio Baseline

![Slide 02 — Executive Summary & Portfolio Baseline](screenshots/Slide%2002.webp)

This summary slide highlights the portfolio's core scale and severe class imbalance: `6,819` corporate entities containing `220` bankruptcy cases, yielding a `3.23%` baseline rate and an approximate `1 : 30` bankrupt-to-healthy ratio. The accompanying executive directive frames the Composite Bankruptcy Risk Index as a triage ranking instrument rather than a causal proof or standalone credit decision replacement.

### Slide 03 — Business Context & Problem Statement

![Slide 03 — Business Context & Problem Statement](screenshots/Slide%2003.webp)

Visualizing the structural challenge of imbalanced credit data, this slide contrasts the `96.77%` healthy majority—where naive accuracy metrics mislead—against the high-cost `3.23%` minority bankruptcy signal. A four-stage horizontal decision flow connects raw portfolio screening and financial signal extraction to prioritized review queues and targeted credit actions.

### Slide 04 — Business Objectives & Analytical Questions

![Slide 04 — Business Objectives & Analytical Questions](screenshots/Slide%2004.webp)

Five numbered inquiry cards formalize the analytical scope: identifying where risk concentrates, measuring top-decile lift, isolating the strongest differentiating financial pillars, evaluating dual-stress interaction effects, and calibrating capacity-aligned score cutoffs. Together, these questions translate raw balance-sheet ratios into an auditable review sequence.

### Slide 05 — Dataset Overview & Five-Pillar Scope

![Slide 05 — Dataset Overview & Five-Pillar Scope](screenshots/Slide%2005.webp)

This slide summarizes the source data dimensions (`6,819` rows, `95` financial variables, `1` binary target, Taiwan jurisdiction) and maps indicators into five analytical domains: Liquidity, Profitability, Leverage, Efficiency, and Cash Flow. It explicitly defines the unit of analysis as a cross-sectional corporate financial ratio snapshot paired with historical bankruptcy outcomes.

### Slide 06 — Data Quality & Non-Destructive Preparation

![Slide 06 — Data Quality & Non-Destructive Preparation](screenshots/Slide%2006.webp)

A three-stage reconciliation pipeline confirms complete row preservation from ingestion (`6,819`) through validation (`6,819`) to analysis readiness (`6,819`). Quality-control notes document zero missing values, zero duplicate rows, removal of one zero-variance column and two exact duplicate columns, and non-parametric percentile handling for 24 columns containing `> 10` scale anomalies.

### Slide 07 — Analytical Methodology & Guardrails

![Slide 07 — Analytical Methodology & Guardrails](screenshots/Slide%2007.webp)

This architectural diagram illustrates how the five financial pillars feed into the weighted `0–100` Composite Bankruptcy Risk Index (`30%` Profitability, `30%` Solvency, `20%` Liquidity, `10%` Cash Flow, `10%` Efficiency). Methodology guardrails emphasize directional `PERCENT_RANK()` orientation and strict target isolation so `Bankrupt?` is used solely for post-hoc evaluation.

### Slide 08 — Overall Performance Overview & Score Separation

![Slide 08 — Overall Performance Overview & Score Separation](screenshots/Slide%2008.webp)

Three summary cards reiterate the `3.23%` baseline, `0–100` index scale, and `220` positive cases alongside a comparative bar chart of median composite scores between healthy and bankrupt firms. The pronounced upward shift in the bankrupt group confirms strong distributional separation while acknowledging score overlap that favors ranking triage over rigid deterministic classification.

### Slide 09 — Key Findings I: Risk Tier & Decile Lift

![Slide 09 — Key Findings I: Risk Tier & Decile Lift](screenshots/Slide%2009.webp)

Paired charts demonstrate monotonic risk concentration across both Risk Tiers and `NTILE(10)` deciles. Bankruptcy incidence escalates sharply into the `Critical Risk` tier (`22.68%` rate; `75.45%` of all defaults) and peaks at `Decile 10` (`24.08%` rate; `7.46x` lift), while the top two deciles (`D9–D10`) capture `90.45%` of all bankruptcies and `D1–D3` record zero defaults.

### Slide 10 — Key Findings II: Five Pillars & Top Risk Drivers

![Slide 10 — Key Findings II: Five Pillars & Top Risk Drivers](screenshots/Slide%2010.webp)

Horizontal bar charts compare pillar-level separation and individual indicator power across the portfolio. Profitability (`median 91.34` bankrupt vs `48.17` healthy) and Solvency/Leverage (`90.74` vs `48.45`) emerge as the strongest discriminating pillars, led by `Persistent EPS`, `Net Income to Total Assets`, `Borrowing Dependency`, and `Debt Ratio %`.

### Slide 11 — Key Findings III: Dual Stress & Cutoff Calibration

![Slide 11 — Key Findings III: Dual Stress & Cutoff Calibration](screenshots/Slide%2011.webp)

A 2×2 quadrant layout contrasts single-pillar distress (`1.52%` Solvency Stress Only; `2.15%` Profitability Stress Only) and resilient firms (`0.03%`) against `Dual Stress (Profit + Solvency)` (`16.00%` rate; `175` bankruptcies or `79.55%` of total defaults). On the right, the precision-recall trade-off curve supports operationalizing `High Watch >= 70`, flagging `17.03%` of firms (`1,161`) while capturing `86.82%` of bankruptcies at `16.45%` precision.

### Slide 12 — Business Insights & Analytical Implications

![Slide 12 — Business Insights & Analytical Implications](screenshots/Slide%2012.webp)

Four insight cards distill the operational implications of risk concentration, multi-pillar interaction, capacity-driven cutoff selection, and statistical inference limits. The framework advises credit teams to allocate review capacity unevenly toward high-risk tails while treating cross-sectional associations as non-causal screening signals.

### Slide 13 — Business Recommendations & Action Plan

![Slide 13 — Business Recommendations & Action Plan](screenshots/Slide%2013.webp)

Three prioritized action cards structure implementation across `[P1 Critical]` immediate escalation of the `8` balance-sheet insolvent entities and `732` Critical Risk firms, `[P2 High]` deployment of the `Index >= 70` watchlist with early Dual-Stress covenants, and `[P3 Medium]` data governance enrichment (`entity_id`, sector, and reporting period) for out-of-time validation.

### Slide 14 — Conclusion & Next Steps

![Slide 14 — Conclusion & Next Steps](screenshots/Slide%2014.webp)

This closing synthesis highlights how 6,819 unranked records are transformed into an auditable risk-prioritized queue, paired with a five-step roadmap covering temporal validation, misclassification cost calibration, analyst workflow piloting, drift monitoring, and model governance documentation.

### Slide 15 — Appendix: Supporting Information & Export Inventory

![Slide 15 — Appendix: Supporting Information & Export Inventory](screenshots/Slide%2015.webp)

The appendix documents the exact weighted Composite Index formula, data-quality preservation rules (zero row deletion, isolated target variable, preserved audit trail), and the verified PNG dashboard export inventory (`dashboard_full-page.png`, `dashboard_16x9.png`, and `dashboard_16x10.png`).

## Key Findings & Insights

- **Extreme Upper-Tail Concentration**: Only `10.73%` of firms (`732` Critical Risk entities) account for `75.45%` (`166/220`) of all bankruptcies at a `22.68%` default rate (`7.02x` baseline), while `Low Risk` (`2,213` firms) records just `1` bankruptcy (`0.05%`).
- **Strong Non-Supervised Decile Lift**: The top `10%` (`Decile 10`, `681` firms) yields a `24.08%` bankruptcy rate (`7.46x` lift), and the top `20%` (`D9–D10`) captures `90.45%` (`199/220`) of defaults, whereas the bottom `30%` (`D1–D3`, `2,046` firms) has `0.00%` defaults.
- **Compounding Dual-Stress Effect**: Simultaneous profitability and solvency distress (`Dual Stress`, `1,094` firms) produces a `16.00%` bankruptcy rate (`175` cases = `79.55%` of total), compared to `2.15%` for Profitability Stress Only, `1.52%` for Solvency Stress Only, and `0.03%` for Balanced/Resilient firms (`533x` lower).
- **Profitability & Leverage Dominance**: Bankrupt firms sit near the 90th risk percentile in Profitability (`median 91.34` vs `48.17`) and Solvency (`90.74` vs `48.45`), led by `Persistent EPS` (`rank separation -0.3889`), `Net Income to Total Assets` (`-0.3829`), `Borrowing Dependency` (`+0.3634`), and `Debt Ratio %` (`+0.3550`).
- **Balance-Sheet Insolvency Signal**: Although rare (`8` firms), `Liability-Assets Flag = 1` exhibits a `75.00%` bankruptcy rate (`6/8` defaults; `23.87x` non-flagged rate).

| Finding | Evidence / Metric | Interpretation |
|---|---|---|
| Critical Risk Concentration | `22.68%` default rate (`166/732` firms; `75.45%` capture) | Prioritizing the top `10.73%` of the portfolio captures three-quarters of all defaults |
| Top Two Deciles Capture | `90.45%` cumulative capture (`199/220` in `D9–D10`) | Unsupervised SQL ranking isolates distress cleanly without target leakage |
| Dual-Stress Multiplier | `16.00%` rate vs `0.03%` Balanced (`533x` ratio) | Single-ratio alerts miss compounding interaction between earnings erosion and debt |
| Top Watchlist Cutoff (`>= 70`) | `86.82%` recall, `16.45%` precision (`17.03%` flagged) | Cuts manual credit review volume by `~83%` while retaining `191/220` bankruptcies |
| Balance-Sheet Insolvency (`Flag = 1`) | `75.00%` default rate (`6/8` firms) | Negative net worth requires immediate collateral and exposure escalation |

## Reporting & Business Recommendations

Combining five-pillar percentile scoring with strict target isolation proves that transparent SQL rules can prioritize high-risk Taiwanese corporations without black-box opacity, though cross-sectional data limits causal claims and lead-time estimation. Credit and risk teams should operationalize the findings through four prioritized actions:

1. **P1 (Critical) — Escalate Balance-Sheet Insolvency & Critical Risk Entities**: Immediately trigger qualitative collateral, liquidity, and restructuring reviews for the `8` firms with `liability_assets_flag = 1` (`75.00%` default rate) and `732` `Critical Risk` entities (`75.45%` bankruptcy capture), using the score as a review trigger rather than automated credit termination.
2. **P2 (High) — Operationalize `High Watch >= 70` Triage Threshold**: Adopt `bankruptcy_risk_index >= 70` as the routine credit monitoring boundary, flagging `17.03%` (`1,161` firms) to capture `86.82%` (`191/220`) of bankruptcies via a two-stage desk check of core profitability and leverage ratios.
3. **P3 (High) — Deploy Dual-Stress Early-Warning Covenants**: Institute proactive debt-expansion guardrails when a borrower's `Persistent EPS` and `Net Income to Total Assets` drop into the bottom quartile concurrently with `Debt Ratio %` rising above `15%`, preventing migration into the `16.00%` Dual-Stress quadrant.
4. **P4 (Medium) — Enrich Longitudinal & Sector Governance Metadata**: Capture `entity_id`, `industry_sector`, and `reporting_period` in future data pipelines to enable multi-year deterioration velocity tracking, lead-time measurement, and out-of-time lift validation.

## Analysis Presentation

The executive presentation summarizes the project scope, data-quality safeguards, five-pillar SQL methodology, empirical findings, threshold trade-offs, and prioritized action plan across 15 slides exported in both PowerPoint and PDF formats.

- **Key Contents Covered**: Executive summary (`6,819` entities, `3.23%` baseline), problem framing, 5-pillar weighted scoring architecture, Risk Tier & Decile Lift evidence, Dual-Stress & cutoff trade-off analysis, P1–P4 recommendations, and dashboard export inventory.
- **PowerPoint Deck (`.pptx`)**: [Taiwanese Corporate Bankruptcy Risk Analysis.pptx](presentation/Taiwanese%20Corporate%20Bankruptcy%20Risk%20Analysis.pptx)
- **PDF Deck (`.pdf`)**: [Taiwanese Corporate Bankruptcy Risk Analysis.pdf](presentation/Taiwanese%20Corporate%20Bankruptcy%20Risk%20Analysis.pdf)

## Reproducibility & Execution

All analytical tables, CSV derivatives, SQLite views, and interactive dashboard queries can be reproduced locally from [dataset/data.csv](dataset/data.csv) using Python (`duckdb`, `pandas`) and Node.js.

1. **Clone the repository and navigate to the project root**:
   ```bash
   git clone https://github.com/weztcy/Taiwanese-Corporate-Bankruptcy-Risk-Analysis.git
   cd "Taiwanese-Corporate-Bankruptcy-Risk-Analysis"
   ```
2. **Install Python dependencies and run the SQL pipeline** (`01_schema.sql` through `07_views.sql`):
   ```bash
   pip install duckdb pandas
   python scripts/run_sql_pipeline.py
   ```
   This regenerates `dataset/bankruptcy_analysis.duckdb`, [dataset/data_cleaned.csv](dataset/data_cleaned.csv), [dataset/data_transformed_risk.csv](dataset/data_transformed_risk.csv), and `dataset/bankruptcy_dashboard.sqlite`.
3. **Launch the interactive SQL dashboard locally**:
   ```bash
   cd dashboard/sql
   npm install
   npm run dev
   ```
   Open `http://localhost:3000` in a browser to explore live SQL filtering across all 6,819 corporate entities.

## Contributing

Contributions, analytical extensions, and issue reports are welcome to improve query portability, dashboard usability, or out-of-time validation templates.

1. Fork the repository.
2. Create a branch for the change.
3. Make the changes.
4. Validate or test the changes when applicable.
5. Commit and push the branch.
6. Open a pull request with a clear explanation.

## License

This project is licensed under the MIT License.
See the [LICENSE](LICENSE) file for details.

## Author & Contact

**Yohanes Dimas Pratama**

- GitHub: [github.com/weztcy](https://github.com/weztcy)
- Portfolio: [yohanesdimas.com](https://yohanesdimas.com)
- LinkedIn: [linkedin.com/in/yohanes-dimas](https://www.linkedin.com/in/yohanes-dimas)
