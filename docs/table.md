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

### Pagination

With `data` set, provide an element in the `pagination` slot (typically an ae-pagination). The table adopts the slotted pagination's `total` and `pageSize`, slices the sorted data accordingly, and keeps its page state internally. Changes are announced via `page-change`.

```html
<ae-table
  .columns="${columns}"
  .data="${rows}">
  <ae-pagination slot="pagination" total="${rows.length}" page-size="10"></ae-pagination>
</ae-table>
```

For server-side pagination, set `total` on the slotted pagination (overrides `data.length` for the page count) and refetch rows when `page-change` fires:

```html
<ae-table
  .columns="${columns}"
  .data="${pageRows}">
  <ae-pagination slot="pagination" mode="input" total="200"></ae-pagination>
</ae-table>

<script type="module">
  import 'aeico-components/table';
  document.querySelector('ae-table').addEventListener('page-change', async (e) => {
    const { page, pageSize } = e.detail;
    // fetch rows for page and update the data prop...
  });
</script>
```

Without `pagination` slot content, no pagination footer renders and all rows are shown.

### Native markup mode

When `data` is not set, the default slot can hold plain table markup. Only styling applies in this mode; built-in sorting and pagination are not available.

```html
<ae-table bordered>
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
| `bordered` | `boolean` | `false` | Wraps the table in an ae-card. |
| `expandable` | `boolean` | `false` | Shows a maximize button in the card header that opens a dialog with the full dataset (no pagination). |
| `label` | `string` | - | Table title text rendered in the card header. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | - | Size variant. |

## Slots

| Name | Description |
|------|-------------|
| (default) | Native table markup when `data` is not set. |
| `pagination` | Pagination element (e.g. ae-pagination). Its `total`/`pageSize` drive the table's data slicing; its `change` and `page-size-change` events update the internal page state. |
| `header` | Content projected into the wrapped ae-card header (requires `bordered`). |
| `footer` | Content projected into the wrapped ae-card footer (requires `bordered`). |

## Events

| Event | Detail | Description |
|-------|--------|-------------|
| `sort-change` | `{ field: string, order: 'asc' \| 'desc' \| '' }` | Fired when the sort field or order changes. |
| `page-change` | `{ page: number, pageSize: number \| null }` | Fired when the page or page size changes (`pageSize` is `null` for "all"). |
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
| `footer` | The pagination footer bar (rendered when the `pagination` slot has content). |
