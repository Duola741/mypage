# 花间夫人 · 闺阁养生 H5 落地页

清雅国风活动落地页，用于抖音私域引流，支持后台编辑内容。

## 🌸 页面预览

- **风格**: 清雅国风，类似"花间夫人/闺阁养生"调性
- **配色**: 米白、墨绿、古铜金、淡粉
- **功能**: 活动展示、品牌故事、企业微信二维码

## 📁 项目结构

```
h5Page/
├── index.html          # 落地页主页
├── admin.html          # 后台管理页面
├── config.json         # 配置文件（存储页面内容和二维码路径）
├── css/
│   ├── style.css       # 落地页样式
│   └── admin.css       # 后台样式
├── js/
│   ├── main.js         # 落地页脚本
│   └── admin.js        # 后台脚本
└── assets/
    └── qr-code.png     # 企业微信二维码（需上传）
```

## 🚀 快速部署

### 方法一：使用 GitHub Pages（推荐）

#### 1. 创建 GitHub 仓库

1. 访问 [GitHub](https://github.com) 并登录
2. 点击右上角 `+` → `New repository`
3. 仓库名称填写：`h5-page`（或你喜欢的名称）
4. 选择 `Public` 公开仓库
5. 点击 `Create repository`

#### 2. 上传项目文件

1. 在新创建的仓库页面，点击 `uploading an existing file`
2. 将以下文件拖入上传区域：
   - `index.html`
   - `admin.html`
   - `config.json`
   - `css/` 文件夹（包含所有 CSS 文件）
   - `js/` 文件夹（包含所有 JS 文件）
   - `assets/` 文件夹（上传你的二维码图片，命名为 `qr-code.png`）

3. 填写提交信息（可选）
4. 点击 `Commit changes`

#### 3. 启用 GitHub Pages

1. 进入仓库的 `Settings` 标签
2. 左侧菜单找到 `Pages`
3. 在 `Build and deployment` 部分：
   - `Source` 选择 `Deploy from a branch`
   - `Branch` 选择 `main` 分支，文件夹选择 `/ (root)`
4. 点击 `Save`

4. 等待约 1-2 分钟，页面会自动更新

#### 4. 获取访问链接

页面成功部署后，会在 Pages 设置页面显示链接，格式如：

```
https://your-username.github.io/h5-page/
```

#### 5. 生成短链

使用以下任意短链服务生成短链接：

- **[Bitly](https://bitly.com/)** - 免费短链
- **[新浪短链](http://sina.lt/)** - 国内短链
- **[百度短链](https://dwz.cn/)** - 百度短链

将 GitHub Pages 长链接输入，生成短链后即可用于群公告。

---

### 方法二：使用 Vercel

1. 访问 [Vercel](https://vercel.com) 并登录
2. 点击 `Add New` → `Project`
3. 导入你的 GitHub 仓库
4. 点击 `Deploy`
5. 部署完成后获得链接

---

## 🎨 后台管理

### 更新页面内容

1. 访问后台管理页面：`https://your-username.github.io/h5-page/admin.html`
2. 在页面上编辑各项内容：
   - 品牌信息
   - 活动横幅
   - 活动列表
   - 品牌故事
   - 二维码设置
   - 底部信息
3. 点击"导出配置文件"下载新的 `config.json`
4. 在 GitHub 仓库中替换旧的 `config.json` 文件
5. 等待 1-2 分钟自动更新

### 更换二维码

1. 准备新的企业微信二维码图片（建议 400x400 像素，PNG 或 JPG 格式）
2. 将图片重命名为 `qr-code.png`
3. 在 GitHub 仓库的 `assets` 文件夹中：
   - 点击 `Add file` → `Upload files`
   - 上传新的 `qr-code.png`
   - 勾选 "Commit directly to the main branch"
   - 点击 `Commit changes`
4. 等待 1-2 分钟自动更新

---

## ⚙️ 配置文件说明

`config.json` 文件结构：

```json
{
  "brand": {
    "title": "花间夫人",
    "subtitle": "闺阁养生 · 雅致生活"
  },
  "banner": {
    "title": "春季养生好礼",
    "subtitle": "扫码加微信，领取专属福利"
  },
  "activities": [
    {
      "icon": "🌸",
      "title": "新客专享",
      "description": "首次体验养生SPA，立减88元"
    }
  ],
  "story": {
    "title": "花间夫人 · 闺阁养生",
    "text": "品牌介绍内容..."
  },
  "qrCode": {
    "url": "assets/qr-code.png",
    "title": "扫码加微信",
    "subtitle": "领取专属福利"
  },
  "footer": {
    "copyright": "© 2024 花间夫人 · 闺阁养生"
  }
}
```

---

## 📱 移动端适配

页面已针对移动端优化，支持：
- 响应式布局（自动适配各种屏幕尺寸）
- 触摸友好的交互
- 长按识别二维码

---

## 🔄 内容更新建议

建议定期更新：
- 活动信息（如季节性活动）
- 优惠内容（如节假日促销）
- 二维码（如有更换企业微信号）

---

## ❓ 常见问题

### Q: 页面更新后多久生效？
A: GitHub Pages 通常在 1-2 分钟内自动更新。

### Q: 如何修改页面样式？
A: 编辑 `css/style.css` 文件，然后提交到 GitHub。

### Q: 二维码不显示怎么办？
A: 检查图片是否正确命名为 `qr-code.png` 并放在 `assets` 文件夹中。

### Q: 链接会失效吗？
A: GitHub Pages 提供免费永久托管，只要仓库不删除，链接永久有效。

---

## 📄 许可证

MIT License - 可自由使用和修改

---

## 🎯 使用场景

适合用于：
- 抖音/快手私域引流
- 小红书种草转化
- 微信群活动推广
- 朋友圈落地页

如有问题，欢迎反馈！
