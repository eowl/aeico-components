import { html, prop, tags } from 'aeico';
import type { InferProps } from 'aeico';
import AeicoComponent from '../aeico-component';
import styleVariables from '../styles/variables.css';
import sizeCSS from '../styles/size.css';
import tableStyle from '../styles/components/table.css';
import type { TableColumn, SortOrder, PaginationMode } from './defines';
import { getInternalName } from '../utils/icon';
import '../icon/icon';
import '../pagination';
import '../card';
import '../dialog';

type TableData = Record<string, unknown>;

function toText(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return value.toString();
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  return JSON.stringify(value);
}

/**
 * Table component with built-in client-side sorting and pagination (via ae-pagination).
 * Supports two rendering modes: data-driven (data + columns props) and native markup
 * (default slot with plain table/tr/td elements).
 *
 * @prop {TableColumn[]} columns - Column definitions. Required with data for headers and sorting.
 * @prop {Record<string, unknown>[]} data - Row data. When set, rows are rendered from this array.
 * @prop {string} sortField - Current sort field key.
 * @prop {'asc'|'desc'|''} sortOrder - Current sort direction. Empty string means unsorted.
 * @prop {'internal'|'external'|'none'} paginationMode - `internal` slices data by pageSize;
 * `external` renders ae-pagination and forwards page-change only; `none` hides pagination. Default: `internal`.
 * @prop {number} page - Current page number (1-indexed). Default: 1.
 * @prop {number} pageSize - Number of rows per page. Default: 10.
 * @prop {number} total - Total item count in external mode. Overrides data length.
 * @prop {boolean} bordered - When true (default) the table is wrapped in an ae-card.
 * @prop {boolean} expandable - Shows a maximize button in the card header (bordered mode)
 * that opens a near-fullscreen dialog with its own pagination bar (page-size picker,
 * default 25 rows per page) over the full sorted dataset, so it always shows more
 * data than the embedded paginated table.
 *
 * @event {CustomEvent<TableSortDetail>} sort-change - Fired when the sort field or order changes.
 * @event {CustomEvent<TablePageDetail>} page-change - Fired when the page changes.
 * @event {CustomEvent} expand - Fired when the expand dialog opens.
 *
 * The embedded ae-pagination uses the `subtle` variant in `simple` mode
 * (icon-only navigation buttons).
 *
 * @slot - Native table markup (used when data is not set).
 * @slot header - Content projected into the wrapped ae-card header (e.g. a toolbar). Rendered after the label text.
 * @slot footer - Content projected into the wrapped ae-card footer.
 *
 * @csspart card - The wrapping ae-card element (when bordered).
 * @csspart table - The rendered table element (data mode).
 * @csspart header-cell - A header cell.
 * @csspart cell - A body cell.
 * @csspart sort-btn - A sortable header button.
 * @csspart footer - The pagination footer bar.
 * @csspart pagination - The embedded ae-pagination element.
 * @csspart label - The table title text rendered in the card header (when label is set).
 * @csspart expand-btn - The maximize button in the card header (when expandable).
 * @csspart dialog - The expand dialog element (when expandable).
 *
 * @example
 * ```html
 * <ae-table bordered
 *   .columns="${[{ key: 'name', label: 'Name', sortable: true }, { key: 'age', label: 'Age' }]}"
 *   .data="${[{ name: 'Alice', age: 30 }]}"
 *   pagination-mode="internal" page-size="10"></ae-table>
 * ```
 */
class Table extends AeicoComponent {
  protected static styles = [styleVariables, sizeCSS, tableStyle];

  @prop({ type: Array })
  accessor columns: TableColumn[] = [];

  @prop({ type: Array })
  accessor data: TableData[] = [];

  @prop({ type: String })
  accessor label: string = '';

  @prop({ type: Boolean })
  accessor expandable: boolean = false;

  @prop({ type: String })
  accessor sortField: string = '';

  @prop({ type: String })
  accessor sortOrder: SortOrder = '';

  @prop({ type: String })
  accessor paginationMode: PaginationMode = 'internal';

  @prop({ type: Number })
  accessor page: number = 1;

  @prop({ type: Number })
  accessor pageSize: number = 10;

  @prop({ type: Number })
  accessor total: number | undefined;

  @prop({ type: Boolean })
  accessor bordered: boolean = true;

  private get _rowCount(): number {
    if (this.total != null) return this.total;

    return this.data.length;
  }

  private get _pageCount(): number {
    const ps = this.pageSize > 0 ? this.pageSize : 10;

    return Math.max(1, Math.ceil(this._rowCount / ps));
  }

  private get _sortedData(): TableData[] {
    const { data, sortField, sortOrder } = this;
    if (!sortField || !sortOrder || !data.length) return data;
    const sorted = [...data].sort((a, b) => {
      const av = a[sortField];
      const bv = b[sortField];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') return av - bv;

      return toText(av).localeCompare(toText(bv));
    });
    
    return sortOrder === 'desc' ? sorted.reverse() : sorted;
  }

  private get _pagedData(): TableData[] {
    if (this.paginationMode !== 'internal') return this._sortedData;
    const ps = this.pageSize > 0 ? this.pageSize : 10;
    const page = Math.max(1, Math.min(this.page || 1, this._pageCount));

    return this._sortedData.slice((page - 1) * ps, page * ps);
  }

  private _pagedSlice(rows: TableData[], page: number, size: number): TableData[] {
    const ps = size > 0 ? size : rows.length;

    return rows.slice((page - 1) * ps, page * ps);
  }

  private _handleSortClick = (key: string): void => {
    let order: SortOrder;
    if (this.sortField !== key || this.sortOrder === '') {
      order = 'asc';
    } else if (this.sortOrder === 'asc') {
      order = 'desc';
    } else {
      order = '';
    }
    this.sortField = order === '' ? '' : key;
    this.sortOrder = order;
    this.emit('sort-change', { detail: { field: this.sortField, order } });
  };

  private _handlePaginationChange = (e: Event): void => {
    const page = (e as CustomEvent<{ page: number }>).detail.page;
    if (this.paginationMode === 'internal') {
      this.page = page;
    }
    this.emit('page-change', { detail: { page, pageSize: this.pageSize } });
  };

  private _renderSortIcon(column: TableColumn): void {
    const { aeIcon } = tags;
    const isActive = this.sortField === column.key && this.sortOrder !== '';
    const name =
      isActive && this.sortOrder === 'desc'
        ? getInternalName('chevron-down')
        : getInternalName('chevron-up');
    aeIcon({ name, className: isActive ? 'sorted' : undefined });
  }

  private _renderHeaderCell(column: TableColumn): void {
    const { th } = tags;
    const alignClass = column.align ? `align-${column.align}` : undefined;
    if (column.sortable) {
      const isActive = this.sortField === column.key && this.sortOrder !== '';
      th({ key: `th-${column.key}`, part: 'header-cell', className: alignClass }, () => {
        tags.button(
          {
            key: `sort-${column.key}`,
            part: 'sort-btn',
            className: 'sort-btn',
            'aria-sort':
              isActive
                ? this.sortOrder === 'asc'
                  ? 'ascending'
                  : 'descending'
                : undefined,
            '@click': () => this._handleSortClick(column.key),
          },
          () => {
            tags.span({ textContent: column.label ?? column.key });
            this._renderSortIcon(column);
          },
        );
      });
    } else {
      th(
        {
          key: `th-${column.key}`,
          part: 'header-cell',
          className: alignClass,
          textContent: column.label ?? column.key,
        },
      );
    }
  }

  private _renderBodyCell(row: TableData, column: TableColumn): void {
    const value = row[column.key];
    tags.td({
      key: `td-${column.key}`,
      part: 'cell',
      className: column.align ? `align-${column.align}` : undefined,
      textContent: toText(value),
    });
  }

  private _renderDataTable(): void {
    const { table, thead, tbody, tr } = tags;
    table({ key: 'table', part: 'table' }, () => {
      thead({ key: 'head' }, () => {
        tr({ key: 'head-row' }, () => {
          for (const column of this.columns) this._renderHeaderCell(column);
        });
      });
      tbody({ key: 'body' }, () => {
        for (const [i, row] of this._pagedData.entries()) {
          tr({ key: `row-${i}` }, () => {
            for (const column of this.columns) this._renderBodyCell(row, column);
          });
        }
      });
    });
  }

  private _renderPagination(): void {
    if (this.paginationMode === 'none') return;
    const className = this.data.length > 0 ? 'table-footer' : 'table-footer with-rule';
    tags.div({ key: 'footer', part: 'footer', className }, () => {
      tags.aePagination({
        key: 'pagination',
        part: 'pagination',
        page: Math.max(1, Math.min(this.page || 1, this._pageCount)),
        'page-size': this.pageSize,
        total: this._rowCount,
        variant: 'subtle',
        mode: 'simple',
        summary: true,
        'show-first-last': true,
        '@change': this._handlePaginationChange,
      });
    });
  }

  private _dialogEl: import('../dialog/dialog').default | null = null;
  private _dialogPaginationEl: HTMLElement | null = null;
  private _dialogPage = 1;
  private _dialogPageSize: number | null = 25;

  private _handleExpandClick = (): void => {
    const dialog = this._dialogEl;
    if (!dialog) return;
    dialog.open();
    this.emit('expand', { detail: { target: this } });
  };

  private _renderExpandButton(): void {
    if (!this.expandable) return;
    const { button, aeIcon } = tags;
    button(
      {
        key: 'expand-btn',
        part: 'expand-btn',
        className: 'expand-btn',
        'aria-label': 'Expand table',
        '@click': this._handleExpandClick,
      },
      () => {
        aeIcon({ name: getInternalName('maximize') });
      },
    );
  }

  private _renderExpandDialog(): void {
    if (!this.expandable) return;
    const { aeDialog, div, table, thead, tbody, tr } = tags;
    this._dialogEl = aeDialog(
      {
        key: 'expand-dialog',
        part: 'dialog',
        label: this.label || '',
        width: '94vw',
        height: '94vh',
      },
      () => {
        div({ key: 'expand-wrap', className: 'table-wrap', style: { maxHeight: '100%' } }, () => {
          table({ key: 'expand-table', part: 'table' }, () => {
            thead({ key: 'head' }, () => {
              tr({ key: 'head-row' }, () => {
                for (const column of this.columns) this._renderHeaderCell(column);
              });
            });
            tbody({ key: 'body' }, () => {
              const ps = this._dialogPageSize;
              const rows = ps === null ? this._sortedData : this._pagedSlice(this._sortedData, this._dialogPage, ps);
              for (const [i, row] of rows.entries()) {
                tr({ key: `row-${i}` }, () => {
                  for (const column of this.columns) this._renderBodyCell(row, column);
                });
              }
            });
          });
        });
        div({ key: 'expand-footer', className: 'table-footer with-rule' }, () => {
          this._dialogPaginationEl = tags.aePagination(
            {
              key: 'expand-pagination',
              part: 'pagination',
              page: this._dialogPage,
              total: this._sortedData.length,
              variant: 'subtle',
              mode: 'simple',
              summary: true,
              'show-first-last': true,
              '@change': (e: Event) => {
                if (e.target !== this._dialogPaginationEl) return;
                this._dialogPage = (e as CustomEvent<{ page: number }>).detail.page;
                this.update();
              },
            },
            () => {
              const select = document.createElement('ae-select');
              select.setAttribute('slot', 'page-size');
              select.setAttribute('value', String(this._dialogPageSize ?? 'all'));
              select.innerHTML =
                '<ae-select-option value="5">5</ae-select-option>' +
                '<ae-select-option value="10">10</ae-select-option>' +
                '<ae-select-option value="25">25</ae-select-option>' +
                '<ae-select-option value="50">50</ae-select-option>' +
                '<ae-select-option value="all">All</ae-select-option>';
              select.addEventListener('change', () => {
                const v = (select as unknown as { value?: string }).value;
                this._dialogPageSize = v != null && v !== 'all' && !isNaN(Number(v)) ? Number(v) : null;
                this._dialogPage = 1;
                this.update();
              });
              queueMicrotask(() => {
                this._dialogPaginationEl?.appendChild(select);
              });
            },
          );
        });
      },
    );
  }

  protected render() {
    const hasData = this.data.length > 0;
    const useHeaderBar = this.bordered && (this.label !== '' || this.expandable);

    return html(({ div, slot, span }) => {
      if (this.bordered) {
        tags.aeCard({ key: 'card', part: 'card', variant: 'outlined' }, () => {
          if (useHeaderBar) {
            div({ key: 'header-bar', slot: 'header', className: 'header-bar' }, () => {
              if (this.label) {
                span({
                  key: 'label',
                  part: 'label',
                  className: 'header-label',
                  textContent: this.label,
                });
              }
              slot({ name: 'header' });
              this._renderExpandButton();
            });
          } else {
            slot({ name: 'header', slot: 'header' });
          }
          div({ className: 'table-wrap' }, () => {
            if (hasData) {
              this._renderDataTable();
            } else {
              slot({ key: 'table-slot' });
            }
          });
          this._renderPagination();
          slot({ name: 'footer', slot: 'footer' });
        });
        this._renderExpandDialog();
      } else {
        div({ className: 'table-wrap' }, () => {
          if (hasData) {
            this._renderDataTable();
          } else {
            slot({ key: 'table-slot' });
          }
        });
        this._renderPagination();
      }
    });
  }
}

Table.define('table');

declare global {
  interface HTMLElementTagNameMap {
    'ae-table': Table;
  }
}

export default Table;
export type TableProps = InferProps<typeof Table>;
