// 密码验证
const validatePassword = (password) => {
    if (password.length < 6) {
        return { valid: false, message: '密码长度至少6位' };
    }
    return { valid: true };
};

// 注册功能
const initRegisterForm = () => {
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const username = document.getElementById('registerUsername').value;
            const email = document.getElementById('registerEmail').value;
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('registerConfirmPassword').value;
            
            if (password !== confirmPassword) {
                alert('两次输入的密码不一致！');
                return;
            }
            
            const passwordCheck = validatePassword(password);
            if (!passwordCheck.valid) {
                alert(passwordCheck.message);
                return;
            }
            
            const users = DataService.getUsers();
            const existingUser = users.find(user => user.email === email);
            if (existingUser) {
                alert('该邮箱已注册！');
                return;
            }
            
            const newUser = DataModels.User.create({
                id: Date.now(),
                username,
                email,
                password
            });
            
            users.push(newUser);
            DataService.setUsers(users);
            
            alert('注册成功！请登录');
            window.location.href = 'login.html';
        });
    }
};

// 登录功能
const initLoginForm = () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            
            const users = DataService.getUsers();
            const user = users.find(user => user.email === email && user.password === password);
            if (!user) {
                alert('邮箱或密码错误！');
                return;
            }
            
            DataService.setCurrentUser(user);
            window.location.href = 'dashboard.html';
        });
    }
};

// 安全提示
const showSecurityNotice = () => {
    console.log('%c安全提示', 'font-size: 20px; font-weight: bold; color: red;');
    console.log('%c当前使用 localStorage 存储用户数据，密码以明文存储！', 'font-size: 14px; color: orange;');
    console.log('%c建议在生产环境中：', 'font-size: 14px;');
    console.log('%c1. 使用后端服务存储用户数据', 'font-size: 12px;');
    console.log('%c2. 使用 bcrypt 或类似算法对密码进行哈希存储', 'font-size: 12px;');
    console.log('%c3. 使用 HTTPS 协议传输数据', 'font-size: 12px;');
};

document.addEventListener('DOMContentLoaded', () => {
    initRegisterForm();
    initLoginForm();
    showSecurityNotice();
});
