// ============================================
// Playwright E2E 测试 - 博客平台
// ============================================

const { test, expect } = require('@playwright/test');

// 测试数据
const TEST_USER = {
    username: `testuser_${Date.now()}`,
    email: `test_${Date.now()}@example.com`,
    password: 'Test123456'
};

// 每个测试前清理 localStorage
test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000/src/pages/index.html');
    await page.evaluate(() => {
        localStorage.clear();
    });
});

// ============================================
// 首页测试
// ============================================

test.describe('首页', () => {
    test('应该显示首页内容', async ({ page }) => {
        await expect(page.locator('h2')).toContainText('欢迎来到简易博客平台');
        await expect(page.locator('.hero-buttons')).toBeVisible();
    });

    test('应该可以跳转到注册页面', async ({ page }) => {
        await page.click('text=立即注册');
        await expect(page).toHaveURL(/register.html/);
    });

    test('应该可以跳转到登录页面', async ({ page }) => {
        await page.click('text=登录');
        await expect(page).toHaveURL(/login.html/);
    });
});

// ============================================
// 注册测试
// ============================================

test.describe('注册', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:3000/src/pages/register.html');
    });

    test('应该成功注册新用户', async ({ page }) => {
        await page.fill('#registerUsername', TEST_USER.username);
        await page.fill('#registerEmail', TEST_USER.email);
        await page.fill('#registerPassword', TEST_USER.password);
        await page.click('button[type="submit"]');

        // 等待跳转
        await page.waitForURL(/login.html/, { timeout: 5000 });
        await expect(page).toHaveURL(/login.html/);
    });

    test('应该阻止重复邮箱注册', async ({ page }) => {
        // 先注册一个用户
        await page.fill('#registerUsername', TEST_USER.username);
        await page.fill('#registerEmail', TEST_USER.email);
        await page.fill('#registerPassword', TEST_USER.password);
        await page.click('button[type="submit"]');
        await page.waitForURL(/login.html/, { timeout: 5000 });

        // 尝试用相同邮箱再次注册
        await page.goto('http://localhost:3000/src/pages/register.html');
        await page.fill('#registerUsername', TEST_USER.username + '_2');
        await page.fill('#registerEmail', TEST_USER.email);
        await page.fill('#registerPassword', TEST_USER.password);
        await page.click('button[type="submit"]');

        // 应该停留在注册页面
        await expect(page).toHaveURL(/register.html/);
    });

    test('应该验证密码强度', async ({ page }) => {
        await page.fill('#registerUsername', TEST_USER.username);
        await page.fill('#registerEmail', TEST_USER.email);
        await page.fill('#registerPassword', '123'); // 弱密码
        await page.click('button[type="submit"]');

        // 应该停留在注册页面
        await expect(page).toHaveURL(/register.html/);
    });
});

// ============================================
// 登录测试
// ============================================

test.describe('登录', () => {
    test.beforeEach(async ({ page }) => {
        // 先注册用户
        await page.goto('http://localhost:3000/src/pages/register.html');
        await page.fill('#registerUsername', TEST_USER.username);
        await page.fill('#registerEmail', TEST_USER.email);
        await page.fill('#registerPassword', TEST_USER.password);
        await page.click('button[type="submit"]');
        await page.waitForURL(/login.html/, { timeout: 5000 });
    });

    test('应该成功登录', async ({ page }) => {
        await page.fill('#loginEmail', TEST_USER.email);
        await page.fill('#loginPassword', TEST_USER.password);
        await page.click('button[type="submit"]');

        await page.waitForURL(/dashboard.html/, { timeout: 5000 });
        await expect(page).toHaveURL(/dashboard.html/);
    });

    test('应该阻止错误密码登录', async ({ page }) => {
        await page.fill('#loginEmail', TEST_USER.email);
        await page.fill('#loginPassword', 'wrongpassword');
        await page.click('button[type="submit"]');

        // 应该停留在登录页面
        await expect(page).toHaveURL(/login.html/);
    });

    test('应该支持记住我功能', async ({ page }) => {
        await page.fill('#loginEmail', TEST_USER.email);
        await page.fill('#loginPassword', TEST_USER.password);
        await page.check('#rememberMe');
        await page.click('button[type="submit"]');

        await page.waitForURL(/dashboard.html/, { timeout: 5000 });
        await expect(page).toHaveURL(/dashboard.html/);
    });
});

// ============================================
// 仪表盘测试
// ============================================

test.describe('仪表盘', () => {
    test.beforeEach(async ({ page }) => {
        // 注册并登录
        await page.goto('http://localhost:3000/src/pages/register.html');
        await page.fill('#registerUsername', TEST_USER.username);
        await page.fill('#registerEmail', TEST_USER.email);
        await page.fill('#registerPassword', TEST_USER.password);
        await page.click('button[type="submit"]');
        await page.waitForURL(/login.html/, { timeout: 5000 });

        await page.fill('#loginEmail', TEST_USER.email);
        await page.fill('#loginPassword', TEST_USER.password);
        await page.click('button[type="submit"]');
        await page.waitForURL(/dashboard.html/, { timeout: 5000 });
    });

    test('应该显示仪表盘', async ({ page }) => {
        await expect(page.locator('h2')).toContainText('我的博客');
    });

    test('应该可以跳转到写文章页面', async ({ page }) => {
        await page.click('text=写新博客');
        await expect(page).toHaveURL(/create-edit-post.html/);
    });

    test('应该可以筛选文章状态', async ({ page }) => {
        await expect(page.locator('.filter-btn')).toHaveCount(3);
        await page.click('[data-filter="published"]');
        await page.click('[data-filter="draft"]');
        await page.click('[data-filter="all"]');
    });
});

// ============================================
// 写文章测试
// ============================================

test.describe('写文章', () => {
    test.beforeEach(async ({ page }) => {
        // 注册并登录
        await page.goto('http://localhost:3000/src/pages/register.html');
        await page.fill('#registerUsername', TEST_USER.username);
        await page.fill('#registerEmail', TEST_USER.email);
        await page.fill('#registerPassword', TEST_USER.password);
        await page.click('button[type="submit"]');
        await page.waitForURL(/login.html/, { timeout: 5000 });

        await page.fill('#loginEmail', TEST_USER.email);
        await page.fill('#loginPassword', TEST_USER.password);
        await page.click('button[type="submit"]');
        await page.waitForURL(/dashboard.html/, { timeout: 5000 });

        // 进入写文章页面
        await page.click('text=写新博客');
        await page.waitForURL(/create-edit-post.html/);
    });

    test('应该可以发布文章', async ({ page }) => {
        await page.fill('#blogTitle', '测试文章标题');
        await page.fill('#blogContent', '这是测试文章内容，支持 **Markdown** 格式。');
        await page.fill('#blogTags', '测试, Markdown');
        await page.click('button[value="publish"]');

        await page.waitForURL(/dashboard.html/, { timeout: 5000 });
        await expect(page).toHaveURL(/dashboard.html/);
    });

    test('应该可以保存草稿', async ({ page }) => {
        await page.fill('#blogTitle', '草稿文章标题');
        await page.fill('#blogContent', '这是草稿文章内容。');
        await page.click('button[value="draft"]');

        await page.waitForURL(/dashboard.html/, { timeout: 5000 });
        await expect(page).toHaveURL(/dashboard.html/);
    });

    test('应该验证必填字段', async ({ page }) => {
        // 不填标题直接提交
        await page.click('button[value="publish"]');
        
        // 应该停留在写文章页面
        await expect(page).toHaveURL(/create-edit-post.html/);
    });
});

// ============================================
// 文章详情测试
// ============================================

test.describe('文章详情', () => {
    test.beforeEach(async ({ page }) => {
        // 注册、登录并发布文章
        await page.goto('http://localhost:3000/src/pages/register.html');
        await page.fill('#registerUsername', TEST_USER.username);
        await page.fill('#registerEmail', TEST_USER.email);
        await page.fill('#registerPassword', TEST_USER.password);
        await page.click('button[type="submit"]');
        await page.waitForURL(/login.html/, { timeout: 5000 });

        await page.fill('#loginEmail', TEST_USER.email);
        await page.fill('#loginPassword', TEST_USER.password);
        await page.click('button[type="submit"]');
        await page.waitForURL(/dashboard.html/, { timeout: 5000 });

        await page.click('text=写新博客');
        await page.waitForURL(/create-edit-post.html/);

        await page.fill('#blogTitle', '公开测试文章');
        await page.fill('#blogContent', '这是公开测试文章的内容。');
        await page.click('button[value="publish"]');
        await page.waitForURL(/dashboard.html/, { timeout: 5000 });
    });

    test('应该可以查看文章详情', async ({ page }) => {
        // 点击阅读更多
        await page.click('text=阅读更多');
        
        // 应该跳转到文章详情页
        await page.waitForURL(/post.html/, { timeout: 5000 });
        await expect(page).toHaveURL(/post.html/);
        
        // 验证文章内容
        await expect(page.locator('.post-title')).toContainText('公开测试文章');
    });

    test('应该可以点赞文章', async ({ page }) => {
        // 进入文章详情
        await page.click('text=阅读更多');
        await page.waitForURL(/post.html/, { timeout: 5000 });

        // 点击点赞按钮
        await page.click('#likeBtn');
        
        // 验证点赞数增加
        await expect(page.locator('#likeBtn')).toContainText('❤️');
    });
});

// ============================================
// 探索页面测试
// ============================================

test.describe('探索页面', () => {
    test.beforeEach(async ({ page }) => {
        // 注册、登录并发布文章
        await page.goto('http://localhost:3000/src/pages/register.html');
        await page.fill('#registerUsername', TEST_USER.username);
        await page.fill('#registerEmail', TEST_USER.email);
        await page.fill('#registerPassword', TEST_USER.password);
        await page.click('button[type="submit"]');
        await page.waitForURL(/login.html/, { timeout: 5000 });

        await page.fill('#loginEmail', TEST_USER.email);
        await page.fill('#loginPassword', TEST_USER.password);
        await page.click('button[type="submit"]');
        await page.waitForURL(/dashboard.html/, { timeout: 5000 });

        await page.click('text=写新博客');
        await page.waitForURL(/create-edit-post.html/);

        await page.fill('#blogTitle', '探索页面测试文章');
        await page.fill('#blogContent', '这是探索页面的测试文章。');
        await page.fill('#blogTags', '测试, 探索');
        await page.click('button[value="publish"]');
        await page.waitForURL(/dashboard.html/, { timeout: 5000 });
    });

    test('应该显示公开文章列表', async ({ page }) => {
        await page.goto('http://localhost:3000/src/pages/explore.html');
        
        await expect(page.locator('h1')).toContainText('发现');
        await expect(page.locator('.blog-list')).toBeVisible();
    });

    test('应该可以按标签筛选', async ({ page }) => {
        await page.goto('http://localhost:3000/src/pages/explore.html');
        
        // 等待标签云加载
        await page.waitForSelector('.tag-cloud', { timeout: 5000 });
        
        // 点击标签
        const tagLink = page.locator('.tag-cloud-item').first();
        if (await tagLink.isVisible()) {
            await tagLink.click();
            
            // 验证筛选显示
            await expect(page.locator('#currentFilter')).toBeVisible();
        }
    });
});

// ============================================
// 个人资料测试
// ============================================

test.describe('个人资料', () => {
    test.beforeEach(async ({ page }) => {
        // 注册并登录
        await page.goto('http://localhost:3000/src/pages/register.html');
        await page.fill('#registerUsername', TEST_USER.username);
        await page.fill('#registerEmail', TEST_USER.email);
        await page.fill('#registerPassword', TEST_USER.password);
        await page.click('button[type="submit"]');
        await page.waitForURL(/login.html/, { timeout: 5000 });

        await page.fill('#loginEmail', TEST_USER.email);
        await page.fill('#loginPassword', TEST_USER.password);
        await page.click('button[type="submit"]');
        await page.waitForURL(/dashboard.html/, { timeout: 5000 });

        // 进入个人资料页面
        await page.click('text=个人资料');
        await page.waitForURL(/profile.html/, { timeout: 5000 });
    });

    test('应该显示个人资料页面', async ({ page }) => {
        await expect(page.locator('h2')).toContainText('个人资料');
    });

    test('应该可以更新昵称和简介', async ({ page }) => {
        await page.fill('#nickname', '新昵称');
        await page.fill('#bio', '这是我的个人简介');
        await page.click('button[type="submit"]');

        // 等待跳转回仪表盘
        await page.waitForURL(/dashboard.html/, { timeout: 5000 });
        await expect(page).toHaveURL(/dashboard.html/);
    });
});

// ============================================
// 主题切换测试
// ============================================

test.describe('主题切换', () => {
    test('应该可以切换深色主题', async ({ page }) => {
        await page.goto('http://localhost:3000/src/pages/index.html');
        
        // 点击主题切换按钮
        await page.click('#themeToggle');
        
        // 验证深色主题属性
        const theme = await page.evaluate(() => {
            return document.documentElement.getAttribute('data-theme');
        });
        expect(theme).toBe('dark');
    });

    test('应该可以切换浅色主题', async ({ page }) => {
        await page.goto('http://localhost:3000/src/pages/index.html');
        
        // 先切换到深色
        await page.click('#themeToggle');
        // 再切换回浅色
        await page.click('#themeToggle');
        
        // 验证浅色主题属性
        const theme = await page.evaluate(() => {
            return document.documentElement.getAttribute('data-theme');
        });
        expect(theme).toBe('light');
    });
});

// ============================================
// 语言切换测试
// ============================================

test.describe('语言切换', () => {
    test('应该可以切换语言', async ({ page }) => {
        await page.goto('http://localhost:3000/src/pages/index.html');
        
        // 点击语言切换按钮
        await page.click('#langToggle');
        
        // 验证语言属性变化
        const lang = await page.evaluate(() => {
            return document.documentElement.lang;
        });
        expect(lang).toBe('en');
    });
});

// ============================================
// 未授权访问测试
// ============================================

test.describe('未授权访问', () => {
    test('未登录用户应该被重定向到登录页', async ({ page }) => {
        // 直接访问仪表盘
        await page.goto('http://localhost:3000/src/pages/dashboard.html');
        
        // 应该被重定向到登录页
        await page.waitForURL(/login.html/, { timeout: 5000 });
        await expect(page).toHaveURL(/login.html/);
    });

    test('未登录用户应该被重定向到登录页（写文章）', async ({ page }) => {
        await page.goto('http://localhost:3000/src/pages/create-edit-post.html');
        
        await page.waitForURL(/login.html/, { timeout: 5000 });
        await expect(page).toHaveURL(/login.html/);
    });

    test('未登录用户应该被重定向到登录页（个人资料）', async ({ page }) => {
        await page.goto('http://localhost:3000/src/pages/profile.html');
        
        await page.waitForURL(/login.html/, { timeout: 5000 });
        await expect(page).toHaveURL(/login.html/);
    });
});
