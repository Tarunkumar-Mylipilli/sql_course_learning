import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Search, Trophy, Terminal, Menu } from 'lucide-react';
import { CHAPTERS, ALL_LESSONS, findLessonAndStepByHash } from '../visual/data/curriculum';
import { Sidebar as VisualSidebar } from '../visual/Sidebar';
import { CanvasDiagram } from '../visual/CanvasDiagram';
import { InspectorPanel } from '../visual/InspectorPanel';
import { SearchModal } from '../visual/SearchModal';
import { SqlPlayground } from '../visual/SqlPlayground';
import { PracticeLab } from '../visual/PracticeLab';
import { BelowFoldSections } from '../visual/BelowFoldSections';

type StudioTab = 'learn' | 'practice' | 'playground';

const STORAGE_COMPLETED = 'sqlmastery_visual_completed_lessons';
const STORAGE_SOLVED = 'sqlmastery_visual_solved_challenges';
const STORAGE_RECENT = 'sqlmastery_visual_recent';

const LESSON_TO_CHALLENGE: Record<string, string> = {
  'how-apps-query-db': 'p-01-select-cols',
  'tables-rows-columns': 'p-01-select-cols',
  'select-columns': 'p-01-select-cols',
  'filter-where': 'p-01-where-filter',
  'sort-and-limit': 'p-01-where-filter',
  distinct: 'p-01-in-like',
  'working-with-null': 'p-01-null-coalesce',
  'case-expressions': 'p-01-case-tier',
  'keys-and-relationships': 'p-02-inner-join',
  'inner-join': 'p-02-inner-join',
  'left-join': 'p-02-left-join-missing',
  'filtering-after-left-join': 'p-02-left-join-missing',
  'self-join': 'p-02-self-join',
  'group-by': 'p-03-groupby-having',
  'where-vs-having': 'p-03-groupby-having',
  'join-fanout': 'p-03-customer-spend',
  subqueries: 'p-04-subquery-avg',
  'recursive-ctes': 'p-04-recursive-cte',
  'windows-vs-groupby': 'p-05-window-rank',
  'partition-by': 'p-05-window-rank',
  'row-number-rank-dense-rank': 'p-05-window-rank',
  'running-totals': 'p-05-running-total',
  'lag-and-lead': 'p-05-running-total',
  'insert-update-delete': 'p-06-insert-update',
  'keyset-pagination': 'p-08-keyset-page',
};

export default function VisualSqlStudio() {
  const [activeTab, setActiveTab] = useState<StudioTab>('learn');
  const [practiceChapter, setPracticeChapter] = useState<string | undefined>(undefined);
  const [practiceChallengeId, setPracticeChallengeId] = useState<string | undefined>(undefined);
  const [playgroundSql, setPlaygroundSql] = useState<string | undefined>(undefined);

  const initialRoute = useMemo(() => findLessonAndStepByHash(window.location.hash), []);
  const [lessonSlug, setLessonSlug] = useState(initialRoute.lesson.slug);
  const [stepIndex, setStepIndex] = useState(initialRoute.stepIndex);

  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_COMPLETED) || '[]');
    } catch {
      return [];
    }
  });

  const [solvedChallenges, setSolvedChallenges] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_SOLVED) || '[]');
    } catch {
      return [];
    }
  });

  const [recentLessons, setRecentLessons] = useState<{ lessonId: string; stepIndex: number }[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_RECENT) || '[]');
    } catch {
      return [];
    }
  });

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [replayTrigger, setReplayTrigger] = useState(0);

  const currentLesson = useMemo(
    () => ALL_LESSONS.find((l) => l.slug === lessonSlug) ?? ALL_LESSONS[0],
    [lessonSlug]
  );
  const currentStep = currentLesson.steps[stepIndex] ?? currentLesson.steps[0];
  const currentLessonGlobalIdx = ALL_LESSONS.findIndex((l) => l.id === currentLesson.id);
  const nextLesson =
    currentLessonGlobalIdx >= 0 && currentLessonGlobalIdx < ALL_LESSONS.length - 1
      ? ALL_LESSONS[currentLessonGlobalIdx + 1]
      : null;

  useEffect(() => {
    if (currentLesson && currentStep) {
      const targetHash = `#${currentLesson.slug}/${currentStep.slug}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }

      setRecentLessons((prev) => {
        const filtered = prev.filter((r) => r.lessonId !== currentLesson.id);
        const updated = [{ lessonId: currentLesson.id, stepIndex }, ...filtered].slice(0, 5);
        localStorage.setItem(STORAGE_RECENT, JSON.stringify(updated));
        return updated;
      });

      if (stepIndex === currentLesson.steps.length - 1) {
        setCompletedLessons((prev) => {
          if (prev.includes(currentLesson.id)) return prev;
          const next = [...prev, currentLesson.id];
          localStorage.setItem(STORAGE_COMPLETED, JSON.stringify(next));
          return next;
        });
      }
    }
  }, [currentLesson, currentStep, stepIndex]);

  const navigateToLesson = (slug: string, stepSlug?: string) => {
    const target = ALL_LESSONS.find((l) => l.slug === slug) ?? ALL_LESSONS[0];
    let idx = 0;
    if (stepSlug) {
      const found = target.steps.findIndex((s) => s.slug === stepSlug);
      if (found >= 0) idx = found;
    }
    setLessonSlug(target.slug);
    setStepIndex(idx);
    setAutoplay(false);
    setActiveTab('learn');
  };

  const handlePrevStep = () => {
    setAutoplay(false);
    setStepIndex((i) => Math.max(0, i - 1));
  };

  const handleNextStep = () => {
    if (stepIndex < currentLesson.steps.length - 1) {
      setStepIndex((i) => i + 1);
    } else if (nextLesson) {
      navigateToLesson(nextLesson.slug, nextLesson.steps[0]?.slug);
    }
  };

  useEffect(() => {
    if (!autoplay || activeTab !== 'learn') return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev < currentLesson.steps.length - 1) return prev + 1;
        setAutoplay(false);
        return prev;
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [autoplay, activeTab, currentLesson.steps.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
        return;
      }

      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || searchOpen || activeTab !== 'learn') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextStep();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevStep();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        setReplayTrigger((n) => n + 1);
      } else if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setAutoplay((a) => !a);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, activeTab, stepIndex, currentLesson.id]);

  const handleMarkSolved = (challengeId: string) => {
    setSolvedChallenges((prev) => {
      if (prev.includes(challengeId)) return prev;
      const next = [...prev, challengeId];
      localStorage.setItem(STORAGE_SOLVED, JSON.stringify(next));
      return next;
    });
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}>
      <style>{`
        @media (max-width: 1180px) {
          .course-sidebar {
            position: fixed !important;
            top: 102px;
            left: 0;
            bottom: 0;
            z-index: 50;
            transform: translateX(-100%);
            transition: transform 200ms ease;
          }
          .course-sidebar.is-open {
            transform: translateX(0);
          }
          .mobile-course-btn {
            display: inline-flex !important;
          }
        }
        @media (min-width: 1181px) {
          .mobile-course-btn,
          .mobile-backdrop {
            display: none !important;
          }
        }
        @media (max-width: 900px) {
          .learn-workspace {
            flex-direction: column !important;
            height: auto !important;
          }
          .inspector-column {
            width: 100% !important;
            height: auto !important;
            border-left: none !important;
            border-top: 1px solid var(--border);
          }
          .practice-layout, .playground-layout {
            flex-direction: column !important;
            height: auto !important;
          }
          .practice-layout aside, .playground-schema-sidebar {
            width: 100% !important;
            max-height: 260px;
          }
        }
      `}</style>

      {/* Studio Sub-Toolbar */}
      <div
        style={{
          height: '46px',
          backgroundColor: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border)',
          padding: '0 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setMobileSidebarOpen((v) => !v)}
            className="mobile-course-btn"
            style={{
              padding: '4px 9px',
              borderRadius: '7px',
              border: '1px solid var(--border-strong)',
              backgroundColor: 'var(--bg-surface-muted)',
              color: 'var(--text-primary)',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <Menu size={14} /> Lessons
          </button>
          <span className="mono" style={{ fontSize: '12.5px', fontWeight: 800, color: 'var(--text-primary)' }}>
            Visual SQL Studio
          </span>
          <span
            className="mono"
            style={{
              fontSize: '10.5px',
              padding: '2px 7px',
              borderRadius: '999px',
              backgroundColor: 'var(--accent-green-bg)',
              color: 'var(--accent-green)',
              fontWeight: 700,
            }}
          >
            9 Chapters · 57 Lessons
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button onClick={() => setActiveTab('learn')} style={tabBtn(activeTab === 'learn')}>
            <BookOpen size={13} /> Visual Learn
          </button>
          <button onClick={() => setActiveTab('practice')} style={tabBtn(activeTab === 'practice')}>
            <Trophy size={13} /> Drills &amp; Quiz
          </button>
          <button onClick={() => setActiveTab('playground')} style={tabBtn(activeTab === 'playground')}>
            <Terminal size={13} /> Sandbox
          </button>
        </div>

        <button
          onClick={() => setSearchOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            borderRadius: '7px',
            border: '1px solid var(--border-strong)',
            backgroundColor: 'var(--bg-surface-muted)',
            color: 'var(--text-muted)',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          <Search size={13} /> Search… <kbd className="mono" style={{ fontSize: '10px' }}>Ctrl K</kbd>
        </button>
      </div>

      {/* Main Studio Content */}
      {activeTab === 'learn' && (
        <>
          <div
            className="learn-workspace"
            style={{
              display: 'flex',
              height: 'calc(100vh - 102px)',
              minHeight: '560px',
              overflow: 'hidden',
            }}
          >
            <VisualSidebar
              chapters={CHAPTERS}
              activeLessonId={currentLesson.id}
              completedLessons={completedLessons}
              onSelectLesson={navigateToLesson}
              totalLessons={ALL_LESSONS.length}
              mobileOpen={mobileSidebarOpen}
              onCloseMobile={() => setMobileSidebarOpen(false)}
            />

            <CanvasDiagram
              steps={currentLesson.steps}
              stepIndex={stepIndex}
              onSelectStep={(idx) => {
                setAutoplay(false);
                setStepIndex(idx);
              }}
              autoplay={autoplay}
              onToggleAutoplay={() => setAutoplay((a) => !a)}
              replayTrigger={replayTrigger}
              onReplay={() => setReplayTrigger((n) => n + 1)}
            />

            <InspectorPanel
              lesson={currentLesson}
              step={currentStep}
              stepIndex={stepIndex}
              nextLesson={nextLesson}
              onPrevStep={handlePrevStep}
              onNextStep={handleNextStep}
              onOpenPlaygroundWithSql={(sqlText) => {
                setPlaygroundSql(sqlText);
                setActiveTab('playground');
              }}
              onOpenPracticeForChapter={() => {
                const ch = CHAPTERS.find((c) => c.id === currentLesson.chapterId);
                setPracticeChapter(ch?.number);
                setPracticeChallengeId(LESSON_TO_CHALLENGE[currentLesson.slug]);
                setActiveTab('practice');
              }}
            />
          </div>

          <BelowFoldSections
            chapters={CHAPTERS}
            completedLessons={completedLessons}
            onSelectLesson={navigateToLesson}
            onOpenPractice={(chNum) => {
              setPracticeChapter(chNum);
              setActiveTab('practice');
            }}
          />
        </>
      )}

      {activeTab === 'practice' && (
        <PracticeLab
          solvedIds={solvedChallenges}
          onMarkSolved={handleMarkSolved}
          initialChapterNum={practiceChapter}
          initialChallengeId={practiceChallengeId}
        />
      )}

      {activeTab === 'playground' && <SqlPlayground initialSql={playgroundSql} />}

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        chapters={CHAPTERS}
        completedLessons={completedLessons}
        recentLessons={recentLessons}
        onSelectLesson={navigateToLesson}
      />
    </div>
  );
}

const tabBtn = (active: boolean): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
  padding: '4px 11px',
  borderRadius: '7px',
  border: active ? '1px solid var(--border-strong)' : '1px solid transparent',
  backgroundColor: active ? 'var(--accent-navy-soft)' : 'transparent',
  color: active ? 'var(--accent-navy)' : 'var(--text-secondary)',
  fontSize: '12px',
  fontWeight: active ? 700 : 600,
  cursor: 'pointer',
});
