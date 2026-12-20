import { expect } from '@esm-bundle/chai'
import { mount, unmountAll, updated, whenDefined } from '../helpers/mount.js'
import Table from '../../src/table/table.js'
import type { TableColumn } from '../../src/table/defines.js'

const TAG_NAME = 'ae-table'

const columns: TableColumn[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'age', label: 'Age', sortable: true },
]

const data = [
  { name: 'Carol', age: 35 },
  { name: 'Alice', age: 25 },
  { name: 'Bob', age: 30 },
]

/** Wait two frames: one for the table render, one for nested components. */
async function settle() {
  await updated()
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
}

/** Mounts a bordered table with the standard columns/data applied. */
async function mountWithData(html = `<${TAG_NAME} bordered></${TAG_NAME}>`): Promise<Table> {
  const el = await mount<Table>(html)
  el.columns = columns
  el.data = data
  await settle()
  return el
}

function embeddedRows(el: Table): number {
  return el.shadowRoot!.querySelectorAll('ae-card .table-wrap > table tbody tr').length
}

function dialogOf(el: Table) {
  return el.shadowRoot!.querySelector('ae-dialog')!
}

before(async () => {
  Table.define('table')
  await whenDefined(TAG_NAME)
})

afterEach(() => {
  // Close any open modal dialogs: showModal blocks the document and can hang
  // subsequent test files.
  document.querySelectorAll('dialog[open]').forEach((d) => (d as HTMLDialogElement).close())
  unmountAll()
})

describe('Table', () => {
  describe('registration', () => {
    it('is registered as ae-table', () => {
      expect(customElements.get(TAG_NAME)).to.equal(Table)
    })

    it('createElement returns a Table instance', () => {
      const el = document.createElement(TAG_NAME)
      expect(el).to.be.instanceOf(Table)
      expect(el.shadowRoot).to.not.be.null
    })

    it('has at least one adopted stylesheet', async () => {
      const el = await mount<Table>(`<${TAG_NAME}></${TAG_NAME}>`)
      expect(el.shadowRoot!.adoptedStyleSheets.length).to.be.greaterThan(0)
    })
  })

  describe('data rendering', () => {
    it('renders header cells from columns', async () => {
      const el = await mountWithData()
      const headers = [...el.shadowRoot!.querySelectorAll('thead th')]
      expect(headers.map((h) => h.textContent!.trim())).to.eql(['Name', 'Age'])
    })

    it('renders rows from data', async () => {
      const el = await mountWithData()
      const rows = el.shadowRoot!.querySelectorAll('tbody tr')
      expect(rows.length).to.equal(3)
      expect(rows[0].children[0].textContent).to.equal('Carol')
      expect(rows[1].children[0].textContent).to.equal('Alice')
      expect(rows[2].children[1].textContent).to.equal('30')
    })

    it('wraps in ae-card when bordered', async () => {
      const el = await mountWithData()
      expect(el.shadowRoot!.querySelector('ae-card')).to.not.be.null
    })

    it('does not wrap in ae-card when bordered is false', async () => {
      const el = await mountWithData(`<${TAG_NAME} bordered="false"></${TAG_NAME}>`)
      expect(el.shadowRoot!.querySelector('ae-card')).to.be.null
      expect(el.shadowRoot!.querySelector('table')).to.not.be.null
    })

    it('renders default slot content when data is empty', async () => {
      const el = await mount<Table>(`
        <${TAG_NAME}>
          <table><tr><td>native</td></tr></table>
        </${TAG_NAME}>
      `)
      const slot = el.shadowRoot!.querySelector('slot:not([name])') as HTMLSlotElement
      expect(slot.assignedNodes({ flatten: true }).length).to.be.greaterThan(0)
    })
  })

  describe('sorting', () => {
    it('sorts ascending on first click', async () => {
      const el = await mountWithData()
      const btn = el.shadowRoot!.querySelector('th button') as HTMLButtonElement
      btn.click()
      await settle()
      const first = el.shadowRoot!.querySelector('tbody tr td')
      expect(first!.textContent).to.equal('Alice')
    })

    it('sorts descending on second click', async () => {
      const el = await mountWithData()
      const btn = el.shadowRoot!.querySelector('th button') as HTMLButtonElement
      btn.click()
      await settle()
      btn.click()
      await settle()
      const first = el.shadowRoot!.querySelector('tbody tr td')
      expect(first!.textContent).to.equal('Carol')
    })

    it('emits sort-change with field and order', async () => {
      const el = await mountWithData()
      const events: CustomEvent[] = []
      el.addEventListener('sort-change', (e) => events.push(e as CustomEvent))
      const btns = el.shadowRoot!.querySelectorAll('th button')
      ;(btns[0] as HTMLButtonElement).click()
      ;(btns[0] as HTMLButtonElement).click()
      ;(btns[1] as HTMLButtonElement).click()
      await settle()
      expect(events.map((e) => e.detail)).to.eql([
        { field: 'name', order: 'asc' },
        { field: 'name', order: 'desc' },
        { field: 'age', order: 'asc' },
      ])
    })
  })

  describe('pagination (internal)', () => {
    it('slices data by pageSize and renders pagination', async () => {
      const el = await mountWithData()
      el.pageSize = 2
      el.paginationMode = 'internal'
      await settle()
      expect(el.shadowRoot!.querySelectorAll('tbody tr').length).to.equal(2)
      expect(el.shadowRoot!.querySelector('ae-pagination')).to.not.be.null
    })

    it('emits page-change when pagination changes', async () => {
      const el = await mountWithData()
      el.pageSize = 2
      el.paginationMode = 'internal'
      await settle()
      const events: CustomEvent[] = []
      el.addEventListener('page-change', (e) => events.push(e as CustomEvent))
      const pag = el.shadowRoot!.querySelector('ae-pagination')!
      const next = pag.shadowRoot!.querySelector('[part="next"]') as HTMLButtonElement
      next.click()
      await settle()
      expect(events.length).to.equal(1)
      expect(events[0].detail).to.eql({ page: 2, pageSize: 2 })
    })
  })

  describe('pagination (external)', () => {
    it('does not slice data; forwards page-change', async () => {
      const el = await mount<Table>(`<ae-table pagination-mode="external"></ae-table>`)
      el.columns = columns
      el.data = data
      el.total = 50
      el.pageSize = 10
      await settle()
      expect(el.shadowRoot!.querySelectorAll('tbody tr').length).to.equal(3)
      const events: CustomEvent[] = []
      el.addEventListener('page-change', (e) => events.push(e as CustomEvent))
      const pag = el.shadowRoot!.querySelector('ae-pagination')!
      const next = pag.shadowRoot!.querySelector('[part="next"]') as HTMLButtonElement
      next.click()
      await settle()
      expect(events[0].detail).to.eql({ page: 2, pageSize: 10 })
    })
  })

  describe('pagination hidden', () => {
    it('does not render footer in none mode', async () => {
      const el = await mount<Table>(`<ae-table pagination-mode="none"></ae-table>`)
      el.columns = columns
      el.data = data
      await settle()
      expect(el.shadowRoot!.querySelector('.table-footer')).to.be.null
    })
  })

  describe('label', () => {
    it('no header renders when no label and no header slot content', async () => {
      const el = await mountWithData()
      const card = el.shadowRoot!.querySelector('ae-card')!
      expect(card.hasAttribute('has-header')).to.be.false
      expect(getComputedStyle(card.shadowRoot!.querySelector('header')!).display).to.equal('none')
    })

    it('renders label text in the card header bar', async () => {
      const el = await mountWithData(`<${TAG_NAME} bordered label="Users"></${TAG_NAME}>`)
      const label = el.shadowRoot!.querySelector('[part="label"]')!
      expect(label.textContent).to.equal('Users')
      expect(label.getBoundingClientRect().height).to.be.greaterThan(0)
    })

    it('header slot content renders without label', async () => {
      const el = await mount<Table>(`<${TAG_NAME} bordered><div slot="header">Toolbar</div></${TAG_NAME}>`)
      await settle()
      const card = el.shadowRoot!.querySelector('ae-card')!
      expect(card.hasAttribute('has-header')).to.be.true
      const toolbar = el.querySelector('[slot="header"]')!
      expect(toolbar.getBoundingClientRect().height).to.be.greaterThan(0)
    })

    it('label prop is reflected as attribute', async () => {
      const el = await mount<Table>(`<${TAG_NAME} bordered label="Users"></${TAG_NAME}>`)
      expect(el.getAttribute('label')).to.equal('Users')
    })
  })

  describe('expandable', () => {
    async function mountExpandable(html = `<${TAG_NAME} bordered expandable page-size="2" label="Users"></${TAG_NAME}>`) {
      const el = await mount<Table>(html)
      el.columns = columns
      el.data = data
      await settle()
      return el
    }

    function expandButton(el: Table): HTMLButtonElement {
      return el.shadowRoot!.querySelector('.expand-btn') as HTMLButtonElement
    }

    it('renders expand button in card header', async () => {
      const el = await mountExpandable()
      expect(expandButton(el)).to.not.be.null
      const card = el.shadowRoot!.querySelector('ae-card')!
      expect(card.hasAttribute('has-header')).to.be.true
    })

    it('does not render button without expandable', async () => {
      const el = await mountWithData()
      expect(el.shadowRoot!.querySelector('.expand-btn')).to.be.null
    })

    it('expandable alone triggers header row without label', async () => {
      const el = await mount<Table>(`<${TAG_NAME} bordered expandable></${TAG_NAME}>`)
      el.columns = columns
      el.data = data
      await settle()
      const card = el.shadowRoot!.querySelector('ae-card')!
      expect(card.hasAttribute('has-header')).to.be.true
      expect(getComputedStyle(card.shadowRoot!.querySelector('header')!).display).to.not.equal('none')
    })

    it('opening the dialog emits expand', async () => {
      const el = await mountExpandable()
      const events: CustomEvent[] = []
      el.addEventListener('expand', (e) => events.push(e as CustomEvent))
      expandButton(el).click()
      await settle()
      const dialog = dialogOf(el)
      expect(dialog.isOpen()).to.be.true
      expect(events.length).to.equal(1)
      dialog.close()
      await settle()
    })

    it('dialog paginates the full dataset with its own page state', async () => {
      const el = await mountExpandable()
      expandButton(el).click()
      await settle()
      const dialog = dialogOf(el)
      expect(dialog.isOpen()).to.be.true
      // embedded table: pageSize 2 -> 2 rows; dialog: own state, default 25/page -> all 3
      expect(embeddedRows(el)).to.equal(2)
      expect(dialog.querySelectorAll('.table-wrap tbody tr').length).to.equal(data.length)
      // dialog has its own pagination bar with a page-size picker
      expect(dialog.querySelector('ae-pagination')).to.not.be.null
      expect(dialog.querySelector('ae-select[slot="page-size"]')).to.not.be.null
      dialog.close()
      await settle()
    })

    it('dialog page-size picker drives dialog rows', async () => {
      const el = await mountExpandable()
      expandButton(el).click()
      await settle()
      const dialog = dialogOf(el)
      const select = dialog.querySelector('ae-select[slot="page-size"]') as HTMLElement & { value: string }
      expect(select).to.not.be.null
      select.value = '2'
      select.dispatchEvent(new CustomEvent('change', { bubbles: true }))
      await settle()
      expect(dialog.querySelectorAll('.table-wrap tbody tr').length).to.equal(2)
      const summary = dialog.querySelector('ae-pagination')!.shadowRoot!.querySelector('[part="summary"]')!
      expect(summary.textContent).to.equal('1–2 of 3')
      dialog.close()
      await settle()
    })

    it('closing the dialog does not hang the document', async () => {
      const el = await mountExpandable()
      expandButton(el).click()
      await settle()
      const dialog = dialogOf(el)
      expect(dialog.isOpen()).to.be.true
      dialog.close()
      await settle()
      expect(dialog.isOpen()).to.be.false
    })

    it('dialog paging state is independent from the embedded table', async () => {
      const el = await mountExpandable()
      expandButton(el).click()
      await settle()
      // embedded stays on page 1 (2 rows); dialog shows all 3 rows at 25/page
      expect(embeddedRows(el)).to.equal(2)
      const dialog = dialogOf(el)
      expect(dialog.querySelectorAll('.table-wrap tbody tr').length).to.equal(3)
      dialog.close()
      await settle()
    })
  })
})
