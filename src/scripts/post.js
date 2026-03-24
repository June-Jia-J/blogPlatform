// ============================================
// 文章编辑脚本
// ============================================

let currentBlogId = null;
let coverImageData = null;

document.addEventListener('DOMContentLoaded', () => {
    // 检查登录状态
    const user = AuthManager.checkAuth();
    if (!user) return;
    
    // 初始化布局
    LayoutComponents.init();
    
    // 获取博客 ID（编辑模式）
    currentBlogId = getBlogIdFromUrl();
    
    // 如果是编辑模式，加载博客内容
    if (currentBlogId) {
        loadBlogContent();
    }
    
    // 初始化 Markdown 编辑器
    initMarkdownEditor();
    
    // 初始化封面图片上传
    initCoverUpload();
    
    // 初始化表单提交
    initFormSubmit();
});

/**
 * 从 URL 获取博客 ID
 */
function getBlogIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    return id ? parseInt(id) : null;
}

/**
 * 加载博客内容（编辑模式）
 */
function loadBlogContent() {
    const blogs = StorageManager.get(StorageManager.KEYS.POSTS, []);
    const blog = blogs.find(b => b.id === currentBlogId);
    
    if (!blog) {
        ToastComponent.error('文章不存在');
        return;
    }
    
    // 检查权限
    const user = AuthManager.getCurrentUser();
    if (blog.userId !== user.id) {
        ToastComponent.error('无权编辑此文章');
        window.location.href = 'dashboard.html';
        return;
    }
    
    // 更新表单标题
    document.getElementById('formTitle').textContent = '编辑博客';
    
    // 填充表单内容
    document.getElementById('blogTitle').value = blog.title;
    document.getElementById('blogContent').value = blog.content;
    
    // 填充标签
    if (blog.tags && blog.tags.length > 0) {
        document.getElementById('blogTags').value = blog.tags.join(', ');
    }
    
    // 填充封面
    if (blog.coverImage) {
        coverImageData = blog.coverImage;
        showCoverPreview(blog.coverImage);
    }
}

/**
 * 初始化 Markdown 编辑器
 */
function initMarkdownEditor() {
    const textarea = document.getElementById('blogContent');
    const preview = document.getElementById('markdownPreview');
    const toolbar = document.querySelector('.markdown-toolbar');
    const tabs = document.querySelectorAll('.editor-tab');
    
    // 工具栏按钮事件
    if (toolbar) {
        toolbar.querySelectorAll('button[data-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                insertMarkdown(action);
            });
        });
    }
    
    // 编辑/预览切换
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const tabName = tab.dataset.tab;
            if (tabName === 'write') {
                textarea.classList.remove('hidden');
                preview.classList.add('hidden');
            } else {
                textarea.classList.add('hidden');
                preview.classList.remove('hidden');
                updatePreview();
            }
        });
    });
    
    // 实时预览
    textarea.addEventListener('input', () => {
        if (!preview.classList.contains('hidden')) {
            updatePreview();
        }
    });
}

/**
 * 插入 Markdown 标记
 */
function insertMarkdown(action) {
    const textarea = document.getElementById('blogContent');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end);
    
    let insertion = '';
    let newCursorPos = start;
    
    switch (action) {
        case 'bold':
            insertion = `**${selectedText || '粗体文本'}**`;
            newCursorPos = start + 2;
            break;
        case 'italic':
            insertion = `*${selectedText || '斜体文本'}*`;
            newCursorPos = start + 1;
            break;
        case 'heading':
            insertion = `\n### ${selectedText || '标题'}\n`;
            newCursorPos = start + 5;
            break;
        case 'link':
            insertion = `[${selectedText || '链接文本'}](https://example.com)`;
            newCursorPos = start + 1;
            break;
        case 'image':
            insertion = `\n![${selectedText || '图片描述'}](图片URL)\n`;
            newCursorPos = start + 2;
            break;
        case 'code':
            if (selectedText.includes('\n')) {
                insertion = `\n\`\`\`\n${selectedText || '代码块'}\n\`\`\`\n`;
            } else {
                insertion = `\`${selectedText || '代码'}\``;
            }
            newCursorPos = start + 1;
            break;
        case 'quote':
            insertion = `\n> ${selectedText || '引用文本'}\n`;
            newCursorPos = start + 3;
            break;
        case 'list':
            insertion = `\n- ${selectedText || '列表项'}\n- 列表项\n- 列表项\n`;
            newCursorPos = start + 3;
            break;
    }
    
    textarea.value = text.substring(0, start) + insertion + text.substring(end);
    textarea.focus();
    textarea.setSelectionRange(newCursorPos, newCursorPos + (selectedText ? selectedText.length : 0));
}

/**
 * 更新预览
 */
function updatePreview() {
    const textarea = document.getElementById('blogContent');
    const preview = document.getElementById('markdownPreview');
    const html = MarkdownParser.parse(textarea.value);
    preview.innerHTML = html;
}

/**
 * 初始化封面图片上传
 */
function initCoverUpload() {
    const uploadArea = document.getElementById('coverUpload');
    const fileInput = document.getElementById('coverInput');
    const urlInput = document.getElementById('coverUrl');
    const removeBtn = document.getElementById('removeCover');
    
    // 点击上传
    uploadArea.addEventListener('click', (e) => {
        if (e.target !== fileInput && !e.target.closest('.image-preview')) {
            fileInput.click();
        }
    });
    
    // 文件选择
    fileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        try {
            // 压缩图片
            const compressed = await ImageUtils.compressImage(file, 1200, 1200, 0.8);
            coverImageData = await ImageUtils.fileToBase64(compressed);
            showCoverPreview(coverImageData);
            urlInput.value = '';
        } catch (error) {
            ToastComponent.error(error.message || '图片处理失败');
        }
    });
    
    // URL 输入
    urlInput.addEventListener('change', () => {
        const url = urlInput.value.trim();
        if (url && ImageUtils.isValidImageUrl(url)) {
            coverImageData = url;
            showCoverPreview(url);
        } else if (url) {
            ToastComponent.error('请输入有效的图片 URL');
        }
    });
    
    // 移除封面
    removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        coverImageData = null;
        fileInput.value = '';
        urlInput.value = '';
        hideCoverPreview();
    });
    
    // 拖拽上传
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', async (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            try {
                const compressed = await ImageUtils.compressImage(file, 1200, 1200, 0.8);
                coverImageData = await ImageUtils.fileToBase64(compressed);
                showCoverPreview(coverImageData);
                urlInput.value = '';
            } catch (error) {
                ToastComponent.error(error.message || '图片处理失败');
            }
        }
    });
}

/**
 * 显示封面预览
 */
function showCoverPreview(src) {
    const placeholder = document.querySelector('.upload-placeholder');
    const preview = document.getElementById('coverPreview');
    const img = preview.querySelector('img');
    
    img.src = src;
    placeholder.classList.add('hidden');
    preview.classList.remove('hidden');
}

/**
 * 隐藏封面预览
 */
function hideCoverPreview() {
    const placeholder = document.querySelector('.upload-placeholder');
    const preview = document.getElementById('coverPreview');
    
    placeholder.classList.remove('hidden');
    preview.classList.add('hidden');
}

/**
 * 初始化表单提交
 */
function initFormSubmit() {
    const form = document.getElementById('blogForm');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = e.submitter;
        const action = submitBtn.value; // 'publish' 或 'draft'
        
        const title = document.getElementById('blogTitle').value.trim();
        const content = document.getElementById('blogContent').value.trim();
        const tagsInput = document.getElementById('blogTags').value.trim();
        
        if (!title || !content) {
            ToastComponent.error('请填写标题和内容');
            return;
        }
        
        // 解析标签
        const tags = tagsInput
            ? tagsInput.split(/[,，]/).map(t => t.trim()).filter(t => t).slice(0, 5)
            : [];
        
        // 检查 URL 输入的封面
        const urlInput = document.getElementById('coverUrl').value.trim();
        if (urlInput && !coverImageData) {
            coverImageData = urlInput;
        }
        
        const user = AuthManager.getCurrentUser();
        let blogs = StorageManager.get(StorageManager.KEYS.POSTS, []);
        
        if (currentBlogId) {
            // 编辑模式
            const blogIndex = blogs.findIndex(b => b.id === currentBlogId);
            if (blogIndex === -1) {
                ToastComponent.error('文章不存在');
                return;
            }
            
            const oldStatus = blogs[blogIndex].status;
            
            blogs[blogIndex] = {
                ...blogs[blogIndex],
                title,
                content,
                tags,
                coverImage: coverImageData,
                status: action,
                updatedAt: Date.now()
            };
            
            // 如果是从草稿变为发布，设置发布时间
            if (oldStatus === 'draft' && action === 'published') {
                blogs[blogIndex].publishedAt = Date.now();
            }
            
            StorageManager.set(StorageManager.KEYS.POSTS, blogs);
            ToastComponent.success(action === 'published' ? '文章已发布！' : '草稿已保存！');
        } else {
            // 创建模式
            const newBlog = {
                id: Date.now(),
                userId: user.id,
                title,
                content,
                tags,
                coverImage: coverImageData,
                status: action,
                createdAt: Date.now(),
                updatedAt: Date.now(),
                publishedAt: action === 'published' ? Date.now() : null,
                views: 0,
                likes: 0,
                comments: 0
            };
            
            blogs.push(newBlog);
            StorageManager.set(StorageManager.KEYS.POSTS, blogs);
            ToastComponent.success(action === 'published' ? '文章已发布！' : '草稿已保存！');
        }
        
        // 跳转到仪表盘
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 500);
    });
}
