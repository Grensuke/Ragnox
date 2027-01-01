import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AxeBuilder } from '@axe-core/playwright'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

async function checkFocus(locator) {
  await locator.waitFor({ state: 'visible' })
  const visible = await locator.evaluate(element => {
    const box = element.getBoundingClientRect()
    const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
    return element === document.activeElement && box.top >= 0 && box.bottom <= innerHeight
      && element.contains(hit) && getComputedStyle(element).outlineStyle !== 'none'
  })
  assert.ok(visible, 'Expected unobscured, visible keyboard focus on ' + locator)
}

async function audit(page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  assert.deepEqual(violations.map(v => [v.id, v.nodes.map(n => n.target)]), [])
}

test('narrow keyboard flow, rejection recovery and read-only history', async t => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  t.after(() => server.close())
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  t.after(() => browser.close())
  const context = await browser.newContext({ viewport: { width: 320, height: 568 } })
  const page = await context.newPage()
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(server.resolvedUrls.local[0])
  const button = name => page.getByRole('button', { name, exact: true })
  const press = key => page.keyboard.press(key)
  const heading = page.getByRole('heading', { name: /^Ranked actions/ })
  const decision = page.locator('#decision')

  await page.getByLabel('Available time').fill('4')
  await press('Enter')
  await page.locator('h2:focus').waitFor()
  await checkFocus(heading)
  assert.match(await heading.ariaSnapshot(), /Run 2.*Rehearse a fallback/)
  for (const key of ['Tab', 'Space', 'Tab', 'Tab', 'Space']) await press(key)
  const alert = page.getByRole('alert')
  assert.match(await alert.innerText(), /5h.*4h/)
  await press('Tab')
  await checkFocus(page.locator('article summary').nth(1))
  assert.ok(await alert.evaluate(element => {
    const box = element.getBoundingClientRect()
    return box.top >= 0 && box.bottom <= innerHeight
  }))
  await audit(page)

  await page.getByLabel('Available time').fill('6')
  await press('Enter')
  await page.locator('h2:focus').waitFor()
  await button('Add Rehearse a fallback').click()
  await button('Add Explain eligibility decisions').click()
  assert.equal(await button('Remove Rehearse a fallback').innerText(), 'Remove')
  await button('Reject all').click()
  assert.match(await decision.innerText(), /0h\s*\/\s*6h/)
  await button('Undo rejection').click()
  assert.match(await decision.innerText(), /5h\s*\/\s*6h/)
  await audit(page)

  await button('Compare again').click()
  await page.getByRole('button', { name: /^History/ }).click()
  const previous = page.getByRole('button', { name: /^Run 3/ })
  assert.match(await previous.innerText(), /Rehearse a fallback, Explain eligibility decisions/)
  await previous.click()
  await page.locator('h2:focus').waitFor()
  await checkFocus(heading)
  assert.match(await heading.ariaSnapshot(), /Run 3/)
  assert.equal(await page.getByRole('button', { name: /^(Remove|Add)/ }).count(), 0)
  assert.equal(await page.getByText('Added', { exact: true }).count(), 2)
  assert.match(await decision.innerText(), /5h\s*\/\s*6h/)
  await audit(page)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
})
