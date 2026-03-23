// 全局配置对象
let currentConfig = {
    brand: {
        title: "",
        subtitle: ""
    },
    banner: {
        title: "",
        subtitle: ""
    },
    activities: [],
    story: {
        title: "",
        text: ""
    },
    qrCode: {
        url: "",
        title: "",
        subtitle: ""
    },
    footer: {
        copyright: ""
    },
    gileImage: {
        url: "",
        description: ""
    }
};

// 存储Base64二维码图片
let qrBase64Data = null;

// 存储Base64 Gile图片
let gileBase64Data = null;

// 密码存储相关常量
const PASSWORD_KEY = "h5_admin_password";
const DEFAULT_PASSWORD = "admin123"; // 初始默认密码

// ========== 登录检查 ==========
const LOGIN_KEY = "h5_admin_login";
const LOGIN_EXPIRY_HOURS = 1; // 登录有效期（小时）

// 检查登录状态
function checkLoginStatus() {
    try {
        const data = localStorage.getItem(LOGIN_KEY);
        if (!data) {
            return false;
        }

        const loginData = JSON.parse(data);
        if (!loginData.loggedIn || !loginData.timestamp) {
            return false;
        }

        const loginTime = new Date(loginData.timestamp);
        const now = new Date();
        const hoursDiff = (now - loginTime) / (1000 * 60 * 60);

        return hoursDiff < LOGIN_EXPIRY_HOURS;
    } catch (error) {
        console.error('登录检查失败:', error);
        return false;
    }
}

// 退出登录
function logout() {
    if (confirm('确定要退出登录吗？')) {
        try {
            localStorage.removeItem(LOGIN_KEY);
        } catch (error) {
            console.error('清除登录状态失败:', error);
        }
        window.location.href = 'login.html';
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

// 修改密码
function changePassword() {
    const currentPassword = getStoredPassword();
    console.log('修改密码 - 当前存储的密码:', currentPassword);
    console.log('localStorage中的PASSWORD_KEY:', PASSWORD_KEY);

    const oldPassword = prompt('请输入当前密码：');
    if (!oldPassword) return;

    console.log('用户输入的当前密码:', oldPassword);

    if (oldPassword !== currentPassword) {
        console.log('密码验证失败，用户输入:', oldPassword, '存储的密码:', currentPassword);
        // 密码错误，询问是否忘记密码
        const shouldReset = confirm('密码错误！\n\n是否忘记了密码？\n\n点击"确定"将密码重置为默认密码 (admin123)。\n点击"取消"重新输入。');
        if (shouldReset) {
            // 重置为默认密码
            if (updatePassword(DEFAULT_PASSWORD)) {
                alert('密码已重置为默认密码：admin123\n\n请使用新密码登录。');
                console.log('密码已重置为默认密码');
                // 退出登录，让用户重新登录
                logout();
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
        // 立即验证密码是否保存成功
        const verifyPassword = getStoredPassword();
        if (verifyPassword === newPassword) {
            alert('密码修改成功！\n\n新密码已保存，下次登录请使用新密码。');
            console.log('密码修改成功，新密码已保存到localStorage');
        } else {
            alert('密码保存验证失败！\n\n新密码未正确保存，请检查浏览器设置或清除缓存后重试。');
            console.error('密码保存验证失败，存储的密码与输入的不一致');
            console.log('输入的新密码:', newPassword);
            console.log('从localStorage读取的密码:', verifyPassword);
        }
    } else {
        alert('密码保存失败，请检查浏览器设置。');
    }
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', async () => {
    // 检查登录状态
    if (!checkLoginStatus()) {
        window.location.href = 'login.html';
        return;
    }

    // 调试信息：显示当前密码状态
    console.log('后台管理页面加载');
    console.log('当前存储的密码:', getStoredPassword());
    console.log('localStorage可用:', typeof localStorage !== 'undefined');

    await loadConfig();
    renderActivities();
    initUploadArea();
    initGileUploadArea();
});

// 初始化上传区域
function initUploadArea() {
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('qr-file-input');

    // 点击上传
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });

    // 拖拽上传
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#D4A574';
        uploadArea.style.backgroundColor = '#FDF0F1';
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = '#E0E0E0';
        uploadArea.style.backgroundColor = 'transparent';
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#E0E0E0';
        uploadArea.style.backgroundColor = 'transparent';

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleQrFile(files[0]);
        }
    });
}

// 初始化Gile图片上传区域
function initGileUploadArea() {
    const uploadArea = document.getElementById('gile-upload-area');
    const fileInput = document.getElementById('gile-file-input');

    // 点击上传
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });

    // 拖拽上传
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#D4A574';
        uploadArea.style.backgroundColor = '#FDF0F1';
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = '#E0E0E0';
        uploadArea.style.backgroundColor = 'transparent';
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#E0E0E0';
        uploadArea.style.backgroundColor = 'transparent';

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleGileFile(files[0]);
        }
    });
}

// 处理Gile图片上传（从input触发）
function handleGileUpload(event) {
    console.log('Gile图片文件选择事件触发', event.target.files);
    const file = event.target.files[0];
    if (file) {
        console.log('选择的Gile图片文件:', file.name, '类型:', file.type, '大小:', file.size);
        handleGileFile(file);
    } else {
        console.log('未选择文件');
    }
}

// 处理二维码上传（从input触发）
function handleQrUpload(event) {
    console.log('二维码文件选择事件触发', event.target.files);
    const file = event.target.files[0];
    if (file) {
        console.log('选择的二维码文件:', file.name, '类型:', file.type, '大小:', file.size);
        handleQrFile(file);
    } else {
        console.log('未选择文件');
    }
}

// 处理二维码文件
function handleQrFile(file) {
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
        alert('请上传图片文件（PNG、JPG等）');
        return;
    }

    // 验证文件大小（限制为500KB）
    if (file.size > 500 * 1024) {
        alert('图片大小不能超过500KB');
        return;
    }

    // 读取并转换为Base64
    const reader = new FileReader();
    reader.onload = function(e) {
        qrBase64Data = e.target.result;

        // 更新预览
        const previewImg = document.getElementById('qr-preview-img');
        previewImg.src = qrBase64Data;

        // 隐藏上传占位符
        document.getElementById('upload-placeholder').style.display = 'none';

        // 显示移除按钮
        document.getElementById('btn-remove-qr').style.display = 'block';

        console.log('二维码上传成功，大小:', Math.round(file.size / 1024), 'KB');

        // 提醒用户导出配置以应用更改
        setTimeout(() => {
            alert('二维码上传成功。请点击"导出配置文件"按钮，下载新的 config.json 文件并替换服务器上的旧文件，以使更改生效。');
        }, 300);
    };
    reader.onerror = function(e) {
        console.error('二维码上传失败:', e.target.error);
        alert('二维码上传失败，请重试。');
    };
    reader.readAsDataURL(file);
}

// 处理Gile图片文件
function handleGileFile(file) {
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
        alert('请上传图片文件（PNG、JPG等）');
        return;
    }

    // 验证文件大小（限制为1MB）
    if (file.size > 1024 * 1024) {
        alert('图片大小不能超过1MB');
        return;
    }

    // 读取并转换为Base64
    const reader = new FileReader();
    reader.onload = function(e) {
        gileBase64Data = e.target.result;

        // 更新预览
        const previewImg = document.getElementById('gile-preview-img');
        previewImg.src = gileBase64Data;

        // 隐藏上传占位符
        document.getElementById('gile-upload-placeholder').style.display = 'none';

        // 显示移除按钮
        document.getElementById('btn-remove-gile').style.display = 'block';

        console.log('Gile图片上传成功，大小:', Math.round(file.size / 1024), 'KB');

        // 提醒用户导出配置以应用更改
        setTimeout(() => {
            alert('Gile图片上传成功。请点击"导出配置文件"按钮，下载新的 config.json 文件并替换服务器上的旧文件，以使更改生效。');
        }, 300);
    };
    reader.onerror = function(e) {
        console.error('Gile图片上传失败:', e.target.error);
        alert('Gile图片上传失败，请重试。');
    };
    reader.readAsDataURL(file);
}

// 移除二维码
function removeQrCode() {
    if (confirm('确定要移除当前二维码吗？')) {
        qrBase64Data = null;

        // 恢复默认显示
        const previewImg = document.getElementById('qr-preview-img');
        previewImg.src = '';

        // 显示上传占位符
        document.getElementById('upload-placeholder').style.display = 'block';

        // 隐藏移除按钮
        document.getElementById('btn-remove-qr').style.display = 'none';

        // 重置文件输入
        document.getElementById('qr-file-input').value = '';

        // 提醒用户导出配置以应用更改
        setTimeout(() => {
            alert('二维码已移除。请点击"导出配置文件"按钮，下载新的 config.json 文件并替换服务器上的旧文件，以使更改生效。');
        }, 300);
    }
}

// 移除Gile图片
function removeGileImage() {
    if (confirm('确定要移除当前Gile图片吗？')) {
        gileBase64Data = null;

        // 恢复默认显示
        const previewImg = document.getElementById('gile-preview-img');
        previewImg.src = '';

        // 显示上传占位符
        document.getElementById('gile-upload-placeholder').style.display = 'block';

        // 隐藏移除按钮
        document.getElementById('btn-remove-gile').style.display = 'none';

        // 重置文件输入
        document.getElementById('gile-file-input').value = '';

        // 清空Gile图片路径输入框，防止导出时仍然使用旧路径
        document.getElementById('gile-url').value = '';

        // 提醒用户导出配置以应用更改
        setTimeout(() => {
            alert('Gile图片已移除。请点击"导出配置文件"按钮，下载新的 config.json 文件并替换服务器上的旧文件，以使更改生效。');
        }, 300);
    }
}

// 加载现有配置
async function loadConfig() {
    try {
        const response = await fetch('config.json');
        if (response.ok) {
            currentConfig = await response.json();
            fillForm();
        }
    } catch (error) {
        console.log('首次加载，使用默认配置');
        // 设置默认值
        currentConfig = {
            brand: { title: "花间夫人", subtitle: "闺阁养生 · 雅致生活" },
            banner: { title: "春季养生好礼", subtitle: "扫码加微信，领取专属福利" },
            activities: [],
            story: { title: "花间夫人 · 闺阁养生", text: "传承千年养生智慧，融合现代科技手法。我们专注于女性身心健康，打造私密的闺阁养生空间。每一款产品都源自天然草本，每一次服务都倾注匠心。" },
            qrCode: { url: "", title: "扫码加微信", subtitle: "领取专属福利" },
            gileImage: { url: "gile.jpg", description: "传统养生功法演示" },
            footer: { copyright: "© 2024 花间夫人 · 闺阁养生" }
        };
        fillForm();
    }
}

// 填充表单
function fillForm() {
    document.getElementById('brand-title').value = currentConfig.brand?.title || '';
    document.getElementById('brand-subtitle').value = currentConfig.brand?.subtitle || '';
    document.getElementById('banner-title').value = currentConfig.banner?.title || '';
    document.getElementById('banner-subtitle').value = currentConfig.banner?.subtitle || '';
    document.getElementById('story-title').value = currentConfig.story?.title || '';
    document.getElementById('story-text').value = currentConfig.story?.text || '';
    document.getElementById('qr-title').value = currentConfig.qrCode?.title || '';
    document.getElementById('qr-subtitle').value = currentConfig.qrCode?.subtitle || '';
    document.getElementById('gile-url').value = currentConfig.gileImage?.url || '';
    document.getElementById('gile-description').value = currentConfig.gileImage?.description || '';
    document.getElementById('footer-copyright').value = currentConfig.footer?.copyright || '';

    // 处理二维码显示
    const qrUrl = currentConfig.qrCode?.url || '';
    const previewImg = document.getElementById('qr-preview-img');

    if (qrUrl && qrUrl.startsWith('data:image/')) {
        // Base64编码的图片
        qrBase64Data = qrUrl;
        previewImg.src = qrUrl;
        document.getElementById('upload-placeholder').style.display = 'none';
        document.getElementById('btn-remove-qr').style.display = 'block';
    } else if (qrUrl && qrUrl !== 'assets/qr-code.svg' && qrUrl !== 'assets/qr-code.png') {
        // 外部URL或本地路径（非默认占位符）
        previewImg.src = qrUrl;
        document.getElementById('upload-placeholder').style.display = 'none';
        document.getElementById('btn-remove-qr').style.display = 'block';
    } else {
        // 默认状态（空URL或默认占位符）
        previewImg.src = '';
        document.getElementById('upload-placeholder').style.display = 'block';
        document.getElementById('btn-remove-qr').style.display = 'none';
    }

    // 处理Gile图片显示
    const gileUrl = currentConfig.gileImage?.url || '';
    const gilePreviewImg = document.getElementById('gile-preview-img');

    if (gileUrl && gileUrl.startsWith('data:image/')) {
        // Base64编码的图片
        gileBase64Data = gileUrl;
        gilePreviewImg.src = gileUrl;
        document.getElementById('gile-upload-placeholder').style.display = 'none';
        document.getElementById('btn-remove-gile').style.display = 'block';
    } else if (gileUrl && gileUrl !== 'gile.jpg') {
        // 外部URL或本地路径
        gilePreviewImg.src = gileUrl;
        document.getElementById('gile-upload-placeholder').style.display = 'none';
        document.getElementById('btn-remove-gile').style.display = 'block';
    } else {
        // 默认状态
        gilePreviewImg.src = '';
        document.getElementById('gile-upload-placeholder').style.display = 'block';
        document.getElementById('btn-remove-gile').style.display = 'none';
    }
}

// 渲染活动列表
function renderActivities() {
    const container = document.getElementById('activities-container');
    container.innerHTML = currentConfig.activities.map((activity, index) => `
        <div class="activity-item" data-index="${index}">
            <button type="button" class="remove-btn" onclick="removeActivity(${index})">
                <i class="fas fa-times"></i>
            </button>
            <div class="form-group">
                <label>图标</label>
                <input type="text" value="${activity.icon}" onchange="updateActivity(${index}, 'icon', this.value)" placeholder="例如：🌸">
            </div>
            <div class="form-group">
                <label>标题</label>
                <input type="text" value="${activity.title}" onchange="updateActivity(${index}, 'title', this.value)" placeholder="活动标题">
            </div>
            <div class="form-group">
                <label>描述</label>
                <input type="text" value="${activity.description}" onchange="updateActivity(${index}, 'description', this.value)" placeholder="活动描述">
            </div>
        </div>
    `).join('');
}

// 添加活动
function addActivity() {
    currentConfig.activities.push({
        icon: "🎁",
        title: "新活动",
        description: "活动描述"
    });
    renderActivities();
}

// 更新活动
function updateActivity(index, field, value) {
    currentConfig.activities[index][field] = value;
}

// 删除活动
function removeActivity(index) {
    if (currentConfig.activities.length <= 1) {
        alert('至少保留一个活动项');
        return;
    }
    currentConfig.activities.splice(index, 1);
    renderActivities();
}

// 导出配置
function exportConfig() {
    // 从表单收集数据
    currentConfig = {
        brand: {
            title: document.getElementById('brand-title').value,
            subtitle: document.getElementById('brand-subtitle').value
        },
        banner: {
            title: document.getElementById('banner-title').value,
            subtitle: document.getElementById('banner-subtitle').value
        },
        activities: currentConfig.activities,
        story: {
            title: document.getElementById('story-title').value,
            text: document.getElementById('story-text').value
        },
        qrCode: {
            url: qrBase64Data || 'assets/qr-code.png',  // 使用Base64数据或默认图片
            title: document.getElementById('qr-title').value,
            subtitle: document.getElementById('qr-subtitle').value
        },
        gileImage: {
            url: gileBase64Data || document.getElementById('gile-url').value || 'gile.jpg',
            description: document.getElementById('gile-description').value
        },
        footer: {
            copyright: document.getElementById('footer-copyright').value
        }
    };

    // 验证必填项
    if (!currentConfig.brand.title || !currentConfig.banner.title) {
        alert('请填写品牌名称和活动标题');
        return;
    }

    // 检查二维码
    if (!qrBase64Data) {
        const confirmContinue = confirm('未上传二维码图片，是否继续？\n\n页面将显示默认占位图。');
        if (!confirmContinue) {
            return;
        }
    }

    // 下载文件
    const blob = new Blob([JSON.stringify(currentConfig, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    alert('配置文件已导出！\n\n请在 GitHub 中用新文件替换旧的 config.json 文件。');
}

// 重置表单
function resetForm() {
    if (confirm('确定要重置所有内容吗？')) {
        qrBase64Data = null;
        gileBase64Data = null;
        loadConfig();
    }
}

// 重置密码（直接重置为默认密码，无需验证）
function resetPassword() {
    const confirmReset = confirm('确定要重置密码吗？\n\n密码将重置为默认密码：admin123\n\n重置后需要重新登录。');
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

        alert('密码已重置为：admin123\n\n现在将退出登录，请使用新密码重新登录。');

        // 退出登录
        logout();
    } catch (error) {
        console.error('密码重置失败:', error);
        alert('密码重置失败！\n\n错误信息：' + error.message + '\n\n请检查浏览器控制台获取详细信息。');
    }
}
