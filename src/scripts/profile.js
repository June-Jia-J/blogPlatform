let currentUser = null;

const checkLogin = () => {
    const user = DataService.getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return user;
};

const loadProfile = () => {
    const user = DataService.getUserById(currentUser.id);
    if (!user) return;
    
    document.getElementById('nickname').value = user.nickname || user.username || '';
    document.getElementById('bio').value = user.bio || '';
    document.getElementById('avatarUrl').value = user.avatar || '';
    document.getElementById('displayUsername').textContent = user.username || '-';
    document.getElementById('displayEmail').textContent = user.email || '-';
    document.getElementById('displayCreatedAt').textContent = user.createdAt 
        ? CommonUtils.formatDate(user.createdAt, 'date') 
        : '-';
    
    updateAvatarPreview();
};

const updateAvatarPreview = () => {
    const avatarUrl = document.getElementById('avatarUrl').value;
    const avatarContainer = document.getElementById('currentAvatar');
    const defaultChar = currentUser.nickname?.charAt(0) || currentUser.username?.charAt(0) || 'A';
    
    if (avatarUrl) {
        avatarContainer.innerHTML = `<img src="${XSSUtils.escape(avatarUrl)}" alt="头像" onerror="this.parentElement.innerHTML='${defaultChar}'">`;
    } else {
        avatarContainer.textContent = defaultChar;
    }
};

const initAvatarPreview = () => {
    const avatarUrlInput = document.getElementById('avatarUrl');
    if (avatarUrlInput) {
        avatarUrlInput.addEventListener('input', updateAvatarPreview);
    }
};

const saveProfile = () => {
    const nickname = document.getElementById('nickname').value.trim();
    const bio = document.getElementById('bio').value.trim();
    const avatar = document.getElementById('avatarUrl').value.trim();
    
    if (!nickname) {
        alert('请输入昵称');
        return;
    }
    
    const users = DataService.getUsers();
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    
    if (userIndex !== -1) {
        users[userIndex] = DataModels.User.update(users[userIndex], {
            nickname,
            bio,
            avatar
        });
        
        DataService.setUsers(users);
        DataService.setCurrentUser(users[userIndex]);
        currentUser = users[userIndex];
        
        alert('个人资料已更新！');
    }
};

const initForm = () => {
    const saveBtn = document.getElementById('saveProfileBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveProfile);
    }
    
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            DataService.clearCurrentUser();
            window.location.href = 'index.html';
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    currentUser = checkLogin();
    if (currentUser) {
        loadProfile();
        initAvatarPreview();
        initForm();
    }
});

