import React, { useState } from 'react';
import { ChevronDown, ChevronRight, CheckCircle2, Unlock, Compass, BookOpen } from 'lucide-react';
import { Chapter } from './types';

interface BelowFoldSectionsProps {
  chapters: Chapter[];
  completedLessons: string[];
  onSelectLesson: (lessonSlug: string, stepSlug?: string) => void;
  onOpenPractice: (chapterNum?: string) => void;
}

const FAQS = [
  {
    q: 'What is my_sql_queries?',
    a: 'my_sql_queries is a visual, interactive SQL & PostgreSQL learning platform. Every lesson shows live database tables, animated query flows, result sets, and application UI side-by-side—plus an in-browser SQL Practice Lab and Playground.',
  },
  {
    q: 'Are all 9 chapters and 57 lessons free?',
    a: 'Yes! All 9 chapters (from SQL Fundamentals through Joins, Aggregation, CTEs, Window Functions, Transactions, B-Tree Indexes, Application Patterns, and Schema Design) and all Practice Challenges are 100% unlocked and free.',
  },
  {
    q: 'How can students practice writing their own SQL?',
    a: 'Use the "Practice" tab in the top bar for auto-graded challenges with expected outputs and hints, or click "Try live" on any lesson’s SQL card to edit and run real SQL queries against the built-in WebAssembly database.',
  },
  {
    q: 'What does the "Runs as" bar under the SQL editor mean?',
    a: 'You write SQL top-to-bottom (SELECT ... FROM ... WHERE ...), but PostgreSQL executes clauses in logical order (FROM → JOIN → WHERE → GROUP BY → HAVING → WINDOW → SELECT → DISTINCT → ORDER BY → LIMIT). Clicking any chip explains what happens at that stage.',
  },
  {
    q: 'Where should I start if I already know basic SELECT queries?',
    a: 'Press Ctrl+K (or ⌘K) or use the Curriculum Index below to jump straight to Chapter 02 (Joins & Relationships), Chapter 05 (Window Functions), Chapter 07 (Indexes & Query Plans), or the Practice Lab.',
  },
];

export const BelowFoldSections: React.FC<BelowFoldSectionsProps> = ({
  chapters,
  completedLessons,
  onSelectLesson,
  onOpenPractice,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section
      aria-label="Course curriculum index and study guide"
      style={{
        backgroundColor: 'var(--bg-page)',
        borderTop: '1px solid var(--border)',
        padding: '44px 24px 64px',
      }}
    >
      <div style={{ maxWidth: '1220px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '44px' }}>
        {/* Study Guide Banner */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: '14px',
            padding: '22px 24px',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Compass size={18} style={{ color: 'var(--accent-navy)' }} />
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>
              How to study with my_sql_queries
            </h2>
          </div>
          <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.65, color: 'var(--text-secondary)' }}>
            Start with{' '}
            <button
              onClick={() => onSelectLesson('how-apps-query-db', 'a-page-with-nothing-to-show')}
              style={inlineLinkStyle}
            >
              SQL in a Web Application
            </button>
            . Before advancing to the next step, predict which rows the SQL statement will return, then compare your mental model against the animated result set and application view. Ready to test yourself? Jump into the{' '}
            <button onClick={() => onOpenPractice('01')} style={inlineLinkStyle}>
              Practice Lab
            </button>{' '}
            or press <kbd className="mono">Ctrl+K</kbd> to explore{' '}
            <button
              onClick={() => onSelectLesson('windows-vs-groupby', 'group-by-folds-the-rows-away')}
              style={inlineLinkStyle}
            >
              window functions
            </button>
            ,{' '}
            <button onClick={() => onSelectLesson('b-trees', 'an-index-is-a-tree')} style={inlineLinkStyle}>
              B-tree indexes
            </button>
            , or{' '}
            <button
              onClick={() => onSelectLesson('acid-transactions', 'a-transfer-is-two-updates')}
              style={inlineLinkStyle}
            >
              ACID transactions
            </button>
            .
          </p>
        </div>

        {/* Full 9-Chapter Curriculum Index */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '18px',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookOpen size={18} style={{ color: 'var(--accent-navy)' }} />
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800 }}>
                Full Interactive Curriculum (9 Chapters · 57 Lessons)
              </h2>
            </div>
            <span
              className="mono"
              style={{
                fontSize: '12px',
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: '999px',
                backgroundColor: 'var(--accent-green-bg)',
                color: 'var(--accent-green)',
              }}
            >
              100% Free &amp; Unlocked
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
              gap: '16px',
            }}
          >
            {chapters.map((chapter) => (
              <article
                key={chapter.id}
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      className="mono"
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: '6px',
                        backgroundColor: 'var(--accent-navy-soft)',
                        color: 'var(--accent-navy)',
                      }}
                    >
                      {chapter.number}
                    </span>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800 }}>{chapter.title}</h3>
                  </div>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {chapter.lessons.length} lessons
                  </span>
                </div>

                <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                  {chapter.description}
                </p>

                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {chapter.lessons.map((lesson) => {
                    const isDone = completedLessons.includes(lesson.id);
                    return (
                      <li key={lesson.id}>
                        <button
                          onClick={() => {
                            onSelectLesson(lesson.slug, lesson.steps[0]?.slug);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '6px 8px',
                            borderRadius: '7px',
                            border: 'none',
                            backgroundColor: 'var(--bg-page)',
                            color: 'var(--text-primary)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            fontSize: '12.5px',
                            fontWeight: 600,
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                            {isDone ? (
                              <CheckCircle2 size={13} style={{ color: 'var(--accent-green)' }} />
                            ) : (
                              <Unlock size={12} style={{ color: 'var(--accent-navy)' }} />
                            )}
                            <span>{lesson.title}</span>
                          </span>
                          <span className="mono" style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
                            {lesson.steps.length} steps
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {/* FAQ Accordion */}
        <div>
          <h2 style={{ margin: '0 0 14px', fontSize: '20px', fontWeight: 800 }}>
            my_sql_queries FAQ
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '10px',
                    overflow: 'hidden',
                  }}
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    style={{
                      width: '100%',
                      padding: '13px 16px',
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: 'var(--text-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700 }}>{item.q}</h3>
                    {isOpen ? (
                      <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />
                    ) : (
                      <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
                    )}
                  </button>
                  {isOpen && (
                    <div
                      style={{
                        padding: '0 16px 14px',
                        fontSize: '13.5px',
                        lineHeight: 1.6,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

const inlineLinkStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  padding: 0,
  color: 'var(--accent-navy)',
  fontWeight: 700,
  textDecoration: 'underline',
  cursor: 'pointer',
  fontSize: 'inherit',
};
