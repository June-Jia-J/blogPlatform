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

// 从URL获取博客ID
const getBlogIdFromUrl = () => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
};

const blogId = getBlogIdFromUrl();

// 如果是编辑模式，加载博客内容
const loadBlogContent = () => {
    if (!blogId) return;
    
    // 从localStorage获取所有博客
    const blogs = JSON.parse(localStorage.getItem('blogPosts')) || [];
    
    // 找到要编辑的博客
    const blog = blogs.find(b => b.id === parseInt(blogId));
    
    if (blog) {
        // 更新表单标题
        const formTitle = document.getElementById('formTitle');
        if (formTitle) {
            formTitle.textContent = '编辑博客';
        }
        
        // 填充表单内容
        document.getElementById('blogTitle').value = blog.title;
        document.getElementById('blogContent').value = blog.content;
    }
};

// 表单提交事件
const blogForm = document.getElementById('blogForm');
if (blogForm) {
    blogForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = document.getElementById('blogTitle').value;
        const content = document.getElementById('blogContent').value;
        
        // 从localStorage获取所有博客
        let blogs = JSON.parse(localStorage.getItem('blogPosts')) || [];
        
        if (blogId) {
            // 编辑模式
            const blogIndex = blogs.findIndex(b => b.id === parseInt(blogId));
            if (blogIndex !== -1) {
                blogs[blogIndex] = {
                    ...blogs[blogIndex],
                    title,
                    content,
                    updatedAt: Date.now()
                };
            }
        } else {
            // 创建模式
            const newBlog = {
                id: Date.now(),
                userId: currentUser.id,
                title,
                content,
                createdAt: Date.now(),
                updatedAt: Date.now()
            };
            blogs.push(newBlog);
        }
        
        // 保存博客到localStorage
        localStorage.setItem('blogPosts', JSON.stringify(blogs));
        
        // 跳转到个人中心
        alert(blogId ? '博客已更新！' : '博客已发布！');
        window.location.href = 'dashboard.html';
    });
}

// 页面加载完成后加载博客内容（如果是编辑模式）
document.addEventListener('DOMContentLoaded', loadBlogContent);
}

