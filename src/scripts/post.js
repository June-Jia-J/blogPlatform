const currentUser = checkAuth();
if (!currentUser) {
} else {

const getBlogIdFromUrl = () => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
};

const blogId = getBlogIdFromUrl();

const markdownInput = document.getElementById('blogContent');
const markdownPreview = document.getElementById('markdownPreview');
const blogForm = document.getElementById('blogForm');
const coverImageInput = document.getElementById('blogCoverImage');
const coverPreview = document.getElementById('coverPreview');
const saveDraftBtn = document.getElementById('saveDraftBtn');
const publishBtn = document.getElementById('publishBtn');

if (markdownInput && markdownPreview) {
    const updatePreview = debounce(() => {
        const content = markdownInput.value;
        markdownPreview.innerHTML = markdown.render(content);
    }, 300);
    
    markdownInput.addEventListener('input', updatePreview);
    updatePreview();
}

if (coverImageInput && coverPreview) {
    coverImageInput.addEventListener('input', () => {
        const url = coverImageInput.value.trim();
        if (url) {
            coverPreview.innerHTML = `<img src="${xss.escapeHtml(url)}" alt="封面预览" onerror="this.parentElement.innerHTML=''">`;
        } else {
            coverPreview.innerHTML = '';
        }
    });
}

const editorToolbar = document.querySelector('.editor-toolbar');
if (editorToolbar && markdownInput) {
    editorToolbar.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        
        const action = btn.dataset.action;
        const start = markdownInput.selectionStart;
        const end = markdownInput.selectionEnd;
        const text = markdownInput.value;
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
                insertion = `## ${selectedText || '标题'}`;
                newCursorPos = start + 3;
                break;
            case 'link':
                insertion = `[${selectedText || '链接文本'}](url)`;
                newCursorPos = start + 1;
                break;
            case 'image':
                insertion = `![${selectedText || '图片描述'}](image-url)`;
                newCursorPos = start + 2;
                break;
            case 'code':
                if (selectedText.includes('\n')) {
                    insertion = `\`\`\`\n${selectedText || '代码'}\n\`\`\``;
                } else {
                    insertion = `\`${selectedText || '代码'}\``;
                }
                newCursorPos = start + 1;
                break;
            case 'quote':
                insertion = `> ${selectedText || '引用文本'}`;
                newCursorPos = start + 2;
                break;
            case 'list':
                insertion = `- ${selectedText || '列表项'}`;
                newCursorPos = start + 2;
                break;
        }
        
        markdownInput.value = text.substring(0, start) + insertion + text.substring(end);
        
        setTimeout(() => {
            markdownInput.focus();
            if (selectedText) {
                markdownInput.setSelectionRange(start + insertion.length, start + insertion.length);
            } else {
                markdownInput.setSelectionRange(newCursorPos, newCursorPos + (action === 'bold' || action === 'italic' ? 4 : 0));
            }
        }, 0);
        
        markdownInput.dispatchEvent(new Event('input'));
    });
}

const loadBlogContent = () => {
    if (!blogId) return;
    
    const posts = api.posts();
    const post = posts.find(b => b.id === parseInt(blogId));
    
    if (post) {
        if (post.userId !== currentUser.id) {
            alert('您没有权限编辑这篇文章');
            window.location.href = 'dashboard.html';
            return;
        }
        
        const formTitle = document.getElementById('formTitle');
        if (formTitle) {
            formTitle.textContent = i18n.t('blog.edit');
        }
        
        document.getElementById('blogTitle').value = post.title || '';
        document.getElementById('blogContent').value = post.content || '';
        document.getElementById('blogTags').value = (post.tags || []).join(', ');
        
        if (post.coverImage) {
            document.getElementById('blogCoverImage').value = post.coverImage;
            coverPreview.innerHTML = `<img src="${xss.escapeHtml(post.coverImage)}" alt="封面预览" onerror="this.parentElement.innerHTML=''">`;
        }
        
        if (markdownPreview) {
            markdownPreview.innerHTML = markdown.render(post.content || '');
        }
        
        if (post.status === 'draft') {
            publishBtn.textContent = i18n.t('blog.publish');
        }
    }
};

const savePost = (status = 'published') => {
    const title = document.getElementById('blogTitle').value.trim();
    const content = document.getElementById('blogContent').value;
    const tagsInput = document.getElementById('blogTags').value;
    const coverImage = document.getElementById('blogCoverImage').value.trim();
    
    if (!title) {
        alert('请输入标题');
        return false;
    }
    
    if (!content.trim()) {
        alert('请输入内容');
        return false;
    }
    
    const tags = tagsInput 
        ? tagsInput.split(',').map(t => t.trim()).filter(t => t)
        : [];
    
    let posts = api.posts();
    
    if (blogId) {
        const postIndex = posts.findIndex(b => b.id === parseInt(blogId));
        if (postIndex !== -1) {
            posts[postIndex] = {
                ...posts[postIndex],
                title,
                content,
                tags,
                coverImage,
                status,
                updatedAt: Date.now()
            };
            
            if (status === 'published' && posts[postIndex].status === 'draft') {
                posts[postIndex].publishedAt = Date.now();
            }
        }
    } else {
        const newPost = {
            id: api.generateId(),
            userId: currentUser.id,
            title,
            content,
            tags,
            coverImage,
            status,
            views: 0,
            likes: 0,
            favorites: 0,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
        
        if (status === 'published') {
            newPost.publishedAt = Date.now();
        }
        
        posts.push(newPost);
    }
    
    api.savePosts(posts);
    return true;
};

if (blogForm) {
    blogForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (savePost('published')) {
            toast.success(i18n.t('dashboard.published'));
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 500);
        }
    });
}

if (saveDraftBtn) {
    saveDraftBtn.addEventListener('click', () => {
        if (savePost('draft')) {
            toast.success(i18n.t('dashboard.savedDraft'));
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 500);
        }
    });
}

document.addEventListener('DOMContentLoaded', loadBlogContent);
}