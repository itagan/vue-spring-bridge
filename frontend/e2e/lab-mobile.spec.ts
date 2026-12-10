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
  const codeHeader = page.locator('.lab-code-wrap .code-box-header')
  const activeLine = page.locator('.lab-code-wrap .code-line.is-active')

  // 1. Trigger naive N+1 lazy loading -> JPA stage should focus TaskService lazy subtask access line
  await page.getByRole('button', { name: /N\+1 懒加载/ }).click()
  await expect(page.getByText('JPA N+1 查询诊断报告')).toBeVisible()
  await jpaStageBtn.click()
  await expect(jpaStageBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(codeHeader).toContainText('backend/src/main/java/learn/bridge/task/TaskService.java')
  await expect(activeLine).toContainText('t.getSubtasks().stream()')

  // 2. Trigger JOIN FETCH -> JPA stage should focus TaskRepository.findAllWithSubtasks()
  await page.getByRole('button', { name: /JOIN FETCH 优化/ }).click()
  await expect(page.getByText('JOIN FETCH 关联查询报告')).toBeVisible()
  await expect(codeHeader).toContainText('backend/src/main/java/learn/bridge/task/TaskRepository.java')
  await expect(activeLine).toContainText('findAllWithSubtasks')

  // 3. History replay: clicking earlier naive exchange switches back to TaskService lazy line
  await page.locator('.history-pill-btn', { hasText: '/api/tasks/n-plus-one?mode=naive' }).first().click()
  await expect(codeHeader).toContainText('backend/src/main/java/learn/bridge/task/TaskService.java')
  await expect(activeLine).toContainText('t.getSubtasks().stream()')

  // 4. History replay: clicking fetch-join exchange switches back to TaskRepository.findAllWithSubtasks
  await page.locator('.history-pill-btn', { hasText: '/api/tasks/n-plus-one?mode=fetch-join' }).first().click()
  await expect(codeHeader).toContainText('backend/src/main/java/learn/bridge/task/TaskRepository.java')
  await expect(activeLine).toContainText('findAllWithSubtasks')

  // 5. Auth filter highlight remains intact
  await page.getByRole('button', { name: '401 无 Token' }).click()
  await expect(codeHeader).toContainText('backend/src/main/java/learn/bridge/common/DemoAuthFilter.java')
  await expect(activeLine).toContainText('SC_UNAUTHORIZED')
})
