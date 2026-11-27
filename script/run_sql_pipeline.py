"""Reproducibility runner for the Taiwanese Corporate Bankruptcy Risk Analysis SQL pipeline.

Executes PostgreSQL-compatible SQL scripts (01_schema.sql through 07_views.sql)
on DuckDB, exports cleaned and transformed CSV derivatives to dataset/, and
materializes analytical views/tables into dataset/bankruptcy_dashboard.sqlite
for secure server-side SQL querying by the dashboard.
"""

from pathlib import Path
import sqlite3
import duckdb


ROOT = Path(__file__).resolve().parent.parent
SCRIPT_DIR = ROOT / "script"
DATASET_DIR = ROOT / "dataset"
DUCKDB_PATH = DATASET_DIR / "bankruptcy_analysis.duckdb"
SQLITE_PATH = DATASET_DIR / "bankruptcy_dashboard.sqlite"

SQL_FILES = [
    "01_schema.sql",
    "02_load_data.sql",
    "03_data_quality.sql",
    "04_cleaning_transformation.sql",
    "05_eda.sql",
    "06_analysis.sql",
    "07_views.sql",
]


def split_sql_statements(sql_text: str) -> list[str]:
    """Split SQL text by semicolons outside single-quoted string literals and comments."""
    statements: list[str] = []
    buf: list[str] = []
    in_single_quote = False
    in_line_comment = False
    i = 0
    n = len(sql_text)
    while i < n:
        ch = sql_text[i]
        nxt = sql_text[i + 1] if i + 1 < n else ""
        if in_line_comment:
            buf.append(ch)
            if ch == "\n":
                in_line_comment = False
        elif in_single_quote:
            buf.append(ch)
            if ch == "'" and nxt == "'":
                buf.append(nxt)
                i += 1
            elif ch == "'":
                in_single_quote = False
        else:
            if ch == "-" and nxt == "-":
                in_line_comment = True
                buf.append(ch)
            elif ch == "'":
                in_single_quote = True
                buf.append(ch)
            elif ch == ";":
                stmt = "".join(buf).strip()
                if stmt:
                    statements.append(stmt)
                buf = []
            else:
                buf.append(ch)
        i += 1
    tail = "".join(buf).strip()
    if tail:
        statements.append(tail)
    return statements


def execute_sql_script(con: duckdb.DuckDBPyConnection, path: Path) -> None:
    """Execute a multi-statement SQL file in DuckDB and print labeled result sets."""
    sql_text = path.read_text(encoding="utf-8")
    print(f"\n=== Executing {path.name} ===")
    statements = split_sql_statements(sql_text)
    for idx, stmt in enumerate(statements, start=1):
        res = con.execute(stmt)
        if res.description is not None:
            df = res.df()
            if not df.empty:
                print(f"[{path.name} #{idx}] rows={len(df)}")
                print(df.to_string(index=False))


def export_derivatives_and_sqlite(con: duckdb.DuckDBPyConnection) -> None:
    """Export cleaned/transformed CSVs and populate SQLite analytical mirror."""
    cleaned_csv = DATASET_DIR / "data_cleaned.csv"
    transformed_csv = DATASET_DIR / "data_transformed_risk.csv"

    con.execute(
        f"COPY analytics.corporate_financials_clean TO '{cleaned_csv.as_posix()}' (HEADER, DELIMITER ',')"
    )
    con.execute(
        f"COPY analytics.corporate_risk_features TO '{transformed_csv.as_posix()}' (HEADER, DELIMITER ',')"
    )

    if SQLITE_PATH.exists():
        SQLITE_PATH.unlink()

    sqlite_con = sqlite3.connect(SQLITE_PATH)
    try:
        export_objects = {
            "data_quality_audit": "SELECT * FROM analytics.data_quality_audit ORDER BY check_id",
            "kpi_overview": "SELECT * FROM analytics.v_kpi_overview",
            "risk_tier_summary": "SELECT * FROM analytics.v_risk_tier_summary ORDER BY tier_order",
            "decile_lift": "SELECT * FROM analytics.v_decile_lift ORDER BY risk_decile",
            "pillar_comparison": "SELECT * FROM analytics.v_pillar_comparison ORDER BY pillar_order",
            "top_risk_drivers": "SELECT * FROM analytics.v_top_risk_drivers ORDER BY abs_rank_separation DESC",
            "stress_matrix": "SELECT * FROM analytics.v_stress_matrix ORDER BY bankruptcy_rate_pct DESC",
            "threshold_evaluation": "SELECT * FROM analytics.v_threshold_evaluation ORDER BY threshold_score",
            "company_watchlist": "SELECT * FROM analytics.v_company_watchlist ORDER BY bankruptcy_risk_index DESC, company_id ASC",
        }
        for table_name, query in export_objects.items():
            df = con.execute(query).df()
            df.to_sql(table_name, sqlite_con, if_exists="replace", index=False)

        sqlite_con.execute(
            "CREATE INDEX IF NOT EXISTS idx_watchlist_tier ON company_watchlist(risk_tier)"
        )
        sqlite_con.execute(
            "CREATE INDEX IF NOT EXISTS idx_watchlist_bankrupt ON company_watchlist(bankrupt_flag)"
        )
        sqlite_con.execute(
            "CREATE INDEX IF NOT EXISTS idx_watchlist_quadrant ON company_watchlist(stress_quadrant)"
        )
        sqlite_con.commit()
    finally:
        sqlite_con.close()

    print(f"\nExported: {cleaned_csv.relative_to(ROOT)}")
    print(f"Exported: {transformed_csv.relative_to(ROOT)}")
    print(f"Exported: {SQLITE_PATH.relative_to(ROOT)}")


def main() -> None:
    if DUCKDB_PATH.exists():
        DUCKDB_PATH.unlink()

    con = duckdb.connect(str(DUCKDB_PATH))
    try:
        for filename in SQL_FILES:
            execute_sql_script(con, SCRIPT_DIR / filename)

        print("\n=== Data Quality Audit Log ===")
        audit_df = con.execute(
            "SELECT check_id, stage_name, check_name, metric_value, status, metric_text FROM analytics.data_quality_audit ORDER BY check_id"
        ).df()
        print(audit_df.to_string(index=False))

        print("\n=== Materialized Analytical Views Check ===")
        for view_name in [
            "v_kpi_overview",
            "v_risk_tier_summary",
            "v_decile_lift",
            "v_pillar_comparison",
            "v_top_risk_drivers",
            "v_stress_matrix",
            "v_threshold_evaluation",
        ]:
            print(f"\n-- analytics.{view_name} --")
            print(con.execute(f"SELECT * FROM analytics.{view_name}").df().to_string(index=False))

        export_derivatives_and_sqlite(con)
    finally:
        con.close()


if __name__ == "__main__":
    main()
