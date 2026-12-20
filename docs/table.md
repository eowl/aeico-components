# Table

`Data`

Data table with built-in client-side sorting and pagination (powered by ae-pagination). Supports two rendering modes: data-driven (via `columns` and `data` props) or native markup (plain table/tr/td elements in the default slot). When `bordered` is set, the table is wrapped in an ae-card.

## Import

```js
import 'aeico-components/table';

// Full bundle
import 'aeico-components';
```

## Examples

### Basic data-driven table

```html
<ae-table bordered
  .columns="${[
    { key: 'name', label: 'Name' },
    { key: 'age', label: 'Age' },
  ]}"
  .data="${[
    { name: 'Alice', age: 25 },
    { name: 'Bob', age: 30 },
  ]}">
</ae-table>
```

### Sorting

Set `sortable` on a column to make its header clickable. Clicking toggles `asc` -> `desc` -> unsorted. Sorting is performed client-side.

```html
<ae-table
  .columns="${[{ key: 'name', label: 'Name', sortable: true }]}"
  .data="${[{ name: 'Alice' }, { name: 'Bob' }]}"
  sort-field="name"
  sort-order="asc">
</ae-table>
```

### `paginationMode` - internal (default)

With `data` set, the table slices rows by `pageSize` and renders an embedded ae-pagination.

```html
<ae-table
  pagination-mode="internal"
  page-size="10"
  .columns="${columns}"
  .data="${rows}">
</ae-table>
```

### `paginationMode` - external

The table renders rows as-is and forwards pagination interactions via `page-change`. The caller fetches and supplies the rows for the requested page (set `total` so page count is computed from the full dataset).

```html
<ae-table
  pagination-mode="external"
  page-size="10"
  total="200"
  .columns="${columns}"
  .data="${pageRows}">
</ae-table>

<script type="module">
  import 'aeico-components/table';
  document.querySelector('ae-table').addEventListener('page-change', async (e) => {
    const { page, pageSize } = e.detail;
    // fetch rows for page and update the data prop...
  });
</script>
```

### `paginationMode` - none

```html
<ae-table pagination-mode="none" .columns="${columns}" .data="${rows}"></ae-table>
```

### Native markup mode

When `data` is not set, the default slot can hold plain table markup. Only styling and (external) pagination apply in this mode; built-in sorting is not available.

```html
<ae-table bordered pagination-mode="none">
  <table>
    <thead><tr><th>Name</th></tr></thead>
    <tbody><tr><td>Alice</td></tr></tbody>
  </table>
</ae-table>
```

### `expandable` - maximize button opening a full-data dialog

Adds a maximize button to the right side of the card header (bordered mode). Clicking it opens a large dialog (94vw x 94vh) with its own pagination bar (page-size picker: 5/10/25/50/All, default 25) over the **full sorted dataset**, so it always shows more data than the embedded table. Fires an `expand` event when opened.

```html
<ae-table bordered expandable label="Users" ...></ae-table>
```

### `label` - table title in the card header

Renders the text in the wrapped card's header. The header (and its content) only renders when `label` is set or the `header` slot has content; otherwise no header row appears.

```html
<ae-table bordered label="Users" ...></ae-table>
```

### `bordered` - card wrapping

By default the table is wrapped in an ae-card. Set `bordered="false"` to render the bare table. The card's `header` and `footer` slots are re-exposed for toolbars and captions.

```html
<ae-table bordered>
  <div slot="header">Users (12)</div>
  <!-- table content -->
  <div slot="footer">Updated just now</div>
</ae-table>
```

## Properties

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `columns` | `TableColumn[]` | `[]` | Column definitions. `TableColumn` = `{ key, label?, sortable?, align?, width? }`. |
| `data` | `Record<string, unknown>[]` | `[]` | Row data. When non-empty, rows render from this array. |
| `sortField` | `string` | `''` | Current sort field key. |
| `sortOrder` | `'asc' \| 'desc' \| ''` | `''` | Current sort direction. |
| `paginationMode` | `'internal' \| 'external' \| 'none'` | `'internal'` | `internal` slices `data` by `pageSize`; `external` forwards pagination only; `none` hides pagination. |
| `page` | `number` | `1` | Current page number (1-indexed). |
| `pageSize` | `number` | `10` | Rows per page (internal mode). |
| `total` | `number` | - | Total item count (external mode). Falls back to `data.length`. |
| `bordered` | `boolean` | `false` | Wraps the table in an ae-card. |
| `expandable` | `boolean` | `false` | Shows a maximize button in the card header that opens a dialog with the full dataset (no pagination). |
| `label` | `string` | - | Table title text rendered in the card header. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | - | Size variant. |

## Slots

| Name | Description |
|------|-------------|
| (default) | Native table markup when `data` is not set. |
| `header` | Content projected into the wrapped ae-card header (requires `bordered`). |
| `footer` | Content projected into the wrapped ae-card footer (requires `bordered`). |

## Events

| Event | Detail | Description |
|-------|--------|-------------|
| `sort-change` | `{ field: string, order: 'asc' \| 'desc' \| '' }` | Fired when the sort field or order changes. |
| `page-change` | `{ page: number, pageSize: number }` | Fired when the page changes (internal or external mode). |
| `expand` | `{ target }` | Fired when the expand dialog opens. |

## CSS Parts

| Part | Description |
|------|-------------|
| `card` | The wrapping ae-card element (when `bordered`). |
| `table` | The rendered table element (data mode). |
| `header-cell` | A header cell. |
| `cell` | A body cell. |
| `sort-btn` | A sortable header button. |
| `label` | The table title text in the card header (requires `label`). |
| `expand-btn` | The maximize button in the card header (when shown). |
| `dialog` | The expand dialog element (requires `expandable`). |
| `footer` | The pagination footer bar. |
| `pagination` | The embedded ae-pagination element (subtle variant, simple mode: first/prev/next/last icon buttons). |
