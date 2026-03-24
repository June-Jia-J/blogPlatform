const currentUser = checkAuth();
if (!currentUser) {
} else {

let currentFilter = 'all';

const filterTabs = document.querySelectorAll('.filter-tab');
if (filterTabs) {
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.dataset.filter;
            renderBlogs();
        });
    });
}

const renderBlogs = () => {
    const blogList = document.getElementById('blogList');
    if (!blogList) return;
    
    const posts = api.posts();
    let userPosts = posts.filter(post => post.userId === currentUser.id);
    
    if (currentFilter === 'published') {
        userPosts = userPosts.filter(post => post.status === 'published');
    } else if (currentFilter === 'draft') {
        userPosts = userPosts.filter(post => post.status === 'draft');
    }
    
    userPosts.sort((a, b) => b.updatedAt - a.updatedAt);
    
    blogList.innerHTML = '';
    
    if (userPosts.length === 0) {
        blogList.innerHTML = `
            <div class="empty-state">
                <p>${i18n.t('dashboard.noBlogs')}</p>
                <a href="create-edit-post.html" class="btn btn-primary" data-i18n="blog.createNew">${i18n.t('blog.createNew')}</a>
            </div>
        `;
        return;
    }
    
    userPosts.forEach(post => {
        const blogCard = document.createElement('div');
        blogCard.className = 'blog-card';
        
        const statusClass = post.status === 'draft' ? 'status-draft' : 'status-published';
        const statusText = post.status === 'draft' ? i18n.t('blog.draft') : i18n.t('blog.published');
        
        const tagsHtml = (post.tags || []).slice(0, 3).map(tag => 
            `<span class="tag">${xss.escapeHtml(tag)}</span>`
        ).join('');
        
        const coverHtml = post.coverImage ? 
            `<img src="${xss.escapeHtml(post.coverImage)}" alt="封面" class="blog-cover" onerror="this.style.display='none'">` : '';
        
        const date = post.status === 'published' && post.publishedAt 
            ? formatDateTime(post.publishedAt) 
            : formatDateTime(post.updatedAt);
        
        blogCard.innerHTML = `
            ${coverHtml}
            <h3>${xss.escapeHtml(post.title)}</h3>
            <div class="blog-meta">
                <span>${date}</span>
                <span class="status-badge ${statusClass}">${statusText}</span>
                ${tagsHtml}
            </div>
            <div class="blog-excerpt">${xss.escapeHtml(getExcerpt(post.content, 200))}</div>
            <div class="blog-actions">
                <a href="create-edit-post.html?id=${post.id}" class="btn btn-primary btn-sm" data-i18n="blog.edit">${i18n.t('blog.edit')}</a>
                ${post.status === 'draft' ? `<a href="post.html?id=${post.id}" class="btn btn-secondary btn-sm">预览</a>` : ''}
                <button class="btn btn-danger btn-sm delete-btn" data-id="${post.id}" data-i18n="blog.delete">${i18n.t('blog.delete')}</button>
            </div>
        `;
        
        const deleteBtn = blogCard.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteBlog(post.id));
        
        blogList.appendChild(blogCard);
    });
    
    i18n.updatePageTexts();
};

const deleteBlog = (postId) => {
    confirmDialog(i18n.t('dashboard.confirmDelete'), () => {
        const posts = api.posts();
        const updatedPosts = posts.filter(blog => blog.id !== postId);
        api.savePosts(updatedPosts);
        
        const comments = api.comments();
        const updatedComments = comments.filter(c => c.postId !== postId);
        api.saveComments(updatedComments);
        
        toast.success(i18n.t('dashboard.deleted'));
        renderBlogs();
    });
};

document.addEventListener('DOMContentLoaded', renderBlogs);
}