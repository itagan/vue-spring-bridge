import { expect, test } from '@playwright/test'

for (const viewport of [
  { label: '360px', width: 360 },
  { label: 'desktop', width: 1280 },
] as const) {
  test(`global search traps Tab focus, closes on Enter at Esc button, and restores focus (${viewport.label})`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: 844 })
    await page.goto('/#/start')

    const dirBtn = page.getByRole('button', { name: '前端 → 后端', exact: true })
    const searchTrigger = page.locator('button.search-trigger-btn')
    const dialog = page.getByRole('dialog', { name: '全站快速检索' })
    const searchInput = dialog.getByRole('searchbox')
    const closeBtn = dialog.getByRole('button', { name: 'Esc', exact: true })
    const resultItems = dialog.locator('button.search-item')

    // 1. Open from a focused element with Ctrl+K -> initial focus on input, no-results Tab/Shift+Tab stays inside dialog
    await dirBtn.focus()
    await expect(dirBtn).toBeFocused()
    await page.keyboard.press('Control+k')
    await expect(dialog).toBeVisible()
    await expect(searchInput).toBeFocused()

    await searchInput.fill('___no_matching_query_xyz___')
    await expect(resultItems).toHaveCount(0)

    await page.keyboard.press('Tab')
    await expect(closeBtn).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(searchInput).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(closeBtn).toBeFocused()

    if (viewport.width === 360) {
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }))
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth)
    }

    // Escape closes and restores focus to previously focused element
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(dirBtn).toBeFocused()

    // 2. Open with body focus (fallback case) and results present -> Enter on Esc button closes without navigating
    await page.evaluate(() => {
      ;(document.activeElement as HTMLElement | null)?.blur()
    })
    await page.keyboard.press('Control+k')
    await expect(dialog).toBeVisible()
    await expect(searchInput).toBeFocused()
    expect(await resultItems.count()).toBeGreaterThanOrEqual(2)

    await page.keyboard.press('Shift+Tab')
    await expect(resultItems.last()).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(searchInput).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(closeBtn).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(dialog).toHaveCount(0)
    await expect(page).toHaveURL(/#\/start/)
    await expect(searchTrigger).toBeFocused()

    // 3. Re-open and navigate via ArrowDown + Enter from input context
    await page.keyboard.press('Control+k')
    await expect(dialog).toBeVisible()
    await expect(searchInput).toBeFocused()
    await searchInput.fill('pom.xml')
    await expect(resultItems.first()).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(dialog).toHaveCount(0)
    await expect(page).not.toHaveURL(/#\/start$/)
  })
}

test('global search restores focus after route unmount and activates actually focused result despite hover', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 })
  await page.goto('/#/start')

  const searchTrigger = page.locator('button.search-trigger-btn')
  const dialog = page.getByRole('dialog', { name: '全站快速检索' })
  const searchInput = dialog.getByRole('searchbox')
  const resultItems = dialog.locator('button.search-item')

  // 1. Focus a link inside /start main content -> Ctrl+K -> click pom.xml result -> after /guide mounts, focus lands on searchTrigger (not body)
  const mainLink = page.locator('#main-content a').first()
  await mainLink.focus()
  await expect(mainLink).toBeFocused()

  await page.keyboard.press('Control+k')
  await expect(dialog).toBeVisible()
  await expect(searchInput).toBeFocused()
  await searchInput.fill('pom.xml')
  const pomSourceItem = resultItems.filter({ hasText: 'backend/pom.xml' }).first()
  await expect(pomSourceItem).toBeVisible()
  await pomSourceItem.click()

  await expect(dialog).toHaveCount(0)
  await expect(page).toHaveURL(/#\/guide/)
  await expect(searchTrigger).toBeFocused()

  // 2. Desktop default results: focus first item (contract tool), hover second item without clicking, press Enter -> activates first item (/contract)
  await page.goto('/#/start')
  await page.keyboard.press('Control+k')
  await expect(dialog).toBeVisible()
  await expect(searchInput).toBeFocused()

  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(resultItems.first()).toBeFocused()
  await expect(resultItems.first()).toContainText('JSON → TS Interface')

  await resultItems.nth(1).hover()
  await expect(resultItems.nth(1)).toHaveClass(/is-selected/)
  await expect(resultItems.first()).toBeFocused()

  await page.keyboard.press('Enter')
  await expect(dialog).toHaveCount(0)
  await expect(page).toHaveURL(/#\/contract/)
  await expect(searchTrigger).toBeFocused()
})

for (const viewport of [
  { label: '360px', width: 360 },
  { label: 'desktop', width: 1280 },
] as const) {
  test(`shortcut help modal traps focus, restores focus on close, and stays mutually exclusive with search (${viewport.label})`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: 844 })
    await page.goto('/#/start')

    const dirBtn = page.getByRole('button', { name: '前端 → 后端', exact: true })
    const modals = page.locator('[role="dialog"][aria-modal="true"]')
    const helpDialog = page.getByRole('dialog', { name: '键盘快捷键速查' })
    const helpCloseBtn = helpDialog.getByRole('button', { name: 'Esc 关闭', exact: true })
    const searchDialog = page.getByRole('dialog', { name: '全站快速检索' })
    const searchInput = searchDialog.getByRole('searchbox')
    const searchResults = searchDialog.locator('button.search-item')

    // 1. Focus direction button -> press ? -> focuses Esc 关闭, traps Tab/Shift+Tab, no overflow at 360px
    await dirBtn.focus()
    await expect(dirBtn).toBeFocused()

    await page.keyboard.press('?')
    await expect(helpDialog).toBeVisible()
    await expect(modals).toHaveCount(1)
    await expect(helpCloseBtn).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(helpCloseBtn).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(helpCloseBtn).toBeFocused()

    if (viewport.width === 360) {
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }))
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth)
    }

    // 2. Escape, ?, close button Enter, and backdrop click all restore focus to dirBtn
    await page.keyboard.press('Escape')
    await expect(helpDialog).toHaveCount(0)
    await expect(dirBtn).toBeFocused()

    await page.keyboard.press('?')
    await expect(helpDialog).toBeVisible()
    await page.keyboard.press('?')
    await expect(helpDialog).toHaveCount(0)
    await expect(dirBtn).toBeFocused()

    await page.keyboard.press('?')
    await expect(helpCloseBtn).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(helpDialog).toHaveCount(0)
    await expect(dirBtn).toBeFocused()

    await page.keyboard.press('?')
    await expect(helpDialog).toBeVisible()
    await helpDialog.click({ position: { x: 4, y: 4 } })
    await expect(helpDialog).toHaveCount(0)
    await expect(dirBtn).toBeFocused()

    // 3. Help open -> Ctrl+K switches to Search (never 2 modals) -> Escape restores original dirBtn focus
    await page.keyboard.press('?')
    await expect(helpDialog).toBeVisible()
    await page.keyboard.press('Control+k')
    await expect(helpDialog).toHaveCount(0)
    await expect(searchDialog).toBeVisible()
    await expect(modals).toHaveCount(1)
    await expect(searchInput).toBeFocused()

    // 4. Typing ? in search input works, and pressing ? on a focused search result does not stack Help
    await page.keyboard.type('?')
    await expect(searchInput).toHaveValue('?')
    await expect(helpDialog).toHaveCount(0)
    await expect(modals).toHaveCount(1)

    await searchInput.fill('')
    await expect(searchResults.first()).toBeVisible()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(searchResults.first()).toBeFocused()
    await page.keyboard.press('?')
    await expect(helpDialog).toHaveCount(0)
    await expect(modals).toHaveCount(1)

    await page.keyboard.press('Escape')
    await expect(searchDialog).toHaveCount(0)
    await expect(dirBtn).toBeFocused()
  })
}
