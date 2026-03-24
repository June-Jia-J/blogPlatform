// ============================================
// 个人资料脚本
// ============================================

let avatarData = null;

document.addEventListener('DOMContentLoaded', () => {
    // 检查登录状态
    const user = AuthManager.checkAuth();
    if (!user) return;
    
    // 初始化布局
    LayoutComponents.init();
    
    // 加载用户资料
    loadProfile();
    
    // 初始化头像上传
    initAvatarUpload();
    
    // 初始化表单提交
    initFormSubmit();
    
    // 渲染账户信息
    renderAccountInfo();
});

/**
 * 加载用户资料
 */
function loadProfile() {
    const user = AuthManager.getCurrentUser();
    if (!user) return;
    
    const profiles = StorageManager.get(StorageManager.KEYS.USER_PROFILES, {});
    const profile = profiles[user.id] || {};
    
    // 填充表单
    document.getElementById('nickname').value = profile.nickname || user.username || '';
    document.getElementById('bio').value = profile.bio || '';
    
    // 显示头像
    if (profile.avatar) {
        avatarData = profile.avatar;
        showAvatarPreview(profile.avatar);
    }
}

/**
 * 初始化头像上传
 */
function initAvatarUpload() {
    const uploadArea = document.getElementById('avatarUpload');
    const fileInput = document.getElementById('avatarInput');
    const urlInput = document.getElementById('avatarUrl');
    const removeBtn = document.getElementById('removeAvatar');
    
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
            // 压缩图片（头像尺寸较小）
            const compressed = await ImageUtils.compressImage(file, 400, 400, 0.8);
            avatarData = await ImageUtils.fileToBase64(compressed);
            showAvatarPreview(avatarData);
            urlInput.value = '';
        } catch (error) {
            ToastComponent.error(error.message || '图片处理失败');
        }
    });
    
    // URL 输入
    urlInput.addEventListener('change', () => {
        const url = urlInput.value.trim();
        if (url && ImageUtils.isValidImageUrl(url)) {
            avatarData = url;
            showAvatarPreview(url);
        } else if (url) {
            ToastComponent.error('请输入有效的图片 URL');
        }
    });
    
    // 移除头像
    removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        avatarData = null;
        fileInput.value = '';
        urlInput.value = '';
        hideAvatarPreview();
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
                const compressed = await ImageUtils.compressImage(file, 400, 400, 0.8);
                avatarData = await ImageUtils.fileToBase64(compressed);
                showAvatarPreview(avatarData);
                urlInput.value = '';
            } catch (error) {
                ToastComponent.error(error.message || '图片处理失败');
            }
        }
    });
}

/**
 * 显示头像预览
 */
function showAvatarPreview(src) {
    const placeholder = document.querySelector('#avatarUpload .upload-placeholder');
    const preview = document.getElementById('avatarPreview');
    const img = preview.querySelector('img');
    
    img.src = src;
    placeholder.classList.add('hidden');
    preview.classList.remove('hidden');
}

/**
 * 隐藏头像预览
 */
function hideAvatarPreview() {
    const placeholder = document.querySelector('#avatarUpload .upload-placeholder');
    const preview = document.getElementById('avatarPreview');
    
    placeholder.classList.remove('hidden');
    preview.classList.add('hidden');
}

/**
 * 初始化表单提交
 */
function initFormSubmit() {
    const form = document.getElementById('profileForm');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const user = AuthManager.getCurrentUser();
        if (!user) return;
        
        const nickname = document.getElementById('nickname').value.trim();
        const bio = document.getElementById('bio').value.trim();
        
        // 检查简介长度
        if (bio.length > 200) {
            ToastComponent.error('个人简介最多 200 字');
            return;
        }
        
        // 检查 URL 输入的头像
        const urlInput = document.getElementById('avatarUrl').value.trim();
        if (urlInput && !avatarData) {
            avatarData = urlInput;
        }
        
        // 更新用户资料
        const profiles = StorageManager.get(StorageManager.KEYS.USER_PROFILES, {});
        profiles[user.id] = {
            nickname: nickname || user.username,
            bio,
            avatar: avatarData || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`,
            updatedAt: Date.now()
        };
        
        StorageManager.set(StorageManager.KEYS.USER_PROFILES, profiles);
        
        ToastComponent.success('资料已保存！');
        
        // 延迟跳转
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 500);
    });
}

/**
 * 渲染账户信息
 */
function renderAccountInfo() {
    const container = document.getElementById('accountInfo');
    if (!container) return;
    
    const user = AuthManager.getCurrentUser();
    if (!user) return;
    
    // 获取用户文章统计
    const posts = StorageManager.get(StorageManager.KEYS.POSTS, []);
    const userPosts = posts.filter(p => p.userId === user.id);
    const publishedCount = userPosts.filter(p => p.status === 'published').length;
    const draftCount = userPosts.filter(p => p.status === 'draft').length;
    
    container.innerHTML = `
        <div class="form-group">
            <label>用户名</label>
            <input type="text" value="${escapeHtml(user.username)}" disabled>
        </div>
        <div class="form-group">
            <label>邮箱</label>
            <input type="email" value="${escapeHtml(user.email)}" disabled>
        </div>
        <div class="form-group">
            <label>注册时间</label>
            <input type="text" value="${new Date(user.createdAt).toLocaleString()}" disabled>
        </div>
        <div class="profile-stats mt-3">
            <div class="stat">
                <span class="stat-value">${publishedCount}</span>
                <span class="stat-label">已发布</span>
            </div>
            <div class="stat">
                <span class="stat-value">${draftCount}</span>
                <span class="stat-label">草稿</span>
            </div>
            <div class="stat">
                <span class="stat-value">${userPosts.length}</span>
                <span class="stat-label">总计</span>
            </div>
        </div>
    `;
}
