// ============================================
// 文章详情页脚本
// ============================================

let currentPostId = null;
let currentPost = null;

document.addEventListener('DOMContentLoaded', () => {
    // 初始化布局
    LayoutComponents.init();
    
    // 获取文章 ID
    currentPostId = getPostIdFromUrl();
    
    if (!currentPostId) {
        showError('文章不存在');
        return;
    }
    
    // 加载文章
    loadPost();
    
    // 加载评论
    loadComments();
    
    // 初始化评论表单
    initCommentForm();
});

/**
 * 从 URL 获取文章 ID
 */
function getPostIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    return id ? parseInt(id) : null;
}

/**
 * 加载文章
 */
function loadPost() {
    const posts = StorageManager.get(StorageManager.KEYS.POSTS, []);
    currentPost = posts.find(p => p.id === currentPostId);
    
    if (!currentPost) {
        showError('文章不存在');
        return;
    }
    
    // 检查是否为草稿（未登录或非作者不能查看）
    if (currentPost.status === 'draft') {
        const user = AuthManager.getCurrentUser();
        if (!user || user.id !== currentPost.userId) {
            showError('文章不存在');
            return;
        }
    }
    
    // 增加阅读量
    incrementViews();
    
    // 渲染文章
    renderPost();
}

/**
 * 增加阅读量
 */
function incrementViews() {
    const posts = StorageManager.get(StorageManager.KEYS.POSTS, []);
    const index = posts.findIndex(p => p.id === currentPostId);
    if (index !== -1) {
        posts[index].views = (posts[index].views || 0) + 1;
        StorageManager.set(StorageManager.KEYS.POSTS, posts);
        currentPost.views = posts[index].views;
    }
}

/**
 * 渲染文章
 */
function renderPost() {
    const container = document.getElementById('postDetail');
    if (!container) return;
    
    // 获取作者信息
    const profiles = StorageManager.get(StorageManager.KEYS.USER_PROFILES, {});
    const users = StorageManager.get(StorageManager.KEYS.USERS, []);
    const author = users.find(u => u.id === currentPost.userId);
    const profile = profiles[currentPost.userId] || {};
    
    const nickname = profile.nickname || author?.username || '未知用户';
    const avatar = profile.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentPost.userId}`;
    
    // 渲染标签
    const tagsHtml = currentPost.tags && currentPost.tags.length > 0
        ? `<div class="blog-tags">${currentPost.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div>`
        : '';
    
    // 渲染封面
    const coverHtml = currentPost.coverImage
        ? `<div class="post-cover"><img src="${escapeHtml(currentPost.coverImage)}" alt="${escapeHtml(currentPost.title)}"></div>`
        : '';
    
    // 渲染内容
    const contentHtml = MarkdownParser.parse(currentPost.content);
    
    // 检查当前用户是否已点赞
    const user = AuthManager.getCurrentUser();
    const likes = StorageManager.get(StorageManager.KEYS.LIKES, {});
    const userLikes = likes[currentPostId] || [];
    const hasLiked = user && userLikes.includes(user.id);
    
    container.innerHTML = `
        ${coverHtml}
        <header class="post-header">
            <h1 class="post-title">${escapeHtml(currentPost.title)}</h1>
            <div class="post-meta">
                <div class="blog-author">
                    <img src="${avatar}" alt="${escapeHtml(nickname)}" class="author-avatar">
                    <span class="author-name">${escapeHtml(nickname)}</span>
                </div>
                <span class="post-date">
                    ${new Date(currentPost.publishedAt || currentPost.createdAt).toLocaleString()}
                </span>
                <span class="post-views">👁 ${currentPost.views || 0} 阅读</span>
            </div>
            ${tagsHtml}
        </header>
        <div class="post-content">
            ${contentHtml}
        </div>
        <div class="post-actions">
            <button class="action-btn ${hasLiked ? 'active' : ''}" id="likeBtn">
                ${hasLiked ? '❤️' : '🤍'} 点赞 (${currentPost.likes || 0})
            </button>
            <button class="action-btn" id="shareBtn">
                📤 分享
            </button>
            ${user && user.id === currentPost.userId ? `
                <a href="create-edit-post.html?id=${currentPostId}" class="btn btn-secondary">编辑</a>
            ` : ''}
        </div>
    `;
    
    // 绑定点赞事件
    const likeBtn = document.getElementById('likeBtn');
    if (likeBtn) {
        likeBtn.addEventListener('click', handleLike);
    }
    
    // 绑定分享事件
    const shareBtn = document.getElementById('shareBtn');
    if (shareBtn) {
        shareBtn.addEventListener('click', handleShare);
    }
    
    // 更新页面标题
    document.title = `${currentPost.title} - 简易博客平台`;
}

/**
 * 处理点赞
 */
function handleLike() {
    const user = AuthManager.getCurrentUser();
    if (!user) {
        ToastComponent.warning('请先登录');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
        return;
    }
    
    const likes = StorageManager.get(StorageManager.KEYS.LIKES, {});
    if (!likes[currentPostId]) {
        likes[currentPostId] = [];
    }
    
    const userIndex = likes[currentPostId].indexOf(user.id);
    let newLikeCount = currentPost.likes || 0;
    
    if (userIndex === -1) {
        // 点赞
        likes[currentPostId].push(user.id);
        newLikeCount++;
        ToastComponent.success('已点赞！');
    } else {
        // 取消点赞
        likes[currentPostId].splice(userIndex, 1);
        newLikeCount--;
        ToastComponent.success('已取消点赞');
    }
    
    StorageManager.set(StorageManager.KEYS.LIKES, likes);
    
    // 更新文章点赞数
    const posts = StorageManager.get(StorageManager.KEYS.POSTS, []);
    const index = posts.findIndex(p => p.id === currentPostId);
    if (index !== -1) {
        posts[index].likes = newLikeCount;
        StorageManager.set(StorageManager.KEYS.POSTS, posts);
        currentPost.likes = newLikeCount;
    }
    
    // 重新渲染
    renderPost();
}

/**
 * 处理分享
 */
async function handleShare() {
    const shareData = {
        title: currentPost.title,
        text: MarkdownParser.getExcerpt(currentPost.content, 100),
        url: window.location.href
    };
    
    if (navigator.share) {
        try {
            await navigator.share(shareData);
        } catch (err) {
            // 用户取消分享
        }
    } else {
        // 复制链接到剪贴板
        try {
            await navigator.clipboard.writeText(window.location.href);
            ToastComponent.success('链接已复制到剪贴板');
        } catch (err) {
            ToastComponent.error('复制失败，请手动复制');
        }
    }
}

/**
 * 加载评论
 */
function loadComments() {
    CommentComponent.renderList('commentList', currentPostId);
}

/**
 * 初始化评论表单
 */
function initCommentForm() {
    CommentComponent.renderForm('commentFormContainer', currentPostId, (content) => {
        const comment = CommentComponent.addComment(currentPostId, content);
        if (comment) {
            ToastComponent.success('评论已发布');
            loadComments();
            // 更新评论数显示
            currentPost.comments = (currentPost.comments || 0) + 1;
        }
    });
}

/**
 * 显示错误
 */
function showError(message) {
    const container = document.getElementById('postDetail');
    if (container) {
        container.innerHTML = `
            <div class="text-center" style="padding: 4rem;">
                <h2>😕</h2>
                <p>${message}</p>
                <a href="index.html" class="btn btn-primary mt-3">返回首页</a>
            </div>
        `;
    }
    document.title = '文章不存在 - 简易博客平台';
}
