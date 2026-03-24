const { test, expect } = require('@playwright/test');

const TEST_USER = {
    username: `testuser_${Date.now()}`,
    email: `test_${Date.now()}@example.com`,
    password: 'password123',
    nickname: '测试用户'
};

const TEST_POST = {
    title: '测试博客标题',
    content: '# 测试内容\n\n这是一篇测试博客的内容，使用 **Markdown** 语法。',
    tags: ['测试', 'Playwright']
};

test.describe('博客平台 E2E 测试', () => {
    test.use({
        storageState: {
            origins: [{
                origin: 'http://localhost:3000',
                localStorage: []
            }]
        }
    });

    test.beforeEach(async ({ page, context }) => {
        await context.addInitScript(() => {
            localStorage.clear();
        });
        await page.goto('http://localhost:3000/src/pages/index.html');
    });

    test.describe('用户认证', () => {
        test('1. 注册新用户', async ({ page }) => {
            await page.goto('http://localhost:3000/src/pages/register.html');
            
            await page.fill('#registerUsername', TEST_USER.username);
            await page.fill('#registerEmail', TEST_USER.email);
            await page.fill('#registerPassword', TEST_USER.password);
            await page.fill('#registerConfirmPassword', TEST_USER.password);
            
            page.on('dialog', async dialog => {
                expect(dialog.message()).toContain('注册成功');
                await dialog.accept();
            });
            
            await page.click('button[type="submit"]');
            
            await page.waitForNavigation();
            expect(page.url()).toContain('login.html');
        });

        test('2. 登录已有用户', async ({ page }) => {
            await page.goto('http://localhost:3000/src/pages/register.html');
            
            await page.fill('#registerUsername', TEST_USER.username);
            await page.fill('#registerEmail', TEST_USER.email);
            await page.fill('#registerPassword', TEST_USER.password);
            await page.fill('#registerConfirmPassword', TEST_USER.password);
            
            page.on('dialog', async dialog => {
                await dialog.accept();
            });
            
            await page.click('button[type="submit"]');
            await page.waitForNavigation();
            
            await page.fill('#loginEmail', TEST_USER.email);
            await page.fill('#loginPassword', TEST_USER.password);
            await page.click('button[type="submit"]');
            
            await page.waitForNavigation();
            expect(page.url()).toContain('dashboard.html');
        });
    });

    test.describe('博客管理', () => {
        async function loginAndNavigateToDashboard(page) {
            await page.goto('http://localhost:3000/src/pages/register.html');
            
            await page.fill('#registerUsername', TEST_USER.username);
            await page.fill('#registerEmail', TEST_USER.email);
            await page.fill('#registerPassword', TEST_USER.password);
            await page.fill('#registerConfirmPassword', TEST_USER.password);
            
            page.on('dialog', async dialog => {
                await dialog.accept();
            });
            
            await page.click('button[type="submit"]');
            await page.waitForNavigation();
            
            await page.fill('#loginEmail', TEST_USER.email);
            await page.fill('#loginPassword', TEST_USER.password);
            await page.click('button[type="submit"]');
            await page.waitForNavigation();
        }

        test('3. 创建新博客（保存草稿）', async ({ page }) => {
            await loginAndNavigateToDashboard(page);
            
            await page.click('a[href="create-edit-post.html"]');
            
            await page.fill('#blogTitle', TEST_POST.title);
            await page.fill('#blogContent', TEST_POST.content);
            
            for (const tag of TEST_POST.tags) {
                await page.fill('#blogTags', tag);
                await page.press('#blogTags', 'Enter');
            }
            
            page.on('dialog', async dialog => {
                expect(dialog.message()).toContain('草稿已保存');
                await dialog.accept();
            });
            
            await page.click('#saveDraftBtn');
            
            await page.waitForNavigation();
            expect(page.url()).toContain('dashboard.html');
            
            await page.click('[data-filter="draft"]');
            await expect(page.locator('.blog-card')).toContainText(TEST_POST.title);
            await expect(page.locator('.badge-draft')).toBeVisible();
        });

        test('4. 创建并发布新博客', async ({ page }) => {
            await loginAndNavigateToDashboard(page);
            
            await page.click('a[href="create-edit-post.html"]');
            
            await page.fill('#blogTitle', `${TEST_POST.title} - 已发布`);
            await page.fill('#blogContent', TEST_POST.content);
            
            page.on('dialog', async dialog => {
                expect(dialog.message()).toContain('博客已发布');
                await dialog.accept();
            });
            
            await page.click('#publishBtn');
            
            await page.waitForNavigation();
            expect(page.url()).toContain('dashboard.html');
            
            await page.click('[data-filter="published"]');
            await expect(page.locator('.blog-card')).toContainText(`${TEST_POST.title} - 已发布`);
        });
    });

    test.describe('公开文章流', () => {
        async function createPublishedPost(page) {
            await page.goto('http://localhost:3000/src/pages/register.html');
            
            await page.fill('#registerUsername', TEST_USER.username);
            await page.fill('#registerEmail', TEST_USER.email);
            await page.fill('#registerPassword', TEST_USER.password);
            await page.fill('#registerConfirmPassword', TEST_USER.password);
            
            page.on('dialog', async dialog => {
                await dialog.accept();
            });
            
            await page.click('button[type="submit"]');
            await page.waitForNavigation();
            
            await page.fill('#loginEmail', TEST_USER.email);
            await page.fill('#loginPassword', TEST_USER.password);
            await page.click('button[type="submit"]');
            await page.waitForNavigation();
            
            await page.click('a[href="create-edit-post.html"]');
            await page.fill('#blogTitle', '公开测试文章');
            await page.fill('#blogContent', '这是一篇公开的测试文章，应该出现在广场上。');
            
            page.on('dialog', async dialog => {
                await dialog.accept();
            });
            
            await page.click('#publishBtn');
            await page.waitForNavigation();
        }

        test('5. 广场页面展示已发布文章', async ({ page }) => {
            await createPublishedPost(page);
            
            await page.click('a[href="square.html"]');
            
            await expect(page.locator('.post-card')).toContainText('公开测试文章');
        });

        test('6. 文章详情页展示', async ({ page }) => {
            await createPublishedPost(page);
            
            await page.click('a[href="square.html"]');
            
            await page.click('.post-card .post-link');
            
            await expect(page.locator('.post-title')).toContainText('公开测试文章');
            await expect(page.locator('.post-content')).toContainText('这是一篇公开的测试文章');
            await expect(page.locator('.author-name')).toBeVisible();
        });

        test('7. 搜索功能', async ({ page }) => {
            await createPublishedPost(page);
            
            await page.click('a[href="square.html"]');
            
            await page.fill('#searchInput', '公开测试');
            
            await expect(page.locator('.post-card')).toContainText('公开测试文章');
        });

        test('8. 标签云筛选', async ({ page }) => {
            await createPublishedPost(page);
            
            await page.click('a[href="square.html"]');
            
            const tagItems = page.locator('.cloud-item');
            const count = await tagItems.count();
            if (count > 0) {
                await tagItems.first().click();
                await expect(tagItems.first()).toHaveClass(/active/);
            }
        });
    });

    test.describe('个人资料', () => {
        async function login(page) {
            await page.goto('http://localhost:3000/src/pages/register.html');
            
            await page.fill('#registerUsername', TEST_USER.username);
            await page.fill('#registerEmail', TEST_USER.email);
            await page.fill('#registerPassword', TEST_USER.password);
            await page.fill('#registerConfirmPassword', TEST_USER.password);
            
            page.on('dialog', async dialog => {
                await dialog.accept();
            });
            
            await page.click('button[type="submit"]');
            await page.waitForNavigation();
            
            await page.fill('#loginEmail', TEST_USER.email);
            await page.fill('#loginPassword', TEST_USER.password);
            await page.click('button[type="submit"]');
            await page.waitForNavigation();
        }

        test('9. 编辑个人资料', async ({ page }) => {
            await login(page);
            
            await page.click('a[href="profile.html"]');
            
            await page.fill('#nickname', TEST_USER.nickname);
            await page.fill('#bio', '这是我的个人简介');
            
            page.on('dialog', async dialog => {
                expect(dialog.message()).toContain('个人资料已更新');
                await dialog.accept();
            });
            
            await page.click('#saveProfileBtn');
            
            await expect(page.locator('#nickname')).toHaveValue(TEST_USER.nickname);
            await expect(page.locator('#bio')).toHaveValue('这是我的个人简介');
        });
    });

    test.describe('主题切换', () => {
        test('10. 切换深色/浅色主题', async ({ page }) => {
            await page.goto('http://localhost:3000/src/pages/index.html');
            
            const initialTheme = await page.evaluate(() => {
                return document.documentElement.getAttribute('data-theme') || 'light';
            });
            
            await page.click('#themeToggle');
            
            const newTheme = await page.evaluate(() => {
                return document.documentElement.getAttribute('data-theme');
            });
            
            expect(newTheme).not.toBe(initialTheme);
            expect(newTheme).toBe(initialTheme === 'light' ? 'dark' : 'light');
            
            await page.evaluate(() => {
                localStorage.setItem('blogTheme', 'light');
            });
            await page.reload();
            
            const reloadedTheme = await page.evaluate(() => {
                return document.documentElement.getAttribute('data-theme') || 'light';
            });
            expect(reloadedTheme).toBe('light');
        });
    });

    test.describe('Markdown 预览', () => {
        async function login(page) {
            await page.goto('http://localhost:3000/src/pages/register.html');
            
            await page.fill('#registerUsername', TEST_USER.username);
            await page.fill('#registerEmail', TEST_USER.email);
            await page.fill('#registerPassword', TEST_USER.password);
            await page.fill('#registerConfirmPassword', TEST_USER.password);
            
            page.on('dialog', async dialog => {
                await dialog.accept();
            });
            
            await page.click('button[type="submit"]');
            await page.waitForNavigation();
            
            await page.fill('#loginEmail', TEST_USER.email);
            await page.fill('#loginPassword', TEST_USER.password);
            await page.click('button[type="submit"]');
            await page.waitForNavigation();
        }

        test('11. Markdown 编辑器预览功能', async ({ page }) => {
            await login(page);
            
            await page.click('a[href="create-edit-post.html"]');
            
            await page.fill('#blogTitle', 'Markdown 测试');
            await page.fill('#blogContent', '# 标题\n\n**粗体** 和 *斜体*');
            
            await page.click('#previewToggle');
            
            await expect(page.locator('#previewPanel')).toBeVisible();
            await expect(page.locator('#previewContent h1')).toContainText('标题');
            
            await page.click('#previewToggle');
            await expect(page.locator('#blogContent')).toBeVisible();
        });
    });

    test.describe('评论功能', () => {
        async function createPostAndNavigate(page) {
            await page.goto('http://localhost:3000/src/pages/register.html');
            
            await page.fill('#registerUsername', TEST_USER.username);
            await page.fill('#registerEmail', TEST_USER.email);
            await page.fill('#registerPassword', TEST_USER.password);
            await page.fill('#registerConfirmPassword', TEST_USER.password);
            
            page.on('dialog', async dialog => {
                await dialog.accept();
            });
            
            await page.click('button[type="submit"]');
            await page.waitForNavigation();
            
            await page.fill('#loginEmail', TEST_USER.email);
            await page.fill('#loginPassword', TEST_USER.password);
            await page.click('button[type="submit"]');
            await page.waitForNavigation();
            
            await page.click('a[href="create-edit-post.html"]');
            await page.fill('#blogTitle', '评论测试文章');
            await page.fill('#blogContent', '测试评论功能的文章内容');
            
            await page.click('#publishBtn');
            await page.waitForNavigation();
            
            await page.click('a[href="square.html"]');
            await page.click('.post-card .post-link');
        }

        test('12. 发表评论', async ({ page }) => {
            await createPostAndNavigate(page);
            
            await page.fill('#commentContent', '这是一条测试评论');
            
            page.on('dialog', async dialog => {
                expect(dialog.message()).toContain('评论发表成功');
                await dialog.accept();
            });
            
            await page.click('#commentForm button[type="submit"]');
            
            await expect(page.locator('.comment-content')).toContainText('这是一条测试评论');
        });
    });
});
