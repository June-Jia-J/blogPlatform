// ============================================
// 工具函数库 - 渐进扩展功能支持
// ============================================

// ============================================
// XSS 防护工具
// ============================================

/**
 * XSS 防护 - HTML 转义
 * @param {string} text - 需要转义的文本
 * @returns {string} - 转义后的安全文本
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * XSS 防护 - 白名单过滤（用于富文本）
 * @param {string} html - 需要过滤的 HTML
 * @param {Array} allowedTags - 允许的标签列表
 * @param {Object} allowedAttrs - 允许的属性映射
 * @returns {string} - 过滤后的安全 HTML
 */
function sanitizeHtml(html, allowedTags = ['p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'img', 'blockquote', 'code', 'pre'], allowedAttrs = {
    'a': ['href', 'title'],
    'img': ['src', 'alt', 'title']
}) {
    if (!html) return '';
    
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    function cleanNode(node) {
        if (node.nodeType === Node.TEXT_NODE) {
            return document.createTextNode(node.textContent);
        }
        
        if (node.nodeType === Node.ELEMENT_NODE) {
            const tagName = node.tagName.toLowerCase();
            
            if (!allowedTags.includes(tagName)) {
                const fragment = document.createDocumentFragment();
                node.childNodes.forEach(child => {
                    fragment.appendChild(cleanNode(child));
                });
                return fragment;
            }
            
            const cleanElement = document.createElement(tagName);
            const allowedAttributes = allowedAttrs[tagName] || [];
            
            allowedAttributes.forEach(attr => {
                if (node.hasAttribute(attr)) {
                    let value = node.getAttribute(attr);
                    if (attr === 'href' || attr === 'src') {
                        value = sanitizeUrl(value);
                    }
                    cleanElement.setAttribute(attr, value);
                }
            });
            
            node.childNodes.forEach(child => {
                cleanElement.appendChild(cleanNode(child));
            });
            
            return cleanElement;
        }
        
        return document.createTextNode('');
    }
    
    const body = doc.body;
    const fragment = document.createDocumentFragment();
    
    while (body.firstChild) {
        fragment.appendChild(cleanNode(body.firstChild));
    }
    
    const tempDiv = document.createElement('div');
    tempDiv.appendChild(fragment);
    return tempDiv.innerHTML;
}

/**
 * URL 安全校验
 * @param {string} url - 需要校验的 URL
 * @returns {string} - 安全的 URL 或空字符串
 */
function sanitizeUrl(url) {
    if (!url) return '';
    const allowedProtocols = ['http:', 'https:', 'mailto:', 'tel:'];
    try {
        const parsed = new URL(url, window.location.href);
        if (allowedProtocols.includes(parsed.protocol)) {
            return parsed.href;
        }
    } catch (e) {
        // 相对路径允许
        if (url.startsWith('/') || url.startsWith('#')) {
            return url;
        }
    }
    return '';
}

// ============================================
// Markdown 处理
// ============================================

/**
 * 简单的 Markdown 解析器
 * 支持：标题、粗体、斜体、链接、图片、代码块、列表、引用
 */
const MarkdownParser = {
    parse(text) {
        if (!text) return '';
        
        let html = escapeHtml(text);
        
        // 代码块 (```code```)
        html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
        
        // 行内代码 (`code`)
        html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
        
        // 标题 (### Title)
        html = html.replace(/^###### (.*$)/gim, '<h6>$1</h6>');
        html = html.replace(/^##### (.*$)/gim, '<h5>$1</h5>');
        html = html.replace(/^#### (.*$)/gim, '<h4>$1</h4>');
        html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
        html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
        html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
        
        // 粗体 (**text**)
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        // 斜体 (*text*)
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        
        // 删除线 (~~text~~)
        html = html.replace(/~~(.*?)~~/g, '<del>$1</del>');
        
        // 引用 (> text)
        html = html.replace(/^&gt; (.*$)/gim, '<blockquote>$1</blockquote>');
        
        // 无序列表 (- item 或 * item)
        html = html.replace(/^\- (.*$)/gim, '<ul><li>$1</li></ul>');
        html = html.replace(/^\* (.*$)/gim, '<ul><li>$1</li></ul>');
        
        // 有序列表 (1. item)
        html = html.replace(/^\d+\. (.*$)/gim, '<ol><li>$1</li></ol>');
        
        // 合并相邻的列表
        html = html.replace(/<\/ul>\s*<ul>/g, '');
        html = html.replace(/<\/ol>\s*<ol>/g, '');
        
        // 链接 [text](url)
        html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, text, url) => {
            const safeUrl = sanitizeUrl(url);
            return safeUrl ? `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${text}</a>` : text;
        });
        
        // 图片 ![alt](url)
        html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, url) => {
            const safeUrl = sanitizeUrl(url);
            return safeUrl ? `<img src="${safeUrl}" alt="${escapeHtml(alt)}" loading="lazy">` : '';
        });
        
        // 水平线 (--- 或 *** 或 ___)
        html = html.replace(/^(---|\*\*\*|___)$/gim, '<hr>');
        
        // 换行处理
        html = html.replace(/\n/g, '<br>');
        
        return html;
    },
    
    /**
     * 获取纯文本摘要
     */
    getExcerpt(text, maxLength = 150) {
        if (!text) return '';
        // 移除 Markdown 标记
        let plain = text
            .replace(/```[\s\S]*?```/g, '')
            .replace(/`[^`]+`/g, '')
            .replace(/[#*\-_>\[\]!()]/g, '')
            .replace(/\n/g, ' ')
            .trim();
        
        if (plain.length > maxLength) {
            plain = plain.substring(0, maxLength) + '...';
        }
        return plain;
    }
};

// ============================================
// 主题管理
// ============================================

const ThemeManager = {
    STORAGE_KEY: 'blog_theme',
    
    init() {
        const savedTheme = localStorage.getItem(this.STORAGE_KEY);
        if (savedTheme) {
            this.applyTheme(savedTheme);
        } else {
            // 检测系统偏好
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            this.applyTheme(prefersDark ? 'dark' : 'light');
        }
        
        // 监听系统主题变化
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem(this.STORAGE_KEY)) {
                this.applyTheme(e.matches ? 'dark' : 'light');
            }
        });
    },
    
    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        document.body.classList.toggle('dark-theme', theme === 'dark');
    },
    
    toggle() {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'light' ? 'dark' : 'light';
        this.applyTheme(next);
        localStorage.setItem(this.STORAGE_KEY, next);
        return next;
    },
    
    getCurrent() {
        return document.documentElement.getAttribute('data-theme') || 'light';
    }
};

// ============================================
// 国际化 (i18n)
// ============================================

const I18n = {
    STORAGE_KEY: 'blog_locale',
    currentLocale: 'zh',
    
    translations: {
        zh: {
            'nav.home': '首页',
            'nav.login': '登录',
            'nav.register': '注册',
            'nav.dashboard': '我的博客',
            'nav.write': '写博客',
            'nav.logout': '退出登录',
            'nav.explore': '发现',
            'nav.profile': '个人资料',
            'hero.title': '欢迎来到简易博客平台',
            'hero.subtitle': '注册账号，开始创作您的博客内容',
            'hero.register': '立即注册',
            'hero.login': '已有账号？登录',
            'form.email': '邮箱',
            'form.password': '密码',
            'form.username': '用户名',
            'form.title': '标题',
            'form.content': '内容',
            'form.tags': '标签',
            'form.cover': '封面图片',
            'form.save': '保存',
            'form.cancel': '取消',
            'form.publish': '发布',
            'form.draft': '存为草稿',
            'form.rememberMe': '记住我',
            'blog.empty': '您还没有发布任何博客，点击"写新博客"开始创作吧！',
            'blog.edit': '编辑',
            'blog.delete': '删除',
            'blog.readMore': '阅读更多',
            'blog.publishedAt': '发布于',
            'blog.updatedAt': '更新于',
            'blog.author': '作者',
            'blog.views': '阅读量',
            'blog.likes': '点赞',
            'blog.comments': '评论',
            'status.published': '已发布',
            'status.draft': '草稿',
            'theme.light': '浅色',
            'theme.dark': '深色',
            'msg.confirmDelete': '确定要删除这篇博客吗？',
            'msg.loginRequired': '请先登录',
            'msg.saved': '保存成功',
            'msg.error': '出错了，请重试',
            'footer.copyright': '© 2025 简易博客平台. All rights reserved.'
        },
        en: {
            'nav.home': 'Home',
            'nav.login': 'Login',
            'nav.register': 'Register',
            'nav.dashboard': 'My Blog',
            'nav.write': 'Write',
            'nav.logout': 'Logout',
            'nav.explore': 'Explore',
            'nav.profile': 'Profile',
            'hero.title': 'Welcome to Simple Blog Platform',
            'hero.subtitle': 'Register an account and start creating your blog content',
            'hero.register': 'Register Now',
            'hero.login': 'Already have an account? Login',
            'form.email': 'Email',
            'form.password': 'Password',
            'form.username': 'Username',
            'form.title': 'Title',
            'form.content': 'Content',
            'form.tags': 'Tags',
            'form.cover': 'Cover Image',
            'form.save': 'Save',
            'form.cancel': 'Cancel',
            'form.publish': 'Publish',
            'form.draft': 'Save as Draft',
            'form.rememberMe': 'Remember me',
            'blog.empty': 'You haven\'t published any blogs yet. Click "Write New Blog" to start!',
            'blog.edit': 'Edit',
            'blog.delete': 'Delete',
            'blog.readMore': 'Read More',
            'blog.publishedAt': 'Published at',
            'blog.updatedAt': 'Updated at',
            'blog.author': 'Author',
            'blog.views': 'Views',
            'blog.likes': 'Likes',
            'blog.comments': 'Comments',
            'status.published': 'Published',
            'status.draft': 'Draft',
            'theme.light': 'Light',
            'theme.dark': 'Dark',
            'msg.confirmDelete': 'Are you sure you want to delete this blog?',
            'msg.loginRequired': 'Please login first',
            'msg.saved': 'Saved successfully',
            'msg.error': 'An error occurred, please try again',
            'footer.copyright': '© 2025 Simple Blog Platform. All rights reserved.'
        }
    },
    
    init() {
        const savedLocale = localStorage.getItem(this.STORAGE_KEY);
        if (savedLocale && this.translations[savedLocale]) {
            this.currentLocale = savedLocale;
        }
        this.updatePage();
    },
    
    t(key) {
        return this.translations[this.currentLocale][key] || key;
    },
    
    setLocale(locale) {
        if (this.translations[locale]) {
            this.currentLocale = locale;
            localStorage.setItem(this.STORAGE_KEY, locale);
            this.updatePage();
            return true;
        }
        return false;
    },
    
    toggle() {
        const newLocale = this.currentLocale === 'zh' ? 'en' : 'zh';
        this.setLocale(newLocale);
        return newLocale;
    },
    
    updatePage() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const translation = this.t(key);
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = translation;
            } else {
                el.textContent = translation;
            }
        });
        document.documentElement.lang = this.currentLocale === 'zh' ? 'zh-CN' : 'en';
    }
};

// ============================================
// 数据存储管理
// ============================================

const StorageManager = {
    KEYS: {
        USERS: 'blogUsers',
        POSTS: 'blogPosts',
        COMMENTS: 'blogComments',
        CURRENT_USER: 'currentUser',
        USER_PROFILES: 'blogUserProfiles',
        LIKES: 'blogLikes',
        VIEWS: 'blogViews'
    },
    
    get(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (e) {
            console.error('Storage get error:', e);
            return defaultValue;
        }
    },
    
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage set error:', e);
            if (e.name === 'QuotaExceededError') {
                alert('存储空间不足，请删除一些内容');
            }
            return false;
        }
    },
    
    remove(key) {
        localStorage.removeItem(key);
    },
    
    clear() {
        localStorage.clear();
    },
    
    // 获取已使用的存储空间估算（字节）
    getUsedSpace() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length * 2; // UTF-16 编码
            }
        }
        return total;
    },
    
    // 格式化存储大小
    formatSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
};

// ============================================
// 用户认证增强
// ============================================

const AuthManager = {
    SESSION_DURATION: 7 * 24 * 60 * 60 * 1000, // 7天
    
    /**
     * 密码强度校验
     */
    validatePassword(password) {
        const errors = [];
        if (password.length < 6) {
            errors.push(I18n.t('zh') === 'zh' ? '密码至少需要6个字符' : 'Password must be at least 6 characters');
        }
        if (!/[a-zA-Z]/.test(password)) {
            errors.push(I18n.t('zh') === 'zh' ? '密码需要包含字母' : 'Password must contain letters');
        }
        if (!/\d/.test(password)) {
            errors.push(I18n.t('zh') === 'zh' ? '密码需要包含数字' : 'Password must contain numbers');
        }
        return {
            valid: errors.length === 0,
            errors
        };
    },
    
    /**
     * 检查会话是否过期
     */
    isSessionExpired() {
        const session = StorageManager.get('blogSession');
        if (!session) return true;
        return Date.now() > session.expiresAt;
    },
    
    /**
     * 创建会话
     */
    createSession(user, rememberMe = false) {
        const duration = rememberMe ? this.SESSION_DURATION : 24 * 60 * 60 * 1000; // 1天或7天
        const session = {
            userId: user.id,
            expiresAt: Date.now() + duration,
            rememberMe
        };
        StorageManager.set('blogSession', session);
        StorageManager.set(StorageManager.KEYS.CURRENT_USER, user);
    },
    
    /**
     * 清除会话
     */
    clearSession() {
        StorageManager.remove('blogSession');
        StorageManager.remove(StorageManager.KEYS.CURRENT_USER);
    },
    
    /**
     * 获取当前用户（带过期检查）
     */
    getCurrentUser() {
        if (this.isSessionExpired()) {
            this.clearSession();
            return null;
        }
        return StorageManager.get(StorageManager.KEYS.CURRENT_USER);
    },
    
    /**
     * 检查登录状态
     */
    checkAuth() {
        const user = this.getCurrentUser();
        if (!user) {
            window.location.href = 'login.html';
            return null;
        }
        return user;
    },
    
    /**
     * 更新用户信息
     */
    updateUser(userId, updates) {
        const users = StorageManager.get(StorageManager.KEYS.USERS, []);
        const index = users.findIndex(u => u.id === userId);
        if (index !== -1) {
            users[index] = { ...users[index], ...updates };
            StorageManager.set(StorageManager.KEYS.USERS, users);
            
            // 如果更新的是当前用户，同步更新 currentUser
            const currentUser = this.getCurrentUser();
            if (currentUser && currentUser.id === userId) {
                StorageManager.set(StorageManager.KEYS.CURRENT_USER, users[index]);
            }
            return users[index];
        }
        return null;
    }
};

// ============================================
// 图片处理工具
// ============================================

const ImageUtils = {
    MAX_BASE64_SIZE: 2 * 1024 * 1024, // 2MB
    
    /**
     * 文件转 Base64
     */
    fileToBase64(file) {
        return new Promise((resolve, reject) => {
            if (file.size > this.MAX_BASE64_SIZE) {
                reject(new Error('图片大小超过2MB限制'));
                return;
            }
            
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    },
    
    /**
     * 压缩图片
     */
    compressImage(file, maxWidth = 1200, maxHeight = 1200, quality = 0.8) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            const url = URL.createObjectURL(file);
            
            img.onload = () => {
                URL.revokeObjectURL(url);
                
                let { width, height } = img;
                
                if (width > maxWidth || height > maxHeight) {
                    const ratio = Math.min(maxWidth / width, maxHeight / height);
                    width *= ratio;
                    height *= ratio;
                }
                
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                
                canvas.toBlob(
                    (blob) => {
                        if (blob) {
                            resolve(blob);
                        } else {
                            reject(new Error('压缩失败'));
                        }
                    },
                    'image/jpeg',
                    quality
                );
            };
            
            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error('图片加载失败'));
            };
            
            img.src = url;
        });
    },
    
    /**
     * 验证图片 URL
     */
    isValidImageUrl(url) {
        if (!url) return false;
        return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url) || 
               url.startsWith('data:image/');
    }
};

// ============================================
// 导出供其他模块使用
// ============================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        escapeHtml,
        sanitizeHtml,
        sanitizeUrl,
        MarkdownParser,
        ThemeManager,
        I18n,
        StorageManager,
        AuthManager,
        ImageUtils
    };
}
