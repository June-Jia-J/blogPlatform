const POSTS_PER_PAGE = 9;
let currentPage = 1;
let currentTag = null;

const getAllTags = () => {
    const posts = api.getPublishedPosts();
    const tagCounts = {};
    
    posts.forEach(post => {
        (post.tags || []).forEach(tag => {
            tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
    });
    
    return Object.entries(tagCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([tag]) => tag);
};

const renderTagCloud = () => {
    const tagCloud = document.getElementById('tagCloud');
    if (!tagCloud) return;
    
    const tags = getAllTags();
    
    if (tags.length === 0) {
        tagCloud.innerHTML = '';
        return;
    }
    
    tagCloud.innerHTML = `
        <button class="tag ${!currentTag ? 'active' : ''}" data-tag="">全部</button>
        ${tags.map(tag => `
            <button class="tag ${currentTag === tag ? 'active' : ''}" data-tag="${xss.escapeHtml(tag)}">${xss.escapeHtml(tag)}</button>
        `).join('')}
    `;
    
    tagCloud.querySelectorAll('.tag').forEach(btn => {
        btn.addEventListener('click', () => {
            currentTag = btn.dataset.tag || null;
            currentPage = 1;
            renderTagCloud();
            renderPosts();
        });
    });
};

const renderPosts = () => {
    const postGrid = document.getElementById('postGrid');
    const pagination = document.getElementById('pagination');
    if (!postGrid) return;
    
    let posts = api.getPublishedPosts();
    
    if (currentTag) {
        posts = posts.filter(post => (post.tags || []).includes(currentTag));
    }
    
    posts.sort((a, b) => (b.publishedAt || b.updatedAt) - (a.publishedAt || a.updatedAt));
    
    const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE);
    const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
    const paginatedPosts = posts.slice(startIndex, startIndex + POSTS_PER_PAGE);
    
    if (paginatedPosts.length === 0) {
        postGrid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <p>${i18n.t('explore.noResults')}</p>
            </div>
        `;
        pagination.innerHTML = '';
        return;
    }
    
    postGrid.innerHTML = paginatedPosts.map(post => {
        const author = api.findUserById(post.userId) || { username: '未知用户', avatar: '' };
        
        const tagsHtml = (post.tags || []).slice(0, 2).map(tag => 
            `<span class="tag">${xss.escapeHtml(tag)}</span>`
        ).join('');
        
        const coverHtml = post.coverImage ? 
            `<img src="${xss.escapeHtml(post.coverImage)}" alt="封面" class="blog-cover" onerror="this.style.display='none'">` : '';
        
        return `
            <div class="blog-card">
                ${coverHtml}
                <h3><a href="post.html?id=${post.id}" style="color: inherit; text-decoration: none;">${xss.escapeHtml(post.title)}</a></h3>
                <div class="blog-meta">
                    <span>${author.username}</span>
                    <span>${formatDate(post.publishedAt || post.updatedAt)}</span>
                    <span>${post.views || 0} ${i18n.t('post.views')}</span>
                </div>
                <div class="blog-meta">
                    ${tagsHtml}
                </div>
                <div class="blog-excerpt">${xss.escapeHtml(getExcerpt(post.content, 150))}</div>
                <div class="blog-actions">
                    <a href="post.html?id=${post.id}" class="btn btn-primary btn-sm">阅读</a>
                </div>
            </div>
        `;
    }).join('');
    
    if (totalPages > 1) {
        let paginationHtml = '';
        
        paginationHtml += `<button ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">上一页</button>`;
        
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
                paginationHtml += `<button class="${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
            } else if (i === currentPage - 2 || i === currentPage + 2) {
                paginationHtml += `<span>...</span>`;
            }
        }
        
        paginationHtml += `<button ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">下一页</button>`;
        
        pagination.innerHTML = paginationHtml;
        
        pagination.querySelectorAll('button[data-page]').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = parseInt(btn.dataset.page);
                if (page >= 1 && page <= totalPages) {
                    currentPage = page;
                    renderPosts();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            });
        });
    } else {
        pagination.innerHTML = '';
    }
    
    i18n.updatePageTexts();
};

const initFromUrl = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const tag = urlParams.get('tag');
    
    if (tag) {
        currentTag = tag;
    }
};

document.addEventListener('DOMContentLoaded', () => {
    initFromUrl();
    renderTagCloud();
    renderPosts();
});