/**
 * Components module exports
 *
 * All Aeico Web Components are available here for on-demand registration.
 * Import only the components you need to keep your bundle size small.
 *
 * @example
 * ```typescript
 * import { SelectField, RangeField, Button } from 'aeico/components'
 *
 * // Manually register components
 * SelectField.define()
 * RangeField.define()
 * Button.define()
 *
 * // Or use with custom names
 * SelectField.define('my-select')
 * ```
 *
 * @example
 * ```typescript
 * // Use the static create method for programmatic creation
 * import { Button } from 'aeico/components'
 *
 * const button = Button.create({
 *   variant: 'primary',
 *   size: 'md'
 * })
 * button.textContent = 'Click me'
 * document.body.appendChild(button)
 * ```
 */

// Field components
export { default as TextInput } from './text-input';
export { default as NumberInput } from './number-input';
export { default as Textarea, type TextareaResize } from './textarea';
export { default as Select } from './select';
export { default as Slider } from './slider';
export { default as Checkbox } from './checkbox';
export { default as RadioGroup } from './radio-group';
export { Radio } from './radio-group';
export { default as Switch } from './switch';

// UI components
export { default as Breadcrumb, BreadcrumbItem } from './breadcrumb';
export { default as Button } from './button';
export { default as CopyButton } from './copy-button';
export { default as Dropdown, DropdownItem, DropdownButton } from './dropdown';
export { default as ButtonGroup } from './button-group';
export { default as Badge } from './badge';
export { default as Tag } from './tag';
export { default as Alert } from './alert';
export { default as Dialog } from './dialog';
export { default as Drawer } from './drawer';
export { default as Icon } from './icon/icon';
export { default as IconRegistry } from './icon/registry';
export { default as IconButton } from './icon-button';
export { Tabs, Tab, TabPanel } from './tabs';
export { default as Divider } from './divider';
export { default as Card } from './card';
export { default as Callout } from './callout';
export { default as Image } from './image';
export { default as Navbar } from './navbar';
export { default as Spinner } from './spinner';
export { default as Detail } from './detail';
export { default as DetailGroup } from './detail-group';
export { default as ProgressBar } from './progress-bar';
export { Menu, MenuItem } from './menu';
export { default as Tooltip } from './tooltip';
export { default as Pagination } from './pagination';
export { Tree, TreeItem } from './tree';
export { List, ListItem } from './list';
export { default as Table } from './table';
export {
  TableHead,
  TableBody,
  TableRow,
  TableHeadCell,
  TableCell,
} from './table';

// Component types
export type { SelectProps, SelectOption, SelectOptions, SelectOptionValue } from './select';
export type { SliderProps, SliderOption, SliderOptions, SliderOptionValue } from './slider';
export type { CheckboxProps, CheckboxVariant } from './checkbox';
export type {
  RadioGroupProps,
  RadioGroupMode,
  RadioGroupOption,
  RadioGroupOptions,
} from './radio-group';
export type { RadioProps } from './radio-group';
export type { SwitchProps } from './switch';
export type { TextInputProps } from './text-input';
export type { NumberInputProps } from './number-input';
export type { TextareaProps } from './textarea';
export type { ButtonProps, ButtonColor, ButtonSize, ButtonVariant } from './button';
export type { ButtonGroupProps } from './button-group';
export type { PaginationProps, PaginationSize } from './pagination';
export type { AlertProps, AlertColor, AlertSize, AlertVariant } from './alert';
export type { BadgeProps, BadgeColor, BadgeSize, BadgeVariant } from './badge';
export type { TagProps, TagColor, TagSize, TagVariant } from './tag';
export type { DialogProps } from './dialog';
export type { DrawerProps, DrawerPlacement } from './drawer';
export type {
  IconProps,
  IconSize,
  IconColor,
  IconDefinition,
  IconPathDef,
  IconStop,
  IconGradientDef,
} from './icon';
export type { ProgressBarProps, ProgressBarColor } from './progress-bar';
export type { IconButtonProps, IconButtonVariant, IconButtonSize } from './icon-button';
export type { DividerProps } from './divider';
export type { CardProps, CardVariant, CardColor } from './card';
export type { CalloutProps, CalloutVariant, CalloutColor } from './callout';
export type { ImageProps, ImageFit, ImageLoading, ImageDecoding } from './image';
export type { NavbarProps, NavbarColor, NavbarAppearance } from './navbar';
export type { DetailProps, DetailVariant, DetailColor } from './detail';
export type {
  MenuProps,
  MenuItemProps,
  MenuMode,
  MenuOrientation,
  MenuTrigger,
  MenuSelectDetail,
} from './menu';
export type { TooltipProps, TooltipPlacement, TooltipTrigger } from './tooltip';
export type {
  TreeProps,
  TreeItemProps,
  TreeSelectDetail,
  TreeExpandDetail,
  TreeCheckDetail,
} from './tree';
export type {
  ListProps,
  ListItemProps,
  ListVariant,
  ListSelectDetail,
  ParentListLike,
} from './list';
export type {
  TableProps,
  TableColumn,
  TableColumnAlign,
  SortOrder,
  TableSortDetail,
  TablePageDetail,
} from './table';
