let currentPage = 1;
const postsPerPage = 6;
let allPosts = [];
let filteredPosts = [];
let currentTag = null;
let currentSort = 'newest';

const updateNav = () => {
    const currentUser = DataService.getCurrentUser();
    const loginLink = document.getElementById('loginLink');
    if (currentUser && loginLink) {
        loginLink.textContent = '个人中心';
        loginLink.href = 'dashboard.html';
    }
};

const getAllTags = () => {
    const tagCount = {};
    allPosts.forEach(post => {
        if (post.tags) {
            post.tags.forEach(tag => {
                tagCount[tag] = (tagCount[tag] || 0) + 1;
            });
        }
    });
    return Object.entries(tagCount).sort((a, b) => b[1] - a[1]);
};

const renderTagCloud = () => {
    const tagCloud = document.getElementById('tagCloud');
    const tags = getAllTags();
    
    if (tags.length === 0) {
        tagCloud.style.display = 'none';
        return;
    }
    
    tagCloud.innerHTML = tags.slice(0, 20).map(([tag, count]) => {
        const size = Math.min(12 + count * 2, 24);
        return `<span class="cloud-item ${currentTag === tag ? 'active' : ''}" style="font-size: ${size}px">${XSSUtils.escape(tag)}</span>`;
    }).join('');
    
    tagCloud.querySelectorAll('.cloud-item').forEach(item => {
        item.addEventListener('click', () => {
            const tag = item.textContent.trim();
            toggleTagFilter(tag);
        });
    });
};

const toggleTagFilter = (tag) => {
    currentTag = currentTag === tag ? null : tag;
    applyFilters();
};

const applyFilters = () => {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const sortSelector = document.getElementById('sortSelector');
    currentSort = sortSelector ? sortSelector.value : 'newest';
    
    filteredPosts = [...allPosts];
    
    if (searchTerm) {
        filteredPosts = filteredPosts.filter(post => 
            post.title.toLowerCase().includes(searchTerm) ||
            post.content.toLowerCase().includes(searchTerm)
        );
    }
    
    if (currentTag) {
        filteredPosts = filteredPosts.filter(post => 
            post.tags && post.tags.includes(currentTag)
        );
    }
    
    switch (currentSort) {
        case 'popular':
            filteredPosts.sort((a, b) => (b.views || 0) - (a.views || 0));
            break;
        case 'liked':
            filteredPosts.sort((a, b) => (b.likes || 0) - (a.likes || 0));
            break;
        case 'newest':
        default:
            filteredPosts.sort((a, b) => b.createdAt - a.createdAt);
            break;
    }
    
    currentPage = 1;
    renderPosts(true);
    renderTagCloud();
};

const renderPosts = (reset = false) => {
    const container = document.getElementById('postsContainer');
    const postsToRender = filteredPosts.slice(0, currentPage * postsPerPage);
    
    if (reset) {
        container.innerHTML = '';
    }
    
    if (postsToRender.length === 0) {
        container.innerHTML = '<p class="empty-message">暂无文章</p>';
        document.getElementById('loadMoreContainer').style.display = 'none';
        return;
    }
    
    postsToRender.forEach(post => {
        const author = DataService.getUserById(post.userId);
        const excerpt = XSSUtils.escape(post.content.substring(0, 100)) + (post.content.length > 100 ? '...' : '');
        const tagsHtml = post.tags && post.tags.length > 0 
            ? `<div class="card-tags">${post.tags.slice(0, 3).map(tag => `<span class="tag">${XSSUtils.escape(tag)}</span>`).join('')}</div>` 
            : '';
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
                    ${tagsHtml}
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
    
    const loadMoreContainer = document.getElementById('loadMoreContainer');
    if (loadMoreContainer) {
        loadMoreContainer.style.display = currentPage * postsPerPage >= filteredPosts.length ? 'none' : 'block';
    }
};

const initFilters = () => {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', CommonUtils.debounce(() => {
            applyFilters();
        }, 300));
    }
    
    const sortSelector = document.getElementById('sortSelector');
    if (sortSelector) {
        sortSelector.addEventListener('change', () => {
            applyFilters();
        });
    }
    
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            currentPage++;
            renderPosts();
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    updateNav();
    allPosts = DataService.getPublishedPosts();
    filteredPosts = [...allPosts];
    initFilters();
    applyFilters();
});
