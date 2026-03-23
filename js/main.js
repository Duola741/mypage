// 加载配置并更新页面内容
async function loadConfig() {
    try {
        const response = await fetch('config.json');
        if (!response.ok) {
            throw new Error('无法加载配置文件');
        }
        const config = await response.json();





        // 更新二维码信息
        if (config.qrCode) {
            const qrImg = document.getElementById('qr-code');
            qrImg.src = config.qrCode.url;
            // 二维码标题和副标题已隐藏
            // document.querySelector('.qr-title').textContent = config.qrCode.title;
            // document.querySelector('.qr-subtitle').textContent = config.qrCode.subtitle;
        }

        // 更新Gile图片信息
        if (config.gileImage) {
            const gileImg = document.getElementById('gile-image');
            if (gileImg) {
                gileImg.src = config.gileImage.url;
            }
            const gileDesc = document.getElementById('gile-description');
            if (gileDesc) {
                gileDesc.textContent = config.gileImage.description;
            }
        }


    } catch (error) {
        console.error('加载配置失败:', error);
        // 使用默认内容，不显示错误给用户
    }
}

// 页面加载时执行
document.addEventListener('DOMContentLoaded', loadConfig);
