import { expect, test } from '@playwright/test'

for (const viewport of [
  { label: '360px', width: 360 },
  { label: 'desktop', width: 1280 },
] as const) {
  test(`/learn blocks ArrowLeft/ArrowRight while help or search modal is open and restores them on close (${viewport.label})`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: 844 })
    await page.goto('/#/learn/fe-1-2')

    const helpDialog = page.getByRole('dialog', { name: '键盘快捷键速查' })
    const helpCloseBtn = helpDialog.getByRole('button', { name: 'Esc 关闭', exact: true })
    const searchDialog = page.getByRole('dialog', { name: '全站快速检索' })
    const searchInput = searchDialog.getByRole('searchbox')
    const searchResults = searchDialog.locator('button.search-item')

    await expect(page).toHaveURL(/#\/learn\/fe-1-2$/)

    // 1. Open shortcut help -> Esc 关闭 is focused, ArrowRight & ArrowLeft do NOT change background lesson
    await page.keyboard.press('?')
    await expect(helpDialog).toBeVisible()
    await expect(helpCloseBtn).toBeFocused()

    await page.keyboard.press('ArrowRight')
    await expect(page).toHaveURL(/#\/learn\/fe-1-2$/)
    await page.keyboard.press('ArrowLeft')
    await expect(page).toHaveURL(/#\/learn\/fe-1-2$/)

    // 2. Switch to global search via Ctrl+K -> filtering, ArrowDown/Up, and ArrowLeft/Right do NOT change background lesson
    await page.keyboard.press('Control+k')
    await expect(helpDialog).toHaveCount(0)
    await expect(searchDialog).toBeVisible()
    await expect(searchInput).toBeFocused()

    await searchInput.fill('pom.xml')
    await expect(searchResults.first()).toBeVisible()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowUp')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(searchResults.first()).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowLeft')
    await expect(page).toHaveURL(/#\/learn\/fe-1-2$/)

    // 3. Close search modal -> lesson ArrowRight / ArrowLeft immediately work again
    await page.keyboard.press('Escape')
    await expect(searchDialog).toHaveCount(0)

    await page.keyboard.press('ArrowRight')
    await expect(page).toHaveURL(/#\/learn\/fe-1-3$/)
    await page.keyboard.press('ArrowLeft')
    await expect(page).toHaveURL(/#\/learn\/fe-1-2$/)
  })
}
