// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * @see https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  testDir: './tests',
  /* 运行测试的最大时间 */
  timeout: 30 * 1000,
  expect: {
    /**
     * 断言超时时间
     */
    timeout: 5000
  },
  /* 并行运行测试 */
  fullyParallel: true,
  /* 失败时不重试 */
  retries: 0,
  /* 并行工作进程数 */
  workers: process.env.CI ? 1 : undefined,
  /* 测试报告配置 */
  reporter: 'html',
  /* 共享配置 */
  use: {
    /* 基础URL */
    baseURL: 'http://localhost:3000',
    /* 收集跟踪信息 */
    trace: 'on-first-retry',
    /* 截图设置 */
    screenshot: 'only-on-failure',
  },

  /* 配置测试项目 */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    // 注释掉其他浏览器，只运行chromium测试
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],

  /* 运行本地开发服务器 */
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});

