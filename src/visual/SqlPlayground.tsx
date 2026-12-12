import React, { useEffect, useState } from 'react';
import { Play, RotateCcw, Database, Terminal, AlertCircle, CheckCircle2, Table2 } from 'lucide-react';
import {
  executeSql,
  getDatabase,
  listTableSchemas,
  QueryExecutionResult,
  TableSchemaInfo,
} from './sqlEngine';

interface SqlPlaygroundProps {
  initialSql?: string;
}

const PRESET_QUERIES = [
  {
    label: 'All Gear',
    sql: 'SELECT * FROM gear_catalog ORDER BY unit_price DESC;',
  },
  {
    label: 'Customer Orders (JOIN)',
    sql: `SELECT c.full_name, o.order_id, o.order_date, o.total_amount
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
ORDER BY c.customer_id, o.order_id;`,
  },
  {
    label: 'Group Revenue',
    sql: `SELECT gear_group, COUNT(*) AS items, ROUND(AVG(unit_price), 2) AS avg_price
FROM gear_catalog
GROUP BY gear_group
HAVING COUNT(*) >= 1
ORDER BY avg_price DESC;`,
  },
  {
    label: 'Window Ranking',
    sql: `SELECT display_name, gear_group, unit_price,
  RANK() OVER (PARTITION BY gear_group ORDER BY unit_price DESC) AS group_rank
FROM gear_catalog;`,
  },
  {
    label: 'Org Hierarchy (CTE)',
    sql: `WITH RECURSIVE org AS (
  SELECT emp_id, emp_name, role_title, manager_id, 0 AS depth
  FROM employees WHERE manager_id IS NULL
  UNION ALL
  SELECT e.emp_id, e.emp_name, e.role_title, e.manager_id, org.depth + 1
  FROM employees e
  JOIN org ON e.manager_id = org.emp_id
)
SELECT * FROM org ORDER BY depth, emp_id;`,
  },
];

export const SqlPlayground: React.FC<SqlPlaygroundProps> = ({ initialSql }) => {
  const [sql, setSql] = useState(initialSql || PRESET_QUERIES[0].sql);
  const [result, setResult] = useState<QueryExecutionResult | null>(null);
  const [schemas, setSchemas] = useState<TableSchemaInfo[]>([]);
  const [running, setRunning] = useState(false);

  const loadSchemas = async () => {
    try {
      const list = await listTableSchemas();
      setSchemas(list);
    } catch {
      // ignore initial schema load error if wasm is initializing
    }
  };

  useEffect(() => {
    if (initialSql) {
      setSql(initialSql);
    }
  }, [initialSql]);

  useEffect(() => {
    void (async () => {
      await getDatabase(false);
      await loadSchemas();
      const res = await executeSql(sql);
      setResult(res);
    })();
  }, []);

  const handleRun = async () => {
    setRunning(true);
    const res = await executeSql(sql);
    setResult(res);
    await loadSchemas();
    setRunning(false);
  };

  const handleReset = async () => {
    setRunning(true);
    await getDatabase(true);
    await loadSchemas();
    const res = await executeSql(sql);
    setResult(res);
    setRunning(false);
  };

  return (
    <div
      style={{
        display: 'flex',
        height: 'calc(100vh - 56px)',
        minHeight: '560px',
        backgroundColor: 'var(--bg-page)',
      }}
      className="playground-layout"
    >
      {/* Schema Explorer Sidebar */}
      <aside
        style={{
          width: '260px',
          flexShrink: 0,
          borderRight: '1px solid var(--border)',
          backgroundColor: 'var(--bg-surface)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        className="playground-schema-sidebar"
      >
        <div
          style={{
            padding: '12px 14px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontWeight: 700, fontSize: '13px' }}>
            <Database size={15} style={{ color: 'var(--accent-navy)' }} />
            <span>Sandbox Schema</span>
          </div>
          <button
            onClick={handleReset}
            title="Reset all tables to original course data"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px 8px',
              fontSize: '11px',
              fontWeight: 600,
              borderRadius: '6px',
              border: '1px solid var(--border-strong)',
              backgroundColor: 'var(--bg-surface-muted)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
            }}
          >
            <RotateCcw size={11} /> Reset DB
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
          {schemas.map((tbl) => (
            <div
              key={tbl.name}
              style={{
                marginBottom: '10px',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                overflow: 'hidden',
                backgroundColor: 'var(--bg-page)',
              }}
            >
              <button
                onClick={() => setSql(`SELECT * FROM ${tbl.name};`)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  backgroundColor: 'var(--bg-surface-muted)',
                  border: 'none',
                  borderBottom: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  color: 'var(--text-primary)',
                }}
              >
                <span className="mono" style={{ fontSize: '12px', fontWeight: 700 }}>
                  {tbl.name}
                </span>
                <span className="mono" style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
                  {tbl.rowCount} rows
                </span>
              </button>
              <div style={{ padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {tbl.columns.map((c) => (
                  <div
                    key={c.name}
                    style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}
                  >
                    <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                      {c.name}
                    </span>
                    <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '10px' }}>
                      {c.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Editor & Output */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, padding: '16px', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', marginRight: '4px' }}>
              Presets:
            </span>
            {PRESET_QUERIES.map((p) => (
              <button
                key={p.label}
                onClick={() => setSql(p.sql)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '7px',
                  border: '1px solid var(--border-strong)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleRun}
            disabled={running}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: 'var(--accent-navy)',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Play size={14} /> {running ? 'Running...' : 'Run Query (Ctrl+Enter)'}
          </button>
        </div>

        <div
          style={{
            border: '1px solid var(--border-strong)',
            borderRadius: '10px',
            overflow: 'hidden',
            backgroundColor: 'var(--code-bg)',
          }}
        >
          <div
            style={{
              padding: '7px 12px',
              borderBottom: '1px solid rgba(148,163,184,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: '#94a3b8',
              fontSize: '11.5px',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Terminal size={13} /> Live In-Browser SQL Engine (SQLite / ANSI SQL)
            </span>
            <span className="mono">SELECT · JOIN · CTE · WINDOW · INSERT/UPDATE</span>
          </div>
          <textarea
            value={sql}
            onChange={(e) => setSql(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                void handleRun();
              }
            }}
            rows={8}
            spellCheck={false}
            className="mono"
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              resize: 'vertical',
              padding: '12px 14px',
              backgroundColor: 'transparent',
              color: '#f8fafc',
              fontSize: '13px',
              lineHeight: 1.6,
            }}
          />
        </div>

        {/* Live Result Output */}
        <div
          style={{
            flex: 1,
            minHeight: '180px',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            backgroundColor: 'var(--bg-surface)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '10px 14px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px', fontWeight: 700 }}>
              <Table2 size={15} style={{ color: 'var(--text-muted)' }} />
              <span>Query Output</span>
            </div>
            {result && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px' }}>
                <span className="mono" style={{ color: 'var(--text-muted)' }}>
                  {result.durationMs} ms
                </span>
                {!result.error && (
                  <span
                    className="mono"
                    style={{
                      padding: '2px 8px',
                      borderRadius: '6px',
                      backgroundColor: '#0f172a',
                      color: '#fff',
                      fontSize: '11px',
                      fontWeight: 700,
                    }}
                  >
                    {result.rowCount} rows
                  </span>
                )}
              </div>
            )}
          </div>

          <div style={{ flex: 1, overflow: 'auto', padding: result?.error || result?.message ? '16px' : '0' }}>
            {result?.error ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '12px 14px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--accent-red-bg)',
                  color: 'var(--accent-red)',
                  fontSize: '13px',
                }}
              >
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
                <div className="mono" style={{ whiteSpace: 'pre-wrap' }}>
                  {result.error}
                </div>
              </div>
            ) : result?.message ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 14px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--accent-green-bg)',
                  color: 'var(--accent-green)',
                  fontSize: '13px',
                  fontWeight: 600,
                }}
              >
                <CheckCircle2 size={17} />
                <span>{result.message}</span>
              </div>
            ) : result && result.columns.length > 0 ? (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-surface-muted)', borderBottom: '1px solid var(--border)' }}>
                    {result.columns.map((col) => (
                      <th
                        key={col}
                        className="mono"
                        style={{
                          textAlign: 'left',
                          padding: '8px 12px',
                          fontSize: '11px',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: 'var(--text-secondary)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row, ri) => (
                    <tr key={ri} style={{ borderBottom: '1px solid var(--border)' }}>
                      {row.map((val, ci) => (
                        <td
                          key={ci}
                          style={{
                            padding: '7px 12px',
                            whiteSpace: 'nowrap',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {val === null ? <span className="null-pill">NULL</span> : String(val)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                Run a query to inspect live rows.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
