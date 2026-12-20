export type TableColumnAlign = 'left' | 'center' | 'right';

export type SortOrder = 'asc' | 'desc' | '';

export type PaginationMode = 'internal' | 'external' | 'none';

export interface TableColumn {
  /** Data field key for this column (used for sorting and cell value lookup). */
  key: string;
  /** Header label text. */
  label?: string;
  /** Whether the column is sortable. Default: false. */
  sortable?: boolean;
  /** Cell and header text alignment. */
  align?: TableColumnAlign;
  /** Column width (any CSS width value). */
  width?: string;
}

export interface TableSortDetail {
  field: string;
  order: SortOrder;
}

export interface TablePageDetail {
  page: number;
  pageSize: number;
}
