import { html, prop, tags } from 'aeico';
import type { InferProps } from 'aeico';
import AeicoComponent from '../aeico-component';
import styleVariables from '../styles/variables.css';
import sizeCSS from '../styles/size.css';
import tableStyle from '../styles/components/table.css';
import type { TableColumn, SortOrder, TableColumnAlign, TableSearchFn } from './defines';
import { getInternalName } from '../utils/icon';
import '../icon/icon';
import '../pagination';
import '../button';
import '../card';
import '../dialog';
import '../text-input';
import './table-head';
import './table-body';
import './table-row';
import './table-head-cell';
import './table-cell';

type TableData = Record<string, unknown>;

interface NormalizedRow {
  data: TableData | null;
  cells: (HTMLElement | null)[];
}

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
 * @prop {TableColumn[]} columns - Column definitions. Required with rows for headers and sorting.
 * @prop {Record<string, unknown>[]} rows - Row data. When set, rows are rendered from this array.
 * @prop {string} sortField - Current sort field key.
 * @prop {'asc'|'desc'|''} sortOrder - Current sort direction. Empty string means unsorted.
 * @prop {boolean} bordered - When true (default) the table is wrapped in an ae-card.
 * @prop {Function} searchFn - Custom match callback `(query, row) => boolean`.
 * Defaults to a case-insensitive fuzzy match over all row fields. Set via JS property.
 *
 * @method expand - Opens a near-fullscreen dialog with its own pagination bar (page-size
 * picker, default 25 rows per page) over the full sorted dataset. Renders lazily on
 * first call and returns a promise that resolves once open. Typical usage: an action
 * button in the `header-end` slot that calls `expand()`.
 *
 * @event {CustomEvent<TableSortDetail>} sort-change - Fired when the sort field or order changes.
 * @event {CustomEvent<TablePageDetail>} page-change - Fired when the page or page size changes
 * (`pageSize` is null for "all"). The table keeps pagination state internally; listen to
 * this event to refetch data in server-side scenarios (set `total` on the slotted
 * pagination so the page count is computed from the full dataset).
 * @event {CustomEvent<TableSearchDetail>} search-change - Fired after the debounced search
 * query changes. Listen to refetch data in server-side scenarios.
 * @event {CustomEvent} expand - Fired when the expand dialog opens.
 *
 * @slot - Native table markup (used when data is not set).
 * @slot pagination - Pagination element (e.g. an ae-pagination). Its `total`/`pageSize`
 * drive the table's data slicing; its `change` and `page-size-change` events update the
 * internal page state, and a `page-change` event is emitted.
 * @slot header-start - Content projected into the left section of the wrapped ae-card
 * header, after the label text (e.g. a toolbar or subtitle). Requires `bordered`.
 * @slot search - Search input (e.g. an ae-text-input). The table listens to its `change`
 * and `input` events, applies the query client-side (debounced 300ms, resets the page
 * to 1) and shares the filtered result with the expand dialog. In data mode matching
 * uses `searchFn` or a default fuzzy match over row fields; in sub-element mode it
 * matches against the text content of the row cells (`searchFn` is not supported).
 * Placeholder and other UI details stay under the user's control, so i18n is not the
 * table's concern. Requires `bordered`.
 * @slot header-end - Content projected into the right section of the wrapped ae-card
 * header, next to the expand button (e.g. download/copy action buttons). Requires `bordered`.
 * Cloned into the expand dialog header as well.
 * @slot footer-start - Content projected into the left section of the wrapped ae-card footer. Requires `bordered`.
 * @slot footer-end - Content projected into the right section of the wrapped ae-card footer. Requires `bordered`.
 *
 * @csspart card - The wrapping ae-card element (when bordered).
 * @csspart table-wrap - The scrollable wrapper of the table.
 * @csspart table - The rendered table element (data mode).
 * @csspart header-cell - A header cell.
 * @csspart cell - A body cell.
 * @csspart sort-btn - A sortable header button.
 * @csspart footer - The pagination footer bar (rendered when the pagination slot has content).
 * @csspart label - The table title text rendered in the card header (when label is set).
 * @csspart dialog - The expand dialog element (rendered lazily after expand() is first called).
 *
 * @example Client-side pagination:
 * ```html
 * <ae-table bordered
 *   .columns="${[{ key: 'name', label: 'Name', sortable: true }, { key: 'age', label: 'Age' }]}"
 *   .rows="${[{ name: 'Alice', age: 30 }]}">
 *   <ae-pagination slot="pagination" total="30" page-size="10"></ae-pagination>
 * </ae-table>
 * ```
 *
 * @example Server-side pagination:
 * ```html
 * <ae-table .columns="${columns}" .rows="${pageRows}">
 *   <ae-pagination slot="pagination" mode="input" total="200"></ae-pagination>
 * </ae-table>
 * ```
 */
class Table extends AeicoComponent {
  protected static styles = [styleVariables, sizeCSS, tableStyle];

  @prop({ type: Array })
  accessor columns: TableColumn[] = [];

  @prop({ type: Array })
  accessor rows: TableData[] = [];

  @prop({ type: String })
  accessor label: string = '';

  @prop({ type: String })
  accessor sortField: string = '';

  @prop({ type: String })
  accessor sortOrder: SortOrder = '';

  @prop({ type: Boolean })
  accessor bordered: boolean = true;

  @prop({ type: Object })
  accessor searchFn: TableSearchFn | undefined;

  private _page = 1;
  private _pageSize: number | null = 10;
  private _searchQuery = '';
  private _searchTimer: ReturnType<typeof setTimeout> | null = null;
  private _hasSlotSearch = false;
  private _hasSlotPagination = false;
  private _slotObserver: MutationObserver | null = null;
  private _hasSubElements = false;
  private _subColumns: TableColumn[] = [];
  private _subRows: NormalizedRow[] = [];

  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('change', this._onSlottedPaginationEvent);
    this.addEventListener('page-size-change', this._onSlottedPaginationEvent);
    this.addEventListener('change', this._onSlottedSearchEvent);
    this.addEventListener('input', this._onSlottedSearchEvent);
    this.addEventListener('clear', this._onSlottedSearchEvent);
    this._slotObserver = new MutationObserver(() => this._refreshLightDom());
    this._slotObserver.observe(this, { childList: true });
    this._refreshLightDom();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('change', this._onSlottedPaginationEvent);
    this.removeEventListener('page-size-change', this._onSlottedPaginationEvent);
    this.removeEventListener('change', this._onSlottedSearchEvent);
    this.removeEventListener('input', this._onSlottedSearchEvent);
    this.removeEventListener('clear', this._onSlottedSearchEvent);
    this._slotObserver?.disconnect();
    this._slotObserver = null;
    if (this._searchTimer) {
      clearTimeout(this._searchTimer);
      this._searchTimer = null;
    }
  }

  private get _filteredRows(): TableData[] {
    const query = this._searchQuery.trim();
    if (!this._hasSlotSearch || !query) return this.rows;
    if (this.searchFn) return this.rows.filter((row) => this.searchFn!(query, row));
    const lower = query.toLowerCase();

    return this.rows.filter((row) =>
      Object.values(row).some((v) => toText(v).toLowerCase().includes(lower)),
    );
  }

  private _refreshLightDom(): void {
    const el = this.querySelector(':scope > [slot="pagination"]');
    const pagChanged = (el != null) !== this._hasSlotPagination;
    if (pagChanged) this._hasSlotPagination = el != null;

    const searchEl = this.querySelector(':scope > [slot="search"]');
    const searchChanged = (searchEl != null) !== this._hasSlotSearch;
    if (searchChanged) this._hasSlotSearch = searchEl != null;

    const subChanged = this._collectSubElements();
    if (pagChanged || searchChanged || subChanged) this.update();
  }

  private _collectSubElements(): boolean {
    const head = this.querySelector(':scope > ae-table-head');
    const body = this.querySelector(':scope > ae-table-body');
    const hasSubElements = !!(head && body);
    if (hasSubElements !== this._hasSubElements) {
      this._hasSubElements = hasSubElements;
    }
    if (hasSubElements) {
      this._subColumns = this._collectSubColumns();
      this._subRows = this._collectSubRows();

      return true;
    }

    return false;
  }

  private _collectSubColumns(): TableColumn[] {
    const head = this.querySelector(':scope > ae-table-head');
    if (!head) return [];
    const columns: TableColumn[] = [];
    for (const cell of head.querySelectorAll(':scope > ae-table-head-cell')) {
      const key = cell.getAttribute('column') ?? '';
      columns.push({
        key,
        label: cell.textContent?.trim() || key,
        sortable: cell.hasAttribute('sortable'),
        align: (cell.getAttribute('align') as TableColumnAlign) || undefined,
        width: cell.getAttribute('width') || undefined,
      });
    }

    return columns;
  }

  private _collectSubRows(): NormalizedRow[] {
    const body = this.querySelector(':scope > ae-table-body');
    if (!body) return [];
    const rows: NormalizedRow[] = [];
    for (const row of body.querySelectorAll(':scope > ae-table-row')) {
      rows.push({
        data: null,
        cells: [...row.querySelectorAll<HTMLElement>(':scope > ae-table-cell')],
      });
    }

    return rows;
  }

  private get _filteredSubRows(): NormalizedRow[] {
    const query = this._searchQuery.trim().toLowerCase();
    if (!this._hasSlotSearch || !query) return this._subRows;

    return this._subRows.filter((row) =>
      row.cells.some((cell) => (cell?.textContent ?? '').toLowerCase().includes(query)),
    );
  }

  private get _rowCount(): number {
    if (this._hasSubElements) return this._filteredSubRows.length;

    return this._filteredRows.length;
  }

  private get _pageCount(): number {
    if (this._pageSize === null) return 1;
    const ps = this._pageSize > 0 ? this._pageSize : 10;

    return Math.max(1, Math.ceil(this._rowCount / ps));
  }

  private get _sortedData(): TableData[] {
    const rows = this._filteredRows;
    const { sortField, sortOrder } = this;
    if (!sortField || !sortOrder || !rows.length) return rows;
    const sorted = [...rows].sort((a, b) => {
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

  private get _effectiveColumns(): TableColumn[] {
    if (this._hasSubElements) return this._subColumns;

    return this.columns;
  }

  private get _normalizedRows(): NormalizedRow[] {
    if (this._hasSubElements) {
      const { sortField, sortOrder } = this;
      const rows = this._filteredSubRows;
      if (!sortField || !sortOrder || !rows.length) return rows;
      const colIndex = this._effectiveColumns.findIndex((c) => c.key === sortField);
      if (colIndex < 0) return rows;
      const sorted = [...rows].sort((a, b) => {
        const av = a.cells[colIndex]?.textContent ?? '';
        const bv = b.cells[colIndex]?.textContent ?? '';
        const an = Number(av);
        const bn = Number(bv);
        if (!isNaN(an) && !isNaN(bn)) return an - bn;

        return av.localeCompare(bv);
      });

      return sortOrder === 'desc' ? sorted.reverse() : sorted;
    }

    const { sortField, sortOrder } = this;
    const rows = this._filteredRows;
    if (!sortField || !sortOrder || !rows.length) {
      return rows.map((row) => ({ data: row, cells: [] as (HTMLElement | null)[] }));
    }
    const sorted = [...rows].sort((a, b) => {
      const av = a[sortField];
      const bv = b[sortField];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') return av - bv;

      return toText(av).localeCompare(toText(bv));
    });
    const ordered = sortOrder === 'desc' ? sorted.reverse() : sorted;

    return ordered.map((row) => ({ data: row, cells: [] as (HTMLElement | null)[] }));
  }

  private get _visibleRows(): NormalizedRow[] {
    const rows = this._normalizedRows;
    if (!this._hasSlotPagination) return rows;
    const ps = this._pageSize;
    if (ps === null) return rows;
    const effective = ps > 0 ? ps : 10;
    const page = Math.max(1, Math.min(this._page || 1, this._pageCount));

    return rows.slice((page - 1) * effective, page * effective);
  }

  private _pagedSliceRows(
    rows: NormalizedRow[],
    page: number,
    size: number | null,
  ): NormalizedRow[] {
    if (size === null) return rows;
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
    this.update();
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

  private _onSlottedSearchEvent = (e: Event): void => {
    const target = (e.composedPath()[0] ?? e.target) as HTMLElement;
    if (target.getAttribute?.('slot') !== 'search') return;
    if (this._searchTimer) clearTimeout(this._searchTimer);
    this._searchTimer = setTimeout(
      () => {
        this._searchTimer = null;
        const raw =
          e.type === 'clear'
            ? ''
            : String(
                (e as CustomEvent<{ value?: string }>).detail?.value ??
                  (target as unknown as { value?: string }).value ??
                  '',
              );
        const query = raw.trim();
        if (query === this._searchQuery) return;
        this._searchQuery = query;
        this._page = 1;
        this.update();
        this.emit('search-change', { detail: { query } });
      },
      e.type === 'input' ? 300 : 0,
    );
  };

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

    const pag = assigned[0] as unknown as { total?: number; pageSize?: number };
    const ps = typeof pag.pageSize === 'number' && pag.pageSize > 0 ? pag.pageSize : null;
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
            'aria-sort': isActive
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
      th({
        key: `th-${column.key}`,
        part: 'header-cell',
        className: alignClass,
        textContent: column.label ?? column.key,
      });
    }
  }

  private _renderBodyCell(
    row: NormalizedRow,
    column: TableColumn,
    colIndex: number,
    rowIndex: number,
  ): void {
    tags.td(
      {
        key: `td-${colIndex}-${rowIndex}`,
        part: 'cell',
        className: column.align ? `align-${column.align}` : undefined,
      },
      () => {
        if (this._hasSubElements) {
          const cellNode = row.cells[colIndex];
          if (cellNode) {
            tags.node(cellNode.cloneNode(true));
          }

          return;
        }
        const value = row.data?.[column.key];
        if (column.render && row.data) {
          column.render(value, row.data, tags);

          return;
        }
        tags.span({ textContent: toText(value) });
      },
    );
  }

  private _renderExpandCell(
    row: NormalizedRow,
    column: TableColumn,
    colIndex: number,
    rowIndex: number,
  ): void {
    tags.td(
      {
        key: `td-${colIndex}-${rowIndex}`,
        part: 'cell',
        className: column.align ? `align-${column.align}` : undefined,
      },
      () => {
        if (this._hasSubElements) {
          const cellNode = row.cells[colIndex];
          if (cellNode) {
            for (const child of [...cellNode.childNodes]) {
              tags.node(child.cloneNode(true));
            }
          }
          return;
        }
        const value = row.data?.[column.key];
        if (column.render && row.data) {
          column.render(value, row.data, tags);
          return;
        }
        tags.span({ textContent: toText(value) });
      },
    );
  }

  private _renderDataTable(): void {
    const { table, thead, tbody, tr } = tags;
    const columns = this._effectiveColumns;
    const rows = this._visibleRows;
    table({ key: 'table', part: 'table' }, () => {
      thead({ key: 'head' }, () => {
        tr({ key: 'head-row' }, () => {
          for (const column of columns) this._renderHeaderCell(column);
        });
      });
      tbody({ key: 'body' }, () => {
        for (const [i, row] of rows.entries()) {
          tr({ key: `row-${i}` }, () => {
            for (const [j, column] of columns.entries()) {
              this._renderBodyCell(row, column, j, i);
            }
          });
        }
      });
    });
  }

  private _renderPagination(hasData: boolean): void {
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
  private static _DIALOG_OWN_PAGINATION_ATTRS = new Set(['slot', 'page', 'total', 'page-size']);
  private _dialogRendered = false;

  /**
   * Opens the expand dialog showing the full sorted dataset with its own
   * pagination bar. The dialog renders lazily on first call; the returned
   * promise resolves once it is open. Typically invoked from a user action
   * button placed in the `header-end` slot:
   *
   * ```html
   * <ae-table id="t" bordered label="Users">
   *   <ae-button slot="header-end" variant="plain"
   *     @click="${() => document.getElementById('t').expand()}">
   *     <ae-icon name="maximize"></ae-icon>
   *   </ae-button>
   * </ae-table>
   * ```
   */
  expand(): Promise<void> {
    if (!this._dialogRendered) {
      this._dialogRendered = true;
      this.update();
    }

    return new Promise((resolve) => {
      const tryOpen = (): void => {
        const dialog = this._dialogEl;
        if (!dialog) {
          queueMicrotask(tryOpen);
          return;
        }
        dialog.open();
        if (dialog.isOpen()) {
          this.emit('expand', { detail: { target: this } });
          return resolve();
        }
        requestAnimationFrame(tryOpen);
      };
      queueMicrotask(tryOpen);
    });
  }

  private _renderHeaderSlotClones(slotName: string): void {
    for (const el of this.querySelectorAll(`:scope > [slot="${slotName}"]`)) {
      const clone = el.cloneNode(true) as HTMLElement;
      for (const btn of clone.querySelectorAll<HTMLElement>('[onclick*="expand("]')) {
        btn.remove();
      }
      if (clone instanceof HTMLElement && clone.matches('[onclick*="expand("]')) {
        continue;
      }
      tags.node(clone);
    }
  }

  private _dialogSearchClones: (HTMLElement & { _aeSearchSource?: Element })[] = [];

  private _renderExpandSearchClones(): void {
    const { div } = tags;
    const sources = [...this.querySelectorAll(':scope > [slot="search"]')];

    this._dialogSearchClones = this._dialogSearchClones.filter(
      (clone): clone is HTMLElement & { _aeSearchSource?: Element } =>
        clone._aeSearchSource != null && sources.includes(clone._aeSearchSource),
    );
    for (const el of sources) {
      let clone = this._dialogSearchClones.find((c) => c._aeSearchSource === el);
      if (!clone) {
        clone = el.cloneNode(true) as HTMLElement & { _aeSearchSource?: Element };
        clone._aeSearchSource = el;
        this._dialogSearchClones.push(clone);
      }
      const value = this._searchQuery;
      (clone as unknown as { value?: string }).value = value;
      const node = clone;
      div({ className: 'header-search' }, () => {
        tags.node(node);
      });
    }
  }

  private _renderExpandHeader(): void {
    const hasHeaderContent =
      this.label !== '' ||
      !!this.querySelector(
        ':scope > [slot="search"], :scope > [slot="header-start"], :scope > [slot="header-end"]',
      );
    if (!hasHeaderContent) return;
    const { div } = tags;
    div({ key: 'expand-header', part: 'dialog-header', className: 'dialog-header' }, () => {
      if (this.label !== '') {
        tags.span({
          key: 'expand-label',
          part: 'label',
          className: 'header-label',
          textContent: this.label,
        });
      }
      this._renderHeaderSlotClones('header-start');
      div({ key: 'expand-actions', className: 'dialog-actions' }, () => {
        this._renderExpandSearchClones();
        this._renderHeaderSlotClones('header-end');
      });
    });
  }

  private _renderExpandDialog(): void {
    if (this._dialogRendered !== true) return;
    const { aeDialog, div, table, thead, tbody, tr } = tags;
    this._dialogEl = aeDialog(
      {
        key: 'expand-dialog',
        part: 'dialog',
        width: '94vw',
        height: '94vh',
        'body-layout': 'flex-column',
      },
      () => {
        this._renderExpandHeader();
        div(
          { key: 'expand-wrap', part: 'table-wrap', className: 'table-wrap dialog-table-wrap' },
          () => {
            table({ key: 'expand-table', part: 'table' }, () => {
              thead({ key: 'head' }, () => {
                tr({ key: 'head-row' }, () => {
                  for (const column of this._effectiveColumns) this._renderHeaderCell(column);
                });
              });
              tbody({ key: 'body' }, () => {
                const columns = this._effectiveColumns;
                const rows = this._hasSubElements
                  ? this._normalizedRows
                  : this._pagedSliceRows(
                      this._normalizedRows,
                      this._dialogPage,
                      this._dialogPageSize,
                    );
                for (const [i, row] of rows.entries()) {
                  tr({ key: `row-${i}` }, () => {
                    for (const [j, column] of columns.entries()) {
                      this._renderExpandCell(row, column, j, i);
                    }
                  });
                }
              });
            });
          },
        );

        if (this._hasSlotPagination && !this._hasSubElements) {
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
                this._dialogPageSize = (
                  e as CustomEvent<{ pageSize: number | null }>
                ).detail.pageSize;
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
                this._dialogPageSize =
                  v != null && v !== 'all' && !isNaN(Number(v)) ? Number(v) : null;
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
    const hasData = this.rows.length > 0 || this._hasSubElements;
    const hasSearchSlot = !!this.querySelector(':scope > [slot="search"]');
    const hasHeaderContent =
      hasSearchSlot ||
      this.label !== '' ||
      !!this.querySelector(':scope > [slot="header-start"], :scope > [slot="header-end"]');

    return html(({ div, slot, span }) => {
      if (this.bordered) {
        tags.aeCard({ key: 'card', part: 'card', variant: 'outlined' }, () => {
          if (hasSearchSlot) {
            slot({ key: 'search-slot', name: 'search', slot: 'header-end' });
          }
          if (hasHeaderContent) {
            span({
              key: 'label',
              slot: 'header-start',
              part: 'label',
              className: 'header-label',
              textContent: this.label,
            });
            slot({ key: 'user-header-start', name: 'header-start', slot: 'header-start' });
            slot({ key: 'user-header-end', name: 'header-end', slot: 'header-end' });
          } else {
            slot({ name: 'header-start', slot: 'header-start' });
            slot({ name: 'header-end', slot: 'header-end' });
          }
          div({ part: 'table-wrap', className: 'table-wrap' }, () => {
            if (hasData) {
              this._renderDataTable();
            } else {
              slot({ key: 'table-slot' });
            }
          });
          this._renderPagination(hasData);
          slot({ name: 'footer-start', slot: 'footer-start' });
          slot({ name: 'footer-end', slot: 'footer-end' });
        });
        this._renderExpandDialog();
      } else {
        div({ part: 'table-wrap', className: 'table-wrap' }, () => {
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
