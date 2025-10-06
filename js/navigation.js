// 导航功能模块 - 处理页面导航和路由

// 导航管理器
const Navigation = {
    // 历史记录
    history: ['home'],
    currentIndex: 0,
    
    // 导航到指定区域
    navigateTo(sectionId, addToHistory = true) {
        if (!sectionId || sectionId === App.currentSection) return;
        
        const section = document.getElementById(sectionId);
        if (!section) {
            console.warn(`区域 ${sectionId} 不存在`);
            return;
        }
        
        // 隐藏当前区域
        const currentSection = document.getElementById(App.currentSection);
        if (currentSection) {
            currentSection.classList.remove('active');
            Animation.fadeOut(currentSection, 200);
        }
        
        // 显示目标区域
        setTimeout(() => {
            section.classList.add('active');
            Animation.fadeIn(section, 300);
            
            // 更新导航状态
            this.updateActiveNavButton(sectionId);
            
            // 添加到历史记录
            if (addToHistory) {
                this.addToHistory(sectionId);
            }
            
            // 更新当前区域
            const previousSection = App.currentSection;
            App.currentSection = sectionId;
            
            // 触发导航事件
            EventManager.emit('navigationChanged', {
                from: previousSection,
                to: sectionId
            });
            
            // 滚动到顶部
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // 播放导航音效
            if (App.settings.soundEnabled) {
                this.playNavigationSound();
            }
            
        }, 200);
    },
    
    // 添加到历史记录
    addToHistory(sectionId) {
        // 如果当前不在历史记录的末尾，删除后面的记录
        if (this.currentIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.currentIndex + 1);
        }
        
        // 添加新记录
        this.history.push(sectionId);
        this.currentIndex = this.history.length - 1;
        
        // 限制历史记录长度
        if (this.history.length > 10) {
            this.history.shift();
            this.currentIndex--;
        }
    },
    
    // 后退
    goBack() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            const targetSection = this.history[this.currentIndex];
            this.navigateTo(targetSection, false);
            
            Utils.showNotification('已返回上一页', 'info', 1500);
        } else {
            Utils.showNotification('已经是第一页了', 'warning', 1500);
        }
    },
    
    // 前进
    goForward() {
        if (this.currentIndex < this.history.length - 1) {
            this.currentIndex++;
            const targetSection = this.history[this.currentIndex];
            this.navigateTo(targetSection, false);
            
            Utils.showNotification('已前进到下一页', 'info', 1500);
        } else {
            Utils.showNotification('已经是最后一页了', 'warning', 1500);
        }
    },
    
    // 更新活跃导航按钮
    updateActiveNavButton(sectionId) {
        document.querySelectorAll('.nav-btn').forEach(btn => {
            if (btn.dataset.section === sectionId) {
                btn.classList.add('active');
                Animation.pulse(btn);
            } else {
                btn.classList.remove('active');
            }
        });
    },
    
    // 播放导航音效
    playNavigationSound() {
        // 这里会在音效模块中实现
        if (window.SoundEffects && typeof window.SoundEffects.play === 'function') {
            window.SoundEffects.play('navigate');
        }
    },
    
    // 获取区域标题
    getSectionTitle(sectionId) {
        const titles = {
            'home': '首页',
            'color-tools': '颜色工具',
            'drawing': '绘画工具',
            'games': '小游戏',
            'generators': '随机生成器',
            'calculator': '趣味计算器'
        };
        return titles[sectionId] || sectionId;
    },
    
    // 更新页面标题
    updatePageTitle(sectionId) {
        const baseTitle = '趣味互动工具合集';
        const sectionTitle = this.getSectionTitle(sectionId);
        
        if (sectionId === 'home') {
            document.title = baseTitle;
        } else {
            document.title = `${sectionTitle} - ${baseTitle}`;
        }
    }
};

// 面包屑导航
const Breadcrumb = {
    container: null,
    
    // 初始化面包屑
    init() {
        this.container = document.createElement('div');
        this.container.className = 'breadcrumb';
        this.container.innerHTML = `
            <div class="breadcrumb-container">
                <div class="breadcrumb-items"></div>
            </div>
        `;
        
        // 插入到导航栏下方
        const nav = document.querySelector('.main-nav');
        if (nav) {
            nav.parentNode.insertBefore(this.container, nav.nextSibling);
        }
        
        // 监听导航变化
        EventManager.on('navigationChanged', (data) => {
            this.update(data.to);
        });
        
        // 初始更新
        this.update(App.currentSection);
    },
    
    // 更新面包屑
    update(currentSection) {
        if (!this.container) return;
        
        const items = this.container.querySelector('.breadcrumb-items');
        if (!items) return;
        
        // 构建面包屑路径
        const path = this.buildPath(currentSection);
        
        // 生成HTML
        const html = path.map((item, index) => {
            const isLast = index === path.length - 1;
            return `
                <span class="breadcrumb-item ${isLast ? 'active' : ''}" 
                      ${!isLast ? `data-section="${item.id}"` : ''}>
                    ${item.title}
                </span>
            `;
        }).join('<span class="breadcrumb-separator">></span>');
        
        items.innerHTML = html;
        
        // 添加点击事件
        items.querySelectorAll('.breadcrumb-item[data-section]').forEach(item => {
            item.addEventListener('click', () => {
                const sectionId = item.dataset.section;
                Navigation.navigateTo(sectionId);
            });
        });
    },
    
    // 构建路径
    buildPath(currentSection) {
        const path = [{ id: 'home', title: '首页' }];
        
        if (currentSection !== 'home') {
            path.push({
                id: currentSection,
                title: Navigation.getSectionTitle(currentSection)
            });
        }
        
        return path;
    }
};

// 快捷导航菜单
const QuickNav = {
    menu: null,
    isOpen: false,
    
    // 初始化快捷导航
    init() {
        this.createMenu();
        this.bindEvents();
    },
    
    // 创建菜单
    createMenu() {
        this.menu = document.createElement('div');
        this.menu.className = 'quick-nav-menu';
        this.menu.innerHTML = `
            <div class="quick-nav-backdrop"></div>
            <div class="quick-nav-content">
                <div class="quick-nav-header">
                    <h3>快捷导航</h3>
                    <button class="quick-nav-close">×</button>
                </div>
                <div class="quick-nav-items">
                    <div class="quick-nav-item" data-section="home">
                        <div class="quick-nav-icon">🏠</div>
                        <div class="quick-nav-text">首页</div>
                        <div class="quick-nav-key">1</div>
                    </div>
                    <div class="quick-nav-item" data-section="color-tools">
                        <div class="quick-nav-icon">🎨</div>
                        <div class="quick-nav-text">颜色工具</div>
                        <div class="quick-nav-key">2</div>
                    </div>
                    <div class="quick-nav-item" data-section="drawing">
                        <div class="quick-nav-icon">✏️</div>
                        <div class="quick-nav-text">绘画工具</div>
                        <div class="quick-nav-key">3</div>
                    </div>
                    <div class="quick-nav-item" data-section="games">
                        <div class="quick-nav-icon">🎮</div>
                        <div class="quick-nav-text">小游戏</div>
                        <div class="quick-nav-key">4</div>
                    </div>
                    <div class="quick-nav-item" data-section="generators">
                        <div class="quick-nav-icon">🎲</div>
                        <div class="quick-nav-text">随机生成器</div>
                        <div class="quick-nav-key">5</div>
                    </div>
                    <div class="quick-nav-item" data-section="calculator">
                        <div class="quick-nav-icon">🧮</div>
                        <div class="quick-nav-text">趣味计算器</div>
                        <div class="quick-nav-key">6</div>
                    </div>
                </div>
                <div class="quick-nav-footer">
                    <small>使用数字键 1-6 快速导航</small>
                </div>
            </div>
        `;
        
        document.body.appendChild(this.menu);
    },
    
    // 绑定事件
    bindEvents() {
        // 菜单项点击
        this.menu.querySelectorAll('.quick-nav-item').forEach(item => {
            item.addEventListener('click', () => {
                const sectionId = item.dataset.section;
                Navigation.navigateTo(sectionId);
                this.close();
            });
        });
        
        // 关闭按钮
        const closeBtn = this.menu.querySelector('.quick-nav-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.close());
        }
        
        // 背景点击关闭
        const backdrop = this.menu.querySelector('.quick-nav-backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', () => this.close());
        }
        
        // ESC键关闭
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
    },
    
    // 打开菜单
    open() {
        if (this.isOpen) return;
        
        this.menu.classList.add('active');
        this.isOpen = true;
        
        // 更新当前活跃项
        this.updateActiveItem();
        
        // 播放音效
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('menu_open');
        }
    },
    
    // 关闭菜单
    close() {
        if (!this.isOpen) return;
        
        this.menu.classList.remove('active');
        this.isOpen = false;
        
        // 播放音效
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('menu_close');
        }
    },
    
    // 更新活跃项
    updateActiveItem() {
        this.menu.querySelectorAll('.quick-nav-item').forEach(item => {
            if (item.dataset.section === App.currentSection) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }
};

// 导航手势支持
const NavigationGestures = {
    startX: 0,
    startY: 0,
    threshold: 50,
    
    // 初始化手势
    init() {
        if (!Utils.isTouchDevice()) return;
        
        document.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: true });
        document.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: true });
    },
    
    // 触摸开始
    handleTouchStart(e) {
        const touch = e.touches[0];
        this.startX = touch.clientX;
        this.startY = touch.clientY;
    },
    
    // 触摸结束
    handleTouchEnd(e) {
        if (!this.startX || !this.startY) return;
        
        const touch = e.changedTouches[0];
        const deltaX = touch.clientX - this.startX;
        const deltaY = touch.clientY - this.startY;
        
        // 重置起始位置
        this.startX = 0;
        this.startY = 0;
        
        // 判断手势方向
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > this.threshold) {
            if (deltaX > 0) {
                // 右滑 - 后退
                Navigation.goBack();
            } else {
                // 左滑 - 前进
                Navigation.goForward();
            }
        }
    }
};

// 键盘导航
const KeyboardNavigation = {
    shortcuts: {
        'ArrowLeft': () => Navigation.goBack(),
        'ArrowRight': () => Navigation.goForward(),
        'Backspace': () => Navigation.goBack(),
        'KeyM': () => QuickNav.isOpen ? QuickNav.close() : QuickNav.open(),
        'KeyH': () => Navigation.navigateTo('home'),
        'Escape': () => {
            if (QuickNav.isOpen) {
                QuickNav.close();
            }
        }
    },
    
    // 初始化键盘导航
    init() {
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
    },
    
    // 处理按键
    handleKeyDown(e) {
        // 如果正在输入，忽略快捷键
        const activeElement = document.activeElement;
        if (activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeElement.tagName)) {
            return;
        }
        
        // 检查修饰键
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        
        const shortcut = this.shortcuts[e.code];
        if (shortcut) {
            e.preventDefault();
            shortcut();
        }
    }
};

// 导航分析
const NavigationAnalytics = {
    visits: new Map(),
    timeSpent: new Map(),
    startTime: Date.now(),
    
    // 记录访问
    recordVisit(sectionId) {
        const count = this.visits.get(sectionId) || 0;
        this.visits.set(sectionId, count + 1);
        
        // 记录开始时间
        this.startTime = Date.now();
    },
    
    // 记录停留时间
    recordTimeSpent(sectionId, duration) {
        const totalTime = this.timeSpent.get(sectionId) || 0;
        this.timeSpent.set(sectionId, totalTime + duration);
    },
    
    // 获取统计数据
    getStats() {
        return {
            visits: Object.fromEntries(this.visits),
            timeSpent: Object.fromEntries(this.timeSpent),
            totalSections: this.visits.size,
            mostVisited: this.getMostVisited(),
            longestStay: this.getLongestStay()
        };
    },
    
    // 获取最常访问的区域
    getMostVisited() {
        let maxVisits = 0;
        let mostVisited = null;
        
        for (const [section, visits] of this.visits) {
            if (visits > maxVisits) {
                maxVisits = visits;
                mostVisited = section;
            }
        }
        
        return { section: mostVisited, visits: maxVisits };
    },
    
    // 获取停留时间最长的区域
    getLongestStay() {
        let maxTime = 0;
        let longestStay = null;
        
        for (const [section, time] of this.timeSpent) {
            if (time > maxTime) {
                maxTime = time;
                longestStay = section;
            }
        }
        
        return { section: longestStay, time: maxTime };
    }
};

// 初始化导航功能
function initializeNavigation() {
    // 监听导航变化事件
    EventManager.on('navigationChanged', (data) => {
        Navigation.updatePageTitle(data.to);
        NavigationAnalytics.recordVisit(data.to);
        
        // 记录前一个区域的停留时间
        if (data.from && NavigationAnalytics.startTime) {
            const duration = Date.now() - NavigationAnalytics.startTime;
            NavigationAnalytics.recordTimeSpent(data.from, duration);
        }
    });
    
    // 初始化各个组件
    Breadcrumb.init();
    QuickNav.init();
    NavigationGestures.init();
    KeyboardNavigation.init();
    
    // 添加导航相关的CSS
    addNavigationStyles();
}

// 添加导航样式
function addNavigationStyles() {
    const style = document.createElement('style');
    style.textContent = `
        /* 面包屑样式 */
        .breadcrumb {
            background: rgba(26, 26, 46, 0.95);
            backdrop-filter: blur(20px);
            border-bottom: 1px solid var(--border-color);
            padding: var(--spacing-sm) 0;
            position: fixed;
            top: 80px;
            left: 0;
            right: 0;
            z-index: 999;
        }
        
        .breadcrumb-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 var(--spacing-md);
        }
        
        .breadcrumb-items {
            display: flex;
            align-items: center;
            gap: var(--spacing-xs);
            font-size: var(--font-sm);
        }
        
        .breadcrumb-item {
            color: var(--text-secondary);
            cursor: pointer;
            transition: color 0.3s ease;
        }
        
        .breadcrumb-item:hover {
            color: var(--text-primary);
        }
        
        .breadcrumb-item.active {
            color: var(--primary-color);
            cursor: default;
        }
        
        .breadcrumb-separator {
            color: var(--text-muted);
            margin: 0 var(--spacing-xs);
        }
        
        /* 快捷导航样式 */
        .quick-nav-menu {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 2000;
            opacity: 0;
            visibility: hidden;
            transition: all 0.3s ease;
        }
        
        .quick-nav-menu.active {
            opacity: 1;
            visibility: visible;
        }
        
        .quick-nav-backdrop {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
        }
        
        .quick-nav-content {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: var(--bg-card);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-xl);
            padding: var(--spacing-xl);
            backdrop-filter: blur(20px);
            max-width: 400px;
            width: 90%;
        }
        
        .quick-nav-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: var(--spacing-lg);
            padding-bottom: var(--spacing-md);
            border-bottom: 1px solid var(--border-color);
        }
        
        .quick-nav-header h3 {
            margin: 0;
            color: var(--text-primary);
        }
        
        .quick-nav-close {
            background: transparent;
            border: none;
            font-size: var(--font-xl);
            color: var(--text-secondary);
            cursor: pointer;
            padding: var(--spacing-xs);
            border-radius: var(--radius-md);
        }
        
        .quick-nav-close:hover {
            background: var(--bg-secondary);
            color: var(--text-primary);
        }
        
        .quick-nav-items {
            display: grid;
            gap: var(--spacing-sm);
        }
        
        .quick-nav-item {
            display: flex;
            align-items: center;
            gap: var(--spacing-md);
            padding: var(--spacing-md);
            background: var(--bg-secondary);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-md);
            cursor: pointer;
            transition: all 0.3s ease;
        }
        
        .quick-nav-item:hover {
            background: var(--bg-card);
            border-color: var(--primary-color);
            transform: translateX(5px);
        }
        
        .quick-nav-item.active {
            background: var(--primary-color);
            color: white;
        }
        
        .quick-nav-icon {
            font-size: var(--font-xl);
        }
        
        .quick-nav-text {
            flex: 1;
            font-weight: 500;
        }
        
        .quick-nav-key {
            background: var(--bg-primary);
            color: var(--text-secondary);
            padding: var(--spacing-xs);
            border-radius: var(--radius-sm);
            font-size: var(--font-xs);
            font-weight: 600;
            min-width: 20px;
            text-align: center;
        }
        
        .quick-nav-footer {
            margin-top: var(--spacing-lg);
            padding-top: var(--spacing-md);
            border-top: 1px solid var(--border-color);
            text-align: center;
            color: var(--text-muted);
        }
        
        /* 响应式调整 */
        @media (max-width: 768px) {
            .breadcrumb {
                top: 120px;
            }
            
            .quick-nav-content {
                width: 95%;
                padding: var(--spacing-lg);
            }
        }
    `;
    
    document.head.appendChild(style);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initializeNavigation, 100);
});

// 导出导航对象
window.Navigation = Navigation;
window.QuickNav = QuickNav;
