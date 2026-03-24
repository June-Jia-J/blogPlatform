// ==================== XSS 防护 ====================
const XSSUtils = {
    escape: (str) => {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    },

    sanitizeHTML: (html) => {
        if (!html) return '';
        const allowedTags = [
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'hr',
            'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
            'a', 'strong', 'em', 'i', 'b', 'u', 's', 'mark',
            'table', 'thead', 'tbody', 'tr', 'th', 'td',
            'img'
        ];
        const allowedAttrs = ['href', 'src', 'alt', 'title', 'class', 'target'];
        
        const temp = document.createElement('div');
        temp.innerHTML = html;
        
        const clean = (node) => {
            if (node.nodeType === 1) {
                const tag = node.tagName.toLowerCase();
                if (!allowedTags.includes(tag)) {
                    return node.parentNode?.removeChild(node);
                }
                
                const attrs = Array.from(node.attributes);
                for (const attr of attrs) {
                    if (!allowedAttrs.includes(attr.name.toLowerCase())) {
                        node.removeAttribute(attr.name);
                    }
                    if ((attr.name === 'href' || attr.name === 'src') && 
                        attr.value.startsWith('javascript:')) {
                        node.removeAttribute(attr.name);
                    }
                }
                
                for (const child of Array.from(node.childNodes)) {
                    clean(child);
                }
            }
        };
        
        for (const child of Array.from(temp.childNodes)) {
            clean(child);
        }
        
        return temp.innerHTML;
    }
};

// ==================== Markdown 渲染器 ====================
const MarkdownRenderer = {
    render: (markdown) => {
        if (!markdown) return '';
        
        let html = markdown;
        
        html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
        html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
        html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
        
        html = html.replace(/^\*\*\*(.*)\*\*\*$/gim, '<hr>');
        html = html.replace(/^\*\*\*(.*)\*\*\*$/gim, '<hr>');
        html = html.replace(/^---(.*)$/gim, '<hr>');
        
        html = html.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>');
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');
        html = html.replace(/_(.*?)_/g, '<em>$1</em>');
        html = html.replace(/~~(.*?)~~/g, '<s>$1</s>');
        
        html = html.replace(/`{3}([\s\S]*?)`{3}/g, '<pre><code>$1</code></pre>');
        html = html.replace(/`(.*?)`/g, '<code>$1</code>');
        
        html = html.replace(/!\[(.*?)\]\((.*?)\)/g, '<img alt="$1" src="$2">');
        html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>');
        
        html = html.replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>');
        
        html = html.replace(/^\d+\. (.*$)/gim, '<li>$1</li>');
        html = html.replace(/(<li>.*<\/li>)/s, '<ol>$1</ol>');
        
        html = html.replace(/^- (.*$)/gim, '<li>$1</li>');
        html = html.replace(/^\* (.*$)/gim, '<li>$1</li>');
        html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
        
        const lines = html.split('\n');
        let inParagraph = false;
        let result = [];
        
        for (let line of lines) {
            line = line.trim();
            if (!line) {
                if (inParagraph) {
                    result.push('</p>');
                    inParagraph = false;
                }
                continue;
            }
            
            if (!line.match(/^<(h[1-6]|p|ul|ol|li|blockquote|pre|code|hr)/)) {
                if (!inParagraph) {
                    result.push('<p>');
                    inParagraph = true;
                }
            } else if (inParagraph) {
                result.push('</p>');
                inParagraph = false;
            }
            
            result.push(line);
        }
        
        if (inParagraph) {
            result.push('</p>');
        }
        
        return XSSUtils.sanitizeHTML(result.join('\n'));
    },
    
    renderToElement: (markdown, elementId) => {
        const element = document.getElementById(elementId);
        if (element) {
            element.innerHTML = MarkdownRenderer.render(markdown);
        }
    }
};

// ==================== 通用工具函数 ====================
const CommonUtils = {
    getUrlParam: (name) => {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    },
    
    setUrlParam: (name, value) => {
        const url = new URL(window.location);
        url.searchParams.set(name, value);
        window.history.pushState({}, '', url);
    },
    
    removeUrlParam: (name) => {
        const url = new URL(window.location);
        url.searchParams.delete(name);
        window.history.pushState({}, '', url);
    },
    
    generateId: () => {
        return Date.now() + Math.random().toString(36).substr(2, 9);
    },
    
    formatDate: (timestamp, format = 'full') => {
        const date = new Date(timestamp);
        const options = {
            full: { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' },
            date: { year: 'numeric', month: 'long', day: 'numeric' },
            time: { hour: '2-digit', minute: '2-digit' },
            short: { year: 'numeric', month: 'short', day: 'numeric' }
        };
        return date.toLocaleDateString('zh-CN', options[format] || options.full);
    },
    
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    storage: {
        get: (key, defaultValue = null) => {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : defaultValue;
            } catch {
                return defaultValue;
            }
        },
        
        set: (key, value) => {
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch {
                return false;
            }
        },
        
        remove: (key) => {
            localStorage.removeItem(key);
        }
    }
};

// ==================== 数据模型扩展 ====================
const DataModels = {
    User: {
        create: (baseData) => ({
            id: baseData.id,
            username: baseData.username,
            email: baseData.email,
            password: baseData.password,
            nickname: baseData.nickname || baseData.username,
            avatar: baseData.avatar || '',
            bio: baseData.bio || '',
            createdAt: baseData.createdAt || Date.now(),
            updatedAt: Date.now()
        }),
        
        update: (existing, updates) => ({
            ...existing,
            ...updates,
            updatedAt: Date.now()
        })
    },
    
    Post: {
        create: (baseData) => ({
            id: baseData.id || Date.now(),
            userId: baseData.userId,
            title: baseData.title,
            content: baseData.content,
            status: baseData.status || 'draft',
            tags: baseData.tags || [],
            coverImage: baseData.coverImage || '',
            views: baseData.views || 0,
            likes: baseData.likes || 0,
            createdAt: baseData.createdAt || Date.now(),
            updatedAt: Date.now()
        }),
        
        update: (existing, updates) => ({
            ...existing,
            ...updates,
            updatedAt: Date.now()
        })
    },
    
    Comment: {
        create: (baseData) => ({
            id: Date.now(),
            postId: baseData.postId,
            userId: baseData.userId,
            content: baseData.content,
            parentId: baseData.parentId || null,
            createdAt: Date.now()
        })
    }
};

// ==================== 数据操作封装 ====================
const DataService = {
    getUsers: () => CommonUtils.storage.get('blogUsers', []),
    setUsers: (users) => CommonUtils.storage.set('blogUsers', users),
    
    getCurrentUser: () => CommonUtils.storage.get('currentUser'),
    setCurrentUser: (user) => CommonUtils.storage.set('currentUser', user),
    clearCurrentUser: () => CommonUtils.storage.remove('currentUser'),
    
    getPosts: () => CommonUtils.storage.get('blogPosts', []),
    setPosts: (posts) => CommonUtils.storage.set('blogPosts', posts),
    
    getComments: () => CommonUtils.storage.get('blogComments', []),
    setComments: (comments) => CommonUtils.storage.set('blogComments', comments),
    
    getUserById: (userId) => {
        const users = DataService.getUsers();
        return users.find(u => u.id === userId);
    },
    
    getPostById: (postId) => {
        const posts = DataService.getPosts();
        return posts.find(p => p.id === parseInt(postId));
    },
    
    getPublishedPosts: () => {
        return DataService.getPosts().filter(p => p.status === 'published');
    },
    
    getUserPosts: (userId, status = null) => {
        let posts = DataService.getPosts().filter(p => p.userId === userId);
        if (status) {
            posts = posts.filter(p => p.status === status);
        }
        return posts;
    },
    
    getPostComments: (postId) => {
        return DataService.getComments().filter(c => c.postId === parseInt(postId));
    },
    
    migrateData: () => {
        const posts = DataService.getPosts();
        const migratedPosts = posts.map(post => {
            if (!post.status) {
                return DataModels.Post.create({
                    ...post,
                    status: 'published'
                });
            }
            return post;
        });
        
        if (JSON.stringify(migratedPosts) !== JSON.stringify(posts)) {
            DataService.setPosts(migratedPosts);
        }
        
        const users = DataService.getUsers();
        const migratedUsers = users.map(user => {
            if (!user.nickname) {
                return DataModels.User.create(user);
            }
            return user;
        });
        
        if (JSON.stringify(migratedUsers) !== JSON.stringify(users)) {
            DataService.setUsers(migratedUsers);
        }
    }
};

// ==================== 主题管理 ====================
const ThemeManager = {
    init: () => {
        const savedTheme = CommonUtils.storage.get('blogTheme', 'light');
        ThemeManager.setTheme(savedTheme);
    },
    
    setTheme: (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
        CommonUtils.storage.set('blogTheme', theme);
    },
    
    toggle: () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = current === 'light' ? 'dark' : 'light';
        ThemeManager.setTheme(newTheme);
        return newTheme;
    },
    
    getCurrent: () => {
        return document.documentElement.getAttribute('data-theme') || 'light';
    }
};

const initThemeToggle = () => {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const updateIcon = () => {
            const current = ThemeManager.getCurrent();
            themeToggle.textContent = current === 'light' ? '🌙' : '☀️';
            themeToggle.title = current === 'light' ? '切换到深色模式' : '切换到浅色模式';
        };
        
        updateIcon();
        
        themeToggle.addEventListener('click', () => {
            ThemeManager.toggle();
            updateIcon();
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    DataService.migrateData();
    ThemeManager.init();
    initThemeToggle();
});
