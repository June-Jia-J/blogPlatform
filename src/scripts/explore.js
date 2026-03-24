// ============================================
// 探索页面脚本
// ============================================

let currentPage = 1;
let currentTag = null;
const POSTS_PER_PAGE = 10;

document.addEventListener('DOMContentLoaded', () => {
    // 初始化布局
    LayoutComponents.init();
    
    // 从 URL 获取标签筛选参数
    const urlParams = new URLSearchParams(window.location.search);
    currentTag = urlParams.get('tag');
    
    if (currentTag) {
        showFilter(currentTag);
    }
    
    // 加载文章列表
    loadPosts();
    
    // 渲染标签云
    renderTagCloud();
    
    // 渲染统计信息
    renderStats();
    
    // 初始化清除筛选
    document.getElementById('clearFilter')?.addEventListener('click', () => {
        currentTag = null;
        currentPage = 1;
        hideFilter();
        loadPosts();
        // 更新 URL
        window.history.replaceState({}, '', 'explore.html');
    });
});

/**
 * 加载文章列表
 */
function loadPosts() {
    const container = document.getElementById('postsList');
    if (!container) return;
    
    // 获取所有已发布的文章
    const posts = StorageManager.get(StorageManager.KEYS.POSTS, []);
    let publishedPosts = posts.filter(post => post.status === 'published');
    
    // 按标签筛选
    if (currentTag) {
        publishedPosts = publishedPosts.filter(post => 
            post.tags && post.tags.includes(currentTag)
        );
    }
    
    // 按发布时间排序（最新的在前）
    publishedPosts.sort((a, b) => (b.publishedAt || b.createdAt) - (a.publishedAt || a.createdAt));
    
    // 分页
    const totalPosts = publishedPosts.length;
    const totalPages = Math.ceil(totalPosts / POSTS_PER_PAGE);
    const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
    const paginatedPosts = publishedPosts.slice(startIndex, startIndex + POSTS_PER_PAGE);
    
    // 清空列表
    container.innerHTML = '';
    
    // 如果没有文章
    if (paginatedPosts.length === 0) {
        container.innerHTML = `
            <p style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                ${currentTag ? `暂无 "${currentTag}" 标签的文章` : '暂无公开文章'}
            </p>
        `;
        document.getElementById('paginationContainer').innerHTML = '';
        return;
    }
    
    // 渲染文章卡片
    paginatedPosts.forEach(post => {
        const card = document.createElement('div');
        card.innerHTML = BlogCardComponent.render(post, {
            showActions: false,
            showAuthor: true,
            excerptLength: 150
        });
        container.appendChild(card.firstElementChild);
    });
    
    // 渲染分页
    PaginationComponent.render('paginationContainer', currentPage, totalPages, (page) => {
        currentPage = page;
        loadPosts();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/**
 * 渲染标签云
 */
function renderTagCloud() {
    TagCloudComponent.render('tagCloudContainer', (tag) => {
        currentTag = tag;
        currentPage = 1;
        showFilter(tag);
        loadPosts();
        // 更新 URL
        window.history.replaceState({}, '', `explore.html?tag=${encodeURIComponent(tag)}`);
    });
}

/**
 * 渲染统计信息
 */
function renderStats() {
    const container = document.getElementById('statsContainer');
    if (!container) return;
    
    const posts = StorageManager.get(StorageManager.KEYS.POSTS, []);
    const users = StorageManager.get(StorageManager.KEYS.USERS, []);
    
    const publishedPosts = posts.filter(p => p.status === 'published');
    const totalViews = publishedPosts.reduce((sum, p) => sum + (p.views || 0), 0);
    
    // 计算标签数量
    const tagCounts = {};
    publishedPosts.forEach(post => {
        if (post.tags) {
            post.tags.forEach(tag => {
                tagCounts[tag] = (tagCounts[tag] || 0) + 1;
            });
        }
    });
    
    container.innerHTML = `
        <div class="profile-stats" style="border: none; padding: 0;">
            <div class="stat">
                <span class="stat-value">${publishedPosts.length}</span>
                <span class="stat-label">文章</span>
            </div>
            <div class="stat">
                <span class="stat-value">${users.length}</span>
                <span class="stat-label">作者</span>
            </div>
            <div class="stat">
                <span class="stat-value">${Object.keys(tagCounts).length}</span>
                <span class="stat-label">标签</span>
            </div>
        </div>
        <div class="mt-2" style="text-align: center; color: var(--text-secondary); font-size: 0.875rem;">
            总阅读量：${totalViews.toLocaleString()}
        </div>
    `;
}

/**
 * 显示筛选标签
 */
function showFilter(tag) {
    const filterDiv = document.getElementById('currentFilter');
    const filterTag = document.getElementById('filterTag');
    
    if (filterDiv && filterTag) {
        filterTag.textContent = tag;
        filterDiv.classList.remove('hidden');
    }
}

/**
 * 隐藏筛选标签
 */
function hideFilter() {
    const filterDiv = document.getElementById('currentFilter');
    if (filterDiv) {
        filterDiv.classList.add('hidden');
    }
}
