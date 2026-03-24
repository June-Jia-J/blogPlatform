const updateNav = () => {
    const currentUser = DataService.getCurrentUser();
    const nav = document.querySelector('.nav');
    
    if (currentUser && nav) {
        nav.innerHTML = `
            <a href="index.html" class="nav-link">首页</a>
            <a href="square.html" class="nav-link">广场</a>
            <a href="dashboard.html" class="nav-link">个人中心</a>
            <button id="logoutBtn" class="nav-link btn-link">退出登录</button>
        `;
        
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                DataService.clearCurrentUser();
                window.location.href = 'index.html';
            });
        }
    }
};

const renderFeaturedPosts = () => {
    const container = document.getElementById('featuredPosts');
    if (!container) return;
    
    let posts = DataService.getPublishedPosts();
    
    posts = posts.sort((a, b) => (b.views || 0) + (b.likes || 0) - ((a.views || 0) + (a.likes || 0))).slice(0, 3);
    
    if (posts.length === 0) {
        container.innerHTML = '<p class="empty-message">暂无热门文章</p>';
        return;
    }
    
    posts.forEach(post => {
        const author = DataService.getUserById(post.userId);
        const excerpt = XSSUtils.escape(post.content.substring(0, 80)) + (post.content.length > 80 ? '...' : '');
        const coverHtml = post.coverImage 
            ? `<div class="card-cover" style="background-image: url('${XSSUtils.escape(post.coverImage)}')"></div>`
            : '';
        
        const postCard = document.createElement('div');
        postCard.className = 'post-card';
        postCard.innerHTML = `
            <a href="post.html?id=${post.id}" class="post-link">
                ${coverHtml}
                <div class="card-content">
                    <h3 class="card-title">${XSSUtils.escape(post.title)}</h3>
                    <p class="card-excerpt">${excerpt}</p>
                    <div class="card-meta">
                        <span class="card-author">${XSSUtils.escape(author?.nickname || author?.username || '匿名')}</span>
                        <span class="card-stats">
                            <span>👁 ${post.views || 0}</span>
                            <span>❤️ ${post.likes || 0}</span>
                        </span>
                    </div>
                </div>
            </a>
        `;
        
        container.appendChild(postCard);
    });
};

document.addEventListener('DOMContentLoaded', () => {
    updateNav();
    renderFeaturedPosts();
});
