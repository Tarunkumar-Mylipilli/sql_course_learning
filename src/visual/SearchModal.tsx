import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, CornerDownLeft, CheckCircle2 } from 'lucide-react';
import { Chapter, Lesson } from './types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  chapters: Chapter[];
  completedLessons: string[];
  recentLessons: { lessonId: string; stepIndex: number }[];
  onSelectLesson: (lessonSlug: string, stepSlug?: string) => void;
}

interface SearchEntry {
  chapter: Chapter;
  lesson: Lesson;
  firstStepSlug: string;
  searchable: string;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  chapters,
  completedLessons,
  recentLessons,
  onSelectLesson,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allEntries = useMemo<SearchEntry[]>(() => {
    const list: SearchEntry[] = [];
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        const stepText = lesson.steps.map((s) => `${s.title} ${s.sql}`).join(' ');
        list.push({
          chapter,
          lesson,
          firstStepSlug: lesson.steps[0]?.slug ?? '',
          searchable: `${chapter.number} ${chapter.title} ${lesson.title} ${lesson.subtitle} ${stepText}`.toLowerCase(),
        });
      }
    }
    return list;
  }, [chapters]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allEntries;
    return allEntries.filter((e) => e.searchable.includes(q));
  }, [allEntries, query]);

  const totalSteps = useMemo(
    () => chapters.reduce((acc, ch) => acc + ch.lessons.reduce((a, l) => a + l.steps.length, 0), 0),
    [chapters]
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => Math.min(filtered.length - 1, prev + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        const item = filtered[activeIndex];
        onSelectLesson(item.lesson.slug, item.firstStepSlug);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, filtered, activeIndex, onClose, onSelectLesson]);

  if (!isOpen) return null;

  const groupedByChapter = chapters
    .map((ch) => ({
      chapter: ch,
      entries: filtered.filter((e) => e.chapter.id === ch.id),
    }))
    .filter((g) => g.entries.length > 0);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '72px',
        paddingLeft: '16px',
        paddingRight: '16px',
      }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search lessons and SQL clauses"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '640px',
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-strong)',
          borderRadius: '14px',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '78vh',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 16px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <Search size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search lessons, SQL clauses (JOIN, WINDOW, CTE, EXPLAIN, B-tree)..."
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              backgroundColor: 'transparent',
              color: 'var(--text-primary)',
              fontSize: '14px',
            }}
          />
          <button
            onClick={onClose}
            style={{
              border: '1px solid var(--border)',
              backgroundColor: 'var(--bg-surface-muted)',
              color: 'var(--text-muted)',
              borderRadius: '6px',
              padding: '2px 8px',
              fontSize: '11px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            esc <X size={12} />
          </button>
        </div>

        <div style={{ overflowY: 'auto', padding: '12px', flex: 1 }}>
          {!query.trim() && recentLessons.length > 0 && (
            <div style={{ marginBottom: '14px' }}>
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--text-muted)',
                  padding: '0 8px 6px',
                }}
              >
                Recent
              </div>
              {recentLessons.slice(0, 2).map((recent) => {
                const entry = allEntries.find((e) => e.lesson.id === recent.lessonId);
                if (!entry) return null;
                const step = entry.lesson.steps[recent.stepIndex] ?? entry.lesson.steps[0];
                return (
                  <button
                    key={recent.lessonId}
                    onClick={() => {
                      onSelectLesson(entry.lesson.slug, step?.slug);
                      onClose();
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--bg-surface-muted)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '6px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600 }}>
                        {entry.lesson.title}{' '}
                        <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '12px' }}>
                          {entry.chapter.number} · {entry.chapter.title}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                        Continue at step {recent.stepIndex + 1}: {step?.title}
                      </div>
                    </div>
                    <CornerDownLeft size={14} style={{ color: 'var(--text-muted)' }} />
                  </button>
                );
              })}
            </div>
          )}

          {groupedByChapter.length === 0 ? (
            <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
              No matching lessons found for "{query}".
            </div>
          ) : (
            groupedByChapter.map(({ chapter, entries }) => {
              const doneInCh = chapter.lessons.filter((l) => completedLessons.includes(l.id)).length;
              return (
                <div key={chapter.id} style={{ marginBottom: '12px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      padding: '4px 8px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    <span>
                      {chapter.number} · {chapter.title}
                    </span>
                    <span>
                      {doneInCh}/{chapter.lessons.length} done
                    </span>
                  </div>
                  {entries.map((entry) => {
                    const globalIdx = filtered.indexOf(entry);
                    const isSelected = globalIdx === activeIndex;
                    const isDone = completedLessons.includes(entry.lesson.id);
                    return (
                      <button
                        key={entry.lesson.id}
                        onMouseEnter={() => setActiveIndex(globalIdx)}
                        onClick={() => {
                          onSelectLesson(entry.lesson.slug, entry.firstStepSlug);
                          onClose();
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          backgroundColor: isSelected ? 'var(--accent-navy-soft)' : 'transparent',
                          color: 'var(--text-primary)',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {isDone && (
                            <CheckCircle2 size={14} style={{ color: 'var(--accent-green)', flexShrink: 0 }} />
                          )}
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: 600 }}>{entry.lesson.title}</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                              {entry.lesson.subtitle}
                            </div>
                          </div>
                        </div>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', flexShrink: 0 }}>
                          {isSelected ? '↵' : `${entry.lesson.steps.length} steps`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <div
          style={{
            padding: '8px 14px',
            borderTop: '1px solid var(--border)',
            backgroundColor: 'var(--bg-surface-muted)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '11px',
            color: 'var(--text-muted)',
          }}
        >
          <span>↑↓ move · ↵ open · esc close</span>
          <span>
            {allEntries.length} lessons · {totalSteps} steps · 100% Free
          </span>
        </div>
      </div>
    </div>
  );
};
