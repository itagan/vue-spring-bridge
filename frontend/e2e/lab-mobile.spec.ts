import { expect, test } from '@playwright/test'

const VIEWPORT_WIDTHS = [360, 390, 768] as const

const PIPELINE_STAGES = [
  { label: '1. Pinia Store', fileTitle: 'frontend/src/stores/useTaskStore.ts' },
  { label: '2. API Client & Proxy', fileTitle: 'frontend/src/api/client.ts' },
  { label: '3. Servlet Filter', fileTitle: 'backend/src/main/java/learn/bridge/common/RequestTraceFilter.java' },
  { label: '4. Controller & @Valid', fileTitle: 'backend/src/main/java/learn/bridge/task/TaskController.java' },
  { label: '5. Service 事务层', fileTitle: 'backend/src/main/java/learn/bridge/task/TaskService.java' },
  { label: '6. JPA & H2 DB', fileTitle: 'backend/src/main/java/learn/bridge/task/TaskRepository.java' },
] as const

for (const width of VIEWPORT_WIDTHS) {
  test(`/lab mobile regression at ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/#/lab')

    const liveModeBtn = page.getByRole('button', { name: '真实 Spring Boot (8080)' })
    await expect(liveModeBtn).toBeDisabled()
    await expect(liveModeBtn).toHaveAttribute('aria-describedby', 'lab-pages-mode-note')

    const pagesModeNote = page.locator('#lab-pages-mode-note')
    await expect(pagesModeNote).toBeVisible()
    await expect(pagesModeNote).toHaveAttribute('role', 'note')
    await expect(pagesModeNote).toContainText('线上实验使用浏览器模拟')
    await expect(pagesModeNote).toContainText('在本地启动前端和 Spring Boot 后端')

    const demoModeBtn = page.getByRole('button', { name: '浏览器模拟模式' })
    await expect(demoModeBtn).toBeVisible()
    await demoModeBtn.click()
    await expect(demoModeBtn).toHaveAttribute('aria-pressed', 'true')

    await expect(page.locator('.task-list .task-row').first()).toBeVisible()

    const stageGroup = page.getByRole('group', { name: '全栈请求链路阶段' })
    const codeHeader = page.locator('.lab-code-wrap .code-box-header')
    const codePre = page.locator('.lab-code-wrap .code-pre')

    let internalScrollVerifiedCount = 0

    for (const stage of PIPELINE_STAGES) {
      const stageBtn = stageGroup.getByRole('button', { name: new RegExp(stage.label) })
      await stageBtn.scrollIntoViewIfNeeded()
      await stageBtn.click()

      await expect(stageBtn).toHaveAttribute('aria-pressed', 'true')
      await expect(codeHeader).toContainText(stage.fileTitle)

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }))
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth)

      const scrollCheck = await codePre.evaluate((el) => {
        el.scrollLeft = 0
        const before = el.scrollLeft
        const hasHorizontalOverflow = el.scrollWidth > el.clientWidth
        if (hasHorizontalOverflow) {
          el.scrollLeft = 80
        }
        return {
          hasHorizontalOverflow,
          before,
          after: el.scrollLeft,
          docScrollWidth: document.documentElement.scrollWidth,
          docClientWidth: document.documentElement.clientWidth,
        }
      })

      if (scrollCheck.hasHorizontalOverflow) {
        expect(scrollCheck.after).toBeGreaterThan(scrollCheck.before)
        internalScrollVerifiedCount++
      }
      expect(scrollCheck.docScrollWidth).toBeLessThanOrEqual(scrollCheck.docClientWidth)
    }

    expect(internalScrollVerifiedCount).toBeGreaterThan(0)
  })
}

test('/lab JPA stage source focus distinguishes naive N+1, fetch-join, history replay, and auth filter', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 })
  await page.goto('/#/lab')

  const demoModeBtn = page.getByRole('button', { name: '浏览器模拟模式' })
  await expect(demoModeBtn).toBeVisible()
  await demoModeBtn.click()
  await expect(demoModeBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.task-list .task-row').first()).toBeVisible()

  const stageGroup = page.getByRole('group', { name: '全栈请求链路阶段' })
  const jpaStageBtn = stageGroup.getByRole('button', { name: /6\. JPA & H2 DB/ })
  const stageGuidance = page.locator('section[aria-label="全栈请求链路"] .callout-note')
  const codeHeader = page.locator('.lab-code-wrap .code-box-header')
  const activeLine = page.locator('.lab-code-wrap .code-line.is-active')

  // 0. Generic request on JPA stage uses the default TaskRepository persistence guidance
  await jpaStageBtn.click()
  await expect(jpaStageBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(stageGuidance).toContainText('JPA & H2 DB（TaskRepository）：')
  await expect(stageGuidance).toContainText('Spring Data JPA 自动生成 SQL 持久化到 H2 内存数据库')

  // 1. Trigger naive N+1 lazy loading -> JPA stage focuses TaskService lazy line & lazy guidance
  await page.getByRole('button', { name: /N\+1 懒加载/ }).click()
  await expect(page.getByText('JPA N+1 查询诊断报告')).toBeVisible()
  await expect(codeHeader).toContainText('backend/src/main/java/learn/bridge/task/TaskService.java')
  await expect(activeLine).toContainText('t.getSubtasks().stream()')
  await expect(stageGuidance).toContainText('TaskService')
  await expect(stageGuidance).toContainText('先查出主任务列表')
  await expect(stageGuidance).toContainText('追加 SQL 查询')

  // 2. Trigger JOIN FETCH -> JPA stage focuses TaskRepository.findAllWithSubtasks() & JOIN FETCH guidance
  await page.getByRole('button', { name: /JOIN FETCH 优化/ }).click()
  await expect(page.getByText('JOIN FETCH 关联查询报告')).toBeVisible()
  await expect(codeHeader).toContainText('backend/src/main/java/learn/bridge/task/TaskRepository.java')
  await expect(activeLine).toContainText('findAllWithSubtasks')
  await expect(stageGuidance).toContainText('TaskRepository')
  await expect(stageGuidance).toContainText('一次关联查询同时加载主任务和子任务')

  // 3. History replay: clicking earlier naive exchange switches back to TaskService lazy line & guidance
  await page.locator('.history-pill-btn', { hasText: '/api/tasks/n-plus-one?mode=naive' }).first().click()
  await expect(codeHeader).toContainText('backend/src/main/java/learn/bridge/task/TaskService.java')
  await expect(activeLine).toContainText('t.getSubtasks().stream()')
  await expect(stageGuidance).toContainText('TaskService')
  await expect(stageGuidance).toContainText('追加 SQL 查询')

  // 4. History replay: clicking fetch-join exchange switches back to TaskRepository.findAllWithSubtasks & guidance
  await page.locator('.history-pill-btn', { hasText: '/api/tasks/n-plus-one?mode=fetch-join' }).first().click()
  await expect(codeHeader).toContainText('backend/src/main/java/learn/bridge/task/TaskRepository.java')
  await expect(activeLine).toContainText('findAllWithSubtasks')
  await expect(stageGuidance).toContainText('TaskRepository')
  await expect(stageGuidance).toContainText('一次关联查询同时加载主任务和子任务')

  // 5. Switching back to a generic request restores the default JPA stage guidance
  await page.getByRole('button', { name: '刷新列表 (GET)' }).click()
  await expect(stageGuidance).toContainText('JPA & H2 DB（TaskRepository）：')
  await expect(stageGuidance).toContainText('Spring Data JPA 自动生成 SQL 持久化到 H2 内存数据库')

  // 6. Auth filter highlight remains intact
  await page.getByRole('button', { name: '401 无 Token' }).click()
  await expect(codeHeader).toContainText('backend/src/main/java/learn/bridge/common/DemoAuthFilter.java')
  await expect(activeLine).toContainText('SC_UNAUTHORIZED')
})

test('/lab curl copy failure shows accessible fallback, clears on history switch, and stays within 360px', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: () => Promise.reject(new Error('Clipboard permission denied')),
      },
      configurable: true,
    })
  })

  await page.setViewportSize({ width: 360, height: 844 })
  await page.goto('/#/lab')

  const demoModeBtn = page.getByRole('button', { name: '浏览器模拟模式' })
  await expect(demoModeBtn).toBeVisible()
  await demoModeBtn.click()
  await expect(demoModeBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.task-list .task-row').first()).toBeVisible()

  // Trigger a second request with a longer URL/headers so we have multiple history items
  await page.getByRole('button', { name: /JOIN FETCH 优化/ }).click()
  await expect(page.getByText('JOIN FETCH 关联查询报告')).toBeVisible()

  const copyCurlBtn = page.getByRole('button', { name: /复制 curl/ })
  await copyCurlBtn.scrollIntoViewIfNeeded()
  await copyCurlBtn.click()

  const alertStatus = page.locator('.curl-copy-status')
  await expect(alertStatus).toBeVisible()
  await expect(alertStatus).toHaveAttribute('role', 'alert')
  await expect(alertStatus).toContainText('无法自动写入剪贴板')

  const manualField = page.getByRole('textbox', { name: '可手动复制的 curl 命令' })
  await expect(manualField).toBeVisible()
  await expect(manualField).toHaveAttribute('readonly', '')
  await expect(manualField).toHaveValue(/curl -i -X GET "http:\/\/localhost:8080\/api\/tasks\/n-plus-one\?mode=fetch-join"/)

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth)

  // Switching to an earlier history entry clears the previous copy failure feedback
  const earlierHistoryBtn = page.locator('.history-pill-btn', { hasText: 'GET /api/tasks ·' }).first()
  await earlierHistoryBtn.scrollIntoViewIfNeeded()
  await earlierHistoryBtn.click()

  await expect(alertStatus).toHaveCount(0)
  await expect(manualField).toHaveCount(0)
})

test('/lab history replay shows return-to-latest control, restores latest via keyboard without extra request, and fits 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 })
  await page.goto('/#/lab')

  const demoModeBtn = page.getByRole('button', { name: '浏览器模拟模式' })
  await expect(demoModeBtn).toBeVisible()
  await demoModeBtn.click()
  await expect(demoModeBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.task-list .task-row').first()).toBeVisible()

  await page.getByRole('button', { name: /N\+1 懒加载/ }).click()
  await expect(page.getByText('JPA N+1 查询诊断报告')).toBeVisible()

  await page.getByRole('button', { name: /JOIN FETCH 优化/ }).click()
  await expect(page.getByText('JOIN FETCH 关联查询报告')).toBeVisible()

  const stageGroup = page.getByRole('group', { name: '全栈请求链路阶段' })
  const jpaStageBtn = stageGroup.getByRole('button', { name: /6\. JPA & H2 DB/ })
  await jpaStageBtn.scrollIntoViewIfNeeded()
  await jpaStageBtn.click()

  const codeHeader = page.locator('.lab-code-wrap .code-box-header')
  const requestBadge = page.locator('.request-head-row .side-badge')
  const historyPills = page.locator('.history-pill-btn')
  const historyCountBefore = await historyPills.count()
  expect(historyCountBefore).toBeGreaterThanOrEqual(2)

  // Replay older naive N+1 entry
  const olderNaivePill = historyPills.filter({ hasText: '/api/tasks/n-plus-one?mode=naive' }).first()
  await olderNaivePill.scrollIntoViewIfNeeded()
  await olderNaivePill.click()

  const replayBadge = page.locator('.history-replay-badge')
  const returnLatestBtn = page.getByRole('button', { name: '返回最新请求' })
  await expect(replayBadge).toBeVisible()
  await expect(replayBadge).toHaveAttribute('role', 'status')
  await expect(replayBadge).toContainText('正在回看历史请求')
  await expect(replayBadge).toContainText('浏览器模拟')
  await expect(returnLatestBtn).toBeVisible()
  await expect(olderNaivePill).toContainText('浏览器模拟')
  await expect(olderNaivePill).toHaveAttribute('aria-pressed', 'true')
  await expect(historyPills.first()).toContainText('浏览器模拟')
  await expect(historyPills.first()).toHaveAttribute('aria-pressed', 'false')
  await expect(codeHeader).toContainText('backend/src/main/java/learn/bridge/task/TaskService.java')
  await expect(requestBadge).toContainText('浏览器模拟')
  await expect(requestBadge).toContainText('/api/tasks/n-plus-one?mode=naive')

  const overflowDuringReplay = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(overflowDuringReplay.scrollWidth).toBeLessThanOrEqual(overflowDuringReplay.clientWidth)

  // Activate "返回最新请求" via keyboard (Enter)
  await returnLatestBtn.focus()
  await page.keyboard.press('Enter')

  await expect(replayBadge).toHaveCount(0)
  await expect(returnLatestBtn).toHaveCount(0)
  await expect(historyPills).toHaveCount(historyCountBefore)
  await expect(historyPills.first()).toHaveAttribute('aria-pressed', 'true')
  await expect(olderNaivePill).toHaveAttribute('aria-pressed', 'false')
  await expect(historyPills.first()).toBeFocused()
  await expect(codeHeader).toContainText('backend/src/main/java/learn/bridge/task/TaskRepository.java')
  await expect(requestBadge).toContainText('浏览器模拟')
  await expect(requestBadge).toContainText('/api/tasks/n-plus-one?mode=fetch-join')

  const overflowAfterReturn = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(overflowAfterReturn.scrollWidth).toBeLessThanOrEqual(overflowAfterReturn.clientWidth)
})

test('/lab paged delete refreshes last valid page and keeps DELETE exchange', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 })
  await page.goto('/#/lab')

  const demoModeBtn = page.getByRole('button', { name: '浏览器模拟模式' })
  await expect(demoModeBtn).toBeVisible()
  await demoModeBtn.click()
  await expect(demoModeBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.task-list .task-row')).toHaveCount(3)

  // Add a 4th task, enable pagination (3 per page), navigate to page 2 (only the new task)
  await page.getByRole('button', { name: '新增任务 (POST)' }).click()
  await expect(page.locator('.task-list .task-row')).toHaveCount(4)

  await page.getByRole('button', { name: '开启分页 (Pageable)' }).click()
  await expect(page.getByText('共 4 条 · 第 1 / 2 页')).toBeVisible()

  await page.getByRole('button', { name: '下一页' }).click()
  await expect(page.getByText('共 4 条 · 第 2 / 2 页')).toBeVisible()
  await expect(page.locator('.task-list .task-row')).toHaveCount(1)

  // Delete the only task on page 2 -> clamps back to page 1/1 with 3 tasks and keeps DELETE exchange visible
  await page.getByRole('button', { name: '删除 (DELETE)' }).click()
  await expect(page.getByText('共 3 条 · 第 1 / 1 页')).toBeVisible()
  await expect(page.locator('.task-list .task-row')).toHaveCount(3)
  await expect(page.locator('.request-head-row .side-badge')).toContainText('DELETE /api/tasks/')
  await expect(page.locator('.history-pill-btn', { hasText: 'DELETE /api/tasks/' })).toHaveCount(1)
})

test('/lab paged create updates total/pages without overflowing page 1 and keeps POST exchange', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 })
  await page.goto('/#/lab')

  const demoModeBtn = page.getByRole('button', { name: '浏览器模拟模式' })
  await expect(demoModeBtn).toBeVisible()
  await demoModeBtn.click()
  await expect(demoModeBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.task-list .task-row')).toHaveCount(3)

  // Enable pagination first (3 items -> page 1 / 1, next disabled)
  await page.getByRole('button', { name: '开启分页 (Pageable)' }).click()
  await expect(page.getByText('共 3 条 · 第 1 / 1 页')).toBeVisible()
  const nextPageBtn = page.getByRole('button', { name: '下一页' })
  await expect(nextPageBtn).toBeDisabled()

  // Create 4th task while in paged mode -> page 1 stays 3 rows, footer updates to 4 items / 2 pages, next enabled, POST preserved
  await page.getByRole('button', { name: '新增任务 (POST)' }).click()
  await expect(page.getByText('共 4 条 · 第 1 / 2 页')).toBeVisible()
  await expect(page.locator('.task-list .task-row')).toHaveCount(3)
  await expect(nextPageBtn).toBeEnabled()
  await expect(page.locator('.request-head-row .side-badge')).toContainText('POST /api/tasks')
  await expect(page.locator('.history-pill-btn', { hasText: 'POST /api/tasks' })).toHaveCount(1)

  // Navigating to page 2 shows the newly created 4th task
  await nextPageBtn.click()
  await expect(page.getByText('共 4 条 · 第 2 / 2 页')).toBeVisible()
  await expect(page.locator('.task-list .task-row')).toHaveCount(1)
  await expect(page.locator('.task-list .task-row').first()).toContainText('验证前后端全栈链路')
})

test('/lab paged update syncs total/list when task leaves active filter and keeps PATCH exchange', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 })
  await page.goto('/#/lab')

  const demoModeBtn = page.getByRole('button', { name: '浏览器模拟模式' })
  await expect(demoModeBtn).toBeVisible()
  await demoModeBtn.click()
  await expect(demoModeBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.task-list .task-row')).toHaveCount(3)

  // Enable pagination, filter to "已完成" (1 matching item), then mark it open
  await page.getByRole('button', { name: '开启分页 (Pageable)' }).click()
  await expect(page.getByText('共 3 条 · 第 1 / 1 页')).toBeVisible()

  await page.getByRole('button', { name: '已完成', exact: true }).click()
  await expect(page.getByText('共 1 条 · 第 1 / 1 页')).toBeVisible()
  await expect(page.locator('.task-list .task-row')).toHaveCount(1)

  await page.getByRole('button', { name: '标为待完成' }).click()
  await expect(page.getByText('当前筛选条件下暂无任务。')).toBeVisible()
  await expect(page.getByText('共 0 条 · 第 1 / 1 页')).toBeVisible()
  await expect(page.locator('.request-head-row .side-badge')).toContainText('PATCH /api/tasks/1')
  await expect(page.locator('.history-pill-btn', { hasText: 'PATCH /api/tasks/1' })).toHaveCount(1)
})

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
