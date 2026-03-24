const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:3000';

test.describe('博客平台功能测试', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test('首页应该正常加载', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/index.html`);
    
    await expect(page).toHaveTitle(/博客平台/);
    await expect(page.locator('.logo')).toBeVisible();
    await expect(page.locator('text=欢迎来到博客平台')).toBeVisible();
  });

  test('用户注册功能', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#confirmPassword', 'password123');
    
    page.on('dialog', dialog => dialog.accept());
    await page.click('button[type="submit"]');
    
    await expect(page).toHaveURL(/login\.html/);
    
    const users = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('blogUsers') || '[]');
    });
    expect(users.length).toBe(1);
    expect(users[0].email).toBe('test@example.com');
  });

  test('用户登录功能', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#confirmPassword', 'password123');
    page.on('dialog', dialog => dialog.accept());
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    
    await page.fill('#loginEmail', 'test@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    
    await expect(page).toHaveURL(/dashboard\.html/);
  });

  test('创建并发布博客功能', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#confirmPassword', 'password123');
    page.on('dialog', dialog => dialog.accept());
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'test@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    await page.click('a[href="create-edit-post.html"]');
    await expect(page).toHaveURL(/create-edit-post\.html/);
    
    await page.fill('#blogTitle', '我的第一篇博客');
    await page.fill('#blogContent', '这是博客的内容，用于测试创建功能。\n\n## 标题\n\n这是**粗体**和*斜体*文本。');
    await page.fill('#blogTags', '测试, 博客');
    
    await page.click('#publishBtn');
    
    await expect(page).toHaveURL(/dashboard\.html/);
    
    const posts = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('blogPosts') || '[]');
    });
    expect(posts.length).toBe(1);
    expect(posts[0].title).toBe('我的第一篇博客');
    expect(posts[0].status).toBe('published');
    expect(posts[0].tags).toContain('测试');
  });

  test('保存草稿功能', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#confirmPassword', 'password123');
    page.on('dialog', dialog => dialog.accept());
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'test@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    await page.click('a[href="create-edit-post.html"]');
    
    await page.fill('#blogTitle', '草稿文章');
    await page.fill('#blogContent', '这是草稿内容');
    
    await page.click('#saveDraftBtn');
    
    await expect(page).toHaveURL(/dashboard\.html/);
    
    const posts = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('blogPosts') || '[]');
    });
    expect(posts[0].status).toBe('draft');
  });

  test('Markdown预览功能', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#confirmPassword', 'password123');
    page.on('dialog', dialog => dialog.accept());
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'test@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    await page.click('a[href="create-edit-post.html"]');
    
    await page.fill('#blogContent', '# 标题\n\n**粗体**文本');
    
    await page.waitForTimeout(500);
    
    const previewContent = await page.locator('#markdownPreview').innerHTML();
    expect(previewContent).toContain('标题');
  });

  test('文章广场页面', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '作者');
    await page.fill('#registerEmail', 'author@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#confirmPassword', 'password123');
    page.on('dialog', dialog => dialog.accept());
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'author@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    await page.click('a[href="create-edit-post.html"]');
    await page.fill('#blogTitle', '公开文章');
    await page.fill('#blogContent', '这是公开文章内容');
    await page.fill('#blogTags', '技术, 教程');
    await page.click('#publishBtn');
    await page.waitForURL(/dashboard\.html/);
    
    await page.evaluate(() => {
      localStorage.removeItem('currentUser');
    });
    
    await page.goto(`${BASE_URL}/src/pages/explore.html`);
    
    await expect(page.locator('text=公开文章')).toBeVisible();
    await expect(page.locator('.tag:has-text("技术")')).toBeVisible();
  });

  test('文章详情页', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '作者');
    await page.fill('#registerEmail', 'author@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#confirmPassword', 'password123');
    page.on('dialog', dialog => dialog.accept());
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'author@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    await page.click('a[href="create-edit-post.html"]');
    await page.fill('#blogTitle', '测试文章详情');
    await page.fill('#blogContent', '# 标题\n\n文章正文内容');
    await page.click('#publishBtn');
    await page.waitForURL(/dashboard\.html/);
    
    const posts = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('blogPosts') || '[]');
    });
    const postId = posts[0].id;
    
    await page.goto(`${BASE_URL}/src/pages/post.html?id=${postId}`);
    
    await expect(page.locator('text=测试文章详情')).toBeVisible();
    await expect(page.locator('.post-content')).toBeVisible();
  });

  test('点赞和收藏功能', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '作者');
    await page.fill('#registerEmail', 'author@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#confirmPassword', 'password123');
    page.on('dialog', dialog => dialog.accept());
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'author@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    await page.click('a[href="create-edit-post.html"]');
    await page.fill('#blogTitle', '测试互动');
    await page.fill('#blogContent', '内容');
    await page.click('#publishBtn');
    await page.waitForURL(/dashboard\.html/);
    
    const posts = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('blogPosts') || '[]');
    });
    const postId = posts[0].id;
    
    await page.goto(`${BASE_URL}/src/pages/post.html?id=${postId}`);
    
    await page.click('#likeBtn');
    await page.waitForTimeout(300);
    
    const likeBtn = page.locator('#likeBtn');
    await expect(likeBtn).toHaveClass(/active/);
    
    await page.click('#favoriteBtn');
    await page.waitForTimeout(300);
    
    const favoriteBtn = page.locator('#favoriteBtn');
    await expect(favoriteBtn).toHaveClass(/active/);
  });

  test('评论功能', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '作者');
    await page.fill('#registerEmail', 'author@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#confirmPassword', 'password123');
    page.on('dialog', dialog => dialog.accept());
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'author@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    await page.click('a[href="create-edit-post.html"]');
    await page.fill('#blogTitle', '测试评论');
    await page.fill('#blogContent', '内容');
    await page.click('#publishBtn');
    await page.waitForURL(/dashboard\.html/);
    
    const posts = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('blogPosts') || '[]');
    });
    const postId = posts[0].id;
    
    await page.goto(`${BASE_URL}/src/pages/post.html?id=${postId}`);
    
    await page.fill('#commentContent', '这是一条测试评论');
    await page.click('#submitComment');
    await page.waitForTimeout(300);
    
    await expect(page.locator('text=这是一条测试评论')).toBeVisible();
  });

  test('个人资料编辑', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '原始用户名');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#confirmPassword', 'password123');
    page.on('dialog', dialog => dialog.accept());
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'test@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    await page.click('a[href="profile.html"]');
    await expect(page).toHaveURL(/profile\.html/);
    
    await page.fill('#username', '新用户名');
    await page.fill('#bio', '这是我的个人简介');
    
    await page.click('#profileForm button[type="submit"]');
    await page.waitForTimeout(300);
    
    const users = await page.evaluate(() => {
      return JSON.parse(localStorage.getItem('blogUsers') || '[]');
    });
    expect(users[0].username).toBe('新用户名');
    expect(users[0].bio).toBe('这是我的个人简介');
  });

  test('深色主题切换', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/index.html`);
    
    const themeBefore = await page.evaluate(() => {
      return localStorage.getItem('theme');
    });
    
    await page.click('#themeToggle');
    await page.waitForTimeout(300);
    
    const themeAfter = await page.evaluate(() => {
      return localStorage.getItem('theme');
    });
    
    expect(themeAfter).not.toBe(themeBefore);
    
    const htmlTheme = await page.locator('html').getAttribute('data-theme');
    expect(htmlTheme).toBeTruthy();
  });

  test('草稿筛选功能', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#confirmPassword', 'password123');
    page.on('dialog', dialog => dialog.accept());
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'test@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    await page.click('a[href="create-edit-post.html"]');
    await page.fill('#blogTitle', '已发布文章');
    await page.fill('#blogContent', '内容');
    await page.click('#publishBtn');
    await page.waitForURL(/dashboard\.html/);
    
    await page.click('a[href="create-edit-post.html"]');
    await page.fill('#blogTitle', '草稿文章');
    await page.fill('#blogContent', '内容');
    await page.click('#saveDraftBtn');
    await page.waitForURL(/dashboard\.html/);
    
    await expect(page.locator('text=已发布文章')).toBeVisible();
    await expect(page.locator('text=草稿文章')).toBeVisible();
    
    await page.click('.filter-tab[data-filter="draft"]');
    await page.waitForTimeout(300);
    
    await expect(page.locator('text=草稿文章')).toBeVisible();
  });

  test('未登录用户访问受保护页面应跳转到登录页', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/dashboard.html`);
    await expect(page).toHaveURL(/login\.html/);
    
    await page.goto(`${BASE_URL}/src/pages/create-edit-post.html`);
    await expect(page).toHaveURL(/login\.html/);
    
    await page.goto(`${BASE_URL}/src/pages/profile.html`);
    await expect(page).toHaveURL(/login\.html/);
  });

  test('退出登录功能', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#confirmPassword', 'password123');
    page.on('dialog', dialog => dialog.accept());
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'test@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    await page.click('#logoutBtn');
    
    await expect(page).toHaveURL(/index\.html/);
    
    const currentUser = await page.evaluate(() => {
      return localStorage.getItem('currentUser');
    });
    expect(currentUser).toBeNull();
  });

  test('XSS防护测试', async ({ page }) => {
    await page.goto(`${BASE_URL}/src/pages/register.html`);
    await page.fill('#registerUsername', '测试用户');
    await page.fill('#registerEmail', 'test@example.com');
    await page.fill('#registerPassword', 'password123');
    await page.fill('#confirmPassword', 'password123');
    page.on('dialog', dialog => dialog.accept());
    await page.click('button[type="submit"]');
    await page.waitForURL(/login\.html/);
    await page.fill('#loginEmail', 'test@example.com');
    await page.fill('#loginPassword', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/dashboard\.html/);
    
    await page.click('a[href="create-edit-post.html"]');
    await page.fill('#blogTitle', '<script>alert("xss")</script>测试文章');
    await page.fill('#blogContent', '<img src=x onerror=alert("xss")>内容');
    await page.click('#publishBtn');
    await page.waitForURL(/dashboard\.html/);
    
    const titleText = await page.locator('.blog-card h3').first().textContent();
    expect(titleText).not.toContain('<script>');
    expect(titleText).toContain('测试文章');
  });
});