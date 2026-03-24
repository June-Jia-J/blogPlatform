const getPostIdFromUrl = () => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
};

const postId = getPostIdFromUrl();

const updateViewCount = () => {
    if (!postId) return;
    
    const posts = api.posts();
    const postIndex = posts.findIndex(p => p.id === parseInt(postId));
    
    if (postIndex !== -1) {
        posts[postIndex].views = (posts[postIndex].views || 0) + 1;
        api.savePosts(posts);
    }
};

const renderPost = () => {
    const postDetail = document.getElementById('postDetail');
    if (!postDetail || !postId) {
        postDetail.innerHTML = '<div class="empty-state"><p>文章不存在</p></div>';
        return;
    }
    
    const post = api.getPostById(postId);
    
    if (!post) {
        postDetail.innerHTML = '<div class="empty-state"><p>文章不存在</p></div>';
        return;
    }
    
    if (post.status === 'draft') {
        const currentUser = api.currentUser();
        if (!currentUser || currentUser.id !== post.userId) {
            postDetail.innerHTML = '<div class="empty-state"><p>文章不存在</p></div>';
            return;
        }
    }
    
    updateViewCount();
    
    const author = api.findUserById(post.userId) || { username: '未知用户', avatar: '', bio: '' };
    const currentUser = api.currentUser();
    const isOwner = currentUser && currentUser.id === post.userId;
    
    const userInteractions = JSON.parse(localStorage.getItem('userInteractions') || '{}');
    const isLiked = userInteractions.liked?.[postId];
    const isFavorited = userInteractions.favorited?.[postId];
    
    const tagsHtml = (post.tags || []).map(tag => 
        `<a href="explore.html?tag=${encodeURIComponent(tag)}" class="tag">${xss.escapeHtml(tag)}</a>`
    ).join('');
    
    const avatarUrl = author.avatar || `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23333' rx='50'/%3E%3Ctext x='50' y='60' font-family='Arial' font-size='40' fill='white' text-anchor='middle'%3E${author.username.charAt(0).toUpperCase()}%3C/text%3E%3C/svg%3E`;
    
    const coverHtml = post.coverImage ? 
        `<img src="${xss.escapeHtml(post.coverImage)}" alt="封面" class="post-cover" onerror="this.style.display='none'">` : '';
    
    postDetail.innerHTML = `
        <article class="post-detail">
            <a href="explore.html" class="btn btn-outline btn-sm" style="margin-bottom: 1rem; display: inline-block;">&larr; ${i18n.t('post.backToList')}</a>
            ${coverHtml}
            <div class="post-header">
                <h1 class="post-title">${xss.escapeHtml(post.title)}</h1>
                <div class="post-meta">
                    <div class="author-info">
                        <img src="${xss.escapeHtml(avatarUrl)}" alt="${xss.escapeHtml(author.username)}" class="author-avatar" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 100 100\\'%3E%3Crect width=\\'100\\' height=\\'100\\' fill=\\'%23333\\' rx=\\'50\\'/%3E%3Ctext x=\\'50\\' y=\\'60\\' font-family=\\'Arial\\' font-size=\\'40\\' fill=\\'white\\' text-anchor=\\'middle\\'%3E?%3C/text%3E%3C/svg%3E'">
                        <span>${xss.escapeHtml(author.username)}</span>
                    </div>
                    <span>${i18n.t('post.publishDate')}: ${formatDate(post.publishedAt || post.createdAt)}</span>
                    <span>${i18n.t('post.views')}: ${post.views || 0}</span>
                </div>
                <div class="post-meta">
                    ${tagsHtml}
                </div>
            </div>
            
            <div class="post-content">
                ${markdown.render(post.content)}
            </div>
            
            <div class="interaction-bar">
                <button class="interaction-btn ${isLiked ? 'active' : ''}" id="likeBtn">
                    <span>${isLiked ? '❤️' : '🤍'}</span>
                    <span>${i18n.t('post.like')} (${post.likes || 0})</span>
                </button>
                <button class="interaction-btn ${isFavorited ? 'active' : ''}" id="favoriteBtn">
                    <span>${isFavorited ? '⭐' : '☆'}</span>
                    <span>${i18n.t('post.favorite')} (${post.favorites || 0})</span>
                </button>
                <button class="interaction-btn" id="shareBtn">
                    <span>📤</span>
                    <span>${i18n.t('post.share')}</span>
                </button>
            </div>
            
            ${isOwner ? `
                <div style="margin-top: 2rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                    <a href="create-edit-post.html?id=${post.id}" class="btn btn-primary btn-sm">${i18n.t('blog.edit')}</a>
                </div>
            ` : ''}
        </article>
        
        <section class="comments-section">
            <h3>${i18n.t('post.comments')} (<span id="commentCount">0</span>)</h3>
            
            ${currentUser ? `
                <div class="comment-form">
                    <textarea id="commentContent" placeholder="写下你的评论..."></textarea>
                    <button class="btn btn-primary" id="submitComment">发表评论</button>
                </div>
            ` : `
                <p style="margin-bottom: 1rem; color: var(--text-muted);">
                    <a href="login.html">登录</a>后发表评论
                </p>
            `}
            
            <div id="commentList" class="comment-list"></div>
        </section>
    `;
    
    const likeBtn = document.getElementById('likeBtn');
    if (likeBtn) {
        likeBtn.addEventListener('click', () => toggleLike(post));
    }
    
    const favoriteBtn = document.getElementById('favoriteBtn');
    if (favoriteBtn) {
        favoriteBtn.addEventListener('click', () => toggleFavorite(post));
    }
    
    const shareBtn = document.getElementById('shareBtn');
    if (shareBtn) {
        shareBtn.addEventListener('click', () => sharePost(post));
    }
    
    const submitComment = document.getElementById('submitComment');
    if (submitComment) {
        submitComment.addEventListener('click', () => submitCommentHandler(post));
    }
    
    renderComments();
};

const toggleLike = (post) => {
    const userInteractions = JSON.parse(localStorage.getItem('userInteractions') || '{}');
    userInteractions.liked = userInteractions.liked || {};
    
    const posts = api.posts();
    const postIndex = posts.findIndex(p => p.id === post.id);
    
    if (userInteractions.liked[post.id]) {
        delete userInteractions.liked[post.id];
        posts[postIndex].likes = Math.max(0, (posts[postIndex].likes || 0) - 1);
        toast.info('已取消点赞');
    } else {
        userInteractions.liked[post.id] = true;
        posts[postIndex].likes = (posts[postIndex].likes || 0) + 1;
        toast.success('已点赞');
    }
    
    localStorage.setItem('userInteractions', JSON.stringify(userInteractions));
    api.savePosts(posts);
    renderPost();
};

const toggleFavorite = (post) => {
    const userInteractions = JSON.parse(localStorage.getItem('userInteractions') || '{}');
    userInteractions.favorited = userInteractions.favorited || {};
    
    const posts = api.posts();
    const postIndex = posts.findIndex(p => p.id === post.id);
    
    if (userInteractions.favorited[post.id]) {
        delete userInteractions.favorited[post.id];
        posts[postIndex].favorites = Math.max(0, (posts[postIndex].favorites || 0) - 1);
        toast.info('已取消收藏');
    } else {
        userInteractions.favorited[post.id] = true;
        posts[postIndex].favorites = (posts[postIndex].favorites || 0) + 1;
        toast.success('已收藏');
    }
    
    localStorage.setItem('userInteractions', JSON.stringify(userInteractions));
    api.savePosts(posts);
    renderPost();
};

const sharePost = (post) => {
    const url = window.location.href;
    
    if (navigator.share) {
        navigator.share({
            title: post.title,
            text: getExcerpt(post.content, 100),
            url: url
        });
    } else {
        navigator.clipboard.writeText(url).then(() => {
            toast.success('链接已复制到剪贴板');
        }).catch(() => {
            prompt('复制以下链接分享:', url);
        });
    }
};

const submitCommentHandler = (post) => {
    const commentContent = document.getElementById('commentContent');
    const content = commentContent.value.trim();
    
    if (!content) {
        alert('请输入评论内容');
        return;
    }
    
    const currentUser = api.currentUser();
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    const comments = api.comments();
    
    const newComment = {
        id: api.generateId(),
        postId: post.id,
        userId: currentUser.id,
        username: currentUser.username,
        content: content,
        createdAt: Date.now()
    };
    
    comments.push(newComment);
    api.saveComments(comments);
    
    commentContent.value = '';
    toast.success('评论已发布');
    renderComments();
};

const renderComments = () => {
    const commentList = document.getElementById('commentList');
    const commentCount = document.getElementById('commentCount');
    
    if (!commentList || !postId) return;
    
    const comments = api.getPostComments(postId);
    
    if (commentCount) {
        commentCount.textContent = comments.length;
    }
    
    if (comments.length === 0) {
        commentList.innerHTML = '<div class="empty-state"><p>暂无评论</p></div>';
        return;
    }
    
    commentList.innerHTML = comments.map(comment => {
        const user = api.findUserById(comment.userId) || { username: '未知用户', avatar: '' };
        const avatarUrl = user.avatar || `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23333' rx='50'/%3E%3Ctext x='50' y='60' font-family='Arial' font-size='40' fill='white' text-anchor='middle'%3E${user.username.charAt(0).toUpperCase()}%3C/text%3E%3C/svg%3E`;
        
        return `
            <div class="comment-item">
                <div class="comment-header">
                    <div class="comment-author">
                        <img src="${xss.escapeHtml(avatarUrl)}" alt="" style="width: 24px; height: 24px; border-radius: 50%; vertical-align: middle; margin-right: 0.5rem;" onerror="this.style.display='none'">
                        ${xss.escapeHtml(comment.username)}
                    </div>
                    <span class="comment-date">${formatDateTime(comment.createdAt)}</span>
                </div>
                <div class="comment-content">${xss.escapeHtml(comment.content)}</div>
            </div>
        `;
    }).join('');
};

document.addEventListener('DOMContentLoaded', renderPost);