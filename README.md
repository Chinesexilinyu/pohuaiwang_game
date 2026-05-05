# 🎮 无敌破坏王 - 像素风宿舍解压小游戏(完全基于vibe coding)

## 📋 项目介绍
一款基于像素风格的宿舍解压小游戏，用户可以通过点击破坏宿舍内的各种物品来释放压力，支持一键修复功能，还有多种趣味互动特效。

## ✨ 功能特性
### 核心功能
- 🎯 **HP系统**: 每个物品有不同的生命值，需要多次点击才能完全破坏
- 💥 **高级破坏特效**: 爆炸、破碎、粒子消散等多种视觉效果
- 🔗 **连击系统**: 连续点击获得连击加成，提升解压体验
- 📊 **实时统计**: 显示破坏数、连击数、解压值等数据
- 🔧 **一键修复**: 瞬间恢复所有物品，配有专属特效


### 技术特性
- 🎨 **纯像素风格**: 使用Press Start 2P像素字体，经典像素边框和动画
- 📱 **完全响应式**: 完美适配PC、平板、手机等各种设备
- ⚡ **性能优化**: 粒子对象池技术，避免频繁DOM操作导致卡顿
- 🔌 **后端支持**: Flask后端服务，支持动态配置和资源管理


## 🛠️ 技术架构
### 前端技术栈
- **HTML5**: 页面结构
- **CSS3**: 像素风格样式、CSS动画
- **Vanilla JavaScript (ES6+)**: 游戏逻辑、特效系统
  - 面向对象设计，Game类封装所有逻辑
  - 粒子对象池优化性能
  - 事件委托减少内存占用

### 后端技术栈
- **Python 3.8+**: 后端语言
- **Flask**: Web框架
- **Flask-CORS**: 跨域支持
- **JSON**: 配置文件存储

### 架构设计
```
┌─────────────────┐    HTTP API    ┌─────────────────┐
│   前端页面      │ ◄─────────────► │  Flask后端服务  │
│ (HTML/CSS/JS)   │                │                 │
└─────────────────┘                └─────────────────┘
         │                                   │
         ▼                                   ▼
┌─────────────────┐                ┌─────────────────┐
│  粒子特效系统   │                │  资源管理器      │
│  游戏逻辑模块   │                │  配置存储系统    │
│  响应式适配层   │                │  API接口层       │
└─────────────────┘                └─────────────────┘
```

## 🚀 快速开始
### 方式一：直接打开前端页面
直接双击`index.html`即可在浏览器中运行游戏，无需安装任何依赖。

### 方式二：启动后端服务
1. 安装依赖：
```bash
pip install -r requirements.txt
```

2. 启动后端：
```bash
python backend.py
```

3. 访问游戏：
打开浏览器访问 `http://localhost:5000`

## 📚 API接口文档
### 配置管理
- `GET /api/config` 获取完整游戏配置
- `PUT /api/config` 更新游戏配置
- `GET /api/effects/config` 获取特效配置
- `PUT /api/effects/config` 更新特效配置
- `GET /api/performance/config` 获取性能配置
- `PUT /api/performance/config` 更新性能配置

### 资源管理
- `GET /api/resources` 获取所有游戏资源
- `POST /api/resources/scan` 重新扫描资源文件
- `GET /api/items` 获取所有物品配置
- `GET /api/items/{item_id}/special` 获取物品特殊内容

### 系统接口
- `GET /api/health` 健康检查

## ⚙️ 配置说明
游戏配置存储在`game_config.json`中，可动态修改：
```json
{
  "items": [{"id": "desk", "hp": 3, "name": "书桌", "emoji": "🪑"}],
  "effects": {
    "particleCount": 50,
    "explosionParticleCount": 8,
    "comboTimeout": 2000
  },
  "performance": {
    "maxActiveParticles": 30,
    "animationFrameLimit": 60
  }
}
```

## 📱 响应式适配
- **桌面端 (>768px)**: 4列网格布局，完整像素效果
- **平板端 (≤768px)**: 2列网格布局，适配触摸操作
- **手机端 (≤480px)**: 紧凑2列布局，优化小屏幕显示

## 🔧 性能优化
1. **粒子对象池**: 预先创建粒子元素，复用DOM节点，减少创建销毁开销
2. **CSS硬件加速**: 动画使用transform和opacity，触发GPU加速
3. **事件委托**: 统一事件监听，减少内存占用
4. **防抖节流**: 连击、音效等操作做防抖处理
5. **懒加载**: 音效资源按需加载，减少初始加载时间

## 🎮 游戏玩法
1. 点击任意物品进行破坏，每次点击减少1点HP
2. HP耗尽时物品会爆炸并消失
3. 连续点击获得连击加成
4. 点击顶部"🔧 一键修复"按钮恢复所有物品
5. 特殊物品会显示趣味内容

## 📂 项目结构
```
.
├── index.html          # 游戏主页面
├── style.css           # 像素风格样式
├── script.js           # 游戏逻辑和特效
├── backend.py          # Flask后端服务
├── requirements.txt    # Python依赖
├── game_config.json    # 游戏配置文件
└── README.md           # 项目文档
```

## 🤝 维护指南
### 添加新物品
1. 在`index.html`中添加物品DOM结构
2. 在`game_config.json`的items数组中添加配置
3. 在`style.css`中添加对应样式（可选）

### 添加新特效
1. 在`script.js`的Game类中添加特效方法
2. 在`style.css`中添加对应CSS动画
3. 在配置文件中添加特效参数

### 性能调优
- 降低`particleCount`减少粒子数量
- 调低`animationFrameLimit`限制帧率
- 减少`explosionParticleCount`降低爆炸特效复杂度


