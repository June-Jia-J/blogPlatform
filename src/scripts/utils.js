const i18n = {
    currentLocale: localStorage.getItem('locale') || 'zh-CN',
    translations: {
        'zh-CN': {
            nav: {
                home: '首页',
                explore: '广场',
                login: '登录',
                register: '注册',
                logout: '退出登录',
                myBlog: '我的博客',
                writePost: '写博客',
                profile: '个人资料'
            },
            auth: {
                login: '登录',
                register: '注册',
                email: '邮箱',
                password: '密码',
                username: '用户名',
                confirmPassword: '确认密码',
                loginTitle: '登录您的账号',
                registerTitle: '创建新账号',
                hasAccount: '已有账号？',
                noAccount: '还没有账号？',
                loginNow: '立即登录',
                registerNow: '立即注册'
            },
            blog: {
                title: '标题',
                content: '内容',
                tags: '标签',
                category: '分类',
                coverImage: '封面图',
                status: '状态',
                draft: '草稿',
                published: '已发布',
                createNew: '写新博客',
                edit: '编辑',
                delete: '删除',
                save: '保存',
                saveDraft: '存为草稿',
                publish: '发布',
                cancel: '取消',
                preview: '预览',
                writeHere: '在这里写下你的想法...',
                markdownTip: '支持 Markdown 语法',
                coverImageTip: '输入图片URL或拖拽上传（本地预览模式下限制500KB）',
                tagsTip: '多个标签用逗号分隔'
            },
            dashboard: {
                title: '我的博客',
                noBlogs: '您还没有发布任何博客，点击"写新博客"开始创作吧！',
                filterAll: '全部',
                filterPublished: '已发布',
                filterDraft: '草稿',
                confirmDelete: '确定要删除这篇博客吗？',
                deleted: '博客已删除！',
                published: '博客已发布！',
                savedDraft: '草稿已保存！'
            },
            explore: {
                title: '文章广场',
                noResults: '暂无文章',
                loadMore: '加载更多',
                filterByTag: '按标签筛选'
            },
            post: {
                author: '作者',
                publishDate: '发布于',
                lastUpdate: '最后更新',
                views: '阅读',
                likes: '点赞',
                favorites: '收藏',
                comments: '评论',
                like: '点赞',
                favorite: '收藏',
                share: '分享',
                backToList: '返回列表'
            },
            profile: {
                title: '个人资料',
                avatar: '头像',
                bio: '简介',
                changePassword: '修改密码',
                currentPassword: '当前密码',
                newPassword: '新密码',
                confirmNewPassword: '确认新密码',
                saveProfile: '保存资料',
                passwordTip: '注意：密码仅存储在浏览器本地，若要提升安全性建议迁移到后端服务并使用哈希存储。',
                avatarTip: '输入头像URL或使用默认头像'
            },
            common: {
                loading: '加载中...',
                error: '出错了',
                success: '操作成功',
                confirm: '确认',
                cancel: '取消',
                search: '搜索',
                noData: '暂无数据'
            },
            theme: {
                light: '浅色',
                dark: '深色',
                toggle: '切换主题'
            },
            security: {
                passwordWarning: '安全提示：当前密码以明文形式存储在浏览器本地。建议迁移到后端服务，使用 bcrypt 等哈希算法存储密码以提升安全性。',
                sessionExpired: '会话已过期，请重新登录',
                rememberMe: '记住我'
            }
        },
        'en': {
            nav: {
                home: 'Home',
                explore: 'Explore',
                login: 'Login',
                register: 'Register',
                logout: 'Logout',
                myBlog: 'My Blog',
                writePost: 'Write',
                profile: 'Profile'
            },
            auth: {
                login: 'Login',
                register: 'Register',
                email: 'Email',
                password: 'Password',
                username: 'Username',
                confirmPassword: 'Confirm Password',
                loginTitle: 'Login to your account',
                registerTitle: 'Create new account',
                hasAccount: 'Already have an account?',
                noAccount: "Don't have an account?",
                loginNow: 'Login now',
                registerNow: 'Register now'
            },
            blog: {
                title: 'Title',
                content: 'Content',
                tags: 'Tags',
                category: 'Category',
                coverImage: 'Cover Image',
                status: 'Status',
                draft: 'Draft',
                published: 'Published',
                createNew: 'Write New',
                edit: 'Edit',
                delete: 'Delete',
                save: 'Save',
                saveDraft: 'Save as Draft',
                publish: 'Publish',
                cancel: 'Cancel',
                preview: 'Preview',
                writeHere: 'Write your thoughts here...',
                markdownTip: 'Supports Markdown syntax',
                coverImageTip: 'Enter image URL or drag to upload (500KB limit in local preview)',
                tagsTip: 'Separate tags with commas'
            },
            dashboard: {
                title: 'My Blogs',
                noBlogs: 'You haven\'t posted any blogs yet. Click "Write New" to start creating!',
                filterAll: 'All',
                filterPublished: 'Published',
                filterDraft: 'Drafts',
                confirmDelete: 'Are you sure you want to delete this blog?',
                deleted: 'Blog deleted!',
                published: 'Blog published!',
                savedDraft: 'Draft saved!'
            },
            explore: {
                title: 'Article Square',
                noResults: 'No articles yet',
                loadMore: 'Load More',
                filterByTag: 'Filter by tag'
            },
            post: {
                author: 'Author',
                publishDate: 'Published',
                lastUpdate: 'Last updated',
                views: 'Views',
                likes: 'Likes',
                favorites: 'Favorites',
                comments: 'Comments',
                like: 'Like',
                favorite: 'Favorite',
                share: 'Share',
                backToList: 'Back to list'
            },
            profile: {
                title: 'Profile',
                avatar: 'Avatar',
                bio: 'Bio',
                changePassword: 'Change Password',
                currentPassword: 'Current Password',
                newPassword: 'New Password',
                confirmNewPassword: 'Confirm New Password',
                saveProfile: 'Save Profile',
                passwordTip: 'Note: Password is stored in plain text locally. For better security, migrate to a backend service using hashed password storage.',
                avatarTip: 'Enter avatar URL or use default avatar'
            },
            common: {
                loading: 'Loading...',
                error: 'Error',
                success: 'Success',
                confirm: 'Confirm',
                cancel: 'Cancel',
                search: 'Search',
                noData: 'No data'
            },
            theme: {
                light: 'Light',
                dark: 'Dark',
                toggle: 'Toggle theme'
            },
            security: {
                passwordWarning: 'Security Notice: Currently passwords are stored in plain text in localStorage. For better security, migrate to a backend service and use bcrypt or similar hashing algorithms.',
                sessionExpired: 'Session expired. Please login again.',
                rememberMe: 'Remember me'
            }
        }
    },
    t: function(key) {
        const keys = key.split('.');
        let value = this.translations[this.currentLocale];
        for (const k of keys) {
            if (value && value[k] !== undefined) {
                value = value[k];
            } else {
                return key;
            }
        }
        return value;
    },
    setLocale: function(locale) {
        if (this.translations[locale]) {
            this.currentLocale = locale;
            localStorage.setItem('locale', locale);
            this.updatePageTexts();
        }
    },
    updatePageTexts: function() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const translation = this.t(key);
            if (translation) {
                if (el.tagName === 'INPUT' && el.placeholder) {
                    el.placeholder = translation;
                } else {
                    el.textContent = translation;
                }
            }
        });
    }
};

const xss = {
    escapeHtml: function(text) {
        if (typeof text !== 'string') return text;
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    },
    unescapeHtml: function(text) {
        if (typeof text !== 'string') return text;
        const map = {
            '&amp;': '&',
            '&lt;': '<',
            '&gt;': '>',
            '&quot;': '"',
            '&#039;': "'"
        };
        return text.replace(/&amp;|&lt;|&gt;|&quot;|&#039;/g, m => map[m]);
    },
    sanitizeHtml: function(html) {
        const allowedTags = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'hr', 'ul', 'ol', 'li', 
                           'blockquote', 'pre', 'code', 'strong', 'em', 'a', 'img', 'table', 
                           'thead', 'tbody', 'tr', 'th', 'td', 'span', 'div'];
        const allowedAttrs = {
            'a': ['href', 'title', 'target'],
            'img': ['src', 'alt', 'title', 'width', 'height'],
            'td': ['colspan', 'rowspan'],
            'th': ['colspan', 'rowspan']
        };
        
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        
        const processNode = (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                return node.textContent;
            }
            
            if (node.nodeType !== Node.ELEMENT_NODE) {
                return '';
            }
            
            const tagName = node.tagName.toLowerCase();
            if (!allowedTags.includes(tagName)) {
                return Array.from(node.childNodes).map(processNode).join('');
            }
            
            let attrStr = '';
            const allowedAttrList = allowedAttrs[tagName] || [];
            for (const attr of allowedAttrList) {
                const value = node.getAttribute(attr);
                if (value) {
                    if (attr === 'href' || attr === 'src') {
                        if (!value.startsWith('http://') && !value.startsWith('https://') && 
                            !value.startsWith('data:') && !value.startsWith('blob:')) {
                            continue;
                        }
                    }
                    attrStr += ` ${attr}="${this.escapeHtml(value)}"`;
                }
            }
            
            const children = Array.from(node.childNodes).map(processNode).join('');
            return `<${tagName}${attrStr}>${children}</${tagName}>`;
        };
        
        return Array.from(tempDiv.childNodes).map(processNode).join('');
    }
};

const markdown = {
    simpleRender: function(text) {
        if (!text) return '';
        
        let html = this.escapeHtml(text);
        
        html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
        html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
        html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
        
        html = html.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>');
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        html = html.replace(/~~(.*?)~~/g, '<del>$1</del>');
        
        html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code class="language-$1">$2</code></pre>');
        html = html.replace(/`(.*?)`/g, '<code>$1</code>');
        
        html = html.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');
        
        html = html.replace(/^\- (.*$)/gim, '<li>$1</li>');
        html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
        
        html = html.replace(/^\d+\. (.*$)/gim, '<li>$1</li>');
        
        html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
        
        html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" loading="lazy">');
        
        html = html.replace(/\n\n/g, '</p><p>');
        html = '<p>' + html + '</p>';
        
        html = html.replace(/<p><\/p>/g, '');
        html = html.replace(/<p>(<h[1-6]>)/g, '$1');
        html = html.replace(/(<\/h[1-6]>)<\/p>/g, '$1');
        html = html.replace(/<p>(<ul>)/g, '$1');
        html = html.replace(/(<\/ul>)<\/p>/g, '$1');
        html = html.replace(/<p>(<blockquote>)/g, '$1');
        html = html.replace(/(<\/blockquote>)<\/p>/g, '$1');
        html = html.replace(/<p>(<pre>)/g, '$1');
        html = html.replace(/(<\/pre>)<\/p>/g, '$1');
        
        return html;
    },
    
    escapeHtml: function(text) {
        return xss.escapeHtml(text);
    },
    
    render: function(text) {
        return this.simpleRender(text);
    },
    
    renderInline: function(text) {
        if (!text) return '';
        
        let html = this.escapeHtml(text);
        
        html = html.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>');
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        html = html.replace(/~~(.*?)~~/g, '<del>$1</del>');
        
        html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
        
        html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
        
        return html;
    }
};

const theme = {
    current: localStorage.getItem('theme') || 'light',
    init: function() {
        this.apply(this.current);
    },
    toggle: function() {
        this.current = this.current === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', this.current);
        this.apply(this.current);
    },
    apply: function(themeName) {
        document.documentElement.setAttribute('data-theme', themeName);
        this.current = themeName;
    }
};

const storage = {
    get: function(key) {
        try {
            return JSON.parse(localStorage.getItem(key));
        } catch (e) {
            return null;
        }
    },
    set: function(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage error:', e);
            return false;
        }
    },
    remove: function(key) {
        localStorage.removeItem(key);
    }
};

const api = {
    users: () => storage.get('blogUsers') || [],
    posts: () => storage.get('blogPosts') || [],
    comments: () => storage.get('blogComments') || [],
    currentUser: () => storage.get('currentUser'),
    
    saveUsers: (users) => storage.set('blogUsers', users),
    savePosts: (posts) => storage.set('blogPosts', posts),
    saveComments: (comments) => storage.set('blogComments', comments),
    setCurrentUser: (user) => storage.set('currentUser', user),
    logout: () => storage.remove('currentUser'),
    
    findUserById: (id) => {
        const users = api.users();
        return users.find(u => u.id === id);
    },
    findUserByEmail: (email) => {
        const users = api.users();
        return users.find(u => u.email === email);
    },
    
    getPublishedPosts: () => {
        const posts = api.posts();
        return posts.filter(p => p.status === 'published');
    },
    
    getUserPosts: (userId, includeDrafts = true) => {
        const posts = api.posts();
        return posts.filter(p => p.userId === userId && (includeDrafts || p.status === 'published'));
    },
    
    getPostById: (id) => {
        const posts = api.posts();
        return posts.find(p => p.id === parseInt(id));
    },
    
    getPostComments: (postId) => {
        const comments = api.comments();
        return comments.filter(c => c.postId === parseInt(postId))
                       .sort((a, b) => a.createdAt - b.createdAt);
    },
    
    generateId: () => Date.now()
};

function formatDate(timestamp, locale = i18n.currentLocale) {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleDateString(locale === 'en' ? 'en-US' : 'zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatDateTime(timestamp, locale = i18n.currentLocale) {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleString(locale === 'en' ? 'en-US' : 'zh-CN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function truncateText(text, maxLength = 150) {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function getExcerpt(content, maxLength = 150) {
    const plainText = content.replace(/[#*`~\[\]()]/g, '').replace(/\n+/g, ' ').trim();
    return truncateText(plainText, maxLength);
}

function checkAuth() {
    const user = api.currentUser();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return user;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

document.addEventListener('DOMContentLoaded', () => {
    theme.init();
    i18n.updatePageTexts();
});

const loading = {
    show: function(message = '') {
        let overlay = document.getElementById('loadingOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'loadingOverlay';
            overlay.className = 'loading-overlay';
            overlay.innerHTML = `
                <div class="loading-spinner"></div>
                <p class="loading-message">${message || i18n.t('common.loading')}</p>
            `;
            document.body.appendChild(overlay);
        }
        overlay.style.display = 'flex';
    },
    hide: function() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
    }
};

const toast = {
    show: function(message, type = 'info', duration = 3000) {
        let container = document.getElementById('toastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toastContainer';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        
        const toastEl = document.createElement('div');
        toastEl.className = `toast toast-${type}`;
        toastEl.textContent = message;
        
        container.appendChild(toastEl);
        
        setTimeout(() => {
            toastEl.classList.add('toast-show');
        }, 10);
        
        setTimeout(() => {
            toastEl.classList.remove('toast-show');
            setTimeout(() => {
                toastEl.remove();
            }, 300);
        }, duration);
    },
    
    success: function(message, duration) {
        this.show(message, 'success', duration);
    },
    
    error: function(message, duration) {
        this.show(message, 'error', duration);
    },
    
    info: function(message, duration) {
        this.show(message, 'info', duration);
    }
};

const modal = {
    show: function(options) {
        const { title, content, onConfirm, onCancel, confirmText, cancelText } = options;
        
        let modalEl = document.getElementById('customModal');
        if (!modalEl) {
            modalEl = document.createElement('div');
            modalEl.id = 'customModal';
            modalEl.className = 'modal';
            modalEl.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 class="modal-title"></h3>
                        <span class="modal-close">&times;</span>
                    </div>
                    <div class="modal-body"></div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary modal-cancel">${i18n.t('common.cancel')}</button>
                        <button class="btn btn-primary modal-confirm">${i18n.t('common.confirm')}</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modalEl);
            
            modalEl.querySelector('.modal-close').addEventListener('click', () => this.hide());
            modalEl.addEventListener('click', (e) => {
                if (e.target === modalEl) this.hide();
            });
        }
        
        modalEl.querySelector('.modal-title').textContent = title;
        modalEl.querySelector('.modal-body').innerHTML = content;
        
        const confirmBtn = modalEl.querySelector('.modal-confirm');
        const cancelBtn = modalEl.querySelector('.modal-cancel');
        
        confirmBtn.textContent = confirmText || i18n.t('common.confirm');
        cancelBtn.textContent = cancelText || i18n.t('common.cancel');
        
        confirmBtn.onclick = () => {
            if (onConfirm) onConfirm();
            this.hide();
        };
        
        cancelBtn.onclick = () => {
            if (onCancel) onCancel();
            this.hide();
        };
        
        modalEl.style.display = 'block';
    },
    
    hide: function() {
        const modalEl = document.getElementById('customModal');
        if (modalEl) {
            modalEl.style.display = 'none';
        }
    }
};

const confirmDialog = function(message, onConfirm) {
    modal.show({
        title: i18n.t('common.confirm'),
        content: `<p>${message}</p>`,
        onConfirm: onConfirm
    });
};
