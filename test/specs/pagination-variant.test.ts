import { expect } from '@esm-bundle/chai'
import { mount, unmountAll, updated, whenDefined } from '../helpers/mount.js'
import Pagination from '../../src/pagination/pagination.js'

const TAG_NAME = 'ae-pagination'

before(async () => {
  Pagination.define('pagination')
  await whenDefined(TAG_NAME)
})

afterEach(() => unmountAll())

describe('Pagination variant and mode', () => {
  describe('variant', () => {
    for (const variant of ['subtle', 'surface', 'filled', 'outlined', 'plain'] as const) {
      it(`sets variant="${variant}" via attribute`, async () => {
        const el = await mount<Pagination>(`<ae-pagination total="100" variant="${variant}"></ae-pagination>`)
        await updated()
        expect(el.variant).to.equal(variant)
        expect(el.getAttribute('variant')).to.equal(variant)
      })
    }
  })

  describe('mode', () => {
    it('defaults to numbers with page number buttons', async () => {
      const el = await mount<Pagination>(`<ae-pagination total="100"></ae-pagination>`)
      expect(el.mode).to.equal('numbers')
      expect(el.shadowRoot!.querySelectorAll('[part="item"]').length).to.be.greaterThan(0)
    })

    it('mode="input" renders input and total label', async () => {
      const el = await mount<Pagination>(`<ae-pagination total="100" mode="input"></ae-pagination>`)
      await updated()
      expect(el.mode).to.equal('input')
      expect(el.shadowRoot!.querySelector('[part="page-input"]')).to.not.be.null
      expect(el.shadowRoot!.querySelector('[part="page-total"]')).to.not.be.null
      expect(el.shadowRoot!.querySelectorAll('[part="item"]').length).to.equal(0)
    })

    it('mode="input" changes page via input', async () => {
      const el = await mount<Pagination>(`<ae-pagination total="100" mode="input"></ae-pagination>`)
      const events: CustomEvent[] = []
      el.addEventListener('change', (e) => events.push(e as CustomEvent))
      const input = el.shadowRoot!.querySelector('[part="page-input"]') as HTMLInputElement
      input.value = '5'
      input.dispatchEvent(new Event('change'))
      await updated()
      expect(el.page).to.equal(5)
      expect(events[0].detail).to.eql({ page: 5 })
    })

    it('mode="simple" hides page numbers and input', async () => {
      const el = await mount<Pagination>(`<ae-pagination total="100" mode="simple"></ae-pagination>`)
      await updated()
      expect(el.mode).to.equal('simple')
      expect(el.shadowRoot!.querySelectorAll('[part="item"]').length).to.equal(0)
      expect(el.shadowRoot!.querySelector('[part="page-input"]')).to.be.null
      expect(el.shadowRoot!.querySelector('[part="ellipsis"]')).to.be.null
    })

    it('mode="simple" renders prev and next buttons only', async () => {
      const el = await mount<Pagination>(`<ae-pagination total="100" mode="simple"></ae-pagination>`)
      expect(el.shadowRoot!.querySelector('[part="prev"]')).to.not.be.null
      expect(el.shadowRoot!.querySelector('[part="next"]')).to.not.be.null
      expect(el.shadowRoot!.querySelector('[part="first"]')).to.be.null
      expect(el.shadowRoot!.querySelector('[part="last"]')).to.be.null
    })

    it('mode="simple" renders first and last buttons with showFirstLast', async () => {
      const el = await mount<Pagination>(
        `<ae-pagination total="100" mode="simple" show-first-last></ae-pagination>`,
      )
      expect(el.shadowRoot!.querySelector('[part="first"]')).to.not.be.null
      expect(el.shadowRoot!.querySelector('[part="last"]')).to.not.be.null
    })

    it('mode="simple" still changes page via next button', async () => {
      const el = await mount<Pagination>(`<ae-pagination total="100" mode="simple" page="2"></ae-pagination>`)
      const events: CustomEvent[] = []
      el.addEventListener('change', (e) => events.push(e as CustomEvent))
      const next = el.shadowRoot!.querySelector('[part="next"]') as HTMLButtonElement
      next.click()
      await updated()
      expect(el.page).to.equal(3)
      expect(events[0].detail).to.eql({ page: 3 })
    })

    it('sets mode programmatically', async () => {
      const el = await mount<Pagination>(`<ae-pagination total="100"></ae-pagination>`)
      el.mode = 'simple'
      await updated()
      expect(el.shadowRoot!.querySelectorAll('[part="item"]').length).to.equal(0)
      el.mode = 'numbers'
      await updated()
      expect(el.shadowRoot!.querySelectorAll('[part="item"]').length).to.be.greaterThan(0)
    })
  })
})

describe('Pagination summary', () => {
  it('does not render by default', async () => {
    const el = await mount<Pagination>(`<ae-pagination total="200"></ae-pagination>`)
    expect(el.shadowRoot!.querySelector('[part="summary"]')).to.be.null
  })

  it('renders start-end of total for current page', async () => {
    const el = await mount<Pagination>(`<ae-pagination total="200" page-size="10" page="2" summary></ae-pagination>`)
    await updated()
    const s = el.shadowRoot!.querySelector('[part="summary"]')!
    expect(s.textContent).to.equal('11\u201320 of 200')
  })

  it('clamps end to total on the last page', async () => {
    const el = await mount<Pagination>(`<ae-pagination total="200" page-size="10" page="20" summary></ae-pagination>`)
    await updated()
    expect(el.shadowRoot!.querySelector('[part="summary"]')!.textContent).to.equal('191\u2013200 of 200')
  })

  it('updates when the page changes', async () => {
    const el = await mount<Pagination>(`<ae-pagination total="200" page-size="10" page="1" summary></ae-pagination>`)
    const next = el.shadowRoot!.querySelector('[part="next"]') as HTMLButtonElement
    next.click()
    await updated()
    expect(el.shadowRoot!.querySelector('[part="summary"]')!.textContent).to.equal('11\u201320 of 200')
  })

  it('does not render when total is 0', async () => {
    const el = await mount<Pagination>(`<ae-pagination summary></ae-pagination>`)
    await updated()
    expect(el.shadowRoot!.querySelector('[part="summary"]')).to.be.null
  })
})

describe('Pagination page-size slot', () => {
  async function mountWithPicker() {
    const el = await mount<Pagination>(`
      <ae-pagination total="24" page-size="10" summary>
        <ae-select slot="page-size">
          <ae-select-option value="5">5</ae-select-option>
          <ae-select-option value="10">10</ae-select-option>
          <ae-select-option value="all">All</ae-select-option>
        </ae-select>
      </ae-pagination>
    `)
    await updated()
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    return el
  }

  it('picker container becomes visible when slot has content', async () => {
    const el = await mountWithPicker()
    const picker = el.shadowRoot!.querySelector('[part="page-size"]')!
    expect(getComputedStyle(picker).display).to.not.equal('none')
  })

  it('picker container hidden without slot content', async () => {
    const el = await mount<Pagination>(`<ae-pagination total="24"></ae-pagination>`)
    const picker = el.shadowRoot!.querySelector('[part="page-size"]')!
    expect(getComputedStyle(picker).display).to.equal('none')
  })

  it('selecting a numeric value drives page count and summary', async () => {
    const el = await mountWithPicker()
    const select = el.querySelector('ae-select')!
    select.value = '5'
    select.dispatchEvent(new CustomEvent('change', { bubbles: true }))
    await updated()
    // 24 rows / 5 per page = 5 pages
    expect(el.shadowRoot!.querySelector('[part="summary"]')!.textContent).to.equal('1\u20135 of 24')
  })

  it('selecting all collapses to a single page', async () => {
    const el = await mountWithPicker()
    const select = el.querySelector('ae-select')!
    select.value = 'all'
    select.dispatchEvent(new CustomEvent('change', { bubbles: true }))
    await updated()
    expect(el.requestedPageSize).to.be.null
    expect(el.shadowRoot!.querySelector('[part="summary"]')!.textContent).to.equal('1\u201324 of 24')
  })

  it('emits page-size-change with numeric or null pageSize', async () => {
    const el = await mountWithPicker()
    const events: CustomEvent[] = []
    el.addEventListener('page-size-change', (e) => events.push(e as CustomEvent))
    const select = el.querySelector('ae-select')!
    select.value = '25'
    select.dispatchEvent(new CustomEvent('change', { bubbles: true }))
    await updated()
    select.value = 'all'
    select.dispatchEvent(new CustomEvent('change', { bubbles: true }))
    await updated()
    expect(events.map((e) => e.detail.pageSize)).to.eql([25, null])
  })

  it('clamps current page into the new page count', async () => {
    const el = await mountWithPicker()
    el.page = 3 // 10/page -> page 3 of 3
    await updated()
    const select = el.querySelector('ae-select')!
    select.value = '5' // 5/page -> 5 pages, page 3 still valid
    select.dispatchEvent(new CustomEvent('change', { bubbles: true }))
    await updated()
    // now go to page 5, then switch to all -> clamps to page 1
    el.page = 5
    await updated()
    select.value = 'all'
    select.dispatchEvent(new CustomEvent('change', { bubbles: true }))
    await updated()
    expect(el.page).to.equal(1)
  })
})
