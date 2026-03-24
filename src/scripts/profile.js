const currentUser = checkAuth();
if (!currentUser) {
} else {

const avatarUrlInput = document.getElementById('avatarUrl');
const avatarPreview = document.getElementById('avatarPreview');
const usernameInput = document.getElementById('username');
const bioInput = document.getElementById('bio');
const profileForm = document.getElementById('profileForm');
const passwordForm = document.getElementById('passwordForm');

const loadUserProfile = () => {
    const users = api.users();
    const user = users.find(u => u.id === currentUser.id);
    
    if (!user) {
        alert('用户信息加载失败');
        return;
    }
    
    usernameInput.value = user.username || '';
    bioInput.value = user.bio || '';
    avatarUrlInput.value = user.avatar || '';
    
    updateAvatarPreview();
};

const updateAvatarPreview = () => {
    const url = avatarUrlInput.value.trim();
    const defaultAvatar = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23333' rx='50'/%3E%3Ctext x='50' y='60' font-family='Arial' font-size='40' fill='white' text-anchor='middle'%3E${currentUser.username.charAt(0).toUpperCase()}%3C/text%3E%3C/svg%3E`;
    
    avatarPreview.src = url || defaultAvatar;
    
    avatarPreview.onerror = () => {
        avatarPreview.src = defaultAvatar;
    };
};

if (avatarUrlInput && avatarPreview) {
    avatarUrlInput.addEventListener('input', updateAvatarPreview);
}

if (profileForm) {
    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = usernameInput.value.trim();
        const bio = bioInput.value.trim();
        const avatar = avatarUrlInput.value.trim();
        
        if (!username) {
            alert('请输入用户名');
            return;
        }
        
        const users = api.users();
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        
        if (userIndex === -1) {
            alert('用户不存在');
            return;
        }
        
        const existingUser = users.find(u => u.username === username && u.id !== currentUser.id);
        if (existingUser) {
            alert('用户名已存在');
            return;
        }
        
        users[userIndex].username = username;
        users[userIndex].bio = bio;
        users[userIndex].avatar = avatar;
        
        api.saveUsers(users);
        
        const updatedUser = { ...currentUser, username, bio, avatar };
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        sessionStorage.setItem('currentUser', JSON.stringify(updatedUser));
        
        toast.success(i18n.t('common.success'));
    });
}

if (passwordForm) {
    passwordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmNewPassword = document.getElementById('confirmNewPassword').value;
        
        if (newPassword !== confirmNewPassword) {
            alert('两次输入的密码不一致');
            return;
        }
        
        if (newPassword.length < 6) {
            alert('新密码长度至少为6位');
            return;
        }
        
        const users = api.users();
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        
        if (userIndex === -1) {
            alert('用户不存在');
            return;
        }
        
        if (users[userIndex].password !== currentPassword) {
            alert('当前密码错误');
            return;
        }
        
        users[userIndex].password = newPassword;
        api.saveUsers(users);
        
        document.getElementById('currentPassword').value = '';
        document.getElementById('newPassword').value = '';
        document.getElementById('confirmNewPassword').value = '';
        
        toast.success('密码修改成功');
    });
}

document.addEventListener('DOMContentLoaded', loadUserProfile);
}