let currentPostStatus = 'draft';
let previewMode = false;
let currentUser = null;
let blogId = null;

const checkLogin = () => {
    const user = DataService.getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return user;
};

const initEditor = () => {
    const contentTextarea = document.getElementById('blogContent');
    const previewToggle = document.getElementById('previewToggle');
    const previewPanel = document.getElementById('previewPanel');
    
    if (contentTextarea && previewToggle) {
        previewToggle.addEventListener('click', () => {
            previewMode = !previewMode;
            if (previewMode) {
                previewToggle.textContent = '返回编辑';
                previewPanel.style.display = 'block';
                contentTextarea.style.display = 'none';
                MarkdownRenderer.renderToElement(contentTextarea.value, 'previewContent');
            } else {
                previewToggle.textContent = '预览';
                previewPanel.style.display = 'none';
                contentTextarea.style.display = 'block';
            }
        });
        
        contentTextarea.addEventListener('input', CommonUtils.debounce(() => {
            if (previewMode) {
                MarkdownRenderer.renderToElement(contentTextarea.value, 'previewContent');
            }
        }, 300));
    }
    
    const tagInput = document.getElementById('blogTags');
    if (tagInput) {
        tagInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                addTag(tagInput.value.trim().replace(',', ''));
                tagInput.value = '';
            }
        });
    }
};

const addTag = (tagName) => {
    if (!tagName) return;
    
    const tagsContainer = document.getElementById('tagsContainer');
    const existingTags = Array.from(tagsContainer.querySelectorAll('.tag-item')).map(t => t.dataset.tag);
    
    if (existingTags.includes(tagName)) return;
    
    const tagElement = document.createElement('span');
    tagElement.className = 'tag-item';
    tagElement.dataset.tag = tagName;
    tagElement.innerHTML = `
        ${XSSUtils.escape(tagName)}
        <button type="button" class="tag-remove">&times;</button>
    `;
    
    tagElement.querySelector('.tag-remove').addEventListener('click', () => {
        tagElement.remove();
    });
    
    tagsContainer.appendChild(tagElement);
};

const getTags = () => {
    const tagsContainer = document.getElementById('tagsContainer');
    return Array.from(tagsContainer.querySelectorAll('.tag-item')).map(t => t.dataset.tag);
};

const loadBlogContent = () => {
    if (!blogId) return;
    
    const blog = DataService.getPostById(blogId);
    if (blog) {
        const formTitle = document.getElementById('formTitle');
        if (formTitle) {
            formTitle.textContent = '编辑博客';
        }
        
        document.getElementById('blogTitle').value = blog.title || '';
        document.getElementById('blogContent').value = blog.content || '';
        document.getElementById('blogCover').value = blog.coverImage || '';
        
        if (blog.tags) {
            blog.tags.forEach(tag => addTag(tag));
        }
        
        currentPostStatus = blog.status || 'draft';
        updateStatusButtons();
    }
};

const updateStatusButtons = () => {
    document.querySelectorAll('.btn-status').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.status === currentPostStatus) {
            btn.classList.add('active');
        }
    });
};

const initStatusButtons = () => {
    document.querySelectorAll('.btn-status').forEach(btn => {
        btn.addEventListener('click', () => {
            currentPostStatus = btn.dataset.status;
            updateStatusButtons();
        });
    });
};

const initCoverImageUpload = () => {
    const coverInput = document.getElementById('coverImageUpload');
    const coverPreview = document.getElementById('coverPreview');
    const coverUrlInput = document.getElementById('blogCover');
    
    if (coverInput && coverPreview) {
        coverInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                if (file.size > 5 * 1024 * 1024) {
                    alert('图片大小不能超过5MB');
                    return;
                }
                
                const reader = new FileReader();
                reader.onload = (e) => {
                    const dataUrl = e.target.result;
                    coverPreview.src = dataUrl;
                    coverPreview.style.display = 'block';
                    coverUrlInput.value = dataUrl;
                };
                reader.readAsDataURL(file);
            }
        });
    }
};

const savePost = (status) => {
    const title = document.getElementById('blogTitle').value.trim();
    const content = document.getElementById('blogContent').value.trim();
    const coverImage = document.getElementById('blogCover').value.trim();
    const tags = getTags();
    
    if (!title) {
        alert('请输入博客标题');
        return false;
    }
    
    if (!content) {
        alert('请输入博客内容');
        return false;
    }
    
    let blogs = DataService.getPosts();
    
    if (blogId) {
        const blogIndex = blogs.findIndex(b => b.id === parseInt(blogId));
        if (blogIndex !== -1) {
            blogs[blogIndex] = DataModels.Post.update(blogs[blogIndex], {
                title,
                content,
                coverImage,
                tags,
                status
            });
        }
    } else {
        const newBlog = DataModels.Post.create({
            userId: currentUser.id,
            title,
            content,
            coverImage,
            tags,
            status
        });
        blogs.push(newBlog);
    }
    
    DataService.setPosts(blogs);
    return true;
};

const initForm = () => {
    const blogForm = document.getElementById('blogForm');
    if (blogForm) {
        blogForm.addEventListener('submit', (e) => {
            e.preventDefault();
        });
    }
    
    const saveDraftBtn = document.getElementById('saveDraftBtn');
    const publishBtn = document.getElementById('publishBtn');
    
    if (saveDraftBtn) {
        saveDraftBtn.addEventListener('click', () => {
            if (savePost('draft')) {
                alert('草稿已保存！');
                window.location.href = 'dashboard.html';
            }
        });
    }
    
    if (publishBtn) {
        publishBtn.addEventListener('click', () => {
            if (savePost('published')) {
                alert(blogId ? '博客已更新并发布！' : '博客已发布！');
                window.location.href = 'dashboard.html';
            }
        });
    }
    
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            DataService.clearCurrentUser();
            window.location.href = 'index.html';
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    currentUser = checkLogin();
    if (currentUser) {
        blogId = CommonUtils.getUrlParam('id');
        initEditor();
        initStatusButtons();
        initCoverImageUpload();
        initForm();
        loadBlogContent();
    }
});


