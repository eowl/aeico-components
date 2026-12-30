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

const bigData = Array.from({ length: 12 }, (_, i) => ({
  name: `User ${i + 1}`,
  age: 20 + i,
}))

async function settle() {
  await updated()
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
}

async function mountWithData(html = `<${TAG_NAME} bordered></${TAG_NAME}>`): Promise<Table> {
  const el = await mount<Table>(html)
  el.columns = columns
  el.rows = data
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

  describe('column render callback', () => {
    it('renders rich cell content via the render callback', async () => {
      const el = await mount<Table>(`<${TAG_NAME} bordered></${TAG_NAME}>`)
      const linkColumns: TableColumn[] = [
        {
          key: 'name',
          label: 'Name',
          render: (value, row, tags) => {
            tags.a({ href: `/users/${(row as any).id}`, part: 'cell-link' }, () => {
              tags.span({ textContent: String(value) })
            })
          },
        },
        { key: 'age', label: 'Age' },
      ]
      el.columns = linkColumns
      el.rows = [
        { name: 'Alice', age: 25, id: 1 },
        { name: 'Bob', age: 30, id: 2 },
      ]
      await settle()
      const link = el.shadowRoot!.querySelector('tbody tr td a[part="cell-link"]') as HTMLAnchorElement
      expect(link).to.not.be.null
      expect(link.getAttribute('href')).to.equal('/users/1')
      expect(link.textContent).to.equal('Alice')
    })

    it('sorts by the raw value even with a render callback', async () => {
      const el = await mount<Table>(`<${TAG_NAME} bordered></${TAG_NAME}>`)
      el.columns = [
        {
          key: 'name',
          label: 'Name',
          sortable: true,
          render: (value, _row, tags) => {
            tags.b({ textContent: String(value) })
          },
        },
      ]
      el.rows = data
      await settle()
      ;(el.shadowRoot!.querySelector('th button') as HTMLButtonElement).click()
      await settle()
      const first = el.shadowRoot!.querySelector('tbody tr td')!.textContent
      expect(first).to.equal('Alice')
    })
  })

  describe('sub-element markup mode', () => {
    it('renders head/body/row/cell sub-elements into the shadow table', async () => {
      const el = await mount<Table>(`
        <${TAG_NAME} bordered>
          <ae-table-head>
            <ae-table-head-cell column="name" sortable>Name</ae-table-head-cell>
            <ae-table-head-cell column="age" align="right">Age</ae-table-head-cell>
          </ae-table-head>
          <ae-table-body>
            <ae-table-row>
              <ae-table-cell><a href="/u/1" id="link-alice">Alice</a></ae-table-cell>
              <ae-table-cell><ae-badge>25</ae-badge></ae-table-cell>
            </ae-table-row>
            <ae-table-row>
              <ae-table-cell>Bob</ae-table-cell>
              <ae-table-cell>30</ae-table-cell>
            </ae-table-row>
          </ae-table-body>
        </${TAG_NAME}>
      `)
      await settle()
      const ths = [...el.shadowRoot!.querySelectorAll('thead th')]
      expect(ths.map((t) => t.textContent!.trim())).to.eql(['Name', 'Age'])
      const rows = el.shadowRoot!.querySelectorAll('tbody tr')
      expect(rows.length).to.equal(2)
      // rich content moved into shadow td
      const link = el.shadowRoot!.querySelector('tbody tr td a#link-alice') as HTMLAnchorElement
      expect(link).to.not.be.null
      expect(link.getAttribute('href')).to.equal('/u/1')
    })

    it('sorts body rows via head-cell sortable', async () => {
      const el = await mount<Table>(`
        <${TAG_NAME} bordered>
          <ae-table-head>
            <ae-table-head-cell column="name" sortable>Name</ae-table-head-cell>
          </ae-table-head>
          <ae-table-body>
            <ae-table-row><ae-table-cell>Carol</ae-table-cell></ae-table-row>
            <ae-table-row><ae-table-cell>Alice</ae-table-cell></ae-table-row>
            <ae-table-row><ae-table-cell>Bob</ae-table-cell></ae-table-row>
          </ae-table-body>
        </${TAG_NAME}>
      `)
      await settle()
      ;(el.shadowRoot!.querySelector('th button') as HTMLButtonElement).click()
      await settle()
      const names = [...el.shadowRoot!.querySelectorAll('tbody tr td')].map((td) => td.textContent!.trim())
      expect(names).to.eql(['Alice', 'Bob', 'Carol'])
    })

    it('does not enter sub-element mode when rows prop is set', async () => {
      const el = await mount<Table>(`
        <${TAG_NAME} bordered>
          <ae-table-head>
            <ae-table-head-cell column="name">Name</ae-table-head-cell>
          </ae-table-head>
        </${TAG_NAME}>
      `)
      el.rows = data
      await settle()
      expect((el as any)._hasSubElements).to.be.false
      expect(el.shadowRoot!.querySelectorAll('tbody tr').length).to.equal(3)
    })

    it('paginates body rows with a slotted pagination', async () => {
      const el = await mount<Table>(`
        <${TAG_NAME} bordered>
          <ae-table-head>
            <ae-table-head-cell column="name" sortable>Name</ae-table-head-cell>
          </ae-table-head>
          <ae-table-body>
            <ae-table-row><ae-table-cell>U1</ae-table-cell></ae-table-row>
            <ae-table-row><ae-table-cell>U2</ae-table-cell></ae-table-row>
            <ae-table-row><ae-table-cell>U3</ae-table-cell></ae-table-row>
            <ae-table-row><ae-table-cell>U4</ae-table-cell></ae-table-row>
            <ae-table-row><ae-table-cell>U5</ae-table-cell></ae-table-row>
            <ae-table-row><ae-table-cell>U6</ae-table-cell></ae-table-row>
          </ae-table-body>
          <ae-pagination slot="pagination" mode="simple" total="6" page-size="4"></ae-pagination>
        </${TAG_NAME}>
      `)
      await settle()
      expect(el.shadowRoot!.querySelectorAll('tbody tr').length).to.equal(4)
      const pag = el.querySelector('ae-pagination')!
      const next = pag.shadowRoot!.querySelector('[part="next"]') as HTMLButtonElement
      next.click()
      await settle()
      const names = [...el.shadowRoot!.querySelectorAll('tbody tr td')].map((td) => td.textContent!.trim())
      expect(names).to.eql(['U5', 'U6'])
    })

    it('expand dialog clones cells and shows all rows without pagination', async () => {
      const el = await mount<Table>(`
        <${TAG_NAME} bordered>
          <ae-table-head>
            <ae-table-head-cell column="name" sortable>Name</ae-table-head-cell>
          </ae-table-head>
          <ae-table-body>
            <ae-table-row><ae-table-cell><a href="/u/6" id="u6-link">U6</a></ae-table-cell></ae-table-row>
            <ae-table-row><ae-table-cell>U5</ae-table-cell></ae-table-row>
            <ae-table-row><ae-table-cell>U4</ae-table-cell></ae-table-row>
            <ae-table-row><ae-table-cell>U3</ae-table-cell></ae-table-row>
            <ae-table-row><ae-table-cell>U2</ae-table-cell></ae-table-row>
            <ae-table-row><ae-table-cell>U1</ae-table-cell></ae-table-row>
          </ae-table-body>
          <ae-pagination slot="pagination" mode="simple" total="6" page-size="4"></ae-pagination>
        </${TAG_NAME}>
      `)
      await settle()
      // go to page 2 so the dialog proves it renders rows the embedded table doesn't
      const pag = el.querySelector('ae-pagination')!
      const next = pag.shadowRoot!.querySelector('[part="next"]') as HTMLButtonElement
      next.click()
      await settle()
      await el.expand()
      await settle()
      const dialog = dialogOf(el)
      expect(dialog.isOpen()).to.be.true
      expect(dialog.querySelector('ae-pagination')).to.be.null
      const dialogRows = dialog.querySelectorAll('.table-wrap tbody tr')
      expect(dialogRows.length).to.equal(6)
      // clones preserve content (link href) without stealing ownership
      const cloneLink = dialog.querySelector('a[href="/u/6"]')
      expect(cloneLink).to.not.be.null
      // the embedded table still owns the original cell node
      expect(el.shadowRoot!.querySelector('tbody tr td')!.textContent).to.not.be.empty
      dialog.close()
      await settle()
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

  describe('pagination slot', () => {
    async function mountWithSlotPagination(
      html = `
        <${TAG_NAME} bordered>
          <ae-pagination slot="pagination" mode="simple" total="12" page-size="5"></ae-pagination>
        </${TAG_NAME}>
      `,
    ) {
      const el = await mount<Table>(html)
      el.columns = columns
      el.rows = bigData
      await settle()
      return el
    }

    it('adopts the slotted pagination total and page size for data slicing', async () => {
      const el = await mountWithSlotPagination()
      expect(el.shadowRoot!.querySelectorAll('tbody tr').length).to.equal(5)
      expect(el.shadowRoot!.querySelector('.table-footer')).to.not.be.null
      expect(el.querySelectorAll('ae-pagination[slot="pagination"]').length).to.equal(1)
    })

    it('emits page-change and slices rows when the slotted pagination changes', async () => {
      const el = await mountWithSlotPagination()
      const events: CustomEvent[] = []
      el.addEventListener('page-change', (e) => events.push(e as CustomEvent))
      const pag = el.querySelector('ae-pagination')!
      const next = pag.shadowRoot!.querySelector('[part="next"]') as HTMLButtonElement
      next.click()
      await settle()
      expect(el.shadowRoot!.querySelectorAll('tbody tr').length).to.equal(5)
      expect(events[0].detail).to.eql({ page: 2, pageSize: 5 })
    })

    it('uses the slotted total to compute the last page (server-side data)', async () => {
      const el = await mountWithSlotPagination()
      // 12 rows at 5/page -> 3 pages; the last page shows the remaining 2 rows.
      const pag = el.querySelector('ae-pagination')!
      const next = pag.shadowRoot!.querySelector('[part="next"]') as HTMLButtonElement
      next.click()
      await settle()
      next.click()
      await settle()
      expect(el.shadowRoot!.querySelectorAll('tbody tr').length).to.equal(2)
    })

    it('shows all rows when the slotted pagination has no total', async () => {
      const el = await mount<Table>(`
        <${TAG_NAME} bordered>
          <ae-pagination slot="pagination" mode="simple" page-size="5"></ae-pagination>
        </${TAG_NAME}>
      `)
      el.columns = columns
      el.rows = data
      await settle()
      expect(el.shadowRoot!.querySelectorAll('tbody tr').length).to.equal(3)
    })
  })

  describe('no pagination', () => {
    it('renders no footer and shows all rows without slot content', async () => {
      const el = await mount<Table>(`<${TAG_NAME} bordered></${TAG_NAME}>`)
      el.columns = columns
      el.rows = bigData
      await settle()
      expect(el.shadowRoot!.querySelector('.table-footer')).to.be.null
      expect(el.shadowRoot!.querySelector('ae-pagination')).to.be.null
      expect(el.shadowRoot!.querySelectorAll('tbody tr').length).to.equal(bigData.length)
    })

    it('does not render a footer without data', async () => {
      const el = await mount<Table>(`<${TAG_NAME}></${TAG_NAME}>`)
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

    it('header-start slot content renders without label', async () => {
      const el = await mount<Table>(`<${TAG_NAME} bordered><div slot="header-start">Toolbar</div></${TAG_NAME}>`)
      await settle()
      const card = el.shadowRoot!.querySelector('ae-card')!
      expect(card.hasAttribute('has-header')).to.be.true
      const toolbar = el.querySelector('[slot="header-start"]')!
      expect(toolbar.getBoundingClientRect().height).to.be.greaterThan(0)
    })

    it('header-end slot content renders next to user actions', async () => {
      const el = await mount<Table>(
        `<${TAG_NAME} bordered><button slot="header-end" id="download-btn">Download</button></${TAG_NAME}>`,
      )
      el.columns = columns
      el.rows = data
      await settle()
      const card = el.shadowRoot!.querySelector('ae-card')!
      expect(card.hasAttribute('has-header')).to.be.true
      const end = card.shadowRoot!.querySelector('.header .end')!
      const flattened = end
        .querySelector('slot')!
        .assignedElements({ flatten: true })
      const ids = flattened.map((n) => (n as HTMLElement).id)
      expect(ids).to.include('download-btn')
    })

    it('label prop is reflected as attribute', async () => {
      const el = await mount<Table>(`<${TAG_NAME} bordered label="Users"></${TAG_NAME}>`)
      expect(el.getAttribute('label')).to.equal('Users')
    })
  })

  describe('expand dialog', () => {
    async function mountExpandable(
      html = `<${TAG_NAME} bordered label="Users">
        <ae-pagination slot="pagination" mode="simple" total="3" page-size="2">
          <ae-select slot="page-size">
            <ae-select-option value="2">2</ae-select-option>
            <ae-select-option value="3">3</ae-select-option>
          </ae-select>
        </ae-pagination>
      </${TAG_NAME}>`,
    ) {
      const el = await mount<Table>(html)
      el.columns = columns
      el.rows = data
      await settle()
      return el
    }

    it('renders no dialog before expand() is called', async () => {
      const el = await mountExpandable()
      expect(el.shadowRoot!.querySelector('ae-dialog')).to.be.null
    })

    it('opening the dialog emits expand', async () => {
      const el = await mountExpandable()
      const events: CustomEvent[] = []
      el.addEventListener('expand', (e) => events.push(e as CustomEvent))
      await el.expand()
      await settle()
      const dialog = dialogOf(el)
      expect(dialog.isOpen()).to.be.true
      expect(events.length).to.equal(1)
      dialog.close()
      await settle()
    })

    it('dialog paginates the full dataset with its own page state', async () => {
      const el = await mountExpandable()
      await el.expand()
      await settle()
      const dialog = dialogOf(el)
      expect(dialog.isOpen()).to.be.true
      expect(embeddedRows(el)).to.equal(2)
      expect(dialog.querySelectorAll('.table-wrap tbody tr').length).to.equal(data.length)
      expect(dialog.querySelector('ae-pagination')).to.not.be.null
      expect(dialog.querySelector('ae-select[slot="page-size"]')).to.not.be.null
      dialog.close()
      await settle()
    })

    it('dialog has no pagination when the table has no pagination slot', async () => {
      const el = await mountExpandable(`<${TAG_NAME} bordered label="Users"></${TAG_NAME}>`)
      await el.expand()
      await settle()
      const dialog = dialogOf(el)
      expect(dialog.querySelector('ae-pagination')).to.be.null
      expect(dialog.querySelector('.table-footer')).to.be.null
      expect(dialog.querySelectorAll('.table-wrap tbody tr').length).to.equal(data.length)
      dialog.close()
      await settle()
    })

    it('dialog page-size picker drives dialog rows', async () => {
      const el = await mountExpandable()
      await el.expand()
      await settle()
      const dialog = dialogOf(el)
      const select = dialog.querySelector('ae-select[slot="page-size"]') as HTMLElement & { value: string }
      expect(select).to.not.be.null
      select.value = '2'
      select.dispatchEvent(new CustomEvent('change', { bubbles: true }))
      await settle()
      expect(dialog.querySelectorAll('.table-wrap tbody tr').length).to.equal(2)
      dialog.close()
      await settle()
    })

    it('closing the dialog does not hang the document', async () => {
      const el = await mountExpandable()
      await el.expand()
      await settle()
      const dialog = dialogOf(el)
      expect(dialog.isOpen()).to.be.true
      dialog.close()
      await settle()
      expect(dialog.isOpen()).to.be.false
    })

    it('dialog paging state is independent from the embedded table', async () => {
      const el = await mountExpandable()
      await el.expand()
      await settle()
      expect(embeddedRows(el)).to.equal(2)
      const dialog = dialogOf(el)
      expect(dialog.querySelectorAll('.table-wrap tbody tr').length).to.equal(data.length)
      dialog.close()
      await settle()
    })
  })

  describe('search slot', () => {
    async function mountSearchable(
      html = `
        <${TAG_NAME} bordered>
          <ae-text-input slot="search" clearable placeholder="Search..."></ae-text-input>
        </${TAG_NAME}>
      `,
    ): Promise<Table> {
      const el = await mount<Table>(html)
      el.columns = columns
      el.rows = data
      await settle()
      return el
    }

    async function type(el: Table, query: string) {
      const ti = el.querySelector('[slot="search"]')!
      const input = ti.shadowRoot!.querySelector('input') as HTMLInputElement
      input.value = query
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await new Promise((r) => setTimeout(r, 400))
      await settle()
    }

    it('projects the slotted search input into the card header', async () => {
      const el = await mountSearchable()
      const card = el.shadowRoot!.querySelector('ae-card')!
      expect(card.hasAttribute('has-header')).to.be.true
      const searchSlot = el.shadowRoot!.querySelector('slot[name="search"]') as HTMLSlotElement
      expect(searchSlot.assignedElements({ flatten: true }).length).to.equal(1)
    })

    it('filters rows with the default fuzzy match', async () => {
      const el = await mountSearchable()
      await type(el, 'ali')
      expect(embeddedRows(el)).to.equal(1)
      expect(el.shadowRoot!.querySelector('tbody tr td')!.textContent).to.equal('Alice')
    })

    it('restores all rows when cleared', async () => {
      const el = await mountSearchable()
      await type(el, 'bob')
      expect(embeddedRows(el)).to.equal(1)
      await type(el, '')
      expect(embeddedRows(el)).to.equal(3)
    })

    it('supports a custom searchFn', async () => {
      const el = await mountSearchable()
      el.searchFn = (query, row) => String(row.age) === query
      await settle()
      await type(el, '25')
      expect(embeddedRows(el)).to.equal(1)
      expect(el.shadowRoot!.querySelector('tbody tr td')!.textContent).to.equal('Alice')
    })

    it('emits debounced search-change events', async () => {
      const el = await mountSearchable()
      const events: CustomEvent[] = []
      el.addEventListener('search-change', (e) => events.push(e as CustomEvent))
      await type(el, 'ali')
      expect(events.length).to.equal(1)
      expect(events[0].detail).to.eql({ query: 'ali' })
    })

    it('resets the page to 1 when searching', async () => {
      const el = await mount<Table>(`
        <${TAG_NAME} bordered>
          <ae-text-input slot="search"></ae-text-input>
          <ae-pagination slot="pagination" mode="simple" total="12" page-size="5"></ae-pagination>
        </${TAG_NAME}>
      `)
      el.columns = columns
      el.rows = bigData
      await settle()
      const pag = el.querySelector('ae-pagination')!
      ;(pag.shadowRoot!.querySelector('[part="next"]') as HTMLButtonElement).click()
      await settle()
      expect(embeddedRows(el)).to.equal(5)
      await type(el, 'User 1')
      expect(embeddedRows(el)).to.be.lessThan(5)
      expect((el as any)._page).to.equal(1)
    })

    it('applies the search to the expand dialog', async () => {
      const el = await mountSearchable()
      await type(el, 'bob')
      await el.expand()
      await settle()
      const dialog = dialogOf(el)
      expect(dialog.querySelectorAll('.table-wrap tbody tr').length).to.equal(1)
      dialog.close()
      await settle()
    })

    it('no header renders without a search slot', async () => {
      const el = await mountWithData()
      const card = el.shadowRoot!.querySelector('ae-card')!
      expect(card.hasAttribute('has-header')).to.be.false
    })
  })
})
