// ============================================
// 仪表盘脚本
// ============================================

let currentFilter = 'all';
let currentPage = 1;
const POSTS_PER_PAGE = 10;

document.addEventListener('DOMContentLoaded', () => {
    // 检查登录状态
    const user = AuthManager.checkAuth();
    if (!user) return;
    
    // 初始化布局
    LayoutComponents.init();
    
    // 初始化筛选器
    initFilters();
    
    // 渲染博客列表
    renderBlogs();
});

/**
 * 初始化筛选器
 */
function initFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            currentPage = 1;
            renderBlogs();
        });
    });
}

/**
 * 渲染博客列表
 */
function renderBlogs() {
    const blogList = document.getElementById('blogList');
    if (!blogList) return;
    
    const user = AuthManager.getCurrentUser();
    if (!user) return;
    
    // 获取所有博客
    const blogs = StorageManager.get(StorageManager.KEYS.POSTS, []);
    
    // 过滤当前用户的博客
    let userBlogs = blogs.filter(blog => blog.userId === user.id);
    
    // 按状态筛选
    if (currentFilter !== 'all') {
        userBlogs = userBlogs.filter(blog => blog.status === currentFilter);
    }
    
    // 按更新时间排序（最新的在前）
    userBlogs.sort((a, b) => b.updatedAt - a.updatedAt);
    
    // 分页
    const totalPosts = userBlogs.length;
    const totalPages = Math.ceil(totalPosts / POSTS_PER_PAGE);
    const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
    const paginatedBlogs = userBlogs.slice(startIndex, startIndex + POSTS_PER_PAGE);
    
    // 清空博客列表
    blogList.innerHTML = '';
    
    // 如果没有博客，显示提示
    if (paginatedBlogs.length === 0) {
        blogList.innerHTML = `
            <p style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                ${currentFilter === 'all' 
                    ? '您还没有发布任何博客，点击"写新博客"开始创作吧！' 
                    : `暂无${currentFilter === 'published' ? '已发布' : '草稿'}文章`}
            </p>
        `;
        document.getElementById('paginationContainer').innerHTML = '';
        return;
    }
    
    // 渲染每个博客
    paginatedBlogs.forEach(blog => {
        const blogCard = document.createElement('div');
        blogCard.innerHTML = BlogCardComponent.render(blog, {
            showActions: true,
            showAuthor: false,
            excerptLength: 150
        });
        blogList.appendChild(blogCard.firstElementChild);
    });
    
    // 绑定删除按钮事件
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const blogId = parseInt(btn.dataset.id);
            deleteBlog(blogId);
        });
    });
    
    // 渲染分页
    PaginationComponent.render('paginationContainer', currentPage, totalPages, (page) => {
        currentPage = page;
        renderBlogs();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/**
 * 删除博客
 */
function deleteBlog(blogId) {
    if (!confirm(I18n.t('msg.confirmDelete'))) return;
    
    // 从 localStorage 获取所有博客
    const blogs = StorageManager.get(StorageManager.KEYS.POSTS, []);
    
    // 过滤掉要删除的博客
    const updatedBlogs = blogs.filter(blog => blog.id !== blogId);
    
    // 保存更新后的博客列表
    StorageManager.set(StorageManager.KEYS.POSTS, updatedBlogs);
    
    // 同时删除相关评论
    const comments = StorageManager.get(StorageManager.KEYS.COMMENTS, {});
    if (comments[blogId]) {
        delete comments[blogId];
        StorageManager.set(StorageManager.KEYS.COMMENTS, comments);
    }
    
    // 重新渲染博客列表
    renderBlogs();
    
    ToastComponent.success('博客已删除！');
}
