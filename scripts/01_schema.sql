-- ============================================================================
-- 01_schema.sql
-- Taiwanese Corporate Bankruptcy Risk Analysis
-- PostgreSQL-compatible DDL (validated locally on DuckDB 2.0.0)
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS raw;
CREATE SCHEMA IF NOT EXISTS analytics;

-- Drop derived tables/views in dependency order for idempotent re-runs
DROP VIEW IF EXISTS analytics.v_company_watchlist;
DROP VIEW IF EXISTS analytics.v_threshold_evaluation;
DROP VIEW IF EXISTS analytics.v_stress_matrix;
DROP VIEW IF EXISTS analytics.v_top_risk_drivers;
DROP VIEW IF EXISTS analytics.v_pillar_comparison;
DROP VIEW IF EXISTS analytics.v_decile_lift;
DROP VIEW IF EXISTS analytics.v_risk_tier_summary;
DROP VIEW IF EXISTS analytics.v_kpi_overview;

DROP TABLE IF EXISTS analytics.corporate_risk_features;
DROP TABLE IF EXISTS analytics.corporate_financials_clean;
DROP TABLE IF EXISTS analytics.data_quality_audit;
DROP TABLE IF EXISTS raw.corporate_financials;

-- Audit log table for profiling and reconciliation checks
CREATE TABLE analytics.data_quality_audit (
    check_id INTEGER,
    stage_name VARCHAR,
    check_name VARCHAR,
    metric_value DOUBLE,
    metric_text VARCHAR,
    status VARCHAR,
    checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
