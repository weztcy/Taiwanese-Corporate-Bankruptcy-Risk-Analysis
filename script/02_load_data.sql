-- ============================================================================
-- 02_load_data.sql
-- Load raw source CSV into raw.corporate_financials without altering raw values.
-- Assigns surrogate company_id based on source row order because source lacks
-- an entity identifier or reporting timestamp.
-- ============================================================================

CREATE TABLE raw.corporate_financials AS
SELECT
    ROW_NUMBER() OVER () AS company_id,
    *
FROM read_csv_auto('dataset/data.csv', header = true);

-- Record row count reconciliation immediately after load
INSERT INTO analytics.data_quality_audit (check_id, stage_name, check_name, metric_value, metric_text, status)
SELECT
    1,
    '02_load_data',
    'raw_row_count',
    COUNT(*),
    'Total records loaded from dataset/data.csv',
    CASE WHEN COUNT(*) = 6819 THEN 'PASS' ELSE 'WARN' END
FROM raw.corporate_financials;

INSERT INTO analytics.data_quality_audit (check_id, stage_name, check_name, metric_value, metric_text, status)
SELECT
    2,
    '02_load_data',
    'bankrupt_positive_count',
    SUM(CASE WHEN "Bankrupt?" = 1 THEN 1 ELSE 0 END),
    'Bankrupt companies (Bankrupt? = 1)',
    'INFO'
FROM raw.corporate_financials;
