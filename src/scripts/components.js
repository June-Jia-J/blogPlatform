// ============================================
// 公共组件库 - 可复用的 UI 组件
// ============================================

/**
 * 公共布局组件
 */
const LayoutComponents = {
    /**
     * 渲染页头
     */
    renderHeader(containerId = 'header-container', options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const user = AuthManager.getCurrentUser();
        const isLoggedIn = !!user;
        
        const navItems = isLoggedIn ? `
            <a href="index.html" class="nav-link" data-i18n="nav.home">${I18n.t('nav.home')}</a>
            <a href="explore.html" class="nav-link" data-i18n="nav.explore">${I18n.t('nav.explore')}</a>
            <a href="dashboard.html" class="nav-link" data-i18n="nav.dashboard">${I18n.t('nav.dashboard')}</a>
            <a href="create-edit-post.html" class="nav-link" data-i18n="nav.write">${I18n.t('nav.write')}</a>
            <a href="profile.html" class="nav-link" data-i18n="nav.profile">${I18n.t('nav.profile')}</a>
            <button id="logoutBtn" class="nav-link btn-link" data-i18n="nav.logout">${I18n.t('nav.logout')}</button>
        ` : `
            <a href="index.html" class="nav-link" data-i18n="nav.home">${I18n.t('nav.home')}</a>
            <a href="explore.html" class="nav-link" data-i18n="nav.explore">${I18n.t('nav.explore')}</a>
            <a href="login.html" class="nav-link" data-i18n="nav.login">${I18n.t('nav.login')}</a>
            <a href="register.html" class="nav-link" data-i18n="nav.register">${I18n.t('nav.register')}</a>
        `;
        
        container.innerHTML = `
            <div class="container">
                <a href="index.html" class="logo">简易博客</a>
                <nav class="nav">
                    ${navItems}
                    <button id="themeToggle" class="nav-link btn-link theme-toggle" title="${I18n.t('theme.light')}/${I18n.t('theme.dark')}">
                        <span class="theme-icon">🌓</span>
                    </button>
                    <button id="langToggle" class="nav-link btn-link lang-toggle" title="中文/English">
                        ${I18n.currentLocale === 'zh' ? 'EN' : '中'}
                    </button>
                </nav>
            </div>
        `;
        
        // 绑定事件
        if (isLoggedIn) {
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', () => {
                    AuthManager.clearSession();
                    window.location.href = 'index.html';
                });
            }
        }
        
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                ThemeManager.toggle();
            });
        }
        
        const langToggle = document.getElementById('langToggle');
        if (langToggle) {
            langToggle.addEventListener('click', () => {
                const newLocale = I18n.toggle();
                langToggle.textContent = newLocale === 'zh' ? 'EN' : '中';
            });
        }
    },
    
    /**
     * 渲染页脚
     */
    renderFooter(containerId = 'footer-container') {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = `
            <div class="container">
                <p data-i18n="footer.copyright">${I18n.t('footer.copyright')}</p>
            </div>
        `;
    },
    
    /**
     * 初始化公共布局
     */
    init() {
        this.renderHeader();
        this.renderFooter();
        ThemeManager.init();
        I18n.init();
    }
};

/**
 * 博客卡片组件
 */
const BlogCardComponent = {
    /**
     * 渲染博客卡片
     */
    render(blog, options = {}) {
        const { 
            showActions = false, 
            showAuthor = true,
            excerptLength = 150,
            isDetail = false 
        } = options;
        
        const excerpt = isDetail 
            ? '' 
            : `<div class="blog-excerpt">${MarkdownParser.getExcerpt(blog.content, excerptLength)}</div>`;
        
        const authorInfo = showAuthor ? this.renderAuthor(blog.userId) : '';
        
        const actions = showActions ? `
            <div class="blog-actions">
                <a href="create-edit-post.html?id=${blog.id}" class="btn btn-primary btn-sm" data-i18n="blog.edit">${I18n.t('blog.edit')}</a>
                <button class="btn btn-secondary btn-sm delete-btn" data-id="${blog.id}" data-i18n="blog.delete">${I18n.t('blog.delete')}</button>
            </div>
        ` : `
            <div class="blog-actions">
                <a href="post.html?id=${blog.id}" class="btn btn-primary btn-sm" data-i18n="blog.readMore">${I18n.t('blog.readMore')}</a>
            </div>
        `;
        
        const coverImage = blog.coverImage ? `
            <div class="blog-cover">
                <img src="${escapeHtml(blog.coverImage)}" alt="${escapeHtml(blog.title)}" loading="lazy">
            </div>
        ` : '';
        
        const tags = blog.tags && blog.tags.length > 0 ? `
            <div class="blog-tags">
                ${blog.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}
            </div>
        ` : '';
        
        const status = blog.status === 'draft' ? `
            <span class="blog-status status-draft" data-i18n="status.draft">${I18n.t('status.draft')}</span>
        ` : `
            <span class="blog-status status-published" data-i18n="status.published">${I18n.t('status.published')}</span>
        `;
        
        const stats = !isDetail ? `
            <div class="blog-stats">
                <span class="stat-item" title="${I18n.t('blog.views')}">👁 ${blog.views || 0}</span>
                <span class="stat-item" title="${I18n.t('blog.likes')}">❤️ ${blog.likes || 0}</span>
                <span class="stat-item" title="${I18n.t('blog.comments')}">💬 ${blog.comments || 0}</span>
            </div>
        ` : '';
        
        return `
            <article class="blog-card ${blog.status === 'draft' ? 'blog-draft' : ''}" data-id="${blog.id}">
                ${coverImage}
                <div class="blog-content">
                    <h3><a href="post.html?id=${blog.id}">${escapeHtml(blog.title)}</a></h3>
                    <div class="blog-meta">
                        ${status}
                        <span class="blog-date">
                            ${blog.status === 'published' 
                                ? `<span data-i18n="blog.publishedAt">${I18n.t('blog.publishedAt')}</span>: ${new Date(blog.publishedAt || blog.createdAt).toLocaleString()}`
                                : `<span data-i18n="blog.updatedAt">${I18n.t('blog.updatedAt')}</span>: ${new Date(blog.updatedAt).toLocaleString()}`
                            }
                        </span>
                    </div>
                    ${authorInfo}
                    ${excerpt}
                    ${tags}
                    ${stats}
                    ${actions}
                </div>
            </article>
        `;
    },
    
    /**
     * 渲染作者信息
     */
    renderAuthor(userId) {
        const profiles = StorageManager.get(StorageManager.KEYS.USER_PROFILES, {});
        const users = StorageManager.get(StorageManager.KEYS.USERS, []);
        const user = users.find(u => u.id === userId);
        const profile = profiles[userId] || {};
        
        const nickname = profile.nickname || user?.username || 'Unknown';
        const avatar = profile.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`;
        
        return `
            <div class="blog-author">
                <img src="${avatar}" alt="${escapeHtml(nickname)}" class="author-avatar">
                <span class="author-name">${escapeHtml(nickname)}</span>
            </div>
        `;
    }
};

/**
 * 分页组件
 */
const PaginationComponent = {
    /**
     * 渲染分页
     */
    render(containerId, currentPage, totalPages, onPageChange) {
        const container = document.getElementById(containerId);
        if (!container || totalPages <= 1) return;
        
        let html = '<div class="pagination">';
        
        // 上一页
        html += `
            <button class="page-btn ${currentPage === 1 ? 'disabled' : ''}" 
                    data-page="${currentPage - 1}" 
                    ${currentPage === 1 ? 'disabled' : ''}>
                ←
            </button>
        `;
        
        // 页码
        const maxVisible = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);
        
        if (endPage - startPage < maxVisible - 1) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }
        
        if (startPage > 1) {
            html += `<button class="page-btn" data-page="1">1</button>`;
            if (startPage > 2) html += `<span class="page-ellipsis">...</span>`;
        }
        
        for (let i = startPage; i <= endPage; i++) {
            html += `
                <button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">
                    ${i}
                </button>
            `;
        }
        
        if (endPage < totalPages) {
            if (endPage < totalPages - 1) html += `<span class="page-ellipsis">...</span>`;
            html += `<button class="page-btn" data-page="${totalPages}">${totalPages}</button>`;
        }
        
        // 下一页
        html += `
            <button class="page-btn ${currentPage === totalPages ? 'disabled' : ''}" 
                    data-page="${currentPage + 1}" 
                    ${currentPage === totalPages ? 'disabled' : ''}>
                →
            </button>
        `;
        
        html += '</div>';
        container.innerHTML = html;
        
        // 绑定事件
        container.querySelectorAll('.page-btn:not(.disabled)').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = parseInt(btn.dataset.page);
                if (page !== currentPage && onPageChange) {
                    onPageChange(page);
                }
            });
        });
    }
};

/**
 * 标签云组件
 */
const TagCloudComponent = {
    /**
     * 渲染标签云
     */
    render(containerId, onTagClick) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const posts = StorageManager.get(StorageManager.KEYS.POSTS, []);
        const tagCounts = {};
        
        posts.filter(p => p.status === 'published').forEach(post => {
            if (post.tags) {
                post.tags.forEach(tag => {
                    tagCounts[tag] = (tagCounts[tag] || 0) + 1;
                });
            }
        });
        
        const sortedTags = Object.entries(tagCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 20); // 最多显示20个标签
        
        if (sortedTags.length === 0) {
            container.innerHTML = '';
            return;
        }
        
        const maxCount = sortedTags[0][1];
        const minCount = sortedTags[sortedTags.length - 1][1];
        
        const html = sortedTags.map(([tag, count]) => {
            const size = minCount === maxCount 
                ? 1 
                : 0.8 + (count - minCount) / (maxCount - minCount) * 0.7;
            return `
                <a href="#" class="tag-cloud-item" data-tag="${escapeHtml(tag)}" style="font-size: ${size}em">
                    ${escapeHtml(tag)} <span class="tag-count">(${count})</span>
                </a>
            `;
        }).join('');
        
        container.innerHTML = `<div class="tag-cloud">${html}</div>`;
        
        // 绑定事件
        container.querySelectorAll('.tag-cloud-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const tag = item.dataset.tag;
                if (onTagClick) onTagClick(tag);
            });
        });
    }
};

/**
 * 加载更多组件
 */
const LoadMoreComponent = {
    /**
     * 渲染加载更多按钮
     */
    render(containerId, hasMore, onLoadMore, loading = false) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        if (!hasMore) {
            container.innerHTML = '<div class="load-more-end">没有更多内容了</div>';
            return;
        }
        
        container.innerHTML = `
            <button class="btn btn-secondary load-more-btn" ${loading ? 'disabled' : ''}>
                ${loading ? '加载中...' : '加载更多'}
            </button>
        `;
        
        const btn = container.querySelector('.load-more-btn');
        if (btn && !loading) {
            btn.addEventListener('click', onLoadMore);
        }
    }
};

/**
 * 评论组件
 */
const CommentComponent = {
    /**
     * 渲染评论列表
     */
    renderList(containerId, postId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const comments = StorageManager.get(StorageManager.KEYS.COMMENTS, {});
        const postComments = comments[postId] || [];
        
        if (postComments.length === 0) {
            container.innerHTML = '<p class="no-comments">暂无评论</p>';
            return;
        }
        
        const html = postComments.map(comment => this.renderItem(comment)).join('');
        container.innerHTML = html;
    },
    
    /**
     * 渲染单个评论
     */
    renderItem(comment) {
        const profiles = StorageManager.get(StorageManager.KEYS.USER_PROFILES, {});
        const profile = profiles[comment.userId] || {};
        const avatar = profile.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.userId}`;
        const nickname = profile.nickname || '用户';
        
        return `
            <div class="comment-item" data-id="${comment.id}">
                <div class="comment-header">
                    <img src="${avatar}" alt="${escapeHtml(nickname)}" class="comment-avatar">
                    <div class="comment-meta">
                        <span class="comment-author">${escapeHtml(nickname)}</span>
                        <span class="comment-date">${new Date(comment.createdAt).toLocaleString()}</span>
                    </div>
                </div>
                <div class="comment-content">${escapeHtml(comment.content)}</div>
            </div>
        `;
    },
    
    /**
     * 渲染评论表单
     */
    renderForm(containerId, postId, onSubmit) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const user = AuthManager.getCurrentUser();
        if (!user) {
            container.innerHTML = '<p class="login-to-comment">请<a href="login.html">登录</a>后发表评论</p>';
            return;
        }
        
        container.innerHTML = `
            <form class="comment-form" id="commentForm">
                <div class="form-group">
                    <textarea id="commentContent" rows="3" placeholder="写下你的评论..." required></textarea>
                </div>
                <button type="submit" class="btn btn-primary">发表评论</button>
            </form>
        `;
        
        const form = document.getElementById('commentForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const content = document.getElementById('commentContent').value.trim();
                if (content && onSubmit) {
                    onSubmit(content);
                }
            });
        }
    },
    
    /**
     * 添加评论
     */
    addComment(postId, content) {
        const user = AuthManager.getCurrentUser();
        if (!user) return null;
        
        const comments = StorageManager.get(StorageManager.KEYS.COMMENTS, {});
        if (!comments[postId]) {
            comments[postId] = [];
        }
        
        const newComment = {
            id: Date.now(),
            postId,
            userId: user.id,
            content,
            createdAt: Date.now()
        };
        
        comments[postId].unshift(newComment);
        StorageManager.set(StorageManager.KEYS.COMMENTS, comments);
        
        // 更新文章评论数
        const posts = StorageManager.get(StorageManager.KEYS.POSTS, []);
        const postIndex = posts.findIndex(p => p.id === parseInt(postId));
        if (postIndex !== -1) {
            posts[postIndex].comments = (posts[postIndex].comments || 0) + 1;
            StorageManager.set(StorageManager.KEYS.POSTS, posts);
        }
        
        return newComment;
    }
};

/**
 * Toast 提示组件
 */
const ToastComponent = {
    container: null,
    
    init() {
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        }
    },
    
    show(message, type = 'info', duration = 3000) {
        this.init();
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        this.container.appendChild(toast);
        
        // 动画进入
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });
        
        // 自动关闭
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, duration);
    },
    
    success(message) {
        this.show(message, 'success');
    },
    
    error(message) {
        this.show(message, 'error');
    },
    
    warning(message) {
        this.show(message, 'warning');
    }
};

// ============================================
// 导出组件
// ============================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        LayoutComponents,
        BlogCardComponent,
        PaginationComponent,
        TagCloudComponent,
        LoadMoreComponent,
        CommentComponent,
        ToastComponent
    };
}
