import React, { useState } from 'react';
import { CheckCircle2, XCircle, HelpCircle, RotateCcw } from 'lucide-react';

export interface QuizQuestion {
  id: string;
  chapterNum: string;
  chapterTitle: string;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-01',
    chapterNum: '01',
    chapterTitle: 'SQL Fundamentals',
    question: 'What does `WHERE customer_id = NULL` return in SQL?',
    codeSnippet: 'SELECT * FROM orders WHERE customer_id = NULL;',
    options: [
      'All orders where customer_id is missing',
      '0 rows, because NULL = NULL evaluates to UNKNOWN',
      'A syntax error',
      'Only the first guest order',
    ],
    correctIndex: 1,
    explanation: 'In three-valued SQL logic, comparing anything to NULL with `=` yields UNKNOWN. Always use `IS NULL`.',
  },
  {
    id: 'q-02',
    chapterNum: '02',
    chapterTitle: 'Joins & Relationships',
    question: 'Which query keeps ALL customers, even those with 0 orders?',
    options: [
      'INNER JOIN orders ON orders.customer_id = customers.customer_id',
      'LEFT JOIN orders ON orders.customer_id = customers.customer_id WHERE orders.status = \'paid\'',
      'LEFT JOIN orders ON orders.customer_id = customers.customer_id AND orders.status = \'paid\'',
      'CROSS JOIN orders',
    ],
    correctIndex: 2,
    explanation: 'Filtering the right table inside `WHERE` turns a LEFT JOIN into an INNER JOIN. Placing the filter in `ON` preserves unmatched left rows.',
  },
  {
    id: 'q-03',
    chapterNum: '03',
    chapterTitle: 'Grouping & Aggregation',
    question: 'In what logical order does PostgreSQL execute a query?',
    options: [
      'SELECT → FROM → WHERE → GROUP BY → ORDER BY',
      'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY',
      'FROM → SELECT → WHERE → GROUP BY → HAVING',
      'WHERE → FROM → GROUP BY → SELECT → LIMIT',
    ],
    correctIndex: 1,
    explanation: 'FROM gathers rows first, WHERE filters rows, GROUP BY + HAVING aggregate buckets, SELECT projects columns, and ORDER BY + LIMIT finish.',
  },
  {
    id: 'q-04',
    chapterNum: '04',
    chapterTitle: 'Query Composition',
    question: 'What is the main difference between UNION and UNION ALL?',
    options: [
      'UNION ALL removes duplicate rows; UNION keeps duplicates',
      'UNION removes duplicate rows; UNION ALL keeps every row and is faster',
      'UNION joins columns horizontally; UNION ALL stacks vertically',
      'UNION requires a primary key',
    ],
    correctIndex: 1,
    explanation: 'UNION deduplicates identical rows across both queries (requiring a sort or hash pass), while UNION ALL appends everything as-is.',
  },
  {
    id: 'q-05',
    chapterNum: '05',
    chapterTitle: 'Window Functions',
    question: 'Suppose scores are [100, 90, 90, 80]. What ranks does DENSE_RANK() assign?',
    options: ['1, 2, 3, 4', '1, 2, 2, 4', '1, 2, 2, 3', '1, 1, 2, 3'],
    correctIndex: 2,
    explanation: 'ROW_NUMBER gives 1,2,3,4; RANK skips to 1,2,2,4; DENSE_RANK leaves no gaps: 1,2,2,3.',
  },
  {
    id: 'q-06',
    chapterNum: '06',
    chapterTitle: 'Writes & Transactions',
    question: 'Why does `ON CONFLICT (id) DO UPDATE` beat `SELECT` followed by `INSERT`?',
    options: [
      'It is shorter to type',
      'It avoids race conditions when two requests arrive at the same millisecond',
      'It bypasses CHECK constraints',
      'It automatically creates a B-tree index',
    ],
    correctIndex: 1,
    explanation: 'An atomic UPSERT executes in one database operation so concurrent requests cannot race between checking and inserting.',
  },
  {
    id: 'q-07',
    chapterNum: '07',
    chapterTitle: 'Indexes & Query Plans',
    question: 'An index exists on `(customer_id, order_date)`. Which query can use it efficiently via the leftmost prefix rule?',
    options: [
      'WHERE order_date >= \'2026-02-01\'',
      'WHERE customer_id = 1 AND order_date >= \'2026-02-01\'',
      'WHERE total_amount > 100',
      'ORDER BY order_date DESC',
    ],
    correctIndex: 1,
    explanation: 'A composite B-tree sorts by its leading column (`customer_id`) first, so filtering on `order_date` alone cannot use the prefix.',
  },
  {
    id: 'q-08',
    chapterNum: '08',
    chapterTitle: 'SQL in Applications',
    question: 'How do you completely prevent SQL injection for user-supplied search values?',
    options: [
      'Strip single quotes in JavaScript',
      'Use parameterized queries ($1, $2) so values are never parsed as SQL syntax',
      'Convert input to lowercase',
      'Use OFFSET pagination',
    ],
    correctIndex: 1,
    explanation: 'Parameterized queries separate SQL structure from data values at the protocol level.',
  },
  {
    id: 'q-09',
    chapterNum: '09',
    chapterTitle: 'Relational Schema Design',
    question: 'Which PostgreSQL column type is best for storing monetary prices accurately?',
    options: ['FLOAT / DOUBLE PRECISION', 'TEXT', 'NUMERIC(12, 2) or integer cents (BIGINT)', 'BOOLEAN'],
    correctIndex: 2,
    explanation: 'Binary floating-point types suffer rounding errors (0.1 + 0.2 != 0.3). Use exact NUMERIC or integer minor units (cents).',
  },
];

export const ConceptQuiz: React.FC = () => {
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <HelpCircle size={18} style={{ color: 'var(--accent-navy)' }} />
          <div>
            <div style={{ fontSize: '15px', fontWeight: 800 }}>SQL Concept Check (Chapters 01–09)</div>
            <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
              Test your mental model with instant explanations for each chapter.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="mono" style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--accent-green)' }}>
            Score: {correctCount} / {QUIZ_QUESTIONS.length} ({answeredCount} answered)
          </span>
          <button
            onClick={() => setAnswers({})}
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
            <RotateCcw size={12} /> Reset Quiz
          </button>
        </div>
      </div>

      {QUIZ_QUESTIONS.map((q, qi) => {
        const chosen = answers[q.id];
        const hasAnswered = chosen !== undefined;
        const isCorrect = chosen === q.correctIndex;
        return (
          <div
            key={q.id}
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              padding: '16px 18px',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div className="mono" style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-navy)', marginBottom: '4px' }}>
              Q{qi + 1} · CHAPTER {q.chapterNum} ({q.chapterTitle})
            </div>
            <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '10px' }}>{q.question}</div>
            {q.codeSnippet && (
              <pre
                className="mono"
                style={{
                  margin: '0 0 10px',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--code-bg)',
                  color: '#e2e8f0',
                  fontSize: '12px',
                  overflowX: 'auto',
                }}
              >
                {q.codeSnippet}
              </pre>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {q.options.map((opt, oi) => {
                const isPicked = chosen === oi;
                const isRightOption = oi === q.correctIndex;
                let border = '1px solid var(--border-strong)';
                let bg = 'var(--bg-page)';

                if (hasAnswered) {
                  if (isRightOption) {
                    border = '1.5px solid var(--accent-green)';
                    bg = 'var(--accent-green-bg)';
                  } else if (isPicked) {
                    border = '1.5px solid var(--accent-red)';
                    bg = 'var(--accent-red-bg)';
                  }
                }

                return (
                  <button
                    key={oi}
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                    style={{
                      textAlign: 'left',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border,
                      backgroundColor: bg,
                      color: 'var(--text-primary)',
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                    }}
                  >
                    <span>{opt}</span>
                    {hasAnswered && isRightOption && <CheckCircle2 size={15} style={{ color: 'var(--accent-green)', flexShrink: 0 }} />}
                    {hasAnswered && isPicked && !isRightOption && <XCircle size={15} style={{ color: 'var(--accent-red)', flexShrink: 0 }} />}
                  </button>
                );
              })}
            </div>

            {hasAnswered && (
              <div
                style={{
                  marginTop: '10px',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  backgroundColor: isCorrect ? 'var(--accent-green-bg)' : 'var(--accent-amber-bg)',
                  fontSize: '12.5px',
                  color: 'var(--text-primary)',
                  lineHeight: 1.5,
                }}
              >
                <strong>{isCorrect ? 'Correct!' : 'Not quite:'}</strong> {q.explanation}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
