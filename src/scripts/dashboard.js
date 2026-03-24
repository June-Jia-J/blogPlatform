let currentFilter = 'all';
let currentUser = null;

const checkLogin = () => {
    const user = DataService.getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return user;
};

const initFilterButtons = () => {
    const filterContainer = document.getElementById('filterButtons');
    if (!filterContainer) return;
    
    filterContainer.innerHTML = `
        <button class="btn btn-filter ${currentFilter === 'all' ? 'active' : ''}" data-filter="all">全部</button>
        <button class="btn btn-filter ${currentFilter === 'published' ? 'active' : ''}" data-filter="published">已发布</button>
        <button class="btn btn-filter ${currentFilter === 'draft' ? 'active' : ''}" data-filter="draft">草稿</button>
    `;
    
    filterContainer.querySelectorAll('.btn-filter').forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.filter;
            initFilterButtons();
            renderBlogs();
        });
    });
};

const renderBlogs = () => {
    const blogList = document.getElementById('blogList');
    if (!blogList) return;
    
    let userBlogs = DataService.getUserPosts(currentUser.id);
    
    if (currentFilter !== 'all') {
        userBlogs = userBlogs.filter(blog => blog.status === currentFilter);
    }
    
    blogList.innerHTML = '';
    
    if (userBlogs.length === 0) {
        const message = currentFilter === 'all' 
            ? '您还没有发布任何博客，点击"写新博客"开始创作吧！'
            : currentFilter === 'draft' 
                ? '暂无草稿文章' 
                : '暂无已发布文章';
        blogList.innerHTML = `<p class="empty-message">${message}</p>`;
        return;
    }
    
    userBlogs.sort((a, b) => b.createdAt - a.createdAt);
    
    userBlogs.forEach(blog => {
        const blogCard = document.createElement('div');
        blogCard.className = `blog-card ${blog.status === 'draft' ? 'draft-card' : ''}`;
        
        const excerpt = XSSUtils.escape(blog.content.substring(0, 150)) + (blog.content.length > 150 ? '...' : '');
        const statusBadge = blog.status === 'draft' ? '<span class="badge badge-draft">草稿</span>' : '<span class="badge badge-published">已发布</span>';
        const tagsHtml = blog.tags && blog.tags.length > 0 
            ? `<div class="blog-tags">${blog.tags.map(tag => `<span class="tag">${XSSUtils.escape(tag)}</span>`).join('')}</div>` 
            : '';
        
        blogCard.innerHTML = `
            <div class="blog-card-header">
                <h3>${XSSUtils.escape(blog.title)}</h3>
                ${statusBadge}
            </div>
            <div class="blog-meta">创建时间: ${CommonUtils.formatDate(blog.createdAt)}</div>
            ${tagsHtml}
            <div class="blog-excerpt">${excerpt}</div>
            <div class="blog-stats">
                <span>👁 ${blog.views || 0}</span>
                <span>❤️ ${blog.likes || 0}</span>
            </div>
            <div class="blog-actions">
                <a href="create-edit-post.html?id=${blog.id}" class="btn btn-primary">编辑</a>
                <a href="post.html?id=${blog.id}" class="btn btn-secondary" target="_blank">预览</a>
                <button class="btn btn-danger delete-btn" data-id="${blog.id}">删除</button>
            </div>
        `;
        
        const deleteBtn = blogCard.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteBlog(blog.id));
        
        blogList.appendChild(blogCard);
    });
};

const deleteBlog = (blogId) => {
    if (confirm('确定要删除这篇博客吗？此操作不可恢复！')) {
        const blogs = DataService.getPosts();
        const updatedBlogs = blogs.filter(blog => blog.id !== blogId);
        DataService.setPosts(updatedBlogs);
        renderBlogs();
        alert('博客已删除！');
    }
};

const initLogout = () => {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            DataService.clearCurrentUser();
            window.location.href = 'index.html';
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    currentUser = checkLogin();
    if (currentUser) {
        initLogout();
        initFilterButtons();
        renderBlogs();
    }
});
