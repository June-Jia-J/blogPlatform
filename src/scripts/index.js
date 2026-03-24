// ============================================
// 首页脚本
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // 初始化布局
    LayoutComponents.init();
    
    // 加载最新文章
    loadLatestPosts();
});

/**
 * 加载最新公开文章
 */
function loadLatestPosts() {
    const container = document.getElementById('latestPostsList');
    if (!container) return;
    
    // 获取已发布的文章
    const posts = StorageManager.get(StorageManager.KEYS.POSTS, []);
    const publishedPosts = posts
        .filter(post => post.status === 'published')
        .sort((a, b) => (b.publishedAt || b.createdAt) - (a.publishedAt || a.createdAt))
        .slice(0, 6); // 只显示最新的6篇
    
    if (publishedPosts.length === 0) {
        container.innerHTML = '<p class="text-center" style="color: var(--text-secondary); padding: 2rem;">暂无公开文章</p>';
        return;
    }
    
    container.innerHTML = publishedPosts.map(post => BlogCardComponent.render(post, {
        showActions: false,
        showAuthor: true,
        excerptLength: 120
    })).join('');
}
