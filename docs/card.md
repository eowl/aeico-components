# Card

`Display` `Layout`

A general-purpose container with an optional header and footer. Use `color` and `variant` to match the surrounding design context.

## Import

```js
import 'aeico-components/card';

// Full bundle
import 'aeico-components';
```

## Examples

### Basic

```html
<ae-card>
  This is the card body content.
</ae-card>
```

### With header and footer

Each header/footer is split into a `start` section (left) and an `end` section
(right). Either section makes the header/footer visible.

```html
<ae-card>
  <div slot="header-start">Card Title</div>
  <ae-icon-button slot="header-end" icon="more" aria-label="More"></ae-icon-button>
  <p>Body content goes here.</p>
  <div slot="footer-start">Last updated 2 min ago</div>
  <ae-button slot="footer-end" size="sm" color="primary">Confirm</ae-button>
</ae-card>
```

### `color`

```html
<ae-card color="primary">Primary card</ae-card>
<ae-card color="success">Success card</ae-card>
<ae-card color="danger">Danger card</ae-card>
```

### `variant`

```html
<ae-card color="primary" variant="subtle">Subtle (default)</ae-card>
<ae-card color="primary" variant="surface">Surface</ae-card>
<ae-card color="primary" variant="filled">Filled</ae-card>
<ae-card color="primary" variant="outlined">Outlined</ae-card>
```

### Custom background via CSS variables

```html
<ae-card style="--ae-color-bg-subtle: #1e1e2e; --ae-color-text-subtle: #cdd6f4; --ae-color-border-subtle: #313244;">
  Dark themed card
</ae-card>
```

## Properties

| Attribute | Type | Default | Description |
|-----------|------|---------|-------------|
| `color` | `'default' \| 'primary' \| 'secondary' \| 'success' \| 'danger' \| 'warning' \| 'info' \| 'light' \| 'dark'` | `'default'` | Semantic colour theme. |
| `variant` | `'subtle' \| 'surface' \| 'filled' \| 'outlined'` | `'subtle'` | Visual style. |

## Slots

| Name | Description |
|------|-------------|
| (default) | Card body content. |
| `header-start` | Left section of the header (e.g. title, subtitle). |
| `header-end` | Right section of the header (e.g. action buttons). |
| `footer-start` | Left section of the footer (e.g. caption, status text). |
| `footer-end` | Right section of the footer (e.g. action buttons). |

The header/footer becomes visible when either of its sections has content.

## CSS Custom Properties

Card appearance is driven by global `--ae-color-*` design tokens (vary by `variant`). Override on `<ae-card>`:

| Token | Controls (default `subtle` variant) |
|-------|--------------------------------------|
| `--ae-color-bg-subtle` | Card background. |
| `--ae-color-text-subtle` | Card text colour. |
| `--ae-color-border-subtle` | Card border colour. |

## CSS Parts

| Part | Description |
|------|-------------|
| `card` | The root card element. |
| `header` | The header section. |
| `body` | The body section. |
| `footer` | The footer section. |
