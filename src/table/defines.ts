export type TableColumnAlign = 'left' | 'center' | 'right';

export type SortOrder = 'asc' | 'desc' | '';

export interface TableColumn {
  key: string;
  label?: string;
  sortable?: boolean;
  align?: TableColumnAlign;
  width?: string;
}

export interface TableSortDetail {
  field: string;
  order: SortOrder;
}

export interface TablePageDetail {
  page: number;
  pageSize: number | null;
}
