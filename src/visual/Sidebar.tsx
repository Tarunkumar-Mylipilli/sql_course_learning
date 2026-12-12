import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Check, FileText, FolderOpen, Sparkles } from 'lucide-react';
import { Chapter } from './types';

interface SidebarProps {
  chapters: Chapter[];
  activeLessonId: string;
  completedLessons: string[];
  onSelectLesson: (lessonSlug: string, firstStepSlug?: string) => void;
  totalLessons: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  chapters,
  activeLessonId,
  completedLessons,
  onSelectLesson,
  totalLessons,
  mobileOpen,
  onCloseMobile,
}) => {
  const activeChapter = chapters.find((ch) => ch.lessons.some((l) => l.id === activeLessonId));
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    if (activeChapter) init[activeChapter.id] = true;
    return init;
  });

  useEffect(() => {
    if (activeChapter) {
      setExpanded((prev) => ({ ...prev, [activeChapter.id]: true }));
    }
  }, [activeChapter?.id]);

  const toggleChapter = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const progressPct = totalLessons > 0 ? Math.round((completedLessons.length / totalLessons) * 100) : 0;

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            zIndex: 40,
          }}
          className="mobile-backdrop"
        />
      )}
      <aside
        className={`course-sidebar ${mobileOpen ? 'is-open' : ''}`}
        aria-label="Course curriculum"
        style={{
          width: '236px',
          flexShrink: 0,
          backgroundColor: 'var(--bg-surface)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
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
            <FolderOpen size={15} style={{ color: 'var(--accent-navy)' }} />
            <span>Course</span>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{totalLessons} lessons</span>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
          <div
            style={{
              margin: '2px 4px 10px',
              padding: '8px 10px',
              borderRadius: '8px',
              backgroundColor: 'var(--accent-green-bg)',
              border: '1px solid rgba(22, 163, 74, 0.25)',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              fontSize: '11.5px',
              fontWeight: 600,
              color: 'var(--accent-green)',
            }}
          >
            <Sparkles size={13} />
            <span>All 9 chapters unlocked · 100% Free</span>
          </div>

          {chapters.map((chapter) => {
            const isOpen = !!expanded[chapter.id];
            const doneCount = chapter.lessons.filter((l) => completedLessons.includes(l.id)).length;
            return (
              <div key={chapter.id} style={{ marginBottom: '4px' }}>
                <button
                  onClick={() => toggleChapter(chapter.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '6px',
                    padding: '7px 8px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                    {isOpen ? (
                      <ChevronDown size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                    ) : (
                      <ChevronRight size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                    )}
                    <span
                      className="mono"
                      style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, flexShrink: 0 }}
                    >
                      {chapter.number}
                    </span>
                    <span
                      style={{
                        fontSize: '12.5px',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {chapter.title}
                    </span>
                  </div>
                  <span
                    className="mono"
                    style={{ fontSize: '11px', color: 'var(--text-muted)', flexShrink: 0 }}
                  >
                    {doneCount}/{chapter.lessons.length}
                  </span>
                </button>

                {isOpen && (
                  <div style={{ paddingLeft: '14px', marginTop: '2px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {chapter.lessons.map((lesson) => {
                      const isActive = lesson.id === activeLessonId;
                      const isDone = completedLessons.includes(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          onClick={() => {
                            onSelectLesson(lesson.slug, lesson.steps[0]?.slug);
                            onCloseMobile();
                          }}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '6px 9px',
                            borderRadius: '7px',
                            border: isActive ? '1px solid var(--border-strong)' : '1px solid transparent',
                            backgroundColor: isActive ? 'var(--accent-navy-soft)' : 'transparent',
                            color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                            fontWeight: isActive ? 600 : 500,
                            fontSize: '12.5px',
                            textAlign: 'left',
                            cursor: 'pointer',
                          }}
                        >
                          {isDone ? (
                            <Check size={13} style={{ color: 'var(--accent-green)', flexShrink: 0 }} />
                          ) : (
                            <FileText
                              size={13}
                              style={{
                                color: isActive ? 'var(--accent-navy)' : 'var(--text-muted)',
                                flexShrink: 0,
                              }}
                            />
                          )}
                          <span style={{ lineHeight: 1.3 }}>{lesson.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div
          style={{
            padding: '10px 14px',
            borderTop: '1px solid var(--border)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Progress</span>
            <span className="mono" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>
              {completedLessons.length} / {totalLessons}
            </span>
          </div>
          <div
            style={{
              height: '6px',
              borderRadius: '999px',
              backgroundColor: 'var(--bg-surface-muted)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progressPct}%`,
                height: '100%',
                backgroundColor: 'var(--accent-navy)',
                transition: 'width 300ms ease',
              }}
            />
          </div>
        </div>
      </aside>
    </>
  );
};
