let postId = null;
let currentUser = null;

const updateNav = () => {
    const loginLink = document.getElementById('loginLink');
    if (currentUser && loginLink) {
        loginLink.textContent = '个人中心';
        loginLink.href = 'dashboard.html';
    }
};

const incrementViews = (post) => {
    const posts = DataService.getPosts();
    const postIndex = posts.findIndex(p => p.id === post.id);
    if (postIndex !== -1) {
        posts[postIndex].views = (posts[postIndex].views || 0) + 1;
        DataService.setPosts(posts);
        return posts[postIndex];
    }
    return post;
};

const renderPost = () => {
    const postContainer = document.getElementById('postContent');
    if (!postContainer || !postId) {
        postContainer.innerHTML = '<p class="error-message">文章不存在或已被删除</p>';
        return;
    }
    
    let post = DataService.getPostById(postId);
    
    if (!post || post.status !== 'published') {
        postContainer.innerHTML = '<p class="error-message">文章不存在或已被删除</p>';
        return;
    }
    
    post = incrementViews(post);
    
    const author = DataService.getUserById(post.userId);
    const tagsHtml = post.tags && post.tags.length > 0 
        ? `<div class="post-tags">${post.tags.map(tag => `<span class="tag">${XSSUtils.escape(tag)}</span>`).join('')}</div>` 
        : '';
    
    const coverHtml = post.coverImage 
        ? `<div class="post-cover"><img src="${XSSUtils.escape(post.coverImage)}" alt="封面图片"></div>` 
        : '';
    
    postContainer.innerHTML = `
        <header class="post-header">
            <h1 class="post-title">${XSSUtils.escape(post.title)}</h1>
            <div class="post-meta">
                <div class="author-info">
                    <span class="author-avatar">${author?.nickname?.charAt(0) || 'A'}</span>
                    <div>
                        <span class="author-name">${XSSUtils.escape(author?.nickname || author?.username || '匿名用户')}</span>
                        <span class="post-date">发布于 ${CommonUtils.formatDate(post.createdAt, 'date')}</span>
                    </div>
                </div>
                <div class="post-stats">
                    <span>👁 ${post.views || 0} 阅读</span>
                    <span>❤️ ${post.likes || 0} 点赞</span>
                    <button id="likeBtn" class="btn btn-sm ${isLiked(post.id) ? 'btn-primary' : 'btn-secondary'}">
                        ${isLiked(post.id) ? '已点赞' : '点赞'}
                    </button>
                </div>
            </div>
            ${tagsHtml}
        </header>
        ${coverHtml}
        <div class="post-content markdown-content">
            ${MarkdownRenderer.render(post.content)}
        </div>
    `;
    
    const likeBtn = document.getElementById('likeBtn');
    if (likeBtn) {
        likeBtn.addEventListener('click', () => toggleLike(post.id));
    }
    
    renderComments();
    document.getElementById('commentsSection').style.display = 'block';
    
    if (currentUser) {
        document.getElementById('commentForm').style.display = 'block';
    }
};

const isLiked = (postId) => {
    const likedPosts = CommonUtils.storage.get('likedPosts', []);
    return likedPosts.includes(parseInt(postId));
};

const toggleLike = (postId) => {
    const likedPosts = CommonUtils.storage.get('likedPosts', []);
    const posts = DataService.getPosts();
    const postIndex = posts.findIndex(p => p.id === parseInt(postId));
    
    if (postIndex === -1) return;
    
    if (likedPosts.includes(parseInt(postId))) {
        likedPosts.splice(likedPosts.indexOf(parseInt(postId)), 1);
        posts[postIndex].likes = Math.max(0, (posts[postIndex].likes || 0) - 1);
    } else {
        likedPosts.push(parseInt(postId));
        posts[postIndex].likes = (posts[postIndex].likes || 0) + 1;
    }
    
    CommonUtils.storage.set('likedPosts', likedPosts);
    DataService.setPosts(posts);
    renderPost();
};

const renderComments = () => {
    const commentsList = document.getElementById('commentsList');
    const comments = DataService.getPostComments(postId);
    
    document.getElementById('commentCount').textContent = comments.length;
    
    if (comments.length === 0) {
        commentsList.innerHTML = '<p class="empty-comments">暂无评论，快来抢沙发！</p>';
        return;
    }
    
    comments.sort((a, b) => b.createdAt - a.createdAt);
    
    commentsList.innerHTML = comments.map(comment => {
        const author = DataService.getUserById(comment.userId);
        return `
            <div class="comment-item">
                <div class="comment-author">
                    <span class="comment-avatar">${author?.nickname?.charAt(0) || 'A'}</span>
                    <span class="comment-name">${XSSUtils.escape(author?.nickname || author?.username || '匿名用户')}</span>
                    <span class="comment-date">${CommonUtils.formatDate(comment.createdAt, 'short')}</span>
                </div>
                <div class="comment-content">${XSSUtils.escape(comment.content)}</div>
            </div>
        `;
    }).join('');
};

const initCommentForm = () => {
    const commentForm = document.getElementById('commentForm');
    if (commentForm && currentUser) {
        commentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const content = document.getElementById('commentContent').value.trim();
            if (!content) {
                alert('请输入评论内容');
                return;
            }
            
            const newComment = DataModels.Comment.create({
                postId: parseInt(postId),
                userId: currentUser.id,
                content
            });
            
            const comments = DataService.getComments();
            comments.push(newComment);
            DataService.setComments(comments);
            
            document.getElementById('commentContent').value = '';
            renderComments();
            alert('评论发表成功！');
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    postId = CommonUtils.getUrlParam('id');
    currentUser = DataService.getCurrentUser();
    updateNav();
    renderPost();
    initCommentForm();
});

