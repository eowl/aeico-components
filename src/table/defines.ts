import type { Tags } from 'aeico';

export type TableColumnAlign = 'left' | 'center' | 'right';

export type SortOrder = 'asc' | 'desc' | '';

export interface TableColumn {
  key: string;
  label?: string;
  sortable?: boolean;
  align?: TableColumnAlign;
  width?: string;
  render?: (value: unknown, row: Record<string, unknown>, tags: Tags) => void;
}

export interface TableSortDetail {
  field: string;
  order: SortOrder;
}

export interface TablePageDetail {
  page: number;
  pageSize: number | null;
}

export interface TableSearchDetail {
  query: string;
}

export type TableSearchFn = (query: string, row: Record<string, unknown>) => boolean;
