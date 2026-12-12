import { AppCard, TableData, TableRow } from '../types';

export const GEAR_COLUMNS = [
  'record_id',
  'display_name',
  'gear_group',
  'unit_price',
  'rating_score',
  'season',
];

export const GEAR_ROWS: TableRow[] = [
  { id: 1, cells: [1, 'Lantern', 'Night Gear', 40, 4.6, 'All year'] },
  { id: 2, cells: [2, 'Dry Bag', 'Camp Gear', 120, 4.8, 'All year'] },
  { id: 3, cells: [3, 'Camp Stool', 'Camp Gear', 75, 4.1, 'All year'] },
  { id: 4, cells: [4, 'Mixing Jug', 'Cookware', 12, 4.9, 'All year'] },
  { id: 5, cells: [5, 'Recharge Plug', 'Accessories', 60, 3.9, 'All year'] },
  { id: 6, cells: [6, 'Sleeping Mat', 'Camp Gear', 90, 4.3, 'All year'] },
];

export const GEAR_ROWS_UPDATED: TableRow[] = [
  { id: 1, cells: [1, 'Lantern', 'Night Gear', 35, 4.6, 'All year'], state: 'picked', highlightCols: [3] },
  { id: 2, cells: [2, 'Dry Bag', 'Camp Gear', 120, 4.8, 'All year'] },
  { id: 3, cells: [3, 'Camp Stool', 'Camp Gear', 75, 4.1, 'All year'] },
  { id: 4, cells: [4, 'Mixing Jug', 'Cookware', 12, 4.9, 'All year'] },
  { id: 5, cells: [5, 'Recharge Plug', 'Accessories', 60, 3.9, 'All year'] },
  { id: 6, cells: [6, 'Sleeping Mat', 'Camp Gear', 90, 4.3, 'All year'] },
  { id: 7, cells: [7, 'Vacuum Flask', 'Accessories', 30, 4.4, 'All year'], state: 'inserted' },
];

export const GEAR_CARDS: AppCard[] = [
  { title: 'Lantern', meta: 'Night Gear', price: '$40', rating: '4.6' },
  { title: 'Dry Bag', meta: 'Camp Gear', price: '$120', rating: '4.8' },
  { title: 'Camp Stool', meta: 'Camp Gear', price: '$75', rating: '4.1' },
  { title: 'Mixing Jug', meta: 'Cookware', price: '$12', rating: '4.9' },
  { title: 'Recharge Plug', meta: 'Accessories', price: '$60', rating: '3.9' },
  { title: 'Sleeping Mat', meta: 'Camp Gear', price: '$90', rating: '4.3' },
];

export const BASKET_COLUMNS = ['record_id', 'gear_item', 'quantity', 'unit_price', 'channel'];

export const BASKET_ROWS: TableRow[] = [
  { id: 1, cells: [1, 'Lantern', 1, 40, 'Web'] },
  { id: 2, cells: [2, 'Dry Bag', 1, 120, 'Web'] },
  { id: 3, cells: [3, 'Camp Stool', 2, 75, 'Web'] },
  { id: 4, cells: [4, 'Mixing Jug', 3, 12, 'Web'] },
];

export const CUSTOMER_COLUMNS = ['customer_id', 'full_name', 'city', 'tier'];
export const CUSTOMER_ROWS: TableRow[] = [
  { id: 1, cells: [1, 'Maya Lin', 'Seattle', 'Pro'] },
  { id: 2, cells: [2, 'Liam Patel', 'Denver', 'Standard'] },
  { id: 3, cells: [3, 'Sofia Gomez', 'Portland', 'Pro'] },
  { id: 4, cells: [4, 'Noah Kim', 'Austin', 'Standard'] },
];

export const ORDER_COLUMNS = ['order_id', 'customer_id', 'order_date', 'status', 'total_amount'];
export const ORDER_ROWS: TableRow[] = [
  { id: 101, cells: [101, 1, '2026-01-10', 'paid', 160] },
  { id: 102, cells: [102, 1, '2026-02-14', 'paid', 75] },
  { id: 103, cells: [103, 2, '2026-02-19', 'paid', 120] },
  { id: 104, cells: [104, 3, '2026-03-02', 'pending', 90] },
  { id: 106, cells: [106, null, '2026-03-15', 'guest', 30] },
];

export const EMPLOYEE_COLUMNS = ['emp_id', 'emp_name', 'role_title', 'department', 'salary', 'manager_id'];
export const EMPLOYEE_ROWS: TableRow[] = [
  { id: 1, cells: [1, 'Elena Vance', 'CEO', 'Exec', 190000, null] },
  { id: 2, cells: [2, 'Marcus Chen', 'VP Eng', 'Eng', 155000, 1] },
  { id: 3, cells: [3, 'Priya Nair', 'VP Product', 'Product', 150000, 1] },
  { id: 4, cells: [4, 'Samira Al-Mansoor', 'Staff Eng', 'Eng', 135000, 2] },
  { id: 5, cells: [5, 'Diego Torres', 'Backend Eng', 'Eng', 115000, 2] },
];

export const ACCOUNT_COLUMNS = ['account_id', 'owner_name', 'balance'];
export const ACCOUNT_ROWS: TableRow[] = [
  { id: 1, cells: [1, 'Trail Treasury', 1000] },
  { id: 2, cells: [2, 'Supplier GearCo', 250] },
];

export const SALES_COLUMNS = ['month', 'gear_group', 'revenue'];
export const SALES_ROWS: TableRow[] = [
  { id: 's1', cells: ['2026-01', 'Camp Gear', 1200] },
  { id: 's2', cells: ['2026-02', 'Camp Gear', 1550] },
  { id: 's3', cells: ['2026-03', 'Camp Gear', 1900] },
  { id: 's4', cells: ['2026-01', 'Night Gear', 640] },
  { id: 's5', cells: ['2026-02', 'Night Gear', 720] },
  { id: 's6', cells: ['2026-03', 'Night Gear', 980] },
];

export const MEMBER_COLUMNS = ['record_id', 'display_name', 'home_city', 'reward_points', 'tier'];
export const MEMBER_ROWS: TableRow[] = [
  { id: 1, cells: [1, 'Ada', 'Seattle', 120, 'Gold'] },
  { id: 2, cells: [2, 'Bryn', 'Denver', null, 'Free'] },
  { id: 3, cells: [3, 'Cora', 'Portland', 0, 'Starter'] },
  { id: 4, cells: [4, 'Drew', 'Austin', null, 'Free'] },
  { id: 5, cells: [5, 'Eden', 'Boulder', 45, 'Silver'] },
];

export function markRows(
  rows: TableRow[],
  pickedIds: (string | number)[],
  dimOthers = true
): TableRow[] {
  return rows.map((r) => ({
    ...r,
    state: pickedIds.includes(r.id) ? 'picked' : dimOthers ? 'dimmed' : 'normal',
  }));
}

export function gearTable(
  rows: TableRow[] = GEAR_ROWS,
  opts: Partial<TableData> = {}
): TableData {
  return {
    name: 'gear_catalog',
    columns: GEAR_COLUMNS,
    rows,
    pkCol: 'record_id',
    ...opts,
  };
}

export function basketTable(
  rows: TableRow[] = BASKET_ROWS,
  opts: Partial<TableData> = {}
): TableData {
  return {
    name: 'basket_lines',
    columns: BASKET_COLUMNS,
    rows,
    pkCol: 'record_id',
    ...opts,
  };
}

export function customersTable(
  rows: TableRow[] = CUSTOMER_ROWS,
  opts: Partial<TableData> = {}
): TableData {
  return {
    name: 'customers',
    columns: CUSTOMER_COLUMNS,
    rows,
    pkCol: 'customer_id',
    ...opts,
  };
}

export function ordersTable(
  rows: TableRow[] = ORDER_ROWS,
  opts: Partial<TableData> = {}
): TableData {
  return {
    name: 'orders',
    columns: ORDER_COLUMNS,
    rows,
    pkCol: 'order_id',
    fkCol: 'customer_id',
    ...opts,
  };
}

export function membersTable(
  rows: TableRow[] = MEMBER_ROWS,
  opts: Partial<TableData> = {}
): TableData {
  return {
    name: 'members',
    columns: MEMBER_COLUMNS,
    rows,
    pkCol: 'record_id',
    ...opts,
  };
}
