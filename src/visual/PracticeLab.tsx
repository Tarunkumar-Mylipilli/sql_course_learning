import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Play,
  RotateCcw,
  Eye,
  AlertCircle,
  Trophy,
  Sparkles,
  BookOpen,
  Table2,
  ListChecks,
} from 'lucide-react';
import { executeSql, getDatabase, QueryExecutionResult } from './sqlEngine';
import { ConceptQuiz } from './ConceptQuiz';

export interface PracticeChallenge {
  id: string;
  chapterNum: string;
  chapterTitle: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  conceptSummary: string;
  syntaxPattern: string;
  prompt: string;
  hint: string;
  starterSql: string;
  solutionSql: string;
  verifySql?: string;
  tablesUsed: string[];
  orderMatters?: boolean;
}

export const PRACTICE_CHALLENGES: PracticeChallenge[] = [
  {
    id: 'p-01-select-cols',
    chapterNum: '01',
    chapterTitle: 'SQL Fundamentals',
    title: 'Lesson 1: SELECT queries 101',
    difficulty: 'Beginner',
    conceptSummary:
      'To retrieve specific columns from a table instead of everything (*), list each column name separated by a comma.',
    syntaxPattern: 'SELECT column1, column2\nFROM mytable\nORDER BY column1;',
    prompt:
      'Fetch only display_name and unit_price from gear_catalog, ordered by record_id ASC.',
    hint: 'List display_name, unit_price after SELECT instead of using SELECT *.',
    starterSql: 'SELECT \nFROM gear_catalog\nORDER BY record_id;',
    solutionSql: 'SELECT display_name, unit_price\nFROM gear_catalog\nORDER BY record_id;',
    tablesUsed: ['gear_catalog'],
    orderMatters: true,
  },
  {
    id: 'p-01-where-filter',
    chapterNum: '01',
    chapterTitle: 'SQL Fundamentals',
    title: 'Lesson 2: Queries with constraints (WHERE)',
    difficulty: 'Beginner',
    conceptSummary:
      'Use WHERE with comparison operators (=, <, >, <=, >=, !=) and combine multiple conditions using AND or OR.',
    syntaxPattern: "SELECT col1, col2\nFROM mytable\nWHERE condition1 AND condition2\nORDER BY col2 DESC;",
    prompt:
      "Find display_name, unit_price, and rating_score from gear_catalog where gear_group is 'Camp Gear' AND unit_price < 100, sorted by rating_score DESC.",
    hint: "Combine conditions with AND in the WHERE clause, then add ORDER BY rating_score DESC.",
    starterSql: 'SELECT display_name, unit_price, rating_score\nFROM gear_catalog\nWHERE ',
    solutionSql:
      "SELECT display_name, unit_price, rating_score\nFROM gear_catalog\nWHERE gear_group = 'Camp Gear' AND unit_price < 100\nORDER BY rating_score DESC;",
    tablesUsed: ['gear_catalog'],
    orderMatters: true,
  },
  {
    id: 'p-01-in-like',
    chapterNum: '01',
    chapterTitle: 'SQL Fundamentals',
    title: 'Lesson 3: Text & list matching (IN, LIKE)',
    difficulty: 'Beginner',
    conceptSummary:
      'IN (...) checks if a column matches any item in a list. LIKE uses % as a wildcard for partial text matching.',
    syntaxPattern: "SELECT col1\nFROM mytable\nWHERE col1 IN ('ValueA', 'ValueB');",
    prompt:
      "Return display_name and gear_group from gear_catalog where gear_group is in ('Night Gear', 'Cookware'), ordered by record_id.",
    hint: "Use WHERE gear_group IN ('Night Gear', 'Cookware').",
    starterSql: 'SELECT display_name, gear_group\nFROM gear_catalog\nWHERE \nORDER BY record_id;',
    solutionSql:
      "SELECT display_name, gear_group\nFROM gear_catalog\nWHERE gear_group IN ('Night Gear', 'Cookware')\nORDER BY record_id;",
    tablesUsed: ['gear_catalog'],
    orderMatters: true,
  },
  {
    id: 'p-01-case-tier',
    chapterNum: '01',
    chapterTitle: 'SQL Fundamentals',
    title: 'Lesson 4: Computed labels with CASE',
    difficulty: 'Beginner',
    conceptSummary:
      'CASE works like an if/else expression inside SELECT, allowing you to derive human-readable badges from numeric columns.',
    syntaxPattern: "SELECT col1,\n  CASE WHEN cond THEN 'LabelA' ELSE 'LabelB' END AS alias\nFROM mytable;",
    prompt:
      "Return display_name, unit_price, and a computed column price_tier: 'Budget' when unit_price < 50, otherwise 'Premium'. Order by record_id.",
    hint: "Use CASE WHEN unit_price < 50 THEN 'Budget' ELSE 'Premium' END AS price_tier.",
    starterSql:
      'SELECT display_name, unit_price,\n  -- add CASE expression here\nFROM gear_catalog\nORDER BY record_id;',
    solutionSql:
      "SELECT display_name, unit_price,\n  CASE WHEN unit_price < 50 THEN 'Budget' ELSE 'Premium' END AS price_tier\nFROM gear_catalog\nORDER BY record_id;",
    tablesUsed: ['gear_catalog'],
    orderMatters: true,
  },
  {
    id: 'p-01-null-coalesce',
    chapterNum: '01',
    chapterTitle: 'SQL Fundamentals',
    title: 'Lesson 4b: Working with NULL & COALESCE',
    difficulty: 'Beginner',
    conceptSummary:
      'NULL means no value (neither = 0 nor <> 0 matches NULL). Use IS NULL to filter missing values, or COALESCE(col, 0) to fill gaps.',
    syntaxPattern:
      'SELECT display_name, COALESCE(reward_points, 0) AS reward_points\nFROM members\nORDER BY record_id;',
    prompt:
      'Select display_name, home_city, and COALESCE(reward_points, 0) AS reward_points from members, ordered by record_id.',
    hint: 'Use COALESCE(reward_points, 0) AS reward_points so Bryn and Drew display 0 instead of NULL.',
    starterSql:
      'SELECT display_name, home_city,\n  -- replace NULL points with 0\nFROM members\nORDER BY record_id;',
    solutionSql:
      'SELECT display_name, home_city,\n  COALESCE(reward_points, 0) AS reward_points\nFROM members\nORDER BY record_id;',
    tablesUsed: ['members'],
    orderMatters: true,
  },
  {
    id: 'p-02-inner-join',
    chapterNum: '02',
    chapterTitle: 'Joins & Relationships',
    title: 'Lesson 5: Multi-table INNER JOIN',
    difficulty: 'Beginner',
    conceptSummary:
      'Tables store normalized IDs. INNER JOIN pairs matching rows from two tables where the foreign key equals the primary key.',
    syntaxPattern: 'SELECT a.col, b.col\nFROM table_a a\nINNER JOIN table_b b ON a.key = b.key;',
    prompt:
      'Return order_id, full_name, and total_amount by joining orders with customers on customer_id. Order by order_id.',
    hint: 'Use INNER JOIN customers c ON o.customer_id = c.customer_id.',
    starterSql:
      'SELECT o.order_id, c.full_name, o.total_amount\nFROM orders o\n-- add JOIN here\nORDER BY o.order_id;',
    solutionSql:
      'SELECT o.order_id, c.full_name, o.total_amount\nFROM orders o\nINNER JOIN customers c ON o.customer_id = c.customer_id\nORDER BY o.order_id;',
    tablesUsed: ['orders', 'customers'],
    orderMatters: true,
  },
  {
    id: 'p-02-left-join-missing',
    chapterNum: '02',
    chapterTitle: 'Joins & Relationships',
    title: 'Lesson 6: OUTER JOINs & NULLs',
    difficulty: 'Intermediate',
    conceptSummary:
      'LEFT JOIN keeps every row from the left table even when no matching row exists in the right table (filling right columns with NULL).',
    syntaxPattern: 'SELECT a.col\nFROM table_a a\nLEFT JOIN table_b b ON a.id = b.a_id\nWHERE b.id IS NULL;',
    prompt:
      'Find full_name and city of every customer who has never placed an order (order_id IS NULL after LEFT JOIN). Order by customer_id.',
    hint: 'LEFT JOIN orders o ON o.customer_id = c.customer_id, then filter WHERE o.order_id IS NULL.',
    starterSql:
      'SELECT c.full_name, c.city\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE ',
    solutionSql:
      'SELECT c.full_name, c.city\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.order_id IS NULL\nORDER BY c.customer_id;',
    tablesUsed: ['customers', 'orders'],
    orderMatters: true,
  },
  {
    id: 'p-02-self-join',
    chapterNum: '02',
    chapterTitle: 'Joins & Relationships',
    title: 'Lesson 7: Self join employees & managers',
    difficulty: 'Intermediate',
    conceptSummary:
      'A table can join to itself using two distinct aliases (e and m) to resolve hierarchical links like manager_id → emp_id.',
    syntaxPattern: 'SELECT e.name, m.name AS manager_name\nFROM employees e\nLEFT JOIN employees m ON e.manager_id = m.emp_id;',
    prompt:
      'List each employee’s emp_name alongside their manager’s name as manager_name (keep the CEO with NULL manager_name). Order by e.emp_id.',
    hint: 'LEFT JOIN employees m ON e.manager_id = m.emp_id.',
    starterSql:
      'SELECT e.emp_name, m.emp_name AS manager_name\nFROM employees e\n-- self join here\nORDER BY e.emp_id;',
    solutionSql:
      'SELECT e.emp_name, m.emp_name AS manager_name\nFROM employees e\nLEFT JOIN employees m ON e.manager_id = m.emp_id\nORDER BY e.emp_id;',
    tablesUsed: ['employees'],
    orderMatters: true,
  },
  {
    id: 'p-03-groupby-having',
    chapterNum: '03',
    chapterTitle: 'Grouping & Aggregation',
    title: 'Lesson 8: GROUP BY & HAVING',
    difficulty: 'Intermediate',
    conceptSummary:
      'GROUP BY folds rows sharing a key into summary buckets. HAVING filters those grouped buckets after aggregation.',
    syntaxPattern: 'SELECT group_col, COUNT(*) AS cnt\nFROM mytable\nGROUP BY group_col\nHAVING COUNT(*) >= 2;',
    prompt:
      'Return gear_group and COUNT(*) AS item_count from gear_catalog for groups that have at least 2 products. Sort by item_count DESC, gear_group ASC.',
    hint: 'GROUP BY gear_group then filter groups with HAVING COUNT(*) >= 2.',
    starterSql:
      'SELECT gear_group, COUNT(*) AS item_count\nFROM gear_catalog\nGROUP BY gear_group\n-- filter groups here',
    solutionSql:
      'SELECT gear_group, COUNT(*) AS item_count\nFROM gear_catalog\nGROUP BY gear_group\nHAVING COUNT(*) >= 2\nORDER BY item_count DESC, gear_group ASC;',
    tablesUsed: ['gear_catalog'],
    orderMatters: true,
  },
  {
    id: 'p-03-customer-spend',
    chapterNum: '03',
    chapterTitle: 'Grouping & Aggregation',
    title: 'Lesson 9: Aggregating joined tables',
    difficulty: 'Intermediate',
    conceptSummary:
      'Combine WHERE (filters individual rows first), JOIN, and GROUP BY to summarize revenue per customer.',
    syntaxPattern: "SELECT c.full_name, SUM(o.total_amount) AS total_spent\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'paid'\nGROUP BY c.customer_id, c.full_name;",
    prompt:
      "Calculate full_name and SUM(o.total_amount) AS total_spent for paid orders (o.status = 'paid'), grouped by customer. Sort by total_spent DESC.",
    hint: "Filter WHERE o.status = 'paid' before grouping by c.customer_id, c.full_name.",
    starterSql:
      "SELECT c.full_name, SUM(o.total_amount) AS total_spent\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'paid'\nGROUP BY c.customer_id, c.full_name\nORDER BY total_spent DESC;",
    solutionSql:
      "SELECT c.full_name, SUM(o.total_amount) AS total_spent\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'paid'\nGROUP BY c.customer_id, c.full_name\nORDER BY total_spent DESC;",
    tablesUsed: ['customers', 'orders'],
    orderMatters: true,
  },
  {
    id: 'p-04-subquery-avg',
    chapterNum: '04',
    chapterTitle: 'Query Composition',
    title: 'Lesson 10: Subqueries in WHERE',
    difficulty: 'Intermediate',
    conceptSummary:
      'A scalar subquery computes a summary value first and plugs it straight into your outer WHERE comparison.',
    syntaxPattern: 'SELECT col1, num_col\nFROM mytable\nWHERE num_col > (SELECT AVG(num_col) FROM mytable);',
    prompt:
      'Return display_name and unit_price for items in gear_catalog priced strictly above the overall average unit_price. Sort by unit_price DESC.',
    hint: 'Compare unit_price > (SELECT AVG(unit_price) FROM gear_catalog).',
    starterSql:
      'SELECT display_name, unit_price\nFROM gear_catalog\nWHERE unit_price > (SELECT AVG(unit_price) FROM gear_catalog)\nORDER BY unit_price DESC;',
    solutionSql:
      'SELECT display_name, unit_price\nFROM gear_catalog\nWHERE unit_price > (SELECT AVG(unit_price) FROM gear_catalog)\nORDER BY unit_price DESC;',
    tablesUsed: ['gear_catalog'],
    orderMatters: true,
  },
  {
    id: 'p-04-recursive-cte',
    chapterNum: '04',
    chapterTitle: 'Query Composition',
    title: 'Lesson 11: Recursive CTE org tree',
    difficulty: 'Advanced',
    conceptSummary:
      'WITH RECURSIVE combines an anchor query (the root) and a recursive step joined back to the CTE via UNION ALL.',
    syntaxPattern: 'WITH RECURSIVE tree AS (\n  SELECT id, 0 AS depth FROM tbl WHERE parent_id IS NULL\n  UNION ALL\n  SELECT t.id, tree.depth + 1 FROM tbl t JOIN tree ON t.parent_id = tree.id\n)\nSELECT * FROM tree;',
    prompt:
      'Write a WITH RECURSIVE org CTE starting from the CEO (manager_id IS NULL, depth = 0) and recursively joining direct reports (depth + 1). Return emp_name, role_title, depth ordered by depth, emp_id.',
    hint: 'Anchor selects WHERE manager_id IS NULL; recursive term joins employees e ON e.manager_id = org.emp_id.',
    starterSql:
      'WITH RECURSIVE org AS (\n  SELECT emp_id, emp_name, role_title, 0 AS depth\n  FROM employees\n  WHERE manager_id IS NULL\n  UNION ALL\n  -- recursive step\n)\nSELECT emp_name, role_title, depth FROM org ORDER BY depth;',
    solutionSql:
      'WITH RECURSIVE org AS (\n  SELECT emp_id, emp_name, role_title, 0 AS depth\n  FROM employees\n  WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.emp_id, e.emp_name, e.role_title, org.depth + 1\n  FROM employees e\n  JOIN org ON e.manager_id = org.emp_id\n)\nSELECT emp_name, role_title, depth FROM org ORDER BY depth, emp_id;',
    tablesUsed: ['employees'],
    orderMatters: true,
  },
  {
    id: 'p-05-window-rank',
    chapterNum: '05',
    chapterTitle: 'Window Functions',
    title: 'Lesson 12: PARTITION BY & RANK()',
    difficulty: 'Intermediate',
    conceptSummary:
      'Unlike GROUP BY, window functions (OVER (...)) compute rankings or totals across related rows while keeping every individual row intact.',
    syntaxPattern: 'SELECT col1, group_col,\n  RANK() OVER (PARTITION BY group_col ORDER BY metric DESC) AS rnk\nFROM mytable;',
    prompt:
      'Keep every product row and add price_rank using RANK() OVER (PARTITION BY gear_group ORDER BY unit_price DESC). Order output by gear_group, price_rank, display_name.',
    hint: 'Use OVER (PARTITION BY gear_group ORDER BY unit_price DESC) without GROUP BY.',
    starterSql:
      'SELECT display_name, gear_group, unit_price,\n  -- window function here\nFROM gear_catalog\nORDER BY gear_group, price_rank, display_name;',
    solutionSql:
      'SELECT display_name, gear_group, unit_price,\n  RANK() OVER (PARTITION BY gear_group ORDER BY unit_price DESC) AS price_rank\nFROM gear_catalog\nORDER BY gear_group, price_rank, display_name;',
    tablesUsed: ['gear_catalog'],
    orderMatters: true,
  },
  {
    id: 'p-05-running-total',
    chapterNum: '05',
    chapterTitle: 'Window Functions',
    title: 'Lesson 13: Running totals & LAG()',
    difficulty: 'Advanced',
    conceptSummary:
      'Adding ORDER BY inside SUM(...) OVER (PARTITION BY ... ORDER BY ...) turns SUM into a cumulative running total.',
    syntaxPattern: 'SELECT grp, month, revenue,\n  SUM(revenue) OVER (PARTITION BY grp ORDER BY month) AS running_rev\nFROM sales;',
    prompt:
      'From monthly_sales, select gear_group, month, revenue, and running_rev (cumulative SUM(revenue) partitioned by gear_group ordered by month). Order by gear_group, month.',
    hint: 'SUM(revenue) OVER (PARTITION BY gear_group ORDER BY month) AS running_rev.',
    starterSql:
      'SELECT gear_group, month, revenue,\n  -- running total here\nFROM monthly_sales\nORDER BY gear_group, month;',
    solutionSql:
      'SELECT gear_group, month, revenue,\n  SUM(revenue) OVER (PARTITION BY gear_group ORDER BY month) AS running_rev\nFROM monthly_sales\nORDER BY gear_group, month;',
    tablesUsed: ['monthly_sales'],
    orderMatters: true,
  },
  {
    id: 'p-06-insert-update',
    chapterNum: '06',
    chapterTitle: 'Writes & Transactions',
    title: 'Lesson 14: Modifying rows (INSERT & UPDATE)',
    difficulty: 'Beginner',
    conceptSummary:
      'INSERT adds new rows; UPDATE modifies existing rows matching WHERE. Always verify writes carefully!',
    syntaxPattern: "UPDATE mytable\nSET col = new_val\nWHERE id = 1;",
    prompt:
      'Update basket_lines so the Lantern row (record_id = 1) has quantity = 3, then verify by selecting record_id, gear_item, quantity from basket_lines ordered by record_id.',
    hint: 'Run UPDATE basket_lines SET quantity = 3 WHERE record_id = 1; followed by SELECT record_id, gear_item, quantity FROM basket_lines ORDER BY record_id;',
    starterSql:
      'UPDATE basket_lines\nSET quantity = \nWHERE record_id = 1;\n\nSELECT record_id, gear_item, quantity FROM basket_lines ORDER BY record_id;',
    solutionSql:
      'UPDATE basket_lines\nSET quantity = 3\nWHERE record_id = 1;\n\nSELECT record_id, gear_item, quantity FROM basket_lines ORDER BY record_id;',
    tablesUsed: ['basket_lines'],
    orderMatters: true,
  },
  {
    id: 'p-08-keyset-page',
    chapterNum: '08',
    chapterTitle: 'SQL in Applications',
    title: 'Lesson 15: Keyset pagination',
    difficulty: 'Intermediate',
    conceptSummary:
      'Keyset pagination replaces slow deep OFFSETs with a stable WHERE cursor_id > last_seen_id filter.',
    syntaxPattern: 'SELECT id, name FROM mytable WHERE id > 3 ORDER BY id LIMIT 2;',
    prompt:
      'Fetch the next 2 products from gear_catalog after record_id = 3 using keyset pagination (WHERE record_id > 3 ORDER BY record_id LIMIT 2). Return record_id, display_name, unit_price.',
    hint: 'Keyset pagination uses WHERE record_id > last_seen_id instead of OFFSET.',
    starterSql:
      'SELECT record_id, display_name, unit_price\nFROM gear_catalog\nWHERE record_id > 3\nORDER BY record_id\nLIMIT 2;',
    solutionSql:
      'SELECT record_id, display_name, unit_price\nFROM gear_catalog\nWHERE record_id > 3\nORDER BY record_id\nLIMIT 2;',
    tablesUsed: ['gear_catalog'],
    orderMatters: true,
  },
];

interface PracticeLabProps {
  solvedIds: string[];
  onMarkSolved: (challengeId: string) => void;
  initialChapterNum?: string;
  initialChallengeId?: string;
}

export const PracticeLab: React.FC<PracticeLabProps> = ({
  solvedIds,
  onMarkSolved,
  initialChapterNum,
  initialChallengeId,
}) => {
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialChallengeId && PRACTICE_CHALLENGES.some((c) => c.id === initialChallengeId)) {
      return initialChallengeId;
    }
    if (initialChapterNum) {
      const match = PRACTICE_CHALLENGES.find((c) => c.chapterNum === initialChapterNum);
      if (match) return match.id;
    }
    return PRACTICE_CHALLENGES[0].id;
  });
  const [practiceMode, setPracticeMode] = useState<'drills' | 'quiz'>('drills');

  useEffect(() => {
    if (initialChallengeId && PRACTICE_CHALLENGES.some((c) => c.id === initialChallengeId)) {
      setSelectedId(initialChallengeId);
      setPracticeMode('drills');
      return;
    }
    if (initialChapterNum) {
      const match = PRACTICE_CHALLENGES.find((c) => c.chapterNum === initialChapterNum);
      if (match) {
        setSelectedId(match.id);
        setPracticeMode('drills');
      }
    }
  }, [initialChapterNum, initialChallengeId]);

  const challenge = PRACTICE_CHALLENGES.find((c) => c.id === selectedId) ?? PRACTICE_CHALLENGES[0];
  const [sql, setSql] = useState(challenge.starterSql);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [expected, setExpected] = useState<QueryExecutionResult | null>(null);
  const [studentRes, setStudentRes] = useState<QueryExecutionResult | null>(null);
  const [sourcePreview, setSourcePreview] = useState<QueryExecutionResult | null>(null);
  const [verdict, setVerdict] = useState<'idle' | 'pass' | 'fail'>('idle');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setSql(challenge.starterSql);
    setShowHint(false);
    setShowSolution(false);
    setStudentRes(null);
    setVerdict('idle');
    setFeedback('');
    void (async () => {
      await getDatabase(true);
      const primaryTable = challenge.tablesUsed[0];
      if (primaryTable) {
        const preview = await executeSql(`SELECT * FROM ${primaryTable} LIMIT 8;`);
        setSourcePreview(preview);
      }
      await getDatabase(true);
      const exp = await executeSql(challenge.solutionSql);
      setExpected(exp);
    })();
  }, [challenge.id]);

  const normalizeRows = (rows: (string | number | null)[][], orderMatters?: boolean) => {
    const serialized = rows.map((r) => JSON.stringify(r));
    return orderMatters ? serialized : [...serialized].sort();
  };

  const handleCheck = async () => {
    await getDatabase(true);
    const exp = await executeSql(challenge.solutionSql);
    setExpected(exp);
    await getDatabase(true);
    const res = await executeSql(sql);
    setStudentRes(res);

    if (res.error) {
      setVerdict('fail');
      setFeedback(`SQL Error: ${res.error}`);
      return;
    }

    const colMatch =
      JSON.stringify(res.columns.map((c) => c.toLowerCase())) ===
      JSON.stringify(exp.columns.map((c) => c.toLowerCase()));

    if (!colMatch) {
      setVerdict('fail');
      setFeedback(
        `Column mismatch. Expected columns [${exp.columns.join(', ')}], got [${res.columns.join(', ')}].`
      );
      return;
    }

    const rowsMatch =
      JSON.stringify(normalizeRows(res.rows, challenge.orderMatters)) ===
      JSON.stringify(normalizeRows(exp.rows, challenge.orderMatters));

    if (!rowsMatch) {
      setVerdict('fail');
      setFeedback(
        `Columns match, but rows differ (got ${res.rows.length} rows, expected ${exp.rows.length} rows). Check your WHERE / JOIN / ORDER BY logic.`
      );
      return;
    }

    setVerdict('pass');
    setFeedback(`Exact match! Returned ${res.rows.length} row(s) in ${res.durationMs} ms.`);
    onMarkSolved(challenge.id);
  };

  return (
    <div
      style={{
        display: 'flex',
        height: 'calc(100vh - 56px)',
        minHeight: '580px',
        backgroundColor: 'var(--bg-page)',
      }}
      className="practice-layout"
    >
      {/* Left Challenge Picker */}
      <aside
        style={{
          width: '295px',
          flexShrink: 0,
          borderRight: '1px solid var(--border)',
          backgroundColor: 'var(--bg-surface)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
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
            <Trophy size={15} style={{ color: 'var(--accent-amber)' }} />
            <span>Interactive Drills</span>
          </div>
          <span className="mono" style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--accent-green)' }}>
            {solvedIds.length}/{PRACTICE_CHALLENGES.length} solved
          </span>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {PRACTICE_CHALLENGES.map((ch) => {
            const isActive = ch.id === challenge.id;
            const isSolved = solvedIds.includes(ch.id);
            return (
              <button
                key={ch.id}
                onClick={() => setSelectedId(ch.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '9px 10px',
                  borderRadius: '9px',
                  border: isActive ? '1.5px solid var(--accent-navy)' : '1px solid var(--border)',
                  backgroundColor: isActive ? 'var(--accent-navy-soft)' : 'var(--bg-page)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div className="mono" style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '2px' }}>
                    CH {ch.chapterNum} · {ch.difficulty.toUpperCase()}
                  </div>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {ch.title}
                  </div>
                </div>
                {isSolved && (
                  <CheckCircle2 size={15} style={{ color: 'var(--accent-green)', flexShrink: 0, marginTop: '2px' }} />
                )}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Center + Right Workspace */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Practice Mode Switcher (SQLBolt Coding Drills vs SQLZoo Concept Quizzes) */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            onClick={() => setPracticeMode('drills')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 13px',
              borderRadius: '8px',
              border: practiceMode === 'drills' ? '1.5px solid var(--accent-navy)' : '1px solid var(--border-strong)',
              backgroundColor: practiceMode === 'drills' ? 'var(--accent-navy-soft)' : 'var(--bg-surface)',
              color: practiceMode === 'drills' ? 'var(--accent-navy)' : 'var(--text-secondary)',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Trophy size={14} /> SQL Coding Drills
          </button>
          <button
            onClick={() => setPracticeMode('quiz')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 13px',
              borderRadius: '8px',
              border: practiceMode === 'quiz' ? '1.5px solid var(--accent-navy)' : '1px solid var(--border-strong)',
              backgroundColor: practiceMode === 'quiz' ? 'var(--accent-navy-soft)' : 'var(--bg-surface)',
              color: practiceMode === 'quiz' ? 'var(--accent-navy)' : 'var(--text-secondary)',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <ListChecks size={14} /> Concept Quizzes
          </button>
        </div>

        {practiceMode === 'quiz' ? (
          <ConceptQuiz />
        ) : (
          <>
        {/* SQLBolt-style Concept + Syntax Cheat Sheet + Exercise Task */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '16px',
            boxShadow: 'var(--shadow-sm)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '16px',
            flexShrink: 0,
          }}
        >
          <div>
            <div className="mono" style={{ fontSize: '11px', color: 'var(--accent-navy)', fontWeight: 700 }}>
              CHAPTER {challenge.chapterNum} · {challenge.chapterTitle.toUpperCase()} · {challenge.difficulty.toUpperCase()}
            </div>
            <h2 style={{ margin: '4px 0 8px', fontSize: '18px', fontWeight: 800 }}>{challenge.title}</h2>
            <p style={{ margin: '0 0 10px', fontSize: '13px', lineHeight: 1.55, color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Quick Lesson:</strong> {challenge.conceptSummary}
            </p>
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                backgroundColor: 'var(--accent-navy-soft)',
                border: '1px solid var(--border-strong)',
                fontSize: '13px',
                lineHeight: 1.5,
              }}
            >
              <strong>Your Task:</strong> {challenge.prompt}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 700 }}>
                <BookOpen size={13} style={{ color: 'var(--accent-navy)' }} /> Syntax Reference
              </span>
              <div style={{ display: 'flex', gap: '5px' }}>
                {challenge.tablesUsed.map((t) => (
                  <span
                    key={t}
                    className="mono"
                    style={{
                      fontSize: '10.5px',
                      padding: '2px 7px',
                      borderRadius: '5px',
                      backgroundColor: 'var(--accent-coral-bg)',
                      color: 'var(--accent-coral)',
                      border: '1px solid var(--accent-coral-border)',
                      fontWeight: 600,
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <pre
              className="mono"
              style={{
                margin: 0,
                padding: '10px 12px',
                borderRadius: '8px',
                backgroundColor: 'var(--code-bg)',
                color: '#e2e8f0',
                fontSize: '11.5px',
                lineHeight: 1.5,
                overflowX: 'auto',
              }}
            >
              {challenge.syntaxPattern}
            </pre>

            <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap', marginTop: '2px' }}>
              <button
                onClick={() => setShowHint((h) => !h)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 10px',
                  borderRadius: '7px',
                  border: '1px solid var(--border-strong)',
                  backgroundColor: 'var(--bg-surface-muted)',
                  color: 'var(--text-primary)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <HelpCircle size={13} /> {showHint ? 'Hide Hint' : 'Hint'}
              </button>
              <button
                onClick={() => setShowSolution((s) => !s)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 10px',
                  borderRadius: '7px',
                  border: '1px solid var(--border-strong)',
                  backgroundColor: 'var(--bg-surface-muted)',
                  color: 'var(--text-primary)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Eye size={13} /> {showSolution ? 'Hide Solution' : 'Solution'}
              </button>
              <button
                onClick={() => setSql(challenge.starterSql)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 10px',
                  borderRadius: '7px',
                  border: '1px solid var(--border-strong)',
                  backgroundColor: 'var(--bg-surface-muted)',
                  color: 'var(--text-primary)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={13} /> Reset
              </button>
            </div>
          </div>
        </div>

        {showHint && (
          <div
            style={{
              padding: '9px 12px',
              borderRadius: '8px',
              backgroundColor: 'var(--accent-amber-bg)',
              color: 'var(--text-primary)',
              fontSize: '12.5px',
            }}
          >
            <strong>Hint:</strong> {challenge.hint}
          </div>
        )}

        {showSolution && (
          <pre
            className="mono"
            style={{
              margin: 0,
              padding: '10px 12px',
              borderRadius: '8px',
              backgroundColor: 'var(--code-bg)',
              color: '#86efac',
              fontSize: '12px',
              overflowX: 'auto',
            }}
          >
            {challenge.solutionSql}
          </pre>
        )}

        {/* SQLBolt-style Live Source Table Preview */}
        {sourcePreview && !sourcePreview.error && (
          <ResultPreviewTable
            title={`Sample Data: ${challenge.tablesUsed[0]}`}
            result={sourcePreview}
            icon={<Table2 size={13} />}
          />
        )}

        {/* SQL Editor + Check Button */}
        <div
          style={{
            backgroundColor: 'var(--code-bg)',
            borderRadius: '10px',
            border: '1px solid var(--border-strong)',
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              padding: '8px 12px',
              borderBottom: '1px solid rgba(148,163,184,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span className="mono" style={{ fontSize: '11.5px', color: '#94a3b8' }}>
              Your SQL Answer
            </span>
            <button
              onClick={handleCheck}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '7px',
                border: 'none',
                backgroundColor: 'var(--accent-coral)',
                color: '#ffffff',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Play size={13} /> Run &amp; Check Answer (Ctrl+Enter)
            </button>
          </div>
          <textarea
            value={sql}
            onChange={(e) => setSql(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                void handleCheck();
              }
            }}
            rows={5}
            spellCheck={false}
            className="mono"
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              padding: '12px 14px',
              backgroundColor: 'transparent',
              color: '#f8fafc',
              fontSize: '13px',
              lineHeight: 1.55,
              resize: 'vertical',
            }}
          />
        </div>

        {verdict !== 'idle' && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '9px',
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              fontSize: '13px',
              fontWeight: 600,
              backgroundColor: verdict === 'pass' ? 'var(--accent-green-bg)' : 'var(--accent-red-bg)',
              color: verdict === 'pass' ? 'var(--accent-green)' : 'var(--accent-red)',
              border:
                verdict === 'pass'
                  ? '1px solid rgba(22, 163, 74, 0.35)'
                  : '1px solid rgba(220, 38, 38, 0.35)',
            }}
          >
            {verdict === 'pass' ? <Sparkles size={16} /> : <AlertCircle size={16} />}
            <span>{feedback}</span>
          </div>
        )}

        {/* Side-by-Side Actual vs Expected Output */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '14px',
            flexShrink: 0,
          }}
        >
          <ResultPreviewTable title="Your Output" result={studentRes} />
          <ResultPreviewTable title="Expected Output" result={expected} />
        </div>
          </>
        )}
      </div>
    </div>
  );
};

const ResultPreviewTable: React.FC<{
  title: string;
  result: QueryExecutionResult | null;
  icon?: React.ReactNode;
}> = ({ title, result, icon }) => (
  <div
    style={{
      border: '1px solid var(--border)',
      borderRadius: '10px',
      backgroundColor: 'var(--bg-surface)',
      overflow: 'hidden',
      flexShrink: 0,
    }}
  >
    <div
      style={{
        padding: '8px 12px',
        borderBottom: '1px solid var(--border)',
        backgroundColor: 'var(--bg-surface-muted)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '12px',
        fontWeight: 700,
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
        {icon}
        {title}
      </span>
      {result && !result.error && (
        <span className="mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          {result.rows.length} rows
        </span>
      )}
    </div>
    <div style={{ overflowX: 'auto', maxHeight: '340px' }}>
      {!result ? (
        <div style={{ padding: '20px', textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
          Click "Run &amp; Check Answer" to compare results.
        </div>
      ) : result.error ? (
        <div className="mono" style={{ padding: '12px', fontSize: '12px', color: 'var(--accent-red)' }}>
          {result.error}
        </div>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {result.columns.map((c) => (
                <th
                  key={c}
                  className="mono"
                  style={{
                    textAlign: 'left',
                    padding: '6px 9px',
                    fontSize: '10.5px',
                    textTransform: 'uppercase',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.rows.map((r, ri) => (
              <tr key={ri} style={{ borderBottom: '1px solid var(--border)' }}>
                {r.map((val, ci) => (
                  <td
                    key={ci}
                    style={{
                      padding: '5px 9px',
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
      )}
    </div>
  </div>
);
