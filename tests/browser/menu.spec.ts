import { expect, type Page, test } from '@playwright/test'

const row = (page: Page, name: string) => page.getByRole('row').filter({ hasText: name })

const add = async (page: Page, name: string, price: string) => {
  await page.getByRole('textbox', { name: 'Name' }).fill(name)
  await page.getByRole('textbox', { name: 'Category' }).fill('Coffee')
  await page.getByRole('spinbutton', { name: 'Price' }).fill(price)
  await page.getByRole('button', { name: 'Add to the menu' }).click()
  await expect(row(page, name)).toBeVisible()
}

const remove = async (page: Page, name: string) => {
  await row(page, name).getByRole('radio').check()
  await page.getByRole('button', { name: 'Delete' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click()
  await expect(row(page, name)).toHaveCount(0)
}

test('adds, changes and deletes an item', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  await page.goto('/')
  await expect(page.getByText('The menu is empty. Add the first item.')).toBeVisible()
  await add(page, 'Flat <b>White</b>', '3.75')
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('')
  await expect(page.getByRole('spinbutton', { name: 'Price' })).toHaveValue('')
  await add(page, 'Mocha', '4.5')
  await expect(row(page, 'Mocha')).toContainText('4.50')
  await page.screenshot({ path: 'dist/screenshots/menu.png', fullPage: true })

  await row(page, 'Mocha').getByRole('radio').check()
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('Mocha')
  await expect(page.getByRole('spinbutton', { name: 'Price' })).toHaveValue('4.50')
  await page.getByRole('spinbutton', { name: 'Price' }).fill('5')
  await page.getByRole('switch', { name: 'For sale' }).uncheck({ force: true })
  await page.screenshot({ path: 'dist/screenshots/change.png', fullPage: true })
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(row(page, 'Mocha')).toContainText('5.00')
  await expect(row(page, 'Mocha')).toContainText('No')
  await expect(row(page, 'Mocha').getByRole('radio')).not.toBeChecked()

  await remove(page, 'Mocha')
  await page.reload()
  await expect(row(page, 'Flat <b>White</b>')).toBeVisible()
  await expect(row(page, 'Mocha')).toHaveCount(0)
  await remove(page, 'Flat <b>White</b>')
  await expect(page.getByText('The menu is empty. Add the first item.')).toBeVisible()
  expect(problems).toEqual([])
})

test('shows a clear message on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('textbox', { name: 'Name' }).fill('Tea')
  await page.getByRole('button', { name: 'Add to the menu' }).click()
  await expect(page.getByRole('alert')).toContainText('category must not be empty')
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('Tea')
  await page.screenshot({ path: 'dist/screenshots/problem-mobile.png', fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})
