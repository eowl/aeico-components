# Aeico Components

A library of Web Components built with the [Aeico](https://github.com/aeico/aeico) framework.

## Installation

```bash
npm install aeico-components
```

## Usage

Import individual components to keep your bundle small:

```js
import 'aeico-components/button';
import 'aeico-components/icon';
```

Or import everything at once:

```js
import 'aeico-components';
```

---

## SSR / SSG and pre-upgrade styles (FOUC)

Before the component JavaScript loads, custom elements are plain unknown
elements with the browser default `display: inline`. In SSG/static sites the
HTML arrives first, so content briefly renders as an unstyled inline blob
(FOUC) - most visible on table sub-elements (`ae-table-head`, `ae-table-row`,
...) and stacked containers.

The components cannot fix this themselves: styles declared in a component's
shadow DOM (including `:host` rules) only exist after the element is upgraded.
The fix lives in site CSS, using the standard `:not(:defined)` pseudo-class.

The library ships a ready-made stylesheet:

```js
import 'aeico-components/styles/fouc.css';
```

or, with a plain link tag:

```html
<link rel="stylesheet" href=".../styles/fouc.css">
```

It gives every Aeico element a sensible `display` value while it is not yet
defined. Once the JS loads and elements upgrade (becoming `:defined`), the
rules stop applying and each component's own shadow styles take over.

If you prefer to keep the content hidden until the JS loads (classic FOUC
hiding), write your own rules instead:

```css
ae-card:not(:defined),
ae-table:not(:defined) {
  display: none;
}
```

Note: with hiding rules, content stays invisible when JS is disabled entirely;
pair with a `<noscript>` fallback if that matters for your site.

---

## Component Index

### General

| Component | Tag | Description |
|-----------|-----|-------------|
| [Button](./button.md) | `ae-button` | Triggers actions; supports variants, sizes, icons, and link mode via `href`. |
| [Button Group](./button-group.md) | `ae-button-group` | Groups buttons visually, including compact joined mode. |
| [Copy Button](./copy-button.md) | `ae-copy-button` | Copies text to clipboard with visual feedback. |
| [Icon](./icon.md) | `ae-icon` | Renders SVG icons from a registered icon set. |
| [Icon Button](./icon-button.md) | `ae-icon-button` | ⚠️ Deprecated. Use `<ae-button>` with `<ae-icon>` instead. |

### Form & Input

| Component | Tag | Description |
|-----------|-----|-------------|
| [Checkbox](./checkbox.md) | `ae-checkbox` | Single checkbox for boolean input. |
| [Radio Group](./radio-group.md) | `ae-radio-group` | Single-choice selection in radio, button, or button-group mode. |
| [Select](./select.md) | `ae-select` | Dropdown picker supporting single and multiple selection. |
| [Slider](./slider.md) | `ae-slider` | Range slider with optional marks, labels, and editable input. |
| [Switch](./switch.md) | `ae-switch` | Toggle switch for on/off settings. |
| [Text Input](./text-input.md) | `ae-text-input` | Single-line text input supporting all HTML input types. |
| [Textarea](./textarea.md) | `ae-textarea` | Multi-line text area with optional auto-resize. |

### Navigation

| Component | Tag | Description |
|-----------|-----|-------------|
| [Breadcrumb](./breadcrumb.md) | `ae-breadcrumb` | Shows the current page's location in a navigation hierarchy. |
| [Dropdown](./dropdown.md) | `ae-dropdown` | Floating menu triggered by a custom element. |
| [Menu](./menu.md) | `ae-menu` | Multi-level navigation menu in flyout or inline mode. |
| [Navbar](./navbar.md) | `ae-navbar` | Page top navigation bar with mobile hamburger support. |
| [Pagination](./pagination.md) | `ae-pagination` | Page navigation for large data sets. |
| [Tabs](./tabs.md) | `ae-tabs` | Organises content into switchable tab panels. |

### Display

| Component | Tag | Description |
|-----------|-----|-------------|
| [Alert](./alert.md) | `ae-alert` | Contextual feedback messages with optional dismiss button. |
| [Badge](./badge.md) | `ae-badge` | Compact label for statuses, counts, or categories. |
| [Card](./card.md) | `ae-card` | Container with optional header and footer sections. |
| [Detail](./detail.md) | `ae-detail` | Expandable/collapsible content panel. |
| [Image](./image.md) | `ae-image` | Image with caption overlay and fullscreen grouped viewer. |
| [List](./list.md) | `ae-list` | Vertical list container with dividers and rich item rows. |
| [Tag](./tag.md) | `ae-tag` | Inline label for annotation or filtering, with optional dismiss. |
| [Tree](./tree.md) | `ae-tree` | Hierarchical tree view with selection and checkbox support. |

### Feedback & Overlay

| Component | Tag | Description |
|-----------|-----|-------------|
| [Dialog](./dialog.md) | `ae-dialog` | Modal or modeless dialog for confirmations and forms. |
| [Progress Bar](./progress-bar.md) | `ae-progress-bar` | Visual indicator of operation progress. |
| [Tooltip](./tooltip.md) | `ae-tooltip` | Floating label shown on hover or click. |

### Layout

| Component | Tag | Description |
|-----------|-----|-------------|
| [Divider](./divider.md) | `ae-divider` | Horizontal or vertical separator line. |

### Styles

| Resource | Type | Description |
|----------|------|-------------|
| [Styles](./styles.md) | CSS | Light DOM utility stylesheets - layout, spacing, border-radius, and design tokens. |

---

## Common Patterns

### Color variants

Most components accept a `color` attribute with the following values:

`default` `primary` `secondary` `success` `danger` `warning` `info` `light` `dark`

### Size variants

Most components accept a `size` attribute:

`3xs` `2xs` `xs` `sm` `md` `lg`

### Visual variants

Button-like components accept a `variant` attribute:

`filled` `outlined` `surface` `subtle` `plain`

### CSS Parts

Use `::part()` to style internal elements without Shadow DOM workarounds. The exposed part name varies per component - check each component's docs:

```css
ae-button::part(button) {
  border-radius: 0;
}
```

### CSS Custom Properties

Override component-level tokens directly on the element:

```css
ae-navbar {
  --ae-navbar-height: 56px;
  --ae-navbar-bg: #1a1a2e;
}
```
