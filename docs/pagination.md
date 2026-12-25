# Pagination

`Navigation` `Data`

Provides page navigation controls for large datasets. Calculates page count automatically from `total` and `pageSize`, or accepts an explicit `pageCount`.

## Import

```js
import 'aeico-components/pagination';

// Full bundle
import 'aeico-components';
```

## Examples

### Basic

```html
<ae-pagination total="100" page-size="10" page="1"></ae-pagination>
```

### `page` - controlled current page

```html
<ae-pagination total="200" page-size="20" page="3"></ae-pagination>
```

### `pageSize`

```html
<ae-pagination total="500" page-size="25"></ae-pagination>
```

### `pageCount` - override calculated page count

```html
<ae-pagination page-count="12" page="1"></ae-pagination>
```

### `siblingCount` - pages shown around the current page

```html
<!-- 2 sibling pages on each side -->
<ae-pagination total="200" page-size="10" sibling-count="2"></ae-pagination>
```

### `size`

```html
<ae-pagination total="100" size="xs"></ae-pagination>
<ae-pagination total="100" size="sm"></ae-pagination>
<ae-pagination total="100" size="md"></ae-pagination>
<ae-pagination total="100" size="lg"></ae-pagination>
```

### `mode` - middle section display style

```html
<!-- numbers (default): page number buttons -->
<ae-pagination total="100" page-size="10"></ae-pagination>
<!-- input: page number input with total -->
<ae-pagination total="100" page-size="10" mode="input"></ae-pagination>
<!-- icons: icon-only navigation, no numbers or input -->
<ae-pagination total="100" page-size="10" mode="simple" show-first-last></ae-pagination>
```

### `showFirstLast` - dedicated first/last buttons

```html
<ae-pagination total="300" show-first-last></ae-pagination>
```

### `variant`

```html
<ae-pagination total="100" variant="outlined"></ae-pagination>
<ae-pagination total="100" variant="subtle"></ae-pagination>
<ae-pagination total="100" variant="surface"></ae-pagination>
<ae-pagination total="100" variant="filled"></ae-pagination>
<ae-pagination total="100" variant="plain"></ae-pagination>
```

### `summary` - range label before the buttons

Shows "start-end of total" based on the current page. Updates as the page changes.

```html
<ae-pagination total="200" page-size="10" page="2" summary></ae-pagination>
<!-- renders: 11-20 of 200 -->
```

### Listening to `change`

```html
<ae-pagination id="pager" total="200" page-size="10"></ae-pagination>

<script type="module">
  import 'aeico-components/pagination';
  document.querySelector('#pager').addEventListener('change', (e) => {
    console.log('Current page:', e.detail.page);
    // fetch page data...
  });
</script>
```

### `page-size` slot - rows-per-page picker

Slot any content (typically an `ae-select`) after the navigation buttons. When the slot has content, the selected value drives the effective page size: numeric values set rows-per-page, `all` (or any non-numeric value) shows everything on one page. The summary label and page count adapt automatically.

```html
<ae-pagination total="200" page-size="10" summary>
  <ae-select slot="page-size">
    <ae-select-option value="5">5</ae-select-option>
    <ae-select-option value="10">10</ae-select-option>
    <ae-select-option value="25">25</ae-select-option>
    <ae-select-option value="all">All</ae-select-option>
  </ae-select>
</ae-pagination>

<script type="module">
  import 'aeico-components/pagination';
  import 'aeico-components/select';
  document.querySelector('ae-pagination').addEventListener('page-size-change', (e) => {
    console.log('rows per page:', e.detail.pageSize); // number or null (all)
  });
</script>
```

### Custom previous/next button content

```html
<ae-pagination total="100">
  <ae-icon slot="prev" name="chevron-left"></ae-icon>
  <ae-icon slot="next" name="chevron-right"></ae-icon>
</ae-pagination>
```

## Properties

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | `number` | `1` | Current page number (1-indexed). |
| `pageSize` | `number` | `10` | Number of items per page. Used to compute `pageCount`. |
| `total` | `number` | - | Total number of items. Used with `pageSize` to compute page count. |
| `pageCount` | `number` | - | Explicit total page count. Overrides the `total` / `pageSize` calculation. |
| `siblingCount` | `number` | `1` | Number of page buttons shown on each side of the current page. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | Controls button size. |
| `disabled` | `boolean` | `false` | Disables all controls. |
| `mode` | `'numbers' \| 'input' \| 'simple'` | `'numbers'` | Middle section style. `numbers`: page number buttons; `input`: page number input with total; `icons`: icon-only navigation. |
| `showFirstLast` | `boolean` | `false` | Adds dedicated first-page and last-page buttons. |
| `variant` | `'subtle' \| 'surface' \| 'filled' \| 'outlined' \| 'plain'` | - | Visual style of buttons. |
| `summary` | `boolean` | `false` | Shows a "start-end of total" range label before the buttons. |

## Slots

| Name | Description |
|------|-------------|
| `prev` | Custom content for the "previous" button. |
| `next` | Custom content for the "next" button. |
| `first` | Custom content for the "first page" button (requires `showFirstLast`). |
| `last` | Custom content for the "last page" button (requires `showFirstLast`). |
| `page-size` | Rows-per-page picker. When present, the selected numeric value drives page count / summary; non-numeric values mean "all". Emits `page-size-change` with `{ pageSize: number \| null }`. |

## Events

| Event | Detail | Description |
|-------|--------|-------------|
| `change` | `{ page: number }` | Fired when the user navigates to a different page. |
| `page-size-change` | `{ pageSize: number \| null }` | Fired when a slotted `page-size` picker changes (null = all rows). |

## CSS Parts

| Part | Description |
|------|-------------|
| `root` | The root container element. |
| `summary` | The "start-end of total" range label (requires `summary`). |
| `prev` | The "previous page" button. |
| `next` | The "next page" button. |
| `first` | The "first page" button. |
| `last` | The "last page" button. |
| `item` | Each individual page number button. |
| `ellipsis` | The `…` gap indicator. |
| `page-input` | The page number input (in `input` mode). |
| `page-total` | The total-pages display (in `input` mode). |
| `page-size` | Container of the `page-size` slot (visible when the slot has content). |
