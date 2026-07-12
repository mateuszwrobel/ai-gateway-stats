import { test, expect } from '@playwright/test'

test.describe('Models page', () => {
  test('displays models table with data', async ({ page }) => {
    await page.goto('/models')

    await expect(page.locator('h2')).toHaveText('Models')

    const rows = page.locator('tbody tr')
    await expect(rows).toHaveCount(4)

    await expect(rows.nth(0).locator('td').nth(0)).toHaveText('deepseek-v4')
    await expect(rows.nth(1).locator('td').nth(0)).toHaveText('gemma-4')
    await expect(rows.nth(2).locator('td').nth(0)).toHaveText('gpt-4')
    await expect(rows.nth(3).locator('td').nth(0)).toHaveText('llama-3')
  })

  test('shows aggregated stats for deepseek-v4', async ({ page }) => {
    await page.goto('/models')

    const deepseekRow = page.locator('tbody tr').nth(0)
    await expect(deepseekRow.locator('td').nth(1)).toHaveText('deepseek')
    await expect(deepseekRow.locator('td').nth(2)).toHaveText('3')
    await expect(deepseekRow.locator('td').nth(6)).toHaveText('$0.7150')
  })

  test('shows correct model order alphabetically', async ({ page }) => {
    await page.goto('/models')

    const modelNames = await page
      .locator('tbody td:first-child')
      .allTextContents()
    const sorted = [...modelNames].sort()
    expect(modelNames).toEqual(sorted)
  })

  test('redirects root to /models', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL('/models')
    await expect(page.locator('h2')).toHaveText('Models')
  })
})

test.describe('Sessions page', () => {
  test('displays sessions table with data', async ({ page }) => {
    await page.goto('/sessions')

    await expect(page.locator('h2')).toHaveText('Sessions')

    const rows = page.locator('tbody tr')
    await expect(rows).toHaveCount(7)
  })

  test('sessions ordered by timestamp descending', async ({ page }) => {
    await page.goto('/sessions')

    const timestamps = await page
      .locator('tbody td:nth-child(2)')
      .allTextContents()

    for (let i = 1; i < timestamps.length; i++) {
      const prev = new Date(timestamps[i - 1]).getTime()
      const curr = new Date(timestamps[i]).getTime()
      expect(prev).toBeGreaterThanOrEqual(curr)
    }
  })

  test('first session is newest record', async ({ page }) => {
    await page.goto('/sessions')

    const firstRow = page.locator('tbody tr').nth(0)
    await expect(firstRow.locator('td').nth(2)).toHaveText('local')
    await expect(firstRow.locator('td').nth(3)).toHaveText('gemma-4')
    await expect(firstRow.locator('td').nth(6)).toHaveText('$0.0000')
  })
})

test.describe('Navigation', () => {
  test('has nav links for Models and Sessions', async ({ page }) => {
    await page.goto('/models')

    const navLinks = page.locator('nav a')
    await expect(navLinks).toHaveCount(2)
    await expect(navLinks.nth(0)).toHaveText('Models')
    await expect(navLinks.nth(1)).toHaveText('Sessions')
  })

  test('active nav link is highlighted', async ({ page }) => {
    await page.goto('/models')
    await expect(page.locator('nav a.active')).toHaveText('Models')

    await page.click('nav a:has-text("Sessions")')
    await expect(page).toHaveURL('/sessions')
    await expect(page.locator('nav a.active')).toHaveText('Sessions')
  })

  test('navigates between models and sessions', async ({ page }) => {
    await page.goto('/models')
    await expect(page.locator('h2')).toHaveText('Models')

    await page.click('nav a:has-text("Sessions")')
    await expect(page.locator('h2')).toHaveText('Sessions')

    await page.click('nav a:has-text("Models")')
    await expect(page.locator('h2')).toHaveText('Models')
  })
})

test.describe('Error handling', () => {
  test('shows error when backend is unavailable', async ({ context, page }) => {
    await context.route('**/api/models', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Internal Server Error' }),
      }),
    )
    await context.route('**/api/sessions', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Internal Server Error' }),
      }),
    )

    await page.goto('/sessions')
    await expect(page.locator('.error')).toBeVisible({ timeout: 10000 })
  })
})
