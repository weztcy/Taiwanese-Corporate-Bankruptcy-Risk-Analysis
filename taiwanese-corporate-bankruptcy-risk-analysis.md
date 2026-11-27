# Portfolio Project Data — Taiwanese Corporate Bankruptcy Risk Analysis

- **Category:** `data-analysis` (`Data Analytics`)
- **Accent Color:** `emerald`
- **Target Assets Folder:** `public/images/projects/taiwanese_corporate_bankruptcy_risk/`
- **Required Local Images:** `banner.webp`, `slide01.webp` .. `slide15.webp`

## TypeScript Data (`ProjectCaseStudy`)

```typescript
{
  "id": "taiwanese-corporate-bankruptcy-risk-analysis",
  "code": "PRO-74 // DA-07",
  "title": "Taiwanese Corporate Bankruptcy Risk Analysis",
  "category": "data-analysis",
  "categoryLabel": "Data Analytics",
  "year": "2026",
  "status": "Completed",
  "accentColor": "emerald",
  "repoUrl": "https://github.com/weztcy/Taiwanese-Corporate-Bankruptcy-Risk-Analysis",
  "license": "MIT License",
  "banner": "/images/projects/taiwanese_corporate_bankruptcy_risk/banner.webp",
  "summary": "SQL bankruptcy risk scoring across 6,819 Taiwanese firms with 5-pillar percentile indexing, decile lift analysis, and an interactive dashboard.",
  "projectDescription": "This project builds an auditable SQL risk scoring pipeline over 6,819 Taiwanese corporate financial records. Using percentile rankings across five financial pillars without target leakage, it segments bankruptcy concentration and powers an interactive credit watchlist dashboard.",
  "architectureSummary": "CSV Ingestion -> DuckDB SQL Audit & Percentile Risk Indexing -> Indexed SQLite Views -> Next.js Dark-Mode Risk Dashboard & Executive Deck",
  "techStack": [
    "SQL",
    "DuckDB",
    "SQLite",
    "Python",
    "Next.js",
    "TypeScript",
    "React",
    "Tailwind CSS",
    "Canva"
  ],
  "telemetryMatrix": {
    "projectType": "SQL Analytics & BI Dashboard",
    "targetPlatform": "DuckDB, SQLite & Next.js Web",
    "primaryDomain": "Corporate Credit Risk Analytics",
    "architecturePipeline": "SQL ETL -> 5-Pillar Index -> BI Views",
    "testingAndAudit": "Verified",
    "projectStatus": "Completed",
    "projectYear": "2026"
  },
  "dataAnalyticsProjectInfo": {
    "projectType": "SQL Risk Scoring & BI Dashboard",
    "developmentStatus": "Completed",
    "analysisYear": "2026",
    "dataDomain": "Corporate Finance & Credit Risk",
    "projectCategory": "Data Analytics"
  },
  "dataAnalyticsBusinessContext": "Corporate credit teams face severe class imbalance when screening portfolios, with only 3.23% (220 of 6,819) of Taiwanese firms experiencing bankruptcy. Without a transparent, non-parametric SQL triage index resilient to extreme scale outliers, analysts cannot objectively prioritize early-warning credit reviews.",
  "dataAnalyticsAnalyticalObjectives": [
    {
      "title": "Establish Portfolio Bankruptcy Baseline",
      "description": "Quantify overall bankruptcy incidence and compare financial ratio quartile distributions between bankrupt and healthy entities.",
      "targetMetric": "3.23% Baseline Rate"
    },
    {
      "title": "Build Zero-Leakage Composite Risk Index",
      "description": "Aggregate five financial pillars using SQL PERCENT_RANK() into a 0-100 risk score without using the target label.",
      "targetMetric": "0-100 Composite Index"
    },
    {
      "title": "Measure Risk Tier & Decile Concentration",
      "description": "Evaluate default capture and lift across four risk tiers and NTILE(10) portfolio deciles.",
      "targetMetric": "Top Decile Lift"
    },
    {
      "title": "Quantify Dual-Stress Interaction",
      "description": "Compare bankruptcy rates when profitability distress and solvency leverage distress occur simultaneously versus independently.",
      "targetMetric": "Dual Stress Rate"
    },
    {
      "title": "Calibrate Early-Warning Watchlist Cutoffs",
      "description": "Benchmark precision, recall capture, and flagged portfolio share across score thresholds (>=60 to >=80).",
      "targetMetric": "Precision & Recall Trade-Off"
    }
  ],
  "dataAnalyticsDatasetOverview": {
    "dataSource": "Taiwanese Corporate Financial Ratios Dataset (data.csv)",
    "dataPeriod": "2026 Cross-Sectional Snapshot",
    "recordsCount": "6,819 Records",
    "variablesCount": "96 Variables",
    "description": "Cross-sectional financial observations covering 6,819 Taiwanese corporations (6,599 healthy and 220 bankrupt) across 95 numeric indicators spanning profitability, solvency, liquidity, cash flow, and operational efficiency."
  },
  "dataAnalyticsDataPreparation": [
    {
      "step": "01",
      "title": "Non-Destructive Ingestion & Surrogate Keying",
      "description": "Loaded raw CSV records into raw.corporate_financials with deterministic company_id keys (1..6819) and verified 100% row completeness.",
      "badge": "Ingestion"
    },
    {
      "step": "02",
      "title": "Schema Deduplication & Standardization",
      "description": "Standardized 59 core indicators to snake_case and removed one zero-variance constant column (Net Income Flag) and two exact duplicate liability columns.",
      "badge": "Cleaning"
    },
    {
      "step": "03",
      "title": "Scale-Anomaly Auditing Without Row Deletion",
      "description": "Preserved all 6,819 rows while flagging 24 unscaled turnover and growth ratios exceeding 10.0 via unscaled_anomaly_flags (0-6).",
      "badge": "Quality Audit"
    },
    {
      "step": "04",
      "title": "Non-Parametric 5-Pillar Percentile Scoring",
      "description": "Normalized 17 scale-clean indicators using SQL PERCENT_RANK() into weighted Profitability (30%), Solvency (30%), Liquidity (20%), Cash Flow (10%), and Efficiency (10%) scores.",
      "badge": "Feature Engineering"
    }
  ],
  "analyticalMethodology": {
    "summary": "The pipeline standardizes 17 validated financial ratios via SQL PERCENT_RANK() into five directional pillar scores, combining them into a weighted 0-100 Composite Bankruptcy Risk Index (30% Profitability, 30% Solvency, 20% Liquidity, 10% Cash Flow, 10% Efficiency) with zero target leakage.",
    "methods": [
      {
        "name": "Percentile Risk Normalization",
        "description": "Applied directional PERCENT_RANK() window functions to neutralize heavy-tailed financial ratios without distorting rankings.",
        "badge": "Non-Parametric"
      },
      {
        "name": "NTILE(10) Decile Lift Analysis",
        "description": "Ranked the portfolio into ten equal deciles by Composite Risk Index to compute top-down cumulative bankruptcy capture and baseline lift.",
        "badge": "Lift Analysis"
      },
      {
        "name": "Rank Separation Driver Ranking",
        "description": "Measured mean percentile rank gaps between bankrupt and healthy firms alongside Pearson correlation to isolate top financial predictors.",
        "badge": "Driver Analysis"
      },
      {
        "name": "Dual-Stress Quadrant Matrix",
        "description": "Cross-tabulated Profitability Risk >= 65 and Solvency Risk >= 65 to quantify compounding multi-pillar default risk.",
        "badge": "Interaction Matrix"
      },
      {
        "name": "Threshold Precision-Recall Calibration",
        "description": "Evaluated four watchlist score cutoffs (>=60, >=70, >=75, >=80) augmented by the Liability-Assets insolvency override.",
        "badge": "Cutoff Calibration"
      }
    ]
  },
  "analysisWorkflow": {
    "summary": "End-to-end 10-stage SQL analytics lifecycle moving from raw CSV ingestion and automated data-quality auditing through percentile risk indexing, interactive SQL dashboarding, and executive reporting.",
    "steps": [
      {
        "stepNumber": "01",
        "phase": "Business Understanding",
        "title": "Frame Class Imbalance & Triage KPIs",
        "description": "Defined baseline bankruptcy rate, capture recall, decile lift, and dual-stress KPIs for 6,819 firms."
      },
      {
        "stepNumber": "02",
        "phase": "Data Understanding",
        "title": "Map 96 Financial Variables",
        "description": "Cataloged 95 financial ratios across five balance-sheet domains and profiled the 1:30 target imbalance."
      },
      {
        "stepNumber": "03",
        "phase": "Quality Assessment",
        "title": "Audit Duplicates & Scale Anomalies",
        "description": "Verified 0 missing values, 2 exact duplicate column pairs, 1 constant flag, and 24 >10 scale-anomaly columns."
      },
      {
        "stepNumber": "04",
        "phase": "Data Cleaning",
        "title": "Build Standardized Clean Layer",
        "description": "Eliminated redundant columns, standardized snake_case names, and added unscaled_anomaly_flags."
      },
      {
        "stepNumber": "05",
        "phase": "Data Transformation",
        "title": "Engineer 5-Pillar Composite Index",
        "description": "Computed weighted 0-100 risk scores, NTILE(10) deciles, risk tiers, and stress quadrants via SQL."
      },
      {
        "stepNumber": "06",
        "phase": "Exploratory Analysis",
        "title": "Compare Bankrupt vs Healthy Quartiles",
        "description": "Quantified median and IQR shifts across core profitability, leverage, liquidity, and cash-flow indicators."
      },
      {
        "stepNumber": "07",
        "phase": "Statistical Analysis",
        "title": "Evaluate Lift, Stress & Cutoffs",
        "description": "Executed SQL queries for Decile 10 lift (7.46x), Dual Stress rate (16.00%), and High Watch >= 70 calibration."
      },
      {
        "stepNumber": "08",
        "phase": "Data Visualization",
        "title": "Build Interactive SQL Dashboard",
        "description": "Developed a dark-mode Next.js dashboard backed by SQLite views and validated 2880x5602 full-page PNG exports."
      },
      {
        "stepNumber": "09",
        "phase": "Insight Generation",
        "title": "Synthesize P1-P4 Action Plan",
        "description": "Translated empirical concentration and interaction metrics into prioritized credit escalation and governance actions."
      },
      {
        "stepNumber": "10",
        "phase": "Executive Reporting",
        "title": "Deliver 15-Slide Presentation Deck",
        "description": "Produced and QA-verified a 15-slide Canva executive presentation exported in PPTX and PDF formats."
      }
    ]
  },
  "dataAnalyticsPresentationSlides": [
    {
      "slideNumber": 1,
      "title": "Cover Slide — Taiwanese Corporate Bankruptcy Risk Analysis",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide01.webp"
    },
    {
      "slideNumber": 2,
      "title": "Executive Summary & Portfolio Baseline",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide02.webp"
    },
    {
      "slideNumber": 3,
      "title": "Business Context & Problem Statement",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide03.webp"
    },
    {
      "slideNumber": 4,
      "title": "Business Objectives & Analytical Questions",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide04.webp"
    },
    {
      "slideNumber": 5,
      "title": "Dataset Overview & Five-Pillar Scope",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide05.webp"
    },
    {
      "slideNumber": 6,
      "title": "Data Quality & Non-Destructive Preparation",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide06.webp"
    },
    {
      "slideNumber": 7,
      "title": "Analytical Methodology & Guardrails",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide07.webp"
    },
    {
      "slideNumber": 8,
      "title": "Overall Performance Overview & Score Separation",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide08.webp"
    },
    {
      "slideNumber": 9,
      "title": "Key Findings I: Risk Tier & Decile Lift",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide09.webp"
    },
    {
      "slideNumber": 10,
      "title": "Key Findings II: Five Pillars & Top Risk Drivers",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide10.webp"
    },
    {
      "slideNumber": 11,
      "title": "Key Findings III: Dual Stress & Cutoff Calibration",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide11.webp"
    },
    {
      "slideNumber": 12,
      "title": "Business Insights & Analytical Implications",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide12.webp"
    },
    {
      "slideNumber": 13,
      "title": "Business Recommendations & Action Plan",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide13.webp"
    },
    {
      "slideNumber": 14,
      "title": "Conclusion & Next Steps",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide14.webp"
    },
    {
      "slideNumber": 15,
      "title": "Appendix: Supporting Information & Export Inventory",
      "imageUrl": "/images/projects/taiwanese_corporate_bankruptcy_risk/slide15.webp"
    }
  ],
  "dataAnalyticsKeyFindings": [
    {
      "metricValue": "22.68%",
      "metricLabel": "Critical Risk Rate",
      "title": "Critical Risk Segment Captures 75.45% of Bankruptcies",
      "description": "Although Critical Risk represents only 10.73% of the portfolio (732 of 6,819 firms), it contains 166 of 220 bankruptcies—a 7.02x concentration over the 3.23% baseline.",
      "impactTag": "Risk Concentration"
    },
    {
      "metricValue": "90.45%",
      "metricLabel": "Top 2 Deciles Capture",
      "title": "Decile 9 and Decile 10 Isolate Nearly All Defaults",
      "description": "Decile 10 records a 24.08% bankruptcy rate (7.46x lift), and the top two deciles capture 199 of 220 bankruptcies while Deciles 1-3 (2,046 firms) record 0.00%.",
      "impactTag": "Decile Lift"
    },
    {
      "metricValue": "16.00%",
      "metricLabel": "Dual Stress Rate",
      "title": "Simultaneous Profit & Solvency Distress Multiplies Risk 533x",
      "description": "Firms in Dual Stress (1,094 entities) account for 79.55% of defaults (175 cases), dwarfing Solvency Stress Only (1.52%), Profitability Stress Only (2.15%), and Balanced firms (0.03%).",
      "impactTag": "Interaction Effect"
    },
    {
      "metricValue": "86.82%",
      "metricLabel": "Watchlist Recall (>=70)",
      "title": "High Watch >= 70 Balances Coverage and Review Load",
      "description": "Flagging Composite Index >= 70 screens just 17.03% of the portfolio (1,161 firms) while capturing 191 of 220 bankruptcies at 16.45% precision.",
      "impactTag": "Threshold Calibration"
    },
    {
      "metricValue": "75.00%",
      "metricLabel": "Insolvency Flag Rate",
      "title": "Negative Net Worth Flag Signals Immediate Distress",
      "description": "When Liability-Assets Flag equals 1 (liabilities exceeding total assets), 6 of 8 flagged firms experience bankruptcy (23.87x the non-flagged rate).",
      "impactTag": "Balance Sheet Alert"
    }
  ],
  "recommendationsAndConclusion": {
    "recommendations": [
      {
        "title": "Escalate Critical Risk & Balance-Sheet Insolvent Entities",
        "action": "Initiate immediate collateral, liquidity, and restructuring reviews for the 8 firms with Liability-Assets Flag = 1 and 732 Critical Risk firms covering 75.45% of bankruptcies.",
        "priority": "HIGH"
      },
      {
        "title": "Operationalize High Watch >= 70 Credit Triage Cutoff",
        "action": "Adopt Composite Risk Index >= 70 as the standard credit monitoring threshold to capture 86.82% of defaults while reducing manual portfolio review load by over 82%.",
        "priority": "HIGH"
      },
      {
        "title": "Enforce Dual-Stress Early-Warning Covenants",
        "action": "Trigger proactive borrowing guardrails when Persistent EPS and Net Income to Total Assets fall into the bottom quartile alongside Debt Ratio % exceeding 15%.",
        "priority": "STRATEGIC"
      },
      {
        "title": "Enrich Longitudinal & Sector Governance Attributes",
        "action": "Incorporate persistent entity IDs, industry sector codes, and reporting timestamps in future ingestion cycles to enable lead-time tracking and out-of-time lift validation.",
        "priority": "MEDIUM"
      }
    ],
    "conclusion": "The unsupervised Composite Bankruptcy Risk Index separates distressed Taiwanese firms without target leakage, concentrating 75.45% of bankruptcies in Critical Risk (10.73% of firms) and 90.45% in the top two deciles, proving SQL-based multi-pillar triage enables high-impact credit risk prioritization."
  },
  "dataAnalyticsSupportingFiles": [
    {
      "name": "data.csv",
      "format": "CSV"
    },
    {
      "name": "data_cleaned.csv",
      "format": "CSV"
    },
    {
      "name": "data_transformed_risk.csv",
      "format": "CSV"
    },
    {
      "name": "bankruptcy_analysis.duckdb",
      "format": "DuckDB"
    },
    {
      "name": "bankruptcy_dashboard.sqlite",
      "format": "SQLite"
    },
    {
      "name": "01_schema.sql - 07_views.sql",
      "format": "SQL"
    },
    {
      "name": "run_sql_pipeline.py",
      "format": "Python"
    },
    {
      "name": "dashboard_full-page.png",
      "format": "PNG"
    },
    {
      "name": "Taiwanese Corporate Bankruptcy Risk Analysis.pptx",
      "format": "PPTX"
    },
    {
      "name": "Taiwanese Corporate Bankruptcy Risk Analysis.pdf",
      "format": "PDF"
    },
    {
      "name": "01. Business Understanding.md - 10. Data Analysis Presentation.md",
      "format": "Markdown"
    }
  ]
}
```
