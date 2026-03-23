// @ts-check
const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:3000';

test.describe('简易博客平台功能测试', () => {
  
  test.beforeEach(async ({ page }) => {
    // 清除localStorage
    await page.goto(BASE_URL);
    await page.evaluate(() => {
      localStorage.clear();
    });
  });

  test('首页应该正常加载', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/index.html`);
    
    // 检查页面标题
    await expect(page).toHaveTitle(/简易博客平台/);
    
    // 检查关键元素存在
    await expect(page.locator('.logo')).toBeVisible();
    await expect(page.locator('text=欢迎来到简易博客平台')).toBeVisible();
    
    // 检查导航链接（使用更精确的选择器）
    await expect(page.locator('.nav a[href="login.html"]')).toBeVisible();
    await expect(page.locator('.nav a[href="register.html"]')).toBeVisible();
  });

  test('用户注册功能', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    
    // 填写注册表单
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    
    // 提交表单
    await page.click('button[type="submit"]');
    
    // 检查是否跳转到登录页
    await expect(page).toHaveURL(/login\.html/);
    
    // 验证用户已注册（通过localStorage）
    const users = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('blogUsers') || '[]');
    });
    expect(users.length).toBe(1);
    expect(users[0].email).toBe('test@example.com');
  });

  test('用户登录功能', async ({ page }) => {
    // 先注册一个用户
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    
    // 登录
    await page.fill('#loginEmail', 'test@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    
    // 检查是否跳转到个人中心
    await expect(page).toHaveURL(/dashboard\.html/);
    
    // 验证登录状态
    const currentUser = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('currentUser') || 'null');
    });
    expect(currentUser).not.toBeNull();
    expect(currentUser.email).toBe('test@example.com');
  });

  test('创建博客功能', async ({ page }) => {
    // 先注册并登录
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'test@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    // 进入写博客页面
    await page.click('a[href="create-edit-post.html"]');
    await expect(page).toHaveURL(/create-edit-post\.html/);
    
    // 填写博客内容
    await page.fill('#blogTitle', '我的第一篇博客');
    await page.fill('#blogContent', '这是博客的内容，用于测试创建功能。');
    
    // 提交表单
    await page.click('button[type="submit"]');
    
    // 检查是否跳转回个人中心
    await expect(page).toHaveURL(/dashboard\.html/);
    
    // 验证博客已创建
    const blogs = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('blogPosts') || '[]');
    });
    expect(blogs.length).toBe(1);
    expect(blogs[0].title).toBe('我的第一篇博客');
  });

  test('编辑博客功能', async ({ page }) => {
    // 先注册、登录并创建一篇博客
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'test@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    // 创建博客
    await page.click('a[href="create-edit-post.html"]');
    await page.fill('#blogTitle', '原始标题');
    await page.fill('#blogContent', '原始内容');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    // 点击编辑按钮
    await page.click('a.btn-primary:has-text("编辑")');
    
    // 检查是否进入编辑页面
    await expect(page).toHaveURL(/create-edit-post\.html\?id=/);
    await expect(page.locator('#formTitle')).toHaveText('编辑博客');
    
    // 修改内容
    await page.fill('#blogTitle', '修改后的标题');
    await page.fill('#blogContent', '修改后的内容');
    await page.click('button[type="submit"]');
    
    // 验证博客已更新
    await page.waitForURL(/dashboard\.html/);
    const blogs = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('blogPosts') || '[]');
    });
    expect(blogs[0].title).toBe('修改后的标题');
    expect(blogs[0].content).toBe('修改后的内容');
  });

  test('删除博客功能', async ({ page }) => {
    // 先注册、登录并创建一篇博客
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'test@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    // 创建博客
    await page.click('a[href="create-edit-post.html"]');
    await page.fill('#blogTitle', '要删除的博客');
    await page.fill('#blogContent', '内容');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    // 点击删除按钮并确认
    page.on('dialog', dialog => dialog.accept());
    await page.click('button.delete-btn');
    
    // 验证博客已删除
    await page.waitForTimeout(500); // 等待删除操作完成
    const blogs = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('blogPosts') || '[]');
    });
    expect(blogs.length).toBe(0);
  });

  test('未登录用户访问受保护页面应跳转到登录页', async ({ page }) => {
    // 直接访问个人中心
    await page.goto(`${BASE_URL}/src/pages/dashboard.html`);
    
    // 应该自动跳转到登录页
    await expect(page).toHaveURL(/login\.html/);
    
    // 直接访问写博客页面
    await page.goto(`${BASE_URL}/src/pages/create-edit-post.html`);
    
    // 应该自动跳转到登录页
    await expect(page).toHaveURL(/login\.html/);
  });

  test('退出登录功能', async ({ page }) => {
    // 先注册并登录
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'test@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    // 点击退出登录
    await page.click('#logoutBtn');
    
    // 应该跳转到首页
    await expect(page).toHaveURL(/index\.html/);
    
    // 验证登录状态已清除
    const currentUser = await page.evaluate(() => {
      return localStorage.getItem('currentUser');
    });
    expect(currentUser).toBeNull();
  });

  test('链接可跳转性检查', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/index.html`);
    
    // 检查首页链接（使用更精确的选择器）
    const links = [
      { selector: '.nav a[href="login.html"]', expectedUrl: /login\.html/ },
      { selector: '.nav a[href="register.html"]', expectedUrl: /register\.html/ },
    ];
    
    for (const link of links) {
      await page.click(link.selector);
      await expect(page).toHaveURL(link.expectedUrl);
      await page.goBack();
    }
  });
});

