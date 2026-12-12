import initSqlJs, { Database, SqlJsStatic } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';

export interface QueryExecutionResult {
  columns: string[];
  rows: (string | number | null)[][];
  rowCount: number;
  durationMs: number;
  error?: string;
  message?: string;
}

export interface TableSchemaInfo {
  name: string;
  columns: { name: string; type: string }[];
  rowCount: number;
}

const SEED_SQL = `
CREATE TABLE gear_catalog (
  record_id INTEGER PRIMARY KEY,
  display_name TEXT NOT NULL,
  gear_group TEXT NOT NULL,
  unit_price INTEGER NOT NULL,
  rating_score REAL NOT NULL,
  season TEXT
);

INSERT INTO gear_catalog VALUES
  (1, 'Lantern', 'Night Gear', 40, 4.6, 'All year'),
  (2, 'Dry Bag', 'Camp Gear', 120, 4.8, 'All year'),
  (3, 'Camp Stool', 'Camp Gear', 75, 4.1, 'All year'),
  (4, 'Mixing Jug', 'Cookware', 12, 4.9, 'All year'),
  (5, 'Recharge Plug', 'Accessories', 60, 3.9, 'All year'),
  (6, 'Sleeping Mat', 'Camp Gear', 90, 4.3, 'All year');

CREATE TABLE members (
  record_id INTEGER PRIMARY KEY,
  display_name TEXT NOT NULL,
  home_city TEXT NOT NULL,
  reward_points INTEGER,
  tier TEXT NOT NULL
);

INSERT INTO members VALUES
  (1, 'Ada', 'Seattle', 120, 'Gold'),
  (2, 'Bryn', 'Denver', NULL, 'Free'),
  (3, 'Cora', 'Portland', 0, 'Starter'),
  (4, 'Drew', 'Austin', NULL, 'Free'),
  (5, 'Eden', 'Boulder', 45, 'Silver');

CREATE TABLE basket_lines (
  record_id INTEGER PRIMARY KEY,
  gear_item TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price INTEGER NOT NULL,
  channel TEXT NOT NULL
);

INSERT INTO basket_lines VALUES
  (1, 'Lantern', 1, 40, 'Web'),
  (2, 'Dry Bag', 1, 120, 'Web'),
  (3, 'Camp Stool', 2, 75, 'Web'),
  (4, 'Mixing Jug', 3, 12, 'Web');

CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  city TEXT NOT NULL,
  tier TEXT NOT NULL
);

INSERT INTO customers VALUES
  (1, 'Maya Lin', 'maya@trail.example', 'Seattle', 'Pro'),
  (2, 'Liam Patel', 'liam@trail.example', 'Denver', 'Standard'),
  (3, 'Sofia Gomez', 'sofia@trail.example', 'Portland', 'Pro'),
  (4, 'Noah Kim', 'noah@trail.example', 'Austin', 'Standard'),
  (5, 'Ava Brooks', 'ava@trail.example', 'Boulder', 'Pro');

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER,
  order_date TEXT NOT NULL,
  status TEXT NOT NULL,
  total_amount INTEGER NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

INSERT INTO orders VALUES
  (101, 1, '2026-01-10', 'paid', 160),
  (102, 1, '2026-02-14', 'paid', 75),
  (103, 2, '2026-02-19', 'paid', 120),
  (104, 3, '2026-03-02', 'pending', 90),
  (106, NULL, '2026-03-15', 'guest', 30);

CREATE TABLE order_items (
  item_id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL,
  product_name TEXT NOT NULL,
  qty INTEGER NOT NULL,
  unit_price INTEGER NOT NULL
);

INSERT INTO order_items VALUES
  (1, 101, 'Dry Bag', 1, 120),
  (2, 101, 'Lantern', 1, 40),
  (3, 102, 'Camp Stool', 1, 75),
  (4, 103, 'Dry Bag', 1, 120),
  (5, 104, 'Sleeping Mat', 1, 90),
  (6, 105, 'Lantern', 1, 40),
  (7, 106, 'Vacuum Flask', 1, 30);

CREATE TABLE employees (
  emp_id INTEGER PRIMARY KEY,
  emp_name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  department TEXT NOT NULL,
  salary INTEGER NOT NULL,
  manager_id INTEGER
);

INSERT INTO employees VALUES
  (1, 'Elena Vance', 'CEO', 'Executive', 190000, NULL),
  (2, 'Marcus Chen', 'VP Engineering', 'Engineering', 155000, 1),
  (3, 'Priya Nair', 'VP Product', 'Product', 150000, 1),
  (4, 'Samira Al-Mansoor', 'Staff Engineer', 'Engineering', 135000, 2),
  (5, 'Diego Torres', 'Backend Engineer', 'Engineering', 115000, 2),
  (6, 'Hannah Abbott', 'Product Designer', 'Product', 112000, 3);

CREATE TABLE accounts (
  account_id INTEGER PRIMARY KEY,
  owner_name TEXT NOT NULL,
  balance INTEGER NOT NULL CHECK (balance >= 0)
);

INSERT INTO accounts VALUES
  (1, 'Trail Treasury', 1000),
  (2, 'Supplier GearCo', 250);

CREATE TABLE monthly_sales (
  month TEXT NOT NULL,
  gear_group TEXT NOT NULL,
  revenue INTEGER NOT NULL
);

INSERT INTO monthly_sales VALUES
  ('2026-01', 'Camp Gear', 1200),
  ('2026-02', 'Camp Gear', 1550),
  ('2026-03', 'Camp Gear', 1900),
  ('2026-01', 'Night Gear', 640),
  ('2026-02', 'Night Gear', 720),
  ('2026-03', 'Night Gear', 980);
`;

let sqlJsPromise: Promise<SqlJsStatic> | null = null;
let dbInstance: Database | null = null;

async function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    sqlJsPromise = initSqlJs({
      locateFile: () => wasmUrl,
    });
  }
  return sqlJsPromise;
}

export async function getDatabase(reset = false): Promise<Database> {
  const SQL = await getSqlJs();
  if (!dbInstance || reset) {
    if (dbInstance) {
      dbInstance.close();
    }
    dbInstance = new SQL.Database();
    dbInstance.run(SEED_SQL);
  }
  return dbInstance;
}

function normalizePostgresToSqlite(raw: string): string {
  return raw
    .replace(/\b([A-Za-z_][A-Za-z0-9_.]*)::text\b/gi, 'CAST($1 AS TEXT)')
    .replace(/\b([A-Za-z_][A-Za-z0-9_.]*)::(numeric|float|real)\b/gi, 'CAST($1 AS REAL)')
    .replace(/\b([A-Za-z_][A-Za-z0-9_.]*)::(int|integer|bigint)\b/gi, 'CAST($1 AS INTEGER)')
    .replace(/::[A-Za-z_][A-Za-z0-9_]*/g, '')
    .replace(/\bILIKE\b/gi, 'LIKE')
    .replace(/\bIS\s+DISTINCT\s+FROM\b/gi, 'IS NOT')
    .replace(/\bIS\s+NOT\s+DISTINCT\s+FROM\b/gi, 'IS')
    .replace(/\bNULLS\s+(FIRST|LAST)\b/gi, '');
}

export async function executeSql(sql: string): Promise<QueryExecutionResult> {
  const start = performance.now();
  try {
    const db = await getDatabase(false);
    const trimmed = normalizePostgresToSqlite(sql.trim());
    if (!trimmed) {
      return {
        columns: [],
        rows: [],
        rowCount: 0,
        durationMs: 0,
        error: 'Write a SQL statement to run.',
      };
    }

    const results = db.exec(trimmed);
    const durationMs = Math.max(0.1, Number((performance.now() - start).toFixed(2)));

    if (results.length === 0) {
      return {
        columns: [],
        rows: [],
        rowCount: db.getRowsModified(),
        durationMs,
        message: `Statement executed successfully (${db.getRowsModified()} row(s) affected).`,
      };
    }

    const last = results[results.length - 1];
    return {
      columns: last.columns,
      rows: last.values as (string | number | null)[][],
      rowCount: last.values.length,
      durationMs,
    };
  } catch (err) {
    const durationMs = Math.max(0.1, Number((performance.now() - start).toFixed(2)));
    return {
      columns: [],
      rows: [],
      rowCount: 0,
      durationMs,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function listTableSchemas(): Promise<TableSchemaInfo[]> {
  const db = await getDatabase(false);
  const tablesRes = db.exec(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
  );
  if (!tablesRes.length) return [];

  const schemas: TableSchemaInfo[] = [];
  for (const row of tablesRes[0].values) {
    const name = String(row[0]);
    const infoRes = db.exec(`PRAGMA table_info("${name}");`);
    const countRes = db.exec(`SELECT COUNT(*) FROM "${name}";`);
    const columns = infoRes.length
      ? infoRes[0].values.map((c) => ({ name: String(c[1]), type: String(c[2] || 'TEXT') }))
      : [];
    const rowCount = countRes.length ? Number(countRes[0].values[0][0]) : 0;
    schemas.push({ name, columns, rowCount });
  }
  return schemas;
}
