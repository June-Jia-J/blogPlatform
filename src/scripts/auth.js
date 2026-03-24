const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('registerUsername').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        if (password !== confirmPassword) {
            alert('两次输入的密码不一致！');
            return;
        }
        
        if (password.length < 6) {
            alert('密码长度至少为6位！');
            return;
        }
        
        const users = api.users();
        
        const existingUser = users.find(user => user.email === email);
        if (existingUser) {
            alert('该邮箱已注册！');
            return;
        }
        
        const newUser = {
            id: api.generateId(),
            username,
            email,
            password,
            avatar: '',
            bio: '',
            createdAt: Date.now()
        };
        
        users.push(newUser);
        api.saveUsers(users);
        
        alert('注册成功！请登录');
        window.location.href = 'login.html';
    });
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe')?.checked || false;
        
        const users = api.users();
        
        const user = users.find(u => u.email === email && u.password === password);
        if (!user) {
            alert('邮箱或密码错误！');
            return;
        }
        
        const userData = { ...user };
        delete userData.password;
        
        if (rememberMe) {
            localStorage.setItem('currentUser', JSON.stringify(userData));
        } else {
            sessionStorage.setItem('currentUser', JSON.stringify(userData));
        }
        
        api.setCurrentUser(userData);
        
        window.location.href = 'dashboard.html';
    });
}

const currentPath = window.location.pathname;
if (currentPath.includes('login.html') || currentPath.includes('register.html')) {
    const savedUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser'));
    if (savedUser) {
        const users = api.users();
        const userExists = users.find(u => u.id === savedUser.id);
        if (userExists) {
            window.location.href = 'dashboard.html';
        }
    }
}