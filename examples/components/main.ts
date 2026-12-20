import {
  TextInput,
  NumberInput,
  Select,
  Slider,
  Checkbox,
  RadioGroup,
  Icon,
  IconRegistry,
  Switch,
  Tabs,
  Tab,
  TabPanel,
  Dialog,
  Divider,
  Card,
  Badge,
  Tag,
  Breadcrumb,
  BreadcrumbItem,
  Navbar,
  Dropdown,
  DropdownItem,
  Detail,
  ProgressBar,
  Textarea,
  Pagination,
  Table,
} from '../../src/index'
import '../../src/styles/layout.css'
void [TextInput, NumberInput, Select, Slider, Checkbox, RadioGroup, Icon, Switch, Tabs, Tab, TabPanel, Dialog, Divider, Card, Badge, Tag, Breadcrumb, BreadcrumbItem, Navbar, Dropdown, DropdownItem, Detail, ProgressBar, Textarea, Pagination, Table]

// --- Localization setup ---

type LocaleMessages = {
  resetTitle: string
  clearTitle: string
  closeText: string
}

const LOCALES: Record<string, LocaleMessages> = {
  en: {
    resetTitle: 'Reset',
    clearTitle: 'Clear',
    closeText: 'Close alert',
  },
  zh: {
    resetTitle: '重置',
    clearTitle: '清除',
    closeText: '关闭提示',
  },
}

const SUPPORTED_LANGS = ['en', 'zh'] as const
type SupportedLang = typeof SUPPORTED_LANGS[number]

function detectLang(): SupportedLang {
  const sysLang = navigator.language || ''
  if (sysLang.startsWith('zh')) return 'zh'
  return 'en'
}

let currentLang = detectLang()

// Apply initial locale text to all field components
function applyLocaleToFields(messages: LocaleMessages) {
  document.querySelectorAll<any>('ae-text-input, ae-number-input, ae-textarea, ae-select, ae-slider, ae-checkbox, ae-radio-group').forEach(el => {
    if (el.resettable) el.resetTitle = messages.resetTitle
    if (el.clearable) el.clearTitle = messages.clearTitle
  })
  document.querySelectorAll<any>('ae-alert[dismissible]').forEach(el => {
    el.closeText = messages.closeText
  })
}

applyLocaleToFields(LOCALES[currentLang])


// Register icons
IconRegistry.add({
  'home':    'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  'check':   'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  'close':   'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  'info':    'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
  'warning': 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
  'star':    'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
  'settings':'M19.14,12.94c0.04-0.3,0.06-0.61,0.06-0.94c0-0.32-0.02-0.64-0.07-0.94l2.03-1.58c0.18-0.14,0.23-0.41,0.12-0.61 l-1.92-3.32c-0.12-0.22-0.37-0.29-0.59-0.22l-2.39,0.96c-0.5-0.38-1.03-0.7-1.62-0.94L14.4,2.81c-0.04-0.24-0.24-0.41-0.48-0.41 h-3.84c-0.24,0-0.43,0.17-0.47,0.41L9.25,5.35C8.66,5.59,8.12,5.92,7.63,6.29L5.24,5.33c-0.22-0.08-0.47,0-0.59,0.22L2.74,8.87 C2.62,9.08,2.66,9.34,2.86,9.48l2.03,1.58C4.84,11.36,4.8,11.69,4.8,12s0.02,0.64,0.07,0.94l-2.03,1.58 c-0.18,0.14-0.23,0.41-0.12,0.61l1.92,3.32c0.12,0.22,0.37,0.29,0.59,0.22l2.39-0.96c0.5,0.38,1.03,0.7,1.62,0.94l0.36,2.54 c0.05,0.24,0.24,0.41,0.48,0.41h3.84c0.24,0,0.44-0.17,0.47-0.41l0.36-2.54c0.59-0.24,1.13-0.56,1.62-0.94l2.39,0.96 c0.22,0.08,0.47,0,0.59-0.22l1.92-3.32c0.12-0.22,0.07-0.47-0.12-0.61L19.14,12.94z M12,15.6c-1.98,0-3.6-1.62-3.6-3.6 s1.62-3.6,3.6-3.6s3.6,1.62,3.6,3.6S13.98,15.6,12,15.6z',
  'heart':   'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  'chevron-right':  'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
  'chevron-left':   'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z',
  'chevron-down':   'M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z',
  'chevron-up':     'M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z',
  'chevrons-left':  'M18.41 16.59L13.82 12l4.59-4.59L17 6l-6 6 6 6zM6 6h2v12H6z',
  'chevrons-right': 'M5.59 7.41L10.18 12l-4.59 4.59L7 18l6-6-6-6zM16 6h2v12h-2z',
  'square-plus':  'M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z',
  'square-minus': 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10H7v-2h10v2z',
  // Stroke icons (outline style)
  'edit':    'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7 M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z',
  'search':  'M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M21 21l-4.35-4.35',
  'user':    'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  'trash':   'M3 6h18 M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2 M10 11v6 M14 11v6',
  'eye':     'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
})

// Radio options
const radioOptions = [
  { label: 'Option A', value: 'a' },
  { label: 'Option B', value: 'b' },
  { label: 'Option C', value: 'c' },
]

// SelectField

const FRUIT_OPTIONS = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Cherry', value: 'cherry' },
  { label: 'Grape', value: 'grape' },
]

const COLOR_OPTIONS = [
  { label: 'Red', value: 'red' },
  { label: 'Green', value: 'green' },
  { label: 'Blue', value: 'blue' },
  { label: 'Yellow', value: 'yellow' },
  { label: 'Purple', value: 'purple' },
]

const POSITION_OPTIONS = [
  { label: 'Option 1', value: '1' },
  { label: 'Option 2', value: '2' },
  { label: 'Option 3', value: '3' },
]

// Slot mode - set initial value via JS
const selectSlotEl = document.querySelector<any>('#select-slot')
if (selectSlotEl) selectSlotEl.value = 'banana'

// Options prop - JS array with clearable + resettable + defaultValue
const selectOptsEl = document.querySelector<any>('#select-opts')
if (selectOptsEl) {
  selectOptsEl.options = FRUIT_OPTIONS
  selectOptsEl.defaultValue = 'cherry'
  selectOptsEl.value = 'cherry'
}

// Disabled - pre-fill so the selected state is visible
const selectDisabledEl = document.querySelector<any>('#select-disabled')
if (selectDisabledEl) {
  selectDisabledEl.options = FRUIT_OPTIONS
  selectDisabledEl.value = 'apple'
}

// Sizes - all share the same options
;['#select-size-xs', '#select-size-sm', '#select-size-md', '#select-size-lg', '#select-size-xl'].forEach(id => {
  const el = document.querySelector<any>(id)
  if (el) el.options = FRUIT_OPTIONS
})

// Position demos
;['#select-pos-bottom', '#select-pos-top', '#select-pos-right', '#select-pos-left'].forEach(id => {
  const el = document.querySelector<any>(id)
  if (el) el.options = POSITION_OPTIONS
})

// Multiple - JS options prop, pre-selected + resettable defaultValue
const selectMultiOptsEl = document.querySelector<any>('#select-multi-opts')
if (selectMultiOptsEl) {
  selectMultiOptsEl.options = COLOR_OPTIONS
  selectMultiOptsEl.defaultValue = ['red', 'blue']
  selectMultiOptsEl.value = ['red', 'blue']
}

// Change event - live output
const selectEventEl = document.querySelector<any>('#select-event')
const selectEventOutput = document.getElementById('select-event-output')
if (selectEventEl && selectEventOutput) {
  selectEventEl.addEventListener('change', (e: CustomEvent) => {
    const val: unknown = e.detail?.value
    const display = Array.isArray(val)
      ? `[${val.map(v => JSON.stringify(v)).join(', ')}]`
      : JSON.stringify(val)
    selectEventOutput.textContent = `value: ${display}`
  })
}


// RadioGroup demos
const rgDemoOptions = [
  { label: 'Option A', value: 'a' },
  { label: 'Option B', value: 'b' },
  { label: 'Option C', value: 'c' },
]
document.querySelectorAll<any>('.rg-opts-demo').forEach(el => {
  el.options = rgDemoOptions
})
const rgDefaultOpts = document.querySelector<any>('#rg-default-opts')
if (rgDefaultOpts) rgDefaultOpts.options = rgDemoOptions
const rgButtonOpts = document.querySelector<any>('#rg-button-opts')
if (rgButtonOpts) rgButtonOpts.options = rgDemoOptions
const rgButtonGroupOpts = document.querySelector<any>('#rg-button-group-opts')
if (rgButtonGroupOpts) rgButtonGroupOpts.options = rgDemoOptions
const rgSegmentedOpts = document.querySelector<any>('#rg-segmented-opts')
if (rgSegmentedOpts) rgSegmentedOpts.options = rgDemoOptions

// Slider - options mode demos
const sliderOptsNumeric = document.querySelector<any>('#slider-opts-numeric')
if (sliderOptsNumeric) {
  sliderOptsNumeric.options = [0, 25, 50, 75, 100]
  sliderOptsNumeric.value = '50'
}

const sliderOptsLabeled = document.querySelector<any>('#slider-opts-labeled')
if (sliderOptsLabeled) {
  sliderOptsLabeled.options = [
    { label: 'XS', value: 'xs' },
    { label: 'SM', value: 'sm' },
    { label: 'MD', value: 'md' },
    { label: 'LG', value: 'lg' },
    { label: 'XL', value: 'xl' },
  ]
  sliderOptsLabeled.value = 'md'
}

const sliderOptsInput = document.querySelector<any>('#slider-opts-input')
if (sliderOptsInput) {
  sliderOptsInput.options = [10, 20, 30, 40, 50]
  sliderOptsInput.value = '20'
}

const sliderMarksLabeled = document.querySelector<any>('#slider-marks-labeled')
if (sliderMarksLabeled) {
  sliderMarksLabeled.options = [
    { label: 'XS', value: 'xs' },
    { label: 'SM', value: 'sm' },
    { label: 'MD', value: 'md' },
    { label: 'LG', value: 'lg' },
    { label: 'XL', value: 'xl' },
  ]
  sliderMarksLabeled.value = 'md'
}

const sliderMarksNumeric = document.querySelector<any>('#slider-marks-numeric')
if (sliderMarksNumeric) {
  sliderMarksNumeric.options = [0, 25, 50, 75, 100]
  sliderMarksNumeric.value = '50'
}

// Marks - custom array (visual only, step=10 still snaps)
const sliderMarksCustom = document.querySelector<any>('#slider-marks-custom')
if (sliderMarksCustom) {
  sliderMarksCustom.marks = [0, 20, 40, 60, 80, 100]
}

// Marks - custom array with labels
const sliderMarksLabeledCustom = document.querySelector<any>('#slider-marks-labeled-custom')
if (sliderMarksLabeledCustom) {
  sliderMarksLabeledCustom.marks = [
    { value: 0,   label: 'Min' },
    { value: 25,  label: '¼' },
    { value: 50,  label: 'Mid' },
    { value: 75,  label: '¾' },
    { value: 100, label: 'Max' },
  ]
}

// Dialog interaction
const openBtn = document.getElementById('open-dialog-btn')
const dialog = document.querySelector<any>('#demo-dialog')
openBtn?.addEventListener('click', () => dialog?.open())

const openNonModalBtn = document.getElementById('open-dialog-nonmodal-btn')
const nonModalDialog = document.querySelector<any>('#demo-dialog-nonmodal')
openNonModalBtn?.addEventListener('click', () => nonModalDialog?.open())

// Detail interaction
const demoDetail = document.querySelector<any>('#demo-detail')
document.getElementById('detail-open-btn')?.addEventListener('click', () => demoDetail?.open())
document.getElementById('detail-close-btn')?.addEventListener('click', () => demoDetail?.close())
document.getElementById('detail-toggle-btn')?.addEventListener('click', () => demoDetail?.toggle())

// Tag dismiss demo - remove tag on dismiss
document.getElementById('tag-dismissible-row')?.addEventListener('dismiss', (e: Event) => {
  ;(e.target as HTMLElement).remove()
})

// --- Event logging ---
const log = document.getElementById('event-log')!
const clearBtn = document.getElementById('clear-log')!

function appendLog(msg: string) {
  const line = document.createElement('div')
  line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`
  log.prepend(line)
  // Keep max 50 lines
  while (log.children.length > 50) log.lastChild?.remove()
}

clearBtn.addEventListener('click', () => { log.innerHTML = '' })

// Listen for component events on body (they bubble)
const events = ['change', 'field-change', 'field-reset', 'field-clear', 'button-click', 'alert-close', 'dialog-open', 'dialog-close', 'tab-change', 'open', 'close']
events.forEach(eventName => {
  document.body.addEventListener(eventName, ((e: CustomEvent) => {
    const tag = (e.target as HTMLElement).tagName.toLowerCase()
    let detail = ''
    try {
      if (e.detail) {
        // Filter out DOM element references before stringifying
        const safe = Object.fromEntries(
          Object.entries(e.detail).filter(([, v]) => !(v instanceof HTMLElement))
        )
        detail = Object.keys(safe).length ? JSON.stringify(safe) : ''
      }
    } catch { /* ignore */ }
    appendLog(`${tag} - ${eventName}${detail ? ' ' + detail : ''}`)
  }) as EventListener)
})

// --- Theme switching ---

let isDark = localStorage.getItem('aeico-demo-theme') === 'dark'

function applyTheme(silent = false) {
  const btn = document.getElementById('theme-toggle')
  if (isDark) {
    document.documentElement.setAttribute('color-mode', 'dark')
    if (btn) btn.textContent = '☀️ Light'
  } else {
    document.documentElement.removeAttribute('color-mode')
    if (btn) btn.textContent = '🌙 Dark'
  }
  if (!silent) appendLog(`theme - ${isDark ? 'dark' : 'light'}`)
  // Sync theme to embedded iframe (when acting as shell)
  const frame = document.getElementById('content-frame') as HTMLIFrameElement | null
  frame?.contentWindow?.postMessage({ type: 'aeico-theme', dark: isDark }, '*')
}

document.getElementById('theme-toggle')?.addEventListener('click', () => {
  isDark = !isDark
  localStorage.setItem('aeico-demo-theme', isDark ? 'dark' : 'light')
  applyTheme()
})

// Sync theme from embedded iframe (when running standalone)
window.addEventListener('message', (e: MessageEvent) => {
  if (e.data?.type === 'aeico-theme') {
    isDark = Boolean(e.data.dark)
    localStorage.setItem('aeico-demo-theme', isDark ? 'dark' : 'light')
    applyTheme(true)
  }
})

// Apply persisted theme on startup (silent - no event log entry)
if (isDark) applyTheme(true)

// --- Radius switching ---

// All possible radius class names
const RADIUS_CLASSES = [
  'ae-radius-square',
  'ae-radius-xs',
  'ae-radius-sm',
  'ae-radius-md',
  'ae-radius-lg',
  'ae-radius-xl',
  'ae-radius-pill',
  'ae-radius-circle',
] as const

let currentRadius = 'sm'
;(window as any).__aeicoRadius = currentRadius

function applyRadius(value: string) {
  ;(window as any).__aeicoRadius = value

  // Only sync to the iframe - the shell itself never changes radius
  const frame = document.getElementById('content-frame') as HTMLIFrameElement | null
  if (frame?.contentWindow) {
    frame.contentWindow.postMessage({ type: 'aeico-radius', value }, '*')
  }

  appendLog(`radius - ${value}`)
}

// Handle dropdown select
const radiusDropdown = document.getElementById('radius-dropdown')
radiusDropdown?.addEventListener('select', (e: Event) => {
  const detail = (e as CustomEvent).detail
  const value = detail?.value as string | undefined
  if (value && RADIUS_CLASSES.includes(`ae-radius-${value}` as typeof RADIUS_CLASSES[number])) {
    currentRadius = value
    applyRadius(value)
  }
})

// --- Language switching ---

function syncLangButtons() {
  const enBtn = document.getElementById('lang-en')
  const zhBtn = document.getElementById('lang-zh')
  if (enBtn) enBtn.setAttribute('color', currentLang === 'en' ? 'primary' : 'default')
  if (zhBtn) zhBtn.setAttribute('color', currentLang === 'zh' ? 'primary' : 'default')
}

function switchLang(lang: SupportedLang) {
  if (lang === currentLang) return
  currentLang = lang
  applyLocaleToFields(LOCALES[lang])
  syncLangButtons()
  appendLog(`language switched - ${lang}`)
}

document.getElementById('lang-en')?.addEventListener('click', () => switchLang('en'))
document.getElementById('lang-zh')?.addEventListener('click', () => switchLang('zh'))

// Init button states after DOM is ready
syncLangButtons()

// --- Dropdown events ---
document.querySelectorAll<any>('.dropdown-demo').forEach(el => {
  el.addEventListener('select', (e: CustomEvent) => {
    appendLog(`dropdown select - value: "${e.detail?.value}", label: "${e.detail?.label}"`)
  })
  el.addEventListener('open', () => appendLog('dropdown open'))
  el.addEventListener('close', () => appendLog('dropdown close'))
})

// --- Field Label demos ---
const labelDemoSelect = document.querySelector<any>('#label-demo-select')
if (labelDemoSelect) labelDemoSelect.options = FRUIT_OPTIONS

const labelDemoSelectLeft = document.querySelector<any>('#label-demo-select-left')
if (labelDemoSelectLeft) labelDemoSelectLeft.options = COLOR_OPTIONS

const tierOptions = [
  { label: 'Free', value: 'free' },
  { label: 'Pro', value: 'pro' },
  { label: 'Enterprise', value: 'enterprise' },
]
const labelDemoRg = document.querySelector<any>('#label-demo-rg')
if (labelDemoRg) labelDemoRg.options = tierOptions

const labelDemoRgLeft = document.querySelector<any>('#label-demo-rg-left')
if (labelDemoRgLeft) {
  labelDemoRgLeft.options = tierOptions
  labelDemoRgLeft.mode = 'button-group'
}
