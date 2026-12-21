import { html, prop, tags } from 'aeico';
import type { InferProps } from 'aeico';
import AeicoComponent from '../aeico-component';
import styleVariables from '../styles/variables.css';
import sizeCSS from '../styles/size.css';
import tableStyle from '../styles/components/table.css';
import type { TableColumn, SortOrder } from './defines';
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
 * Table component with client-side sorting and slot-based pagination.
 * Supports two rendering modes: data-driven (data + columns props) and native markup
 * (default slot with plain table/tr/td elements).
 *
 * Pagination is provided by the user through the `pagination` slot (typically an
 * ae-pagination). The table adopts the slotted pagination's `total` and `pageSize`,
 * slices the sorted data accordingly, and keeps its page state internally. Without
 * slot content no pagination footer renders and all rows are shown.
 *
 * @prop {TableColumn[]} columns - Column definitions. Required with data for headers and sorting.
 * @prop {Record<string, unknown>[]} data - Row data. When set, rows are rendered from this array.
 * @prop {string} sortField - Current sort field key.
 * @prop {'asc'|'desc'|''} sortOrder - Current sort direction. Empty string means unsorted.
 * @prop {boolean} bordered - When true (default) the table is wrapped in an ae-card.
 * @prop {boolean} expandable - Shows a maximize button in the card header (bordered mode)
 * that opens a near-fullscreen dialog with its own pagination bar (page-size picker,
 * default 25 rows per page) over the full sorted dataset, so it always shows more
 * data than the embedded paginated table.
 *
 * @event {CustomEvent<TableSortDetail>} sort-change - Fired when the sort field or order changes.
 * @event {CustomEvent<TablePageDetail>} page-change - Fired when the page or page size changes
 * (`pageSize` is null for "all"). The table keeps pagination state internally; listen to
 * this event to refetch data in server-side scenarios (set `total` on the slotted
 * pagination so the page count is computed from the full dataset).
 * @event {CustomEvent} expand - Fired when the expand dialog opens.
 *
 * @slot - Native table markup (used when data is not set).
 * @slot pagination - Pagination element (e.g. an ae-pagination). Its `total`/`pageSize`
 * drive the table's data slicing; its `change` and `page-size-change` events update the
 * internal page state, and a `page-change` event is emitted.
 * @slot header - Content projected into the wrapped ae-card header (e.g. a toolbar). Rendered after the label text.
 * @slot footer - Content projected into the wrapped ae-card footer.
 *
 * @csspart card - The wrapping ae-card element (when bordered).
 * @csspart table - The rendered table element (data mode).
 * @csspart header-cell - A header cell.
 * @csspart cell - A body cell.
 * @csspart sort-btn - A sortable header button.
 * @csspart footer - The pagination footer bar (rendered when the pagination slot has content).
 * @csspart label - The table title text rendered in the card header (when label is set).
 * @csspart expand-btn - The maximize button in the card header (when expandable).
 * @csspart dialog - The expand dialog element (when expandable).
 *
 * @example Client-side pagination:
 * ```html
 * <ae-table bordered
 *   .columns="${[{ key: 'name', label: 'Name', sortable: true }, { key: 'age', label: 'Age' }]}"
 *   .data="${[{ name: 'Alice', age: 30 }]}">
 *   <ae-pagination slot="pagination" total="30" page-size="10"></ae-pagination>
 * </ae-table>
 * ```
 *
 * @example Server-side pagination:
 * ```html
 * <ae-table .columns="${columns}" .data="${pageRows}">
 *   <ae-pagination slot="pagination" mode="input" total="200"></ae-pagination>
 * </ae-table>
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

  @prop({ type: Boolean })
  accessor bordered: boolean = true;

  // Pagination state is internal; exposed via the page-change event. The slotted
  // pagination element's total/pageSize drive the data slicing.
  private _page = 1;
  private _pageSize: number | null = 10;
  private _slotTotal: number | undefined;
  private _hasSlotPagination = false;
  private _slotObserver: MutationObserver | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    // Slotted pagination (light DOM) bubbles its change events through the host.
    this.addEventListener('change', this._onSlottedPaginationEvent);
    this.addEventListener('page-size-change', this._onSlottedPaginationEvent);
    // Detect the pagination element directly in the light DOM. Children may be
    // parsed after connectedCallback, so watch for additions too.
    this._slotObserver = new MutationObserver(() => this._refreshSlotPagination());
    this._slotObserver.observe(this, { childList: true });
    this._refreshSlotPagination();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('change', this._onSlottedPaginationEvent);
    this.removeEventListener('page-size-change', this._onSlottedPaginationEvent);
    this._slotObserver?.disconnect();
    this._slotObserver = null;
  }

  private _refreshSlotPagination(): void {
    const el = this.querySelector(':scope > [slot="pagination"]');
    if ((el != null) !== this._hasSlotPagination) {
      this._hasSlotPagination = el != null;
      this.update();
    }
  }

  private get _rowCount(): number {
    if (this._slotTotal != null) return this._slotTotal;

    return this.data.length;
  }

  private get _pageCount(): number {
    if (this._pageSize === null) return 1;
    const ps = this._pageSize > 0 ? this._pageSize : 10;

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
    // Without a slotted pagination there is no paging: show all rows.
    if (!this._hasSlotPagination) return this._sortedData;
    const ps = this._pageSize;
    if (ps === null) return this._sortedData;
    const effective = ps > 0 ? ps : 10;
    const page = Math.max(1, Math.min(this._page || 1, this._pageCount));

    return this._sortedData.slice((page - 1) * effective, page * effective);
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

  private _setPage(page: number): void {
    this._page = page;
    this.update();
    this.emit('page-change', { detail: { page, pageSize: this._pageSize } });
  }

  private _setPageSize(size: number | null): void {
    if (size === this._pageSize) return;
    this._pageSize = size;
    this._page = 1;
    this.update();
    this.emit('page-change', { detail: { page: 1, pageSize: size } });
  }

  private _onSlottedPaginationEvent = (e: Event): void => {
    const target = e.target;
    if (!(target instanceof Element) || target.getAttribute('slot') !== 'pagination') return;
    if (e.type === 'page-size-change') {
      this._setPageSize((e as CustomEvent<{ pageSize: number | null }>).detail.pageSize);
    } else {
      this._setPage((e as CustomEvent<{ page: number }>).detail.page);
    }
  };

  private _onPaginationSlotChange = (e: Event): void => {
    const slotEl = e.target as HTMLSlotElement;
    const assigned = slotEl.assignedElements({ flatten: true });
    if (!assigned.length) return;
    // Adopt the slotted pagination's total and page size so the table slicing
    // matches the pagination UI without duplicating props on the table.
    const pag = assigned[0] as unknown as { total?: number; pageSize?: number };
    const total = typeof pag.total === 'number' ? pag.total : undefined;
    const ps = typeof pag.pageSize === 'number' && pag.pageSize > 0 ? pag.pageSize : null;
    if (total !== this._slotTotal) this._slotTotal = total;
    if (ps !== null && ps !== this._pageSize) {
      this._pageSize = ps;
      this._page = 1;
    }
    this.update();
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

  private _renderPagination(hasData: boolean): void {
    // Footer only renders when the user provided a pagination element (detected
    // from the light DOM, see _refreshSlotPagination); no built-in fallback.
    if (!hasData || !this._hasSlotPagination) return;
    const { div, slot } = tags;
    div({ key: 'footer', part: 'footer', className: 'table-footer' }, () => {
      slot({
        key: 'pagination-slot',
        name: 'pagination',
        '@slotchange': this._onPaginationSlotChange,
      });
    });
  }

  private _dialogEl: import('../dialog/dialog').default | null = null;
  private _dialogPaginationEl: HTMLElement | null = null;
  private _dialogPage = 1;
  private _dialogPageSize: number | null = 25;

  /** Attributes copied from the slotted pagination to the dialog pagination so
   * both bars look/behave the same. page/total/page-size are dialog-owned. */
  private static _DIALOG_OWN_PAGINATION_ATTRS = new Set(['slot', 'page', 'total', 'page-size']);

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
        'body-layout': 'flex-column',
      },
      () => {
        div({ key: 'expand-wrap', className: 'table-wrap dialog-table-wrap' }, () => {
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

        if (this._hasSlotPagination) {
          div({ key: 'expand-footer', className: 'table-footer with-rule' }, () => {
            const slotted = this.querySelector(':scope > [slot="pagination"]');
            const slottedPag = slotted as unknown as {
              summary?: boolean;
              requestedPageSize?: number | null;
            } | null;
            const dialogPagAttrs: Record<string, unknown> = {
              key: 'expand-pagination',
              part: 'pagination',
              page: this._dialogPage,
              total: this._sortedData.length,
              'page-size': this._dialogPageSize ?? this._sortedData.length,
              summary: slottedPag?.summary ?? false,
              '@change': (e: Event) => {
                if (e.target !== this._dialogPaginationEl) return;
                this._dialogPage = (e as CustomEvent<{ page: number }>).detail.page;
                this.update();
              },
              '@page-size-change': (e: Event) => {
                if (e.target !== this._dialogPaginationEl) return;
                this._dialogPageSize = (e as CustomEvent<{ pageSize: number | null }>).detail.pageSize;
                this._dialogPage = 1;
                this.update();
              },
            };
            if (slotted) {
              for (const attr of slotted.attributes) {
                if (!Table._DIALOG_OWN_PAGINATION_ATTRS.has(attr.name)) {
                  dialogPagAttrs[attr.name] = attr.value;
                }
              }
            }

            const requested = slottedPag?.requestedPageSize;
            if (typeof requested === 'number' && requested > 0) {
              this._dialogPageSize = requested;
              this._dialogPage = 1;
            }
            const hasPicker = !!slotted?.querySelector(':scope > [slot="page-size"]');
            this._dialogPaginationEl = tags.aePagination(dialogPagAttrs, () => {
              if (!hasPicker) return;
              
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
            });
          });
        }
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
          this._renderPagination(hasData);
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
        this._renderPagination(hasData);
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
