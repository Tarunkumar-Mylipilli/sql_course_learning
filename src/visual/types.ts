export type StepBadgeType =
  | 'CONCEPT'
  | 'QUERY'
  | 'RESULT'
  | 'DB CHANGE'
  | 'JOIN'
  | 'AGGREGATE'
  | 'WINDOW'
  | 'WRITE'
  | 'TRANSACTION'
  | 'INDEX'
  | 'PLAN'
  | 'SECURITY'
  | 'SCHEMA';

export type RowVisualState =
  | 'normal'
  | 'picked'
  | 'matched'
  | 'dimmed'
  | 'inserted'
  | 'updated'
  | 'deleted'
  | 'locked';

export interface TableRow {
  id: string | number;
  cells: (string | number | null)[];
  state?: RowVisualState;
  highlightCols?: number[];
  badge?: string;
  countBadge?: string;
  unknownMark?: boolean;
  partitionColor?: 'coral' | 'blue' | 'emerald' | 'amber';
}

export interface TableData {
  name: string;
  subtitle?: string;
  columns: string[];
  rows: TableRow[];
  highlightedCols?: string[];
  fadedCols?: string[];
  pkCol?: string;
  fkCol?: string;
  note?: string;
}

export interface FilterBucket {
  label: string;
  items: string[];
  passed: boolean;
}

export interface FilterDiagram {
  title: string;
  buckets: FilterBucket[];
}

export interface GroupBucket {
  groupLabel: string;
  rows: string[];
  summary: string;
  color?: 'coral' | 'blue' | 'emerald' | 'amber';
}

export interface GroupDiagram {
  title: string;
  mode: 'groupby' | 'window' | 'having';
  buckets: GroupBucket[];
}

export interface TreeNode {
  label: string;
  detail?: string;
  highlight?: 'active' | 'skipped' | 'costly' | 'fast';
  children?: TreeNode[];
}

export interface TreeDiagram {
  title: string;
  kind: 'btree' | 'explain' | 'hierarchy';
  metrics?: string;
  root: TreeNode;
}

export interface TransactionLane {
  actor: string;
  color: 'blue' | 'coral' | 'emerald';
  events: { step: string; state: 'ok' | 'wait' | 'lock' | 'rollback' | 'commit' }[];
}

export interface TransactionDiagram {
  title: string;
  lanes: TransactionLane[];
  summaryNote?: string;
}

export interface JoinLink {
  leftRowId: string | number;
  rightRowId: string | number | null;
  label?: string;
  matched: boolean;
}

export interface AppCard {
  title: string;
  meta: string;
  price?: string;
  rating?: string;
  badge?: string;
  staleNote?: string;
  highlight?: 'normal' | 'new' | 'stale' | 'error';
}

export interface CalloutBadge {
  text: string;
  tone: 'danger' | 'warn' | 'success' | 'info' | 'ink';
  target: 'db' | 'result' | 'app';
}

export interface AppMockup {
  url: string;
  title: string;
  subtitle?: string;
  mode: 'empty' | 'loading' | 'cards' | 'table' | 'alert';
  badge?: string;
  activeFilterPill?: string[];
  cards?: AppCard[];
  alertTitle?: string;
  alertBody?: string;
  queryCountBadge?: string;
}

export interface QueryResultVisual {
  title?: string;
  statusText?: string;
  columns: string[];
  rows: TableRow[];
  computedCols?: string[];
  highlightedCols?: string[];
}

export interface CanvasVisual {
  tables: TableData[];
  queryResult: QueryResultVisual | null;
  arc?: {
    direction: 'app-to-db' | 'db-to-app' | 'none';
    pillText?: string;
    waitingText?: string;
  };
  joinLinks?: JoinLink[];
  filterDiagram?: FilterDiagram;
  groupDiagram?: GroupDiagram;
  treeDiagram?: TreeDiagram;
  transactionDiagram?: TransactionDiagram;
  app?: AppMockup;
  callouts?: CalloutBadge[];
  legend?: { label: string; color: 'coral' | 'amber' | 'green' | 'blue' | 'outline' }[];
}

export interface LessonStep {
  id: string;
  slug: string;
  title: string;
  badge: StepBadgeType;
  paragraphs: string[];
  sql: string;
  activeSqlLines?: number[];
  runsAs: string[];
  activeClause?: string;
  visual: CanvasVisual;
}

export interface Lesson {
  id: string;
  slug: string;
  chapterId: string;
  title: string;
  subtitle: string;
  steps: LessonStep[];
  sandboxPresetSql?: string;
}

export interface Chapter {
  id: string;
  number: string;
  title: string;
  description: string;
  lessons: Lesson[];
}
