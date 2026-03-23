// ========== 登录页面逻辑 ==========

// 密码存储相关常量
const PASSWORD_KEY = "h5_admin_password";
const DEFAULT_PASSWORD = "admin123"; // 初始默认密码

// 登录状态相关常量
const LOGIN_KEY = "h5_admin_login";
const LOGIN_EXPIRY_HOURS = 1; // 登录有效期（小时）

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', () => {
    // 调试信息：显示当前密码状态
    console.log('登录页面加载');
    console.log('当前存储的密码:', getStoredPassword());
    console.log('localStorage可用:', typeof localStorage !== 'undefined');

    initPasswordToggle();
    checkAutoLogin();

    // 回车键登录
    document.getElementById('password').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleLogin();
        }
    });
});

// 初始化密码显示/隐藏切换
function initPasswordToggle() {
    const toggleBtn = document.getElementById('toggle-password');
    const passwordInput = document.getElementById('password');

    toggleBtn.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type');
        if (type === 'password') {
            passwordInput.setAttribute('type', 'text');
            toggleBtn.classList.add('active');
            toggleBtn.innerHTML = '<i class="fas fa-eye-slash"></i>';
        } else {
            passwordInput.setAttribute('type', 'password');
            toggleBtn.classList.remove('active');
            toggleBtn.innerHTML = '<i class="fas fa-eye"></i>';
        }
    });
}

// 检查是否已登录（自动跳转）
function checkAutoLogin() {
    const loginData = getLoginData();
    if (loginData && isLoginValid(loginData)) {
        // 已登录，自动跳转到管理页面
        window.location.href = 'admin.html';
    }
}

// 获取登录数据
function getLoginData() {
    try {
        const data = localStorage.getItem(LOGIN_KEY);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('读取登录数据失败:', error);
        return null;
    }
}

// 获取存储的密码
function getStoredPassword() {
    try {
        // 检查localStorage是否可用
        if (typeof localStorage === 'undefined') {
            console.error('localStorage不可用，使用默认密码');
            return DEFAULT_PASSWORD;
        }
        const storedPassword = localStorage.getItem(PASSWORD_KEY);
        return storedPassword || DEFAULT_PASSWORD;
    } catch (error) {
        console.error('读取密码失败:', error);
        return DEFAULT_PASSWORD;
    }
}

// 更新存储的密码
function updatePassword(newPassword) {
    try {
        // 检查localStorage是否可用
        if (typeof localStorage === 'undefined') {
            console.error('localStorage不可用，无法保存密码');
            return false;
        }
        localStorage.setItem(PASSWORD_KEY, newPassword);
        console.log('密码已保存到localStorage，键:', PASSWORD_KEY);
        return true;
    } catch (error) {
        console.error('保存密码失败:', error);
        return false;
    }
}

// 验证登录是否有效
function isLoginValid(loginData) {
    if (!loginData || !loginData.loggedIn || !loginData.timestamp) {
        return false;
    }

    const loginTime = new Date(loginData.timestamp);
    const now = new Date();
    const hoursDiff = (now - loginTime) / (1000 * 60 * 60);

    return hoursDiff < LOGIN_EXPIRY_HOURS;
}

// 设置登录状态
function setLoginStatus(loggedIn) {
    const loginData = {
        loggedIn: loggedIn,
        timestamp: loggedIn ? new Date().toISOString() : null
    };

    localStorage.setItem(LOGIN_KEY, JSON.stringify(loginData));
}

// 显示错误消息
function showError(message) {
    const passwordInput = document.getElementById('password');
    const errorMsg = document.querySelector('.error-message') || createErrorMessage();

    passwordInput.classList.add('input-error');
    errorMsg.textContent = message;
    errorMsg.style.display = 'block';

    // 3秒后自动隐藏错误
    setTimeout(() => {
        passwordInput.classList.remove('input-error');
        errorMsg.style.display = 'none';
    }, 3000);
}

// 创建错误消息元素
function createErrorMessage() {
    const formGroup = document.querySelector('.form-group');
    const errorMsg = document.createElement('div');
    errorMsg.className = 'error-message';
    formGroup.appendChild(errorMsg);
    return errorMsg;
}

// 显示加载状态
function setLoading(loading) {
    const loginBtn = document.getElementById('login-btn');

    if (loading) {
        loginBtn.classList.add('btn-loading');
        loginBtn.disabled = true;
    } else {
        loginBtn.classList.remove('btn-loading');
        loginBtn.disabled = false;
    }
}

// 处理登录
function handleLogin() {
    const passwordInput = document.getElementById('password');
    const password = passwordInput.value.trim();

    // 验证输入
    if (!password) {
        showError('请输入密码');
        passwordInput.focus();
        return;
    }

    // 显示加载状态
    setLoading(true);

    // 模拟网络延迟
    setTimeout(() => {
        // 验证密码
        const storedPassword = getStoredPassword();
        console.log('登录验证 - 用户输入密码:', password);
        console.log('登录验证 - 存储的密码:', storedPassword);
        console.log('登录验证 - 是否匹配:', password === storedPassword);

        if (password === storedPassword) {
            // 登录成功
            setLoginStatus(true);

            // 显示成功提示
            const loginBtn = document.getElementById('login-btn');
            const originalHtml = loginBtn.innerHTML;
            loginBtn.innerHTML = '<i class="fas fa-check"></i> 登录成功，正在跳转...';
            loginBtn.style.backgroundColor = '#4CAF50';

            // 跳转到管理页面
            setTimeout(() => {
                window.location.href = 'admin.html';
            }, 800);
        } else {
            // 登录失败
            setLoading(false);
            showError('密码错误，请重试');
            passwordInput.value = '';
            passwordInput.focus();
        }
    }, 800);
}

// 修改密码功能
function changePassword() {
    const currentPassword = getStoredPassword();
    const oldPassword = prompt('请输入当前密码：');
    if (!oldPassword) return;

    if (oldPassword !== currentPassword) {
        // 密码错误，询问是否忘记密码
        const shouldReset = confirm('密码错误！\n\n是否忘记了密码？\n\n点击"确定"将密码重置为默认密码 (admin123)。\n点击"取消"重新输入。');
        if (shouldReset) {
            // 重置为默认密码
            if (updatePassword(DEFAULT_PASSWORD)) {
                alert('密码已重置为默认密码：admin123\n\n请使用新密码登录。');
                // 清除登录状态，让用户重新登录
                setLoginStatus(false);
                window.location.href = 'login.html';
            } else {
                alert('密码重置失败，请检查浏览器设置。');
            }
        }
        return;
    }

    const newPassword = prompt('请输入新密码（至少6位）：');
    if (!newPassword || newPassword.length < 6) {
        alert('新密码至少需要6位字符');
        return;
    }

    const confirmPassword = prompt('请再次输入新密码：');
    if (newPassword !== confirmPassword) {
        alert('两次输入的密码不一致');
        return;
    }

    // 更新存储的密码
    if (updatePassword(newPassword)) {
        alert('密码修改成功！\n\n新密码已保存，下次登录请使用新密码。');
    } else {
        alert('密码保存失败，请检查浏览器设置。');
    }
}

// 导出函数供其他页面使用
window.checkLogin = function() {
    const loginData = getLoginData();
    return loginData && isLoginValid(loginData);
};

window.logout = function() {
    if (confirm('确定要退出登录吗？')) {
        setLoginStatus(false);
        window.location.href = 'login.html';
    }
};

// 重置密码（直接重置为默认密码，无需验证）
window.resetPassword = function() {
    const confirmReset = confirm('忘记密码了吗？\n\n点击"确定"将密码重置为默认密码：admin123\n\n重置后需要重新登录。');
    if (!confirmReset) return;

    // 检查localStorage是否可用
    if (typeof localStorage === 'undefined') {
        alert('错误：localStorage不可用！\n\n请确保通过HTTP访问页面（http://localhost:8080/），而不是直接打开文件（file://）。\n\nlocalStorage在file://协议下可能被限制。');
        return;
    }

    // 重置为默认密码
    try {
        localStorage.setItem(PASSWORD_KEY, DEFAULT_PASSWORD);
        console.log('密码已重置为默认密码：', DEFAULT_PASSWORD);
        console.log('localStorage当前密码：', localStorage.getItem(PASSWORD_KEY));

        alert('密码已重置为：admin123\n\n请使用新密码重新登录。');

        // 清除登录状态
        setLoginStatus(false);

        // 清空密码输入框
        document.getElementById('password').value = '';
        document.getElementById('password').focus();
    } catch (error) {
        console.error('密码重置失败:', error);
        alert('密码重置失败！\n\n错误信息：' + error.message + '\n\n请检查浏览器控制台获取详细信息。');
    }
};