// ============================================
// 认证脚本 - 登录/注册
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // 初始化布局
    LayoutComponents.init();
    
    // 初始化注册功能
    initRegister();
    
    // 初始化登录功能
    initLogin();
    
    // 初始化密码强度检测
    initPasswordStrength();
});

/**
 * 初始化注册功能
 */
function initRegister() {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;
    
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('registerUsername').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;
        
        // 基础验证
        if (!username || !email || !password) {
            ToastComponent.error('请填写所有必填项');
            return;
        }
        
        // 密码强度验证
        const passwordCheck = AuthManager.validatePassword(password);
        if (!passwordCheck.valid) {
            ToastComponent.error(passwordCheck.errors.join('\n'));
            return;
        }
        
        // 获取已注册用户
        const users = StorageManager.get(StorageManager.KEYS.USERS, []);
        
        // 检查邮箱是否已存在
        const existingUser = users.find(user => user.email === email);
        if (existingUser) {
            ToastComponent.error('该邮箱已注册！');
            return;
        }
        
        // 检查用户名是否已存在
        const existingUsername = users.find(user => user.username === username);
        if (existingUsername) {
            ToastComponent.error('该用户名已被使用！');
            return;
        }
        
        // 创建新用户
        const newUser = {
            id: Date.now(),
            username,
            email,
            password, // 注意：纯前端版本明文存储，生产环境应使用哈希
            createdAt: Date.now()
        };
        
        // 保存用户
        users.push(newUser);
        StorageManager.set(StorageManager.KEYS.USERS, users);
        
        // 初始化用户资料
        const profiles = StorageManager.get(StorageManager.KEYS.USER_PROFILES, {});
        profiles[newUser.id] = {
            nickname: username,
            bio: '',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newUser.id}`
        };
        StorageManager.set(StorageManager.KEYS.USER_PROFILES, profiles);
        
        ToastComponent.success('注册成功！请登录');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    });
}

/**
 * 初始化登录功能
 */
function initLogin() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe')?.checked || false;
        
        if (!email || !password) {
            ToastComponent.error('请填写邮箱和密码');
            return;
        }
        
        // 从 localStorage 获取用户
        const users = StorageManager.get(StorageManager.KEYS.USERS, []);
        
        // 验证用户
        const user = users.find(user => user.email === email && user.password === password);
        if (!user) {
            ToastComponent.error('邮箱或密码错误！');
            return;
        }
        
        // 创建会话
        AuthManager.createSession(user, rememberMe);
        
        ToastComponent.success('登录成功！');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 500);
    });
}

/**
 * 初始化密码强度检测
 */
function initPasswordStrength() {
    const passwordInput = document.getElementById('registerPassword');
    const strengthDiv = document.getElementById('passwordStrength');
    
    if (!passwordInput || !strengthDiv) return;
    
    passwordInput.addEventListener('input', () => {
        const password = passwordInput.value;
        const strength = calculatePasswordStrength(password);
        
        let strengthText = '';
        let strengthClass = '';
        
        switch (strength) {
            case 0:
            case 1:
                strengthText = '密码强度：弱';
                strengthClass = 'strength-weak';
                break;
            case 2:
                strengthText = '密码强度：中';
                strengthClass = 'strength-medium';
                break;
            case 3:
            case 4:
                strengthText = '密码强度：强';
                strengthClass = 'strength-strong';
                break;
        }
        
        strengthDiv.textContent = password ? strengthText : '';
        strengthDiv.className = `password-strength ${strengthClass}`;
    });
}

/**
 * 计算密码强度
 */
function calculatePasswordStrength(password) {
    let strength = 0;
    
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    
    return Math.min(strength, 4);
}
