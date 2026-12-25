import type { ButtonVariant } from '../button/defines';

export type CopyButtonVariant = Exclude<ButtonVariant, 'filled'> | 'surface' | 'link';

export type {
  ButtonColor as CopyButtonColor,
  ButtonSize as CopyButtonSize,
} from '../button/defines';
