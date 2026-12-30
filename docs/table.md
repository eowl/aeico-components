# Table

`Data`

Data table with built-in client-side sorting and pagination (powered by ae-pagination). Supports two rendering modes: data-driven (via `columns` and `rows` props) or native markup (plain table/tr/td elements in the default slot). When `bordered` is set, the table is wrapped in an ae-card.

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
  .rows="${[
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
  .rows="${[{ name: 'Alice' }, { name: 'Bob' }]}"
  sort-field="name"
  sort-order="asc">
</ae-table>
```

### Custom cell rendering (`render`)

Add a `render` function to a column to draw rich cell content (links, badges, components). It receives the cell value, the whole row, and the framework `tags` DSL; sorting still uses the raw value.

```html
<ae-table id="t" bordered>
  <ae-pagination slot="pagination" total="${rows.length}" page-size="10"></ae-pagination>
</ae-table>

<script type="module">
  const table = document.getElementById('t');
  table.columns = [
    {
      key: 'name',
      label: 'Name',
      render: (value, row, tags) => {
        tags.a({ href: `/users/${row.id}`, part: 'cell-link' }, () => {
          tags.span({ textContent: String(value) });
        });
      },
    },
    { key: 'age', label: 'Age' },
  ];
  table.rows = rows;
</script>
```

### Pagination

With `rows` set, provide an element in the `pagination` slot (typically an ae-pagination). The table adopts the slotted pagination's `total` and `pageSize`, slices the sorted data accordingly, and keeps its page state internally. Changes are announced via `page-change`.

```html
<ae-table
  .columns="${columns}"
  .rows="${rows}">
  <ae-pagination slot="pagination" total="${rows.length}" page-size="10"></ae-pagination>
</ae-table>
```

For server-side pagination, set `total` on the slotted pagination (overrides `data.length` for the page count) and refetch rows when `page-change` fires:

```html
<ae-table
  .columns="${columns}"
  .rows="${pageRows}">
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

### Native markup mode (sub-element components)

Instead of `rows`, you can declare the table structure with sub-element components: `ae-table-head`, `ae-table-body`, `ae-table-row`, `ae-table-head-cell` (column header) and `ae-table-cell` (data cell). They render through the same shadow path as the `rows` mode, so the visual result is identical - with full rich content support (links, badges, any component) in cells.

```html
<ae-table bordered>
  <ae-table-head>
    <ae-table-head-cell column="name" sortable>Name</ae-table-head-cell>
    <ae-table-head-cell column="age" align="right">Age</ae-table-head-cell>
  </ae-table-head>
  <ae-table-body>
    <ae-table-row>
      <ae-table-cell><a href="/users/1">Alice</a></ae-table-cell>
      <ae-table-cell><ae-badge color="success">Active</ae-badge></ae-table-cell>
    </ae-table-row>
    <ae-table-row>
      <ae-table-cell>Bob</ae-table-cell>
      <ae-table-cell>30</ae-table-cell>
    </ae-table-row>
  </ae-table-body>
</ae-table>
```

Notes:
- Sorting applies only to `ae-table-body` rows; `sortable` on a head cell enables it.
- When the `rows` prop is set, sub-elements are ignored (data mode wins).
- A plain `<table>` in the default slot also works, but its cells receive no built-in styling (shadow DOM cannot style slotted descendants) - prefer the sub-element components.
- In SSR/SSG sites the sub-elements render inline before the component JS loads; import `aeico-components/styles/fouc.css` to give them a sensible display while not defined (see [SSR / FOUC](./index.md#ssr--ssg-and-pre-upgrade-styles-fouc)).

### Sub-element mode with pagination and `expand()`

The sub-element mode works with the `pagination` slot and `expand()` the same way the `rows` mode does: pagination slices the declared rows, and the expand dialog shows the full dataset (cell content is cloned, so the embedded table keeps its cells).

```html
<ae-table id="users" bordered label="Users">
  <ae-table-head>
    <ae-table-head-cell column="name" sortable>Name</ae-table-head-cell>
    <ae-table-head-cell column="role">Role</ae-table-head-cell>
  </ae-table-head>
  <ae-table-body>
    <ae-table-row>
      <ae-table-cell><a href="/users/1">Alice</a></ae-table-cell>
      <ae-table-cell><ae-badge color="success">Admin</ae-badge></ae-table-cell>
    </ae-table-row>
    <ae-table-row>
      <ae-table-cell>Bob</ae-table-cell>
      <ae-table-cell><ae-badge>Editor</ae-badge></ae-table-cell>
    </ae-table-row>
    <ae-table-row>
      <ae-table-cell>Carol</ae-table-cell>
      <ae-table-cell><ae-badge color="warning">Viewer</ae-badge></ae-table-cell>
    </ae-table-row>
  </ae-table-body>
  <ae-pagination slot="pagination" mode="simple" total="3" page-size="2"></ae-pagination>
  <ae-button slot="header-end" variant="plain" onclick="document.getElementById('users').expand()">Expand</ae-button>
</ae-table>
```

- With `page-size="2"` the embedded table shows 2 rows per page; the expand dialog shows all 3 rows (no pagination inside the dialog).

### `expand()` - full-data dialog

The table exposes an `expand()` method that opens a large dialog (94vw x 94vh) with its own pagination bar (page-size picker, default 25) over the **full sorted dataset**, so it always shows more data than the embedded table. The dialog renders lazily on first call and `expand()` returns a promise that resolves once it is open. An `expand` event fires when it opens.

The table does not render any expand button itself; add your own action button in the `header-end` slot so it matches your other actions:

```html
<ae-table id="t" bordered label="Users">
  <ae-button slot="header-end" variant="plain"
    onclick="document.getElementById('t').expand()">
    <ae-icon name="maximize"></ae-icon>
  </ae-button>
</ae-table>
```

```js
// imperative usage
const table = document.querySelector('ae-table');
await table.expand();
```

### Search (`search` slot)

Place an input (e.g. an ae-text-input) in the `search` slot to enable client-side filtering. The table listens to its `change`, `input` and `clear` events, applies the query with a 300ms debounce, resets the page to 1, and shares the filtered result with the `expand()` dialog. Placeholder and other UI details stay under your control, so i18n is not the table's concern.

```html
<ae-table bordered
  .columns="${[{ key: 'name', label: 'Name' }, { key: 'age', label: 'Age' }]}"
  .rows="${rows}">
  <ae-text-input slot="search" clearable placeholder="Search..."></ae-text-input>
  <ae-icon-button slot="header-end" icon="download" aria-label="Download"></ae-icon-button>
</ae-table>
```

Provide a custom match callback via the `searchFn` JS property (attributes only carry strings, so functions must be set from JS, like `columns`):

```js
table.searchFn = (query, row) => row.status === query;
```

Listen to `search-change` to refetch data in server-side scenarios.

### `label` - table title in the card header

Renders the text in the wrapped card's header. The header (and its content) only renders when `label` is set or the `header` slot has content; otherwise no header row appears.

```html
<ae-table bordered label="Users" ...></ae-table>
```

### `bordered` - card wrapping

By default the table is wrapped in an ae-card. Set `bordered="false"` to render the bare table. The card's header/footer sections are re-exposed, so you can add your own actions (e.g. a download or copy button) next to the expand button.

```html
<ae-table bordered>
  <div slot="header-start">Users (12)</div>
  <ae-icon-button slot="header-end" icon="download" aria-label="Download"></ae-icon-button>
  <ae-icon-button slot="header-end" icon="copy" aria-label="Copy data as JSON"></ae-icon-button>
  <!-- table content -->
  <div slot="footer-start">Updated just now</div>
</ae-table>
```

## Properties

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `columns` | `TableColumn[]` | `[]` | Column definitions. `TableColumn` = `{ key, label?, sortable?, align?, width? }`. |
| `rows` | `Record<string, unknown>[]` | `[]` | Row data. When non-empty, rows render from this array and the sub-element components are ignored. |
| `sortField` | `string` | `''` | Current sort field key. |
| `sortOrder` | `'asc' \| 'desc' \| ''` | `''` | Current sort direction. |
| `bordered` | `boolean` | `false` | Wraps the table in an ae-card. |
| `searchFn` | `(query: string, row) => boolean` | - | Custom search match callback. Defaults to a fuzzy match over all row fields. JS property only. |
| `label` | `string` | - | Table title text rendered in the card header. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | - | Size variant. |

## Methods

| Method | Returns | Description |
|--------|---------|-------------|
| `expand()` | `Promise<void>` | Opens a near-fullscreen dialog with its own pagination bar over the full sorted dataset. Renders lazily on first call. |

## Slots

| Name | Description |
|------|-------------|
| (default) | Native table markup when `rows` is not set. |
| `pagination` | Pagination element (e.g. ae-pagination). Its `total`/`pageSize` drive the table's data slicing; its `change` and `page-size-change` events update the internal page state. |
| `header-start` | Left section of the wrapped ae-card header, after the label text (requires `bordered`). |
| `search` | Search input (e.g. ae-text-input). The table wires its `change`/`input`/`clear` events to client-side filtering (debounced, resets page). Requires `bordered`. |
| `header-end` | Right section of the wrapped ae-card header. Place your action buttons here (e.g. an expand button calling `expand()`, download, copy). (requires `bordered`). |
| `footer-start` | Left section of the wrapped ae-card footer (requires `bordered`). |
| `footer-end` | Right section of the wrapped ae-card footer (requires `bordered`). |

## Events

| Event | Detail | Description |
|-------|--------|-------------|
| `sort-change` | `{ field: string, order: 'asc' \| 'desc' \| '' }` | Fired when the sort field or order changes. |
| `page-change` | `{ page: number, pageSize: number \| null }` | Fired when the page or page size changes (`pageSize` is `null` for "all"). |
| `search-change` | `{ query: string }` | Fired after the debounced search query changes. |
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
| `dialog` | The expand dialog element (rendered lazily after `expand()` is first called). |
| `footer` | The pagination footer bar (rendered when the `pagination` slot has content). |
