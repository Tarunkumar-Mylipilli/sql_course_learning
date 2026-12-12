import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Play, Table2, Terminal, CheckCircle2 } from 'lucide-react';
import { Lesson, LessonStep, StepBadgeType } from './types';
import { highlightSqlLine } from './sqlHighlight';

interface InspectorPanelProps {
  lesson: Lesson;
  step: LessonStep;
  stepIndex: number;
  nextLesson: Lesson | null;
  onPrevStep: () => void;
  onNextStep: () => void;
  onOpenPlaygroundWithSql: (sql: string) => void;
  onOpenPracticeForChapter?: () => void;
}

const BADGE_COLORS: Record<StepBadgeType, { bg: string; fg: string; border: string }> = {
  CONCEPT: { bg: 'var(--bg-surface-muted)', fg: 'var(--text-secondary)', border: 'var(--border-strong)' },
  QUERY: { bg: 'var(--accent-green-bg)', fg: 'var(--accent-green)', border: 'rgba(22, 163, 74, 0.35)' },
  RESULT: { bg: 'var(--accent-blue-bg)', fg: 'var(--accent-blue)', border: 'rgba(37, 99, 235, 0.35)' },
  'DB CHANGE': { bg: 'var(--accent-amber-bg)', fg: 'var(--accent-amber)', border: 'rgba(217, 119, 6, 0.35)' },
  JOIN: { bg: 'var(--accent-coral-bg)', fg: 'var(--accent-coral)', border: 'var(--accent-coral-border)' },
  AGGREGATE: { bg: 'var(--accent-blue-bg)', fg: 'var(--accent-blue)', border: 'rgba(37, 99, 235, 0.35)' },
  WINDOW: { bg: 'var(--accent-coral-bg)', fg: 'var(--accent-coral)', border: 'var(--accent-coral-border)' },
  WRITE: { bg: 'var(--accent-amber-bg)', fg: 'var(--accent-amber)', border: 'rgba(217, 119, 6, 0.35)' },
  TRANSACTION: { bg: 'var(--accent-red-bg)', fg: 'var(--accent-red)', border: 'rgba(220, 38, 38, 0.35)' },
  INDEX: { bg: 'var(--accent-green-bg)', fg: 'var(--accent-green)', border: 'rgba(22, 163, 74, 0.35)' },
  PLAN: { bg: 'var(--accent-blue-bg)', fg: 'var(--accent-blue)', border: 'rgba(37, 99, 235, 0.35)' },
  SECURITY: { bg: 'var(--accent-red-bg)', fg: 'var(--accent-red)', border: 'rgba(220, 38, 38, 0.35)' },
  SCHEMA: { bg: 'var(--accent-navy-soft)', fg: 'var(--accent-navy)', border: 'var(--border-strong)' },
};

const CLAUSE_NOTES: Record<string, string> = {
  FROM: '1. Picks the source table(s) to read from',
  JOIN: '2. Matches rows across tables using the ON condition',
  WHERE: '3. Filters individual rows before grouping',
  'GROUP BY': '4. Folds rows sharing the same key into groups',
  HAVING: '5. Filters groups after aggregation',
  WINDOW: '6. Computes OVER (...) calculations without folding rows',
  SELECT: '7. Chooses & computes output columns',
  DISTINCT: '8. Removes duplicate result rows',
  'ORDER BY': '9. Sorts the final output rows',
  LIMIT: '10. Keeps only the top N rows',
  INSERT: 'Writes new rows into the target table',
  UPDATE: 'Modifies existing matching rows in place',
  DELETE: 'Removes matching rows from the table',
  WITH: 'Materializes/scopes named CTEs before the main query',
  UNION: 'Combines rows from two compatible SELECTs',
  BEGIN: 'Starts an atomic transaction boundary',
  COMMIT: 'Makes all writes in the transaction permanent',
  EXPLAIN: 'Prints the planner’s chosen access path & cost',
  CREATE: 'Defines a table, view, constraint, or index',
};

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  lesson,
  step,
  stepIndex,
  nextLesson,
  onPrevStep,
  onNextStep,
  onOpenPlaygroundWithSql,
  onOpenPracticeForChapter,
}) => {
  const [selectedClause, setSelectedClause] = useState<string | null>(null);

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === lesson.steps.length - 1;
  const nextStepObj = !isLast ? lesson.steps[stepIndex + 1] : null;
  const badgeStyle = BADGE_COLORS[step.badge] ?? BADGE_COLORS.CONCEPT;
  const sqlLines = step.sql.split('\n');
  const queryResult = step.visual.queryResult;

  return (
    <aside
      aria-label="Lesson step details, result set, and SQL"
      className="inspector-column"
      style={{
        width: '340px',
        flexShrink: 0,
        backgroundColor: 'var(--bg-surface)',
        borderLeft: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflowY: 'auto',
      }}
    >
      {/* Step Narrative Card */}
      <div style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '8px',
          }}
        >
          <span className="mono" style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)' }}>
            STEP {stepIndex + 1} / {lesson.steps.length}
          </span>
          <span
            className="mono"
            style={{
              fontSize: '10.5px',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '5px',
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.fg,
              border: `1px solid ${badgeStyle.border}`,
              letterSpacing: '0.04em',
            }}
          >
            {step.badge}
          </span>
        </div>

        <h2 style={{ margin: '0 0 10px', fontSize: '17px', fontWeight: 700, lineHeight: 1.3 }}>
          {step.title}
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', marginBottom: '14px' }}>
          {step.paragraphs.map((p, idx) => (
            <p
              key={idx}
              style={{
                margin: 0,
                fontSize: '13.2px',
                lineHeight: 1.55,
                color: 'var(--text-secondary)',
              }}
            >
              {p}
            </p>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            onClick={onPrevStep}
            disabled={isFirst}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid var(--border-strong)',
              backgroundColor: 'var(--bg-surface)',
              color: isFirst ? 'var(--text-muted)' : 'var(--text-primary)',
              opacity: isFirst ? 0.55 : 1,
              fontSize: '13px',
              fontWeight: 600,
              cursor: isFirst ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              flexShrink: 0,
            }}
          >
            <ArrowLeft size={14} /> Back
          </button>

          <button
            onClick={onNextStep}
            style={{
              flex: 1,
              minWidth: 0,
              padding: '8px 14px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: isLast && !nextLesson ? 'var(--accent-green)' : 'var(--accent-navy)',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '6px',
            }}
          >
            <span
              style={{
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {isLast
                ? nextLesson
                  ? `Next lesson: ${nextLesson.title}`
                  : 'Course complete!'
                : `Next: ${nextStepObj?.title}`}
            </span>
            {isLast && !nextLesson ? (
              <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
            ) : (
              <ArrowRight size={15} style={{ flexShrink: 0 }} />
            )}
          </button>
        </div>

        <div
          style={{
            marginTop: '10px',
            fontSize: '11px',
            color: 'var(--text-muted)',
            textAlign: 'center',
          }}
        >
          ← → step · R replay · P autoplay · or click any step below canvas
        </div>
      </div>

      {/* Result Set Card */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px', fontWeight: 700 }}>
            <Table2 size={15} style={{ color: 'var(--text-muted)' }} />
            <span>Result set</span>
          </div>
          <span
            className="mono"
            style={{
              fontSize: '11px',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '6px',
              backgroundColor: queryResult ? '#0f172a' : 'var(--bg-surface-muted)',
              color: queryResult ? '#ffffff' : 'var(--text-muted)',
              border: '1px solid var(--border-strong)',
            }}
          >
            {queryResult
              ? `${queryResult.rows.length} ${queryResult.rows.length === 1 ? 'row' : 'rows'}`
              : step.visual.arc?.direction === 'app-to-db'
              ? 'not run yet'
              : 'no query'}
          </span>
        </div>

        <div
          style={{
            border: '1px solid var(--border)',
            borderRadius: '8px',
            overflow: 'hidden',
            backgroundColor: 'var(--bg-page)',
          }}
        >
          {queryResult ? (
            <div style={{ overflowX: 'auto', maxHeight: '195px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-surface-muted)', borderBottom: '1px solid var(--border)' }}>
                    {queryResult.columns.map((col) => {
                      const isHi = queryResult.highlightedCols?.includes(col);
                      const isComp = queryResult.computedCols?.includes(col);
                      return (
                        <th
                          key={col}
                          className="mono"
                          style={{
                            textAlign: 'left',
                            padding: '6px 8px',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            whiteSpace: 'nowrap',
                            color: isHi
                              ? 'var(--accent-coral)'
                              : isComp
                              ? 'var(--accent-amber)'
                              : 'var(--text-secondary)',
                            borderBottom: isHi ? '2px solid var(--accent-coral)' : 'none',
                          }}
                        >
                          {col}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {queryResult.rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={Math.max(1, queryResult.columns.length)}
                        style={{ padding: '14px 10px', textAlign: 'center', color: 'var(--text-muted)' }}
                      >
                        0 rows returned
                      </td>
                    </tr>
                  ) : (
                    queryResult.rows.map((r) => (
                      <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        {r.cells.map((cell, ci) => {
                          const colName = queryResult.columns[ci];
                          const isComp = queryResult.computedCols?.includes(colName);
                          return (
                            <td
                              key={ci}
                              style={{
                                padding: '5px 8px',
                                whiteSpace: 'nowrap',
                                backgroundColor: isComp ? 'var(--accent-amber-bg)' : 'transparent',
                                color: 'var(--text-primary)',
                              }}
                            >
                              {cell === null ? <span className="null-pill">NULL</span> : String(cell)}
                            </td>
                          );
                        })}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div
              style={{
                padding: '16px 12px',
                textAlign: 'center',
                fontSize: '12px',
                color: 'var(--text-muted)',
              }}
            >
              {step.visual.arc?.direction === 'app-to-db'
                ? 'Query written, not run yet.'
                : 'No query has been sent in this step.'}
            </div>
          )}
        </div>
      </div>

      {/* SQL Card */}
      <div style={{ padding: '14px 16px', flex: 1 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px', fontWeight: 700 }}>
            <Terminal size={15} style={{ color: 'var(--text-muted)' }} />
            <span>SQL</span>
            <span
              className="mono"
              style={{
                fontSize: '10.5px',
                padding: '1px 6px',
                borderRadius: '5px',
                backgroundColor: 'var(--bg-surface-muted)',
                border: '1px solid var(--border)',
                color: 'var(--text-muted)',
              }}
            >
              postgres
            </span>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {onOpenPracticeForChapter && (
              <button
                onClick={onOpenPracticeForChapter}
                title="Practice this chapter with auto-graded drills"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '3px 9px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-strong)',
                  backgroundColor: 'var(--bg-surface-muted)',
                  color: 'var(--accent-coral)',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Practice
              </button>
            )}
            <button
              onClick={() => onOpenPlaygroundWithSql(step.sql)}
              title="Open this SQL in the Live SQL Playground"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px 9px',
                borderRadius: '6px',
                border: '1px solid var(--border-strong)',
                backgroundColor: 'var(--bg-surface-muted)',
                color: 'var(--accent-navy)',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Play size={11} /> Try live
            </button>
          </div>
        </div>

        <div
          className="mono"
          style={{
            backgroundColor: 'var(--code-bg)',
            borderRadius: '9px',
            padding: '10px 0',
            overflowX: 'auto',
            scrollbarWidth: 'thin',
            fontSize: '11.5px',
            lineHeight: 1.6,
            border: '1px solid var(--border-strong)',
          }}
        >
          <div style={{ minWidth: 'max-content' }}>
            {sqlLines.map((line, i) => {
              const lineNum = i + 1;
              const isHighlighted = step.activeSqlLines?.includes(lineNum);
              return (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    padding: '0 12px',
                    backgroundColor: isHighlighted ? 'var(--code-line-active)' : 'transparent',
                    borderLeft: isHighlighted ? '3px solid var(--accent-coral)' : '3px solid transparent',
                  }}
                >
                  <span
                    style={{
                      width: '22px',
                      flexShrink: 0,
                      color: '#475569',
                      userSelect: 'none',
                      textAlign: 'right',
                      marginRight: '10px',
                    }}
                  >
                    {lineNum}
                  </span>
                  <span style={{ whiteSpace: 'pre', color: '#e2e8f0' }}>{highlightSqlLine(line)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {step.runsAs.length > 0 && (() => {
          const autoActive =
            step.activeClause ??
            (step.runsAs.includes('WHERE')
              ? 'WHERE'
              : step.runsAs.includes('HAVING')
              ? 'HAVING'
              : step.runsAs.includes('GROUP BY')
              ? 'GROUP BY'
              : step.runsAs.includes('WINDOW')
              ? 'WINDOW'
              : step.runsAs.includes('ORDER BY')
              ? 'ORDER BY'
              : step.runsAs.includes('JOIN')
              ? 'JOIN'
              : step.runsAs[step.runsAs.length - 1]);
          const activeChip = selectedClause ?? autoActive;
          return (
            <div style={{ marginTop: '10px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginRight: '2px' }}>
                  Runs as
                </span>
                {step.runsAs.map((clause, idx) => {
                  const isActiveChip = activeChip === clause;
                  return (
                    <React.Fragment key={`${clause}-${idx}`}>
                      <button
                        onClick={() => setSelectedClause((prev) => (prev === clause ? null : clause))}
                        className="mono"
                        style={{
                          fontSize: '10.5px',
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: '5px',
                          border: isActiveChip
                            ? '1px solid var(--accent-navy)'
                            : '1px solid var(--border-strong)',
                          backgroundColor: isActiveChip
                            ? 'var(--accent-navy)'
                            : 'var(--bg-surface-muted)',
                          color: isActiveChip ? '#ffffff' : 'var(--text-primary)',
                          cursor: 'pointer',
                        }}
                      >
                        {clause}
                      </button>
                      {idx < step.runsAs.length - 1 && (
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>→</span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
              {selectedClause && (
                <div
                  style={{
                    marginTop: '6px',
                    padding: '6px 9px',
                    borderRadius: '6px',
                    backgroundColor: 'var(--bg-surface-muted)',
                    fontSize: '11.5px',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <strong>{selectedClause}:</strong>{' '}
                  {CLAUSE_NOTES[selectedClause] ?? 'Evaluated at this point in the execution pipeline.'}
                </div>
              )}
            </div>
          );
        })()}
      </div>
    </aside>
  );
};
