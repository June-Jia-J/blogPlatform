const layout = {
    renderHeader: function(containerId, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const currentUser = api.currentUser();
        const themeBtnIcon = theme.current === 'dark' ? '☀️' : '🌙';
        
        let navLinks = '';
        
        if (currentUser) {
            navLinks = `
                <a href="index.html" class="nav-link" data-i18n="nav.home">${i18n.t('nav.home')}</a>
                <a href="explore.html" class="nav-link" data-i18n="nav.explore">${i18n.t('nav.explore')}</a>
                <a href="dashboard.html" class="nav-link" data-i18n="nav.myBlog">${i18n.t('nav.myBlog')}</a>
                <a href="create-edit-post.html" class="nav-link" data-i18n="nav.writePost">${i18n.t('nav.writePost')}</a>
                <a href="profile.html" class="nav-link" data-i18n="nav.profile">${i18n.t('nav.profile')}</a>
                <button id="logoutBtn" class="nav-link btn-link" data-i18n="nav.logout">${i18n.t('nav.logout')}</button>
            `;
        } else {
            navLinks = `
                <a href="index.html" class="nav-link" data-i18n="nav.home">${i18n.t('nav.home')}</a>
                <a href="explore.html" class="nav-link" data-i18n="nav.explore">${i18n.t('nav.explore')}</a>
                <a href="login.html" class="nav-link" data-i18n="nav.login">${i18n.t('nav.login')}</a>
                <a href="register.html" class="nav-link" data-i18n="nav.register">${i18n.t('nav.register')}</a>
            `;
        }
        
        container.innerHTML = `
            <div class="container">
                <a href="index.html" class="logo">${options.logoText || '博客平台'}</a>
                <nav class="nav">
                    ${navLinks}
                    <button id="themeToggle" class="nav-link theme-toggle" title="${i18n.t('theme.toggle')}">${themeBtnIcon}</button>
                    <div class="lang-switch">
                        <select id="langSelect" class="lang-dropdown">
                            <option value="zh-CN" ${i18n.currentLocale === 'zh-CN' ? 'selected' : ''}>中文</option>
                            <option value="en" ${i18n.currentLocale === 'en' ? 'selected' : ''}>EN</option>
                        </select>
                    </div>
                </nav>
            </div>
        `;
        
        document.getElementById('themeToggle').addEventListener('click', () => {
            theme.toggle();
            const btn = document.getElementById('themeToggle');
            btn.textContent = theme.current === 'dark' ? '☀️' : '🌙';
        });
        
        const langSelect = document.getElementById('langSelect');
        if (langSelect) {
            langSelect.addEventListener('change', (e) => {
                i18n.setLocale(e.target.value);
                window.location.reload();
            });
        }
        
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                api.logout();
                window.location.href = 'index.html';
            });
        }
    },
    
    renderFooter: function(containerId, options = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const year = new Date().getFullYear();
        container.innerHTML = `
            <div class="container">
                <p>&copy; ${year} ${options.companyName || '博客平台'}. All rights reserved.</p>
            </div>
        `;
    },
    
    init: function(options = {}) {
        const headerContainer = document.getElementById('header');
        const footerContainer = document.getElementById('footer');
        
        if (headerContainer) {
            this.renderHeader('header', options);
        }
        
        if (footerContainer) {
            this.renderFooter('footer', options);
        }
    }
};
