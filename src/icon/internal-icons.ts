/**
 * Component-internal icons. These are functional icons the components rely on
 * (expand toggles, close buttons, etc.). They are registered in a protected
 * namespace (names start with "__") and cannot be overridden or shadowed by
 * user registrations, so component behavior stays intact.
 *
 * This module is intentionally NOT exported from src/icon/index.ts.
 *
 * All paths use the Material Design 24x24 viewBox.
 */
import IconRegistry from './registry';
import { getInternalName } from '../utils/icon';

IconRegistry.addInternal({
  [getInternalName('copy')]:
    'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z',
  [getInternalName('check')]: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  [getInternalName('add')]: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2Z',
  [getInternalName('remove')]: 'M19 13H5v-2h14v2Z',
  [getInternalName('chevrons-left')]: 'M18.41 16.59L13.82 12l4.59-4.59L17 6l-6 6 6 6zM6 6h2v12H6z',
  [getInternalName('chevrons-right')]: 'M5.59 7.41L10.18 12l-4.59 4.59L7 18l6-6-6-6zM16 6h2v12h-2z',
  [getInternalName('close')]:
    'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  [getInternalName('ellipsis')]:
    'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
  [getInternalName('filter')]: 'M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z',
  [getInternalName('visible')]:
    'M12 6C5.188 6 1 12 1 12s4.188 6 11 6s11-6 11-6s-4.188-6-11-6m0 10c-3.943 0-6.926-2.484-8.379-4c1.04-1.085 2.862-2.657 5.254-3.469A3.96 3.96 0 0 0 8 11a4 4 0 0 0 8 0a3.96 3.96 0 0 0-.875-2.469c2.393.812 4.216 2.385 5.254 3.469c-1.455 1.518-4.437 4-8.379 4',
  [getInternalName('not-visible')]:
    'M1 12s4.188-6 11-6c.947 0 1.839.121 2.678.322L8.36 12.64A4 4 0 0 1 8 11c0-.937.335-1.787.875-2.469c-2.392.812-4.214 2.385-5.254 3.469a15 15 0 0 0 2.98 2.398l-1.453 1.453C2.497 14.13 1 12 1 12m22 0s-4.188 6-11 6c-.946 0-1.836-.124-2.676-.323L5 22l-1.5-1.5l17-17L22 5l-3.147 3.147C21.501 9.869 23 12 23 12m-2.615.006a14.8 14.8 0 0 0-2.987-2.403L16 11a4 4 0 0 1-4 4l-.947.947c.31.031.624.053.947.053c3.978 0 6.943-2.478 8.385-3.994',

  // Material icons
  [getInternalName('chevron-left')]: 'M14 18L8 12l6-6 1.4 1.4-4.6 4.6 4.6 4.6-1.4 1.4Z',
  [getInternalName('chevron-right')]: 'M12.6 12L8 7.4l1.4-1.4 6 6-6 6-1.4-1.4 4.6-4.6Z',
  [getInternalName('chevron-up')]: 'M12 10.8L7.4 15.4l-1.4-1.4 6-6 6 6-1.4 1.4-4.6-4.6Z',
  [getInternalName('chevron-down')]: 'M12 15.4L6 9.4l1.4-1.4 4.6 4.6 4.6-4.6 1.4 1.4-6 6Z',
  [getInternalName('clear')]:
    'M6.4 19l-1.4-1.4 5.6-5.6-5.6-5.6 1.4-1.4 5.6 5.6 5.6-5.6 1.4 1.4-5.6 5.6 5.6 5.6-1.4 1.4-5.6-5.6-5.6 5.6Z',
  [getInternalName('reset')]:
    'M12 20q-3.35 0-5.675-2.325t-2.325-5.675q0-3.35 2.325-5.675T12 4q1.725 0 3.3.7125T18 6.75v-2.75h2v7h-7v-2h4.2q-.8-1.4-2.1875-2.2T12 6q-2.5 0-4.25 1.75t-1.75 4.25q0 2.5 1.75 4.25t4.25 1.75q1.925 0 3.475-1.1t2.175-2.9h2.1q-.7 2.65-2.85 4.325t-4.9 1.675Z',
});

IconRegistry.addInternal({
  [getInternalName('maximize')]:
    'M3 3h7v2H6.4l4.6 4.6-1.4 1.4L5 6.4V10H3V3Zm11 0h7v7h-2V6.4l-4.6 4.6-1.4-1.4L17.6 5H14V3ZM5 17.6 9.6 13l1.4 1.4L6.4 19H10v2H3v-7h2v3.6ZM14 13l4.6 4.6V14h2v7h-7v-2h3.6L13 14.4 14 13Z',
});
