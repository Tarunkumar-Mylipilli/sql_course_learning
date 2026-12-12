import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Table2,
  Globe,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  GitBranch,
  Lock,
} from 'lucide-react';
import {
  CanvasVisual,
  LessonStep,
  TableData,
  TreeNode,
} from './types';

interface CanvasDiagramProps {
  steps: LessonStep[];
  stepIndex: number;
  onSelectStep: (idx: number) => void;
  autoplay: boolean;
  onToggleAutoplay: () => void;
  replayTrigger: number;
  onReplay: () => void;
}

const TreeNodeBox: React.FC<{ node: TreeNode; depth?: number }> = ({ node, depth = 0 }) => {
  const borderCol =
    node.highlight === 'active' || node.highlight === 'fast'
      ? 'var(--accent-green)'
      : node.highlight === 'costly'
      ? 'var(--accent-red)'
      : node.highlight === 'skipped'
      ? 'var(--border)'
      : 'var(--border-strong)';

  const bgCol =
    node.highlight === 'active' || node.highlight === 'fast'
      ? 'var(--accent-green-bg)'
      : node.highlight === 'costly'
      ? 'var(--accent-red-bg)'
      : 'var(--bg-surface)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <div
        style={{
          padding: '6px 10px',
          borderRadius: '8px',
          border: `1.5px solid ${borderCol}`,
          backgroundColor: bgCol,
          opacity: node.highlight === 'skipped' ? 0.5 : 1,
          textAlign: 'center',
          minWidth: '105px',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div className="mono" style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)' }}>
          {node.label}
        </div>
        {node.detail && (
          <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            {node.detail}
          </div>
        )}
      </div>
      {node.children && node.children.length > 0 && (
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {node.children.map((ch, i) => (
            <TreeNodeBox key={i} node={ch} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

const DatabaseTableCard: React.FC<{ table: TableData }> = ({ table }) => {
  const hasUnknownMarks = table.rows.some((r) => r.unknownMark);

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1.5px solid var(--border-strong)',
        borderRadius: '10px',
        overflow: 'visible',
        boxShadow: 'var(--shadow-md)',
        minWidth: '300px',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          padding: '7px 11px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'var(--bg-surface-muted)',
          borderTopLeftRadius: '9px',
          borderTopRightRadius: '9px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <span
            style={{
              width: '18px',
              height: '18px',
              borderRadius: '5px',
              backgroundColor: 'var(--accent-coral)',
              color: '#fff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Table2 size={11} />
          </span>
          <span className="mono" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {table.name}
          </span>
          {table.subtitle && (
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>({table.subtitle})</span>
          )}
        </div>
        <span
          className="mono"
          style={{
            fontSize: '10.5px',
            padding: '1px 6px',
            borderRadius: '5px',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            color: 'var(--text-muted)',
          }}
        >
          {table.rows.length} {table.rows.length === 1 ? 'row' : 'rows'}
        </span>
      </div>

      <div style={{ overflowX: 'visible' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {table.columns.map((col) => {
                const isHi = table.highlightedCols?.includes(col);
                const isFaded = table.fadedCols?.includes(col);
                return (
                  <th
                    key={col}
                    className="mono"
                    style={{
                      textAlign: 'left',
                      padding: '4px 6px',
                      fontSize: '9px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      whiteSpace: 'nowrap',
                      opacity: isFaded ? 0.35 : 1,
                      color: isHi ? 'var(--accent-coral)' : 'var(--text-secondary)',
                      borderBottom: isHi ? '2px solid var(--accent-coral)' : 'none',
                      backgroundColor: isHi ? 'var(--accent-coral-bg)' : 'transparent',
                    }}
                  >
                    {col}
                    {table.pkCol === col && (
                      <span style={{ marginLeft: '3px', fontSize: '8.5px', color: 'var(--accent-blue)' }}>PK</span>
                    )}
                    {table.fkCol === col && (
                      <span style={{ marginLeft: '3px', fontSize: '8.5px', color: 'var(--accent-amber)' }}>FK</span>
                    )}
                  </th>
                );
              })}
              {hasUnknownMarks && <th style={{ width: '24px' }} />}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => {
              const st = row.state ?? 'normal';
              let bg = 'transparent';
              let outline = 'none';
              let opacity = 1;
              let textDecor = 'none';

              if (st === 'picked' || st === 'matched') {
                bg = 'var(--accent-coral-bg)';
                outline = '1.5px solid var(--accent-coral-border)';
              } else if (st === 'dimmed') {
                opacity = 0.45;
              } else if (st === 'inserted') {
                bg = 'var(--accent-green-bg)';
                outline = '1.5px solid var(--accent-green)';
              } else if (st === 'updated') {
                bg = 'var(--accent-amber-bg)';
                outline = '1.5px solid var(--accent-amber)';
              } else if (st === 'deleted') {
                bg = 'var(--accent-red-bg)';
                opacity = 0.55;
                textDecor = 'line-through';
              } else if (st === 'locked') {
                bg = 'var(--accent-red-bg)';
                outline = '1.5px solid var(--accent-red)';
              }

              return (
                <tr
                  key={row.id}
                  style={{
                    backgroundColor: bg,
                    outline,
                    opacity,
                    textDecoration: textDecor,
                    borderBottom: '1px solid var(--border)',
                    transition: 'all 220ms ease',
                  }}
                >
                  {row.cells.map((cell, ci) => {
                    const colName = table.columns[ci];
                    const isFadedCol = table.fadedCols?.includes(colName);
                    const isHiCol = table.highlightedCols?.includes(colName);
                    const isUpdatedCell = row.highlightCols?.includes(ci);
                    return (
                      <td
                        key={ci}
                        style={{
                          padding: '4px 6px',
                          whiteSpace: 'nowrap',
                          opacity: isFadedCol ? 0.32 : 1,
                          backgroundColor: isUpdatedCell
                            ? 'var(--accent-amber)'
                            : isHiCol
                            ? 'var(--accent-coral-bg)'
                            : 'transparent',
                          color: isUpdatedCell ? '#ffffff' : 'var(--text-primary)',
                          fontWeight: isUpdatedCell ? 700 : 400,
                        }}
                      >
                        {cell === null ? <span className="null-pill">NULL</span> : String(cell)}
                      </td>
                    );
                  })}
                  {hasUnknownMarks && (
                    <td style={{ padding: '4px 6px 4px 2px', textAlign: 'center' }}>
                      {row.unknownMark && (
                        <span
                          title="Evaluates to UNKNOWN (neither TRUE nor FALSE)"
                          className="mono"
                          style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--accent-red)',
                            color: '#ffffff',
                            fontSize: '11px',
                            fontWeight: 800,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: 'var(--shadow-sm)',
                          }}
                        >
                          ?
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {table.note && (
        <div
          style={{
            padding: '5px 10px',
            fontSize: '11px',
            color: 'var(--text-muted)',
            backgroundColor: 'var(--bg-surface-muted)',
            borderTop: '1px solid var(--border)',
            borderBottomLeftRadius: '9px',
            borderBottomRightRadius: '9px',
          }}
        >
          {table.note}
        </div>
      )}
    </div>
  );
};

export const CanvasDiagram: React.FC<CanvasDiagramProps> = ({
  steps,
  stepIndex,
  onSelectStep,
  autoplay,
  onToggleAutoplay,
  replayTrigger,
  onReplay,
}) => {
  const step = steps[stepIndex];
  const visual: CanvasVisual = step.visual;

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const stepperRef = useRef<HTMLDivElement>(null);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  useEffect(() => {
    const container = stepperRef.current;
    if (!container) return;
    const activeBtn = container.querySelector('[data-active-step="true"]') as HTMLElement | null;
    if (activeBtn) {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [stepIndex]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    setPan({
      x: dragStart.current.panX + (e.clientX - dragStart.current.x),
      y: dragStart.current.panY + (e.clientY - dragStart.current.y),
    });
  };

  const handleMouseUp = () => setDragging(false);

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
      const delta = e.deltaY > 0 ? -0.06 : 0.06;
      setZoom((z) => Math.min(1.5, Math.max(0.65, Number((z + delta).toFixed(2)))));
    }
  };

  const legendItems =
    visual.legend ??
    (visual.tables.length > 0
      ? [
          { label: visual.tables[0].name, color: 'coral' as const },
          { label: 'picked by query', color: 'outline' as const },
        ]
      : []);

  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Interactive Blueprint Grid Canvas */}
      <div
        className="blueprint-grid"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={resetView}
        onWheel={handleWheel}
        style={{
          flex: 1,
          position: 'relative',
          overflow: 'hidden',
          cursor: dragging ? 'grabbing' : 'grab',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Top-Right Canvas Legend */}
        <div
          style={{
            position: 'absolute',
            top: '12px',
            right: '14px',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '5px 10px',
            borderRadius: '8px',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-sm)',
            fontSize: '11.5px',
            color: 'var(--text-secondary)',
          }}
        >
          {legendItems.map((item, idx) => {
            const swatchBg =
              item.color === 'coral'
                ? 'var(--accent-coral)'
                : item.color === 'amber'
                ? 'var(--accent-amber)'
                : item.color === 'green'
                ? 'var(--accent-green)'
                : item.color === 'blue'
                ? 'var(--accent-blue)'
                : 'transparent';
            return (
              <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <span
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '3px',
                    backgroundColor: swatchBg,
                    border:
                      item.color === 'outline'
                        ? '1.5px solid var(--text-primary)'
                        : '1px solid transparent',
                  }}
                />
                <span className="mono" style={{ fontSize: '11px' }}>
                  {item.label}
                </span>
              </span>
            );
          })}
        </div>

        {/* Animated Stage Content */}
        <div
          key={`${step.id}-${replayTrigger}`}
          className="animate-step-in"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: dragging ? 'none' : 'transform 160ms ease',
            padding: '28px 20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
            maxWidth: '100%',
            position: 'relative',
          }}
        >
          {/* SVG Curved Connector Arc + Pill between APP & DATABASE */}
          {visual.arc && visual.arc.direction !== 'none' && (
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
              <svg
                className="sc-linkg"
                width="360"
                height="28"
                viewBox="0 0 360 28"
                style={{ overflow: 'visible', marginBottom: '-14px', pointerEvents: 'none' }}
              >
                <path
                  d="M 40 26 Q 180 -6 320 26"
                  fill="none"
                  stroke="var(--accent-navy)"
                  strokeWidth="1.75"
                  className="animate-dash-flow"
                  opacity="0.7"
                />
              </svg>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', zIndex: 2 }}>
                <div
                  className="mono"
                  style={{
                    padding: '4px 12px',
                    borderRadius: '999px',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1.5px solid var(--accent-navy)',
                    color: 'var(--text-primary)',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    boxShadow: 'var(--shadow-sm)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <span>{visual.arc.direction === 'app-to-db' ? '←' : '→'}</span>
                  <span>{visual.arc.pillText}</span>
                </div>
                {visual.arc.waitingText && (
                  <div
                    style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-strong)',
                      color: 'var(--text-secondary)',
                      fontSize: '11px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <Loader2 size={11} />
                    <span>{visual.arc.waitingText}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SVG Leader Callouts Row (sc-leaders) */}
          {visual.callouts && visual.callouts.length > 0 && (
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
              {visual.callouts.map((c, idx) => {
                const bg =
                  c.tone === 'danger'
                    ? 'var(--accent-red)'
                    : c.tone === 'warn'
                    ? 'var(--accent-amber)'
                    : c.tone === 'success'
                    ? 'var(--accent-green)'
                    : c.tone === 'ink'
                    ? '#1e293b'
                    : 'var(--accent-navy)';
                return (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span
                      className="mono"
                      style={{
                        padding: '4px 11px',
                        borderRadius: '999px',
                        backgroundColor: bg,
                        color: '#ffffff',
                        fontSize: '11px',
                        fontWeight: 700,
                        boxShadow: 'var(--shadow-sm)',
                      }}
                    >
                      {c.text}
                    </span>
                    <svg className="sc-leaders" width="24" height="16" viewBox="0 0 24 16" style={{ overflow: 'visible' }}>
                      <path
                        className={`co-leader tone-${c.tone}`}
                        d="M 12 0 L 12 15"
                        stroke={bg}
                        strokeWidth="1.6"
                        strokeDasharray="3 3"
                        fill="none"
                      />
                      <circle cx="12" cy="14" r="2.5" fill={bg} />
                    </svg>
                  </div>
                );
              })}
            </div>
          )}

          {/* Main Left (DB + Query Result + Specialized Diagram) & Right (APP Mockup) Layout */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              gap: '16px',
              flexWrap: 'nowrap',
            }}
          >
            {/* DATABASE & QUERY RESULT Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', alignItems: 'flex-start' }}>
              {visual.tables.length > 0 && (
                <div>
                  <div
                    className="mono"
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 700,
                      letterSpacing: '0.07em',
                      color: 'var(--text-muted)',
                      marginBottom: '6px',
                    }}
                  >
                    DATABASE
                  </div>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                    {visual.tables.map((t, ti) => (
                      <DatabaseTableCard key={`${t.name}-${ti}`} table={t} />
                    ))}
                  </div>
                </div>
              )}

              {/* Join Links summary strip */}
              {visual.joinLinks && visual.joinLinks.length > 0 && (
                <div
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '9px',
                    padding: '8px 12px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                    maxWidth: '520px',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  <span
                    className="mono"
                    style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--text-muted)', width: '100%' }}
                  >
                    KEY MATCHES
                  </span>
                  {visual.joinLinks.map((jl, idx) => (
                    <span
                      key={idx}
                      className="mono"
                      style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        backgroundColor: jl.matched ? 'var(--accent-coral-bg)' : 'var(--bg-surface-muted)',
                        border: jl.matched
                          ? '1px solid var(--accent-coral-border)'
                          : '1px dashed var(--border-strong)',
                        color: jl.matched ? 'var(--accent-coral)' : 'var(--text-muted)',
                      }}
                    >
                      #{jl.leftRowId} {jl.matched ? `↔ #${jl.rightRowId}` : '↔ NULL'}{' '}
                      {jl.label ? `(${jl.label})` : ''}
                    </span>
                  ))}
                </div>
              )}

              {/* Filter / CASE Rule-Bucket Diagram */}
              {visual.filterDiagram && (
                <div
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '10px',
                    padding: '10px 12px',
                    boxShadow: 'var(--shadow-sm)',
                    minWidth: '340px',
                  }}
                >
                  <div
                    className="mono"
                    style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}
                  >
                    {visual.filterDiagram.title}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {visual.filterDiagram.buckets.map((b, bi) => (
                      <div
                        key={bi}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                          padding: '5px 8px',
                          borderRadius: '7px',
                          backgroundColor: b.passed ? 'var(--accent-coral-bg)' : 'var(--bg-surface-muted)',
                          border: b.passed ? '1px solid var(--accent-coral-border)' : '1px solid var(--border)',
                        }}
                      >
                        <span className="mono" style={{ fontSize: '11px', fontWeight: 600 }}>
                          {b.label}
                        </span>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {b.items.map((item, ii) => (
                            <span
                              key={ii}
                              className="mono"
                              style={{
                                fontSize: '10.5px',
                                padding: '1px 6px',
                                borderRadius: '4px',
                                backgroundColor: 'var(--bg-surface)',
                                border: '1px solid var(--border)',
                                color: b.passed ? 'var(--text-primary)' : 'var(--text-muted)',
                              }}
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Group / Window Partition Diagram */}
              {visual.groupDiagram && (
                <div
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '10px',
                    padding: '10px 12px',
                    boxShadow: 'var(--shadow-sm)',
                    minWidth: '340px',
                  }}
                >
                  <div
                    className="mono"
                    style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}
                  >
                    {visual.groupDiagram.title}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {visual.groupDiagram.buckets.map((b, bi) => (
                      <div
                        key={bi}
                        style={{
                          flex: '1 1 140px',
                          padding: '8px',
                          borderRadius: '8px',
                          border: '1px solid var(--accent-coral-border)',
                          backgroundColor: 'var(--accent-coral-bg)',
                        }}
                      >
                        <div className="mono" style={{ fontSize: '11px', fontWeight: 700, marginBottom: '4px' }}>
                          {b.groupLabel}
                        </div>
                        <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                          {b.rows.join(', ')}
                        </div>
                        <div
                          className="mono"
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: 'var(--accent-navy)',
                            backgroundColor: 'var(--bg-surface)',
                            padding: '2px 6px',
                            borderRadius: '5px',
                            display: 'inline-block',
                          }}
                        >
                          → {b.summary}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* B-Tree / EXPLAIN / Hierarchy Tree Diagram */}
              {visual.treeDiagram && (
                <div
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    boxShadow: 'var(--shadow-md)',
                    minWidth: '340px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '10px',
                      gap: '10px',
                    }}
                  >
                    <span
                      className="mono"
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <GitBranch size={13} style={{ color: 'var(--accent-navy)' }} />
                      {visual.treeDiagram.title}
                    </span>
                    {visual.treeDiagram.metrics && (
                      <span
                        className="mono"
                        style={{
                          fontSize: '10.5px',
                          padding: '2px 7px',
                          borderRadius: '5px',
                          backgroundColor: 'var(--bg-surface-muted)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {visual.treeDiagram.metrics}
                      </span>
                    )}
                  </div>
                  <TreeNodeBox node={visual.treeDiagram.root} />
                </div>
              )}

              {/* Concurrent Transaction Timeline Diagram */}
              {visual.transactionDiagram && (
                <div
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    boxShadow: 'var(--shadow-md)',
                    minWidth: '350px',
                  }}
                >
                  <div
                    className="mono"
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      marginBottom: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Lock size={13} style={{ color: 'var(--accent-amber)' }} />
                    {visual.transactionDiagram.title}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {visual.transactionDiagram.lanes.map((lane, li) => (
                      <div key={li} style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span
                          className="mono"
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            minWidth: '64px',
                            color: lane.color === 'coral' ? 'var(--accent-coral)' : 'var(--accent-blue)',
                          }}
                        >
                          {lane.actor}
                        </span>
                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                          {lane.events.map((ev, ei) => {
                            const bg =
                              ev.state === 'commit'
                                ? 'var(--accent-green-bg)'
                                : ev.state === 'lock' || ev.state === 'wait'
                                ? 'var(--accent-amber-bg)'
                                : ev.state === 'rollback'
                                ? 'var(--accent-red-bg)'
                                : 'var(--bg-surface-muted)';
                            return (
                              <span
                                key={ei}
                                className="mono"
                                style={{
                                  fontSize: '10.5px',
                                  padding: '3px 7px',
                                  borderRadius: '5px',
                                  backgroundColor: bg,
                                  border: '1px solid var(--border-strong)',
                                }}
                              >
                                {ev.step}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                  {visual.transactionDiagram.summaryNote && (
                    <div style={{ marginTop: '8px', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                      {visual.transactionDiagram.summaryNote}
                    </div>
                  )}
                </div>
              )}

              {/* QUERY RESULT Box */}
              {visual.queryResult !== undefined && (
                <div>
                  <div
                    className="mono"
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 700,
                      letterSpacing: '0.07em',
                      color: 'var(--text-muted)',
                      marginBottom: '6px',
                    }}
                  >
                    QUERY RESULT
                  </div>
                  <div
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1.5px solid var(--border-strong)',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      boxShadow: 'var(--shadow-md)',
                      minWidth: '340px',
                    }}
                  >
                    <div
                      style={{
                        padding: '6px 11px',
                        borderBottom: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: 'var(--bg-surface-muted)',
                      }}
                    >
                      <span className="mono" style={{ fontSize: '12px', fontWeight: 700 }}>
                        {visual.queryResult?.title ?? 'result'}
                      </span>
                      <span className="mono" style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
                        {visual.queryResult
                          ? `${visual.queryResult.rows.length} ${
                              visual.queryResult.rows.length === 1 ? 'row' : 'rows'
                            }`
                          : visual.arc?.direction === 'app-to-db'
                          ? 'waiting...'
                          : 'no query yet'}
                      </span>
                    </div>
                    {visual.queryResult ? (
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid var(--border)' }}>
                              {visual.queryResult.columns.map((col) => {
                                const isComp = visual.queryResult?.computedCols?.includes(col);
                                const isHi = visual.queryResult?.highlightedCols?.includes(col);
                                return (
                                  <th
                                    key={col}
                                    className="mono"
                                    style={{
                                      textAlign: 'left',
                                      padding: '5px 7px',
                                      fontSize: '9.5px',
                                      fontWeight: 700,
                                      textTransform: 'uppercase',
                                      whiteSpace: 'nowrap',
                                      color: isHi
                                        ? 'var(--accent-coral)'
                                        : isComp
                                        ? 'var(--accent-amber)'
                                        : 'var(--text-secondary)',
                                      borderBottom: isHi ? '2px solid var(--accent-coral)' : 'none',
                                      backgroundColor: isComp ? 'var(--accent-amber-bg)' : 'transparent',
                                    }}
                                  >
                                    {col}
                                  </th>
                                );
                              })}
                            </tr>
                          </thead>
                          <tbody>
                            {visual.queryResult.rows.map((r) => (
                              <tr
                                key={r.id}
                                style={{
                                  borderBottom: '1px solid var(--border)',
                                  backgroundColor:
                                    r.state === 'picked' ? 'var(--accent-coral-bg)' : 'transparent',
                                }}
                              >
                                {r.cells.map((cell, ci) => {
                                  const colName = visual.queryResult!.columns[ci];
                                  const isComp = visual.queryResult?.computedCols?.includes(colName);
                                  const isUpdatedCell = r.highlightCols?.includes(ci);
                                  return (
                                    <td
                                      key={ci}
                                      style={{
                                        padding: '4px 7px',
                                        whiteSpace: 'nowrap',
                                        backgroundColor: isUpdatedCell
                                          ? 'var(--accent-amber-bg)'
                                          : isComp
                                          ? 'var(--accent-amber-bg)'
                                          : 'transparent',
                                        outline: isUpdatedCell ? '1px dashed var(--accent-amber)' : 'none',
                                        color: isUpdatedCell
                                          ? 'var(--accent-amber)'
                                          : 'var(--text-primary)',
                                        fontWeight: isUpdatedCell ? 700 : 400,
                                      }}
                                    >
                                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                        {cell === null ? <span className="null-pill">NULL</span> : String(cell)}
                                        {ci === r.cells.length - 1 && r.countBadge && (
                                          <span
                                            className="mono"
                                            style={{
                                              fontSize: '10px',
                                              fontWeight: 700,
                                              padding: '1px 5px',
                                              borderRadius: '999px',
                                              backgroundColor: 'var(--accent-amber-bg)',
                                              color: 'var(--accent-amber)',
                                              border: '1px solid rgba(217,119,6,0.35)',
                                            }}
                                          >
                                            {r.countBadge}
                                          </span>
                                        )}
                                      </span>
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div style={{ padding: '18px 14px', textAlign: 'center', fontSize: '11.5px', color: 'var(--text-muted)' }}>
                        {visual.queryResult === null
                          ? 'The result appears here...'
                          : 'Waiting for query execution...'}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* APP Browser Mockup Column */}
            {visual.app && (
              <div style={{ flexShrink: 0 }}>
                <div
                  className="mono"
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                    color: 'var(--text-muted)',
                    marginBottom: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '6px',
                  }}
                >
                  <span>APP</span>
                  {visual.app.badge && (
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '999px',
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-strong)',
                        color: 'var(--text-primary)',
                        fontSize: '10.5px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <CheckCircle2 size={11} style={{ color: 'var(--accent-green)' }} />
                      {visual.app.badge}
                    </span>
                  )}
                </div>

                <div
                  style={{
                    width: '215px',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1.5px solid var(--border-strong)',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    boxShadow: 'var(--shadow-lg)',
                  }}
                >
                  {/* Browser URL Chrome */}
                  <div
                    style={{
                      padding: '6px 10px',
                      borderBottom: '1px solid var(--border)',
                      backgroundColor: 'var(--bg-surface-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Globe size={11} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                    <span
                      className="mono"
                      style={{
                        fontSize: '10.5px',
                        color: 'var(--text-secondary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {visual.app.url}
                    </span>
                  </div>

                  <div style={{ padding: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontSize: '13px', fontWeight: 700 }}>{visual.app.title}</div>
                      {visual.app.queryCountBadge && (
                        <span
                          className="mono"
                          style={{
                            fontSize: '9.5px',
                            fontWeight: 700,
                            padding: '1px 6px',
                            borderRadius: '5px',
                            backgroundColor: 'var(--accent-amber-bg)',
                            color: 'var(--accent-amber)',
                          }}
                        >
                          {visual.app.queryCountBadge}
                        </span>
                      )}
                    </div>
                    {visual.app.subtitle && (
                      <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', marginBottom: '7px' }}>
                        {visual.app.subtitle}
                      </div>
                    )}

                    {visual.app.activeFilterPill && visual.app.activeFilterPill.length > 0 && (
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '8px' }}>
                        {visual.app.activeFilterPill.map((p, i) => (
                          <span
                            key={i}
                            style={{
                              fontSize: '9.5px',
                              fontWeight: 600,
                              padding: '2px 7px',
                              borderRadius: '999px',
                              backgroundColor: 'var(--text-primary)',
                              color: 'var(--bg-surface)',
                            }}
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    )}

                    {visual.app.mode === 'empty' && (
                      <div
                        style={{
                          padding: '28px 10px',
                          textAlign: 'center',
                          borderRadius: '8px',
                          border: '1px dashed var(--border-strong)',
                          color: 'var(--text-muted)',
                          fontSize: '11.5px',
                        }}
                      >
                        Nothing fetched yet
                      </div>
                    )}

                    {visual.app.mode === 'loading' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', padding: '6px 0' }}>
                        {[1, 2, 3, 4].map((n) => (
                          <div
                            key={n}
                            style={{
                              height: '30px',
                              borderRadius: '7px',
                              backgroundColor: 'var(--bg-surface-muted)',
                              border: '1px solid var(--border)',
                              opacity: 0.75,
                            }}
                          />
                        ))}
                        <div
                          style={{
                            textAlign: 'center',
                            fontSize: '11px',
                            color: 'var(--text-muted)',
                            marginTop: '4px',
                          }}
                        >
                          waiting for data...
                        </div>
                      </div>
                    )}

                    {visual.app.mode === 'alert' && (
                      <div
                        style={{
                          padding: '10px',
                          borderRadius: '8px',
                          backgroundColor: 'var(--accent-red-bg)',
                          border: '1px solid rgba(220, 38, 38, 0.3)',
                          color: 'var(--accent-red)',
                          fontSize: '11.5px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 700, marginBottom: '4px' }}>
                          <AlertTriangle size={13} />
                          <span>{visual.app.alertTitle ?? 'Warning'}</span>
                        </div>
                        <div style={{ fontSize: '11px', lineHeight: 1.4 }}>{visual.app.alertBody}</div>
                      </div>
                    )}

                    {(visual.app.mode === 'cards' || visual.app.mode === 'table') &&
                      visual.app.cards && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                          {visual.app.cards.map((card, ci) => (
                            <div
                              key={ci}
                              style={{
                                padding: '6px 8px',
                                borderRadius: '7px',
                                border:
                                  card.highlight === 'new'
                                    ? '1.5px solid var(--accent-green)'
                                    : card.highlight === 'stale'
                                    ? '1.5px solid var(--accent-red)'
                                    : '1px solid var(--border)',
                                backgroundColor:
                                  card.highlight === 'new'
                                    ? 'var(--accent-green-bg)'
                                    : card.highlight === 'stale'
                                    ? 'var(--accent-red-bg)'
                                    : 'var(--bg-page)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              <div style={{ minWidth: 0 }}>
                                <div
                                  style={{
                                    fontSize: '11.5px',
                                    fontWeight: 700,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {card.title}
                                </div>
                                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                                  {card.meta}
                                  {card.staleNote ? ` · ${card.staleNote}` : ''}
                                </div>
                              </div>
                              <div style={{ textAlign: 'right', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                {card.badge && (
                                  <span
                                    className="mono"
                                    style={{
                                      fontSize: '9.5px',
                                      fontWeight: 700,
                                      padding: '1px 5px',
                                      borderRadius: '4px',
                                      backgroundColor: 'var(--accent-coral-bg)',
                                      color: 'var(--accent-coral)',
                                      border: '1px solid var(--accent-coral-border)',
                                    }}
                                  >
                                    {card.badge}
                                  </span>
                                )}
                                <div>
                                  {card.price && (
                                    <div className="mono" style={{ fontSize: '11.5px', fontWeight: 700 }}>
                                      {card.price}
                                    </div>
                                  )}
                                  {card.rating && (
                                    <div style={{ fontSize: '9.5px', color: 'var(--accent-amber)' }}>
                                      ★ {card.rating}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom-Left Canvas Hint */}
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '14px',
            fontSize: '11px',
            color: 'var(--text-muted)',
            pointerEvents: 'none',
          }}
        >
          drag to pan · scroll to zoom · double-click to fit
        </div>

        {/* Bottom-Right Canvas Controls */}
        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            right: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px',
            borderRadius: '10px',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-strong)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <button
            onClick={onToggleAutoplay}
            title="Autoplay steps (P)"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: autoplay ? 'var(--accent-navy-soft)' : 'transparent',
              color: autoplay ? 'var(--accent-navy)' : 'var(--text-primary)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {autoplay ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button
            onClick={onReplay}
            title="Replay step animation (R)"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: 'transparent',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <RotateCcw size={14} />
          </button>
          <div style={{ width: '1px', height: '16px', backgroundColor: 'var(--border)', margin: '0 2px' }} />
          <button
            onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))}
            title="Zoom out"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: 'transparent',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ZoomOut size={14} />
          </button>
          <button
            onClick={resetView}
            title="Reset view (F)"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: 'transparent',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Maximize2 size={13} />
          </button>
          <button
            onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))}
            title="Zoom in"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '7px',
              border: 'none',
              backgroundColor: 'transparent',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ZoomIn size={14} />
          </button>
        </div>
      </div>

      {/* Bottom Step Timeline Stepper */}
      <div
        style={{
          height: '46px',
          borderTop: '1px solid var(--border)',
          backgroundColor: 'var(--bg-surface)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 10px',
          gap: '6px',
        }}
      >
        <button
          onClick={() => onSelectStep(Math.max(0, stepIndex - 1))}
          disabled={stepIndex === 0}
          aria-label="Previous step"
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--bg-surface)',
            color: stepIndex === 0 ? 'var(--text-muted)' : 'var(--text-primary)',
            cursor: stepIndex === 0 ? 'not-allowed' : 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <ChevronLeft size={14} />
        </button>

        <div
          ref={stepperRef}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            padding: '2px 4px',
          }}
        >
          {steps.map((s, idx) => {
            const isActive = idx === stepIndex;
            return (
              <React.Fragment key={s.id}>
                <button
                  data-active-step={isActive ? 'true' : 'false'}
                  onClick={() => onSelectStep(idx)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '4px 10px 4px 5px',
                    borderRadius: '999px',
                    border: isActive ? '1.5px solid var(--accent-navy)' : '1px solid var(--border)',
                    backgroundColor: isActive ? 'var(--accent-navy-soft)' : 'var(--bg-page)',
                    color: isActive ? 'var(--accent-navy)' : 'var(--text-secondary)',
                    fontSize: '12px',
                    fontWeight: isActive ? 700 : 500,
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <span
                    className="mono"
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: isActive ? 'var(--accent-navy)' : 'var(--bg-surface-muted)',
                      color: isActive ? '#ffffff' : 'var(--text-secondary)',
                      fontSize: '11px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {idx + 1}
                  </span>
                  <span>{s.title}</span>
                </button>
                {idx < steps.length - 1 && (
                  <div
                    style={{
                      width: '14px',
                      height: '1px',
                      backgroundColor: 'var(--border-strong)',
                      flexShrink: 0,
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <button
          onClick={() => onSelectStep(Math.min(steps.length - 1, stepIndex + 1))}
          disabled={stepIndex === steps.length - 1}
          aria-label="Next step"
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            border: '1px solid var(--border)',
            backgroundColor: 'var(--bg-surface)',
            color: stepIndex === steps.length - 1 ? 'var(--text-muted)' : 'var(--text-primary)',
            cursor: stepIndex === steps.length - 1 ? 'not-allowed' : 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};
