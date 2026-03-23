// 注册功能
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('registerUsername').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        
        // 从localStorage获取已注册用户，若不存在则初始化为空数组
        const users = JSON.parse(localStorage.getItem('blogUsers')) || [];
        
        // 检查邮箱是否已存在
        const existingUser = users.find(user => user.email === email);
        if (existingUser) {
            alert('该邮箱已注册！');
            return;
        }
        
        // 创建新用户
        const newUser = {
            id: Date.now(),
            username,
            email,
            password
        };
        
        // 保存用户到localStorage
        users.push(newUser);
        localStorage.setItem('blogUsers', JSON.stringify(users));
        
        // 注册成功，跳转到登录页面
        alert('注册成功！请登录');
        window.location.href = 'login.html';
    });
}

// 登录功能
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        // 从localStorage获取用户
        const users = JSON.parse(localStorage.getItem('blogUsers')) || [];
        
        // 验证用户
        const user = users.find(user => user.email === email && user.password === password);
        if (!user) {
            alert('邮箱或密码错误！');
            return;
        }
        
        // 登录成功，保存用户信息到localStorage
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        // 跳转到个人中心
        window.location.href = 'dashboard.html';
    });
}