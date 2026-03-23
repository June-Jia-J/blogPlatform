// 检查用户是否登录
const checkLogin = () => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = 'login.html';
        return null;
    }
    return currentUser;
};

// 获取当前登录用户
const currentUser = checkLogin();
if (!currentUser) {
    // 用户未登录，已跳转到登录页，停止执行后续代码
} else {

// 退出登录功能
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    });
}

// 渲染博客列表
const renderBlogs = () => {
    const blogList = document.getElementById('blogList');
    if (!blogList) return;
    
    // 从localStorage获取所有博客
    const blogs = JSON.parse(localStorage.getItem('blogPosts')) || [];
    
    // 过滤当前用户的博客
    const userBlogs = blogs.filter(blog => blog.userId === currentUser.id);
    
    // 清空博客列表
    blogList.innerHTML = '';
    
    // 如果没有博客，显示提示
    if (userBlogs.length === 0) {
        blogList.innerHTML = '<p>您还没有发布任何博客，点击"写新博客"开始创作吧！</p>';
        return;
    }
    
    // 渲染每个博客
    userBlogs.forEach(blog => {
        const blogCard = document.createElement('div');
        blogCard.className = 'blog-card';
        
        const excerpt = blog.content.substring(0, 150) + (blog.content.length > 150 ? '...' : '');
        
        blogCard.innerHTML = `
            <h3>${blog.title}</h3>
            <div class="blog-meta">发布于: ${new Date(blog.createdAt).toLocaleString()}</div>
            <div class="blog-excerpt">${excerpt}</div>
            <div class="blog-actions">
                <a href="create-edit-post.html?id=${blog.id}" class="btn btn-primary">编辑</a>
                <button class="btn btn-secondary delete-btn" data-id="${blog.id}">删除</button>
            </div>
        `;
        
        // 添加删除按钮事件
        const deleteBtn = blogCard.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteBlog(blog.id));
        
        blogList.appendChild(blogCard);
    });
};

// 删除博客功能
const deleteBlog = (blogId) => {
    if (confirm('确定要删除这篇博客吗？')) {
        // 从localStorage获取所有博客
        const blogs = JSON.parse(localStorage.getItem('blogPosts')) || [];
        
        // 过滤掉要删除的博客
        const updatedBlogs = blogs.filter(blog => blog.id !== blogId);
        
        // 保存更新后的博客列表
        localStorage.setItem('blogPosts', JSON.stringify(updatedBlogs));
        
        // 重新渲染博客列表
        renderBlogs();
        
        alert('博客已删除！');
    }
};

// 页面加载完成后渲染博客列表
document.addEventListener('DOMContentLoaded', renderBlogs);
}