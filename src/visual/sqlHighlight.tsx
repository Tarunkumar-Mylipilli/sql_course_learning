import React from 'react';

const SQL_KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'BETWEEN', 'LIKE', 'ILIKE',
  'IS', 'NULL', 'AS', 'ORDER', 'BY', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'DISTINCT',
  'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL',
  'OUTER', 'CROSS', 'ON', 'USING', 'EXISTS', 'GROUP', 'HAVING', 'COUNT', 'SUM',
  'AVG', 'MIN', 'MAX', 'WITH', 'RECURSIVE', 'UNION', 'ALL', 'INTERSECT', 'EXCEPT',
  'VIEW', 'CREATE', 'OVER', 'PARTITION', 'ROW_NUMBER', 'RANK', 'DENSE_RANK',
  'LAG', 'LEAD', 'ROWS', 'RANGE', 'UNBOUNDED', 'PRECEDING', 'CURRENT', 'ROW',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'RETURNING', 'ON',
  'CONFLICT', 'DO', 'NOTHING', 'BEGIN', 'COMMIT', 'ROLLBACK', 'FOR', 'INDEX',
  'EXPLAIN', 'ANALYZE', 'TABLE', 'ALTER', 'ADD', 'COLUMN', 'PRIMARY', 'KEY',
  'FOREIGN', 'REFERENCES', 'CASCADE', 'UNIQUE', 'CHECK', 'DEFAULT', 'CONSTRAINT',
  'CAST', 'COALESCE', 'NULLIF', 'FILTER', 'TRUE', 'FALSE', 'DROP', 'REPLACE',
  'SHOW', 'TRANSACTION', 'ISOLATION', 'LEVEL', 'SERIALIZABLE', 'IF', 'NOT'
]);

const SQL_TOKEN_RE = /(--[^\n]*)|('(?:''|[^'])*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

export function highlightSqlLine(line: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  SQL_TOKEN_RE.lastIndex = 0;

  while ((match = SQL_TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }
    const [full, comment, str, num, word] = match;
    const key = `${match.index}-${full}`;
    if (comment) {
      nodes.push(
        <span key={key} style={{ color: '#64748b', fontStyle: 'italic' }}>
          {comment}
        </span>
      );
    } else if (str) {
      nodes.push(
        <span key={key} style={{ color: '#86efac' }}>
          {str}
        </span>
      );
    } else if (num) {
      nodes.push(
        <span key={key} style={{ color: '#fbbf24' }}>
          {num}
        </span>
      );
    } else if (word && SQL_KEYWORDS.has(word.toUpperCase())) {
      nodes.push(
        <span key={key} style={{ color: '#fb923c', fontWeight: 600 }}>
          {word}
        </span>
      );
    } else {
      nodes.push(
        <span key={key} style={{ color: '#e2e8f0' }}>
          {full}
        </span>
      );
    }
    lastIndex = SQL_TOKEN_RE.lastIndex;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }
  return nodes.length ? nodes : [' '];
}
