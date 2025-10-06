// 主题模块 - 主题切换和自定义功能

// 主题管理器
const ThemeManager = {
    currentTheme: 'dark',
    customThemes: new Map(),
    themeHistory: [],
    
    // 预定义主题
    predefinedThemes: {
        dark: {
            name: '深色主题',
            primary: '#667eea',
            secondary: '#764ba2',
            accent: '#f093fb',
            success: '#4ecdc4',
            warning: '#ffe066',
            error: '#ff6b6b',
            bgPrimary: '#1a1a2e',
            bgSecondary: '#16213e',
            bgCard: 'rgba(255, 255, 255, 0.1)',
            textPrimary: '#ffffff',
            textSecondary: '#b8c5d1',
            textMuted: '#8892b0',
            borderColor: 'rgba(255, 255, 255, 0.1)'
        },
        light: {
            name: '浅色主题',
            primary: '#667eea',
            secondary: '#764ba2',
            accent: '#f093fb',
            success: '#4ecdc4',
            warning: '#ffe066',
            error: '#ff6b6b',
            bgPrimary: '#f8fafc',
            bgSecondary: '#ffffff',
            bgCard: 'rgba(255, 255, 255, 0.9)',
            textPrimary: '#1a202c',
            textSecondary: '#4a5568',
            textMuted: '#718096',
            borderColor: 'rgba(0, 0, 0, 0.1)'
        },
        ocean: {
            name: '海洋主题',
            primary: '#0077be',
            secondary: '#0066cc',
            accent: '#00bcd4',
            success: '#4caf50',
            warning: '#ff9800',
            error: '#f44336',
            bgPrimary: '#001122',
            bgSecondary: '#002244',
            bgCard: 'rgba(0, 119, 190, 0.1)',
            textPrimary: '#e1f5fe',
            textSecondary: '#b3e5fc',
            textMuted: '#81d4fa',
            borderColor: 'rgba(0, 119, 190, 0.2)'
        },
        sunset: {
            name: '日落主题',
            primary: '#ff6b35',
            secondary: '#f7931e',
            accent: '#ffb74d',
            success: '#66bb6a',
            warning: '#ffa726',
            error: '#ef5350',
            bgPrimary: '#2d1b20',
            bgSecondary: '#3d2b30',
            bgCard: 'rgba(255, 107, 53, 0.1)',
            textPrimary: '#fff3e0',
            textSecondary: '#ffcc02',
            textMuted: '#ffab40',
            borderColor: 'rgba(255, 107, 53, 0.2)'
        },
        forest: {
            name: '森林主题',
            primary: '#2e7d32',
            secondary: '#388e3c',
            accent: '#4caf50',
            success: '#66bb6a',
            warning: '#ff9800',
            error: '#f44336',
            bgPrimary: '#1b2a1b',
            bgSecondary: '#2c432c',
            bgCard: 'rgba(46, 125, 50, 0.1)',
            textPrimary: '#e8f5e8',
            textSecondary: '#c8e6c9',
            textMuted: '#a5d6a7',
            borderColor: 'rgba(46, 125, 50, 0.2)'
        },
        purple: {
            name: '紫色主题',
            primary: '#9c27b0',
            secondary: '#8e24aa',
            accent: '#e91e63',
            success: '#4caf50',
            warning: '#ff9800',
            error: '#f44336',
            bgPrimary: '#2a1a2a',
            bgSecondary: '#3a2a3a',
            bgCard: 'rgba(156, 39, 176, 0.1)',
            textPrimary: '#f3e5f5',
            textSecondary: '#ce93d8',
            textMuted: '#ba68c8',
            borderColor: 'rgba(156, 39, 176, 0.2)'
        }
    },
    
    // 初始化主题管理器
    init() {
        this.loadThemeSettings();
        this.bindEvents();
        this.createThemeSelector();
        this.detectSystemTheme();
    },
    
    // 绑定事件
    bindEvents() {
        // 监听系统主题变化
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.addListener(this.handleSystemThemeChange.bind(this));
        }
        
        // 监听主题变化事件
        EventManager.on('themeChanged', (theme) => {
            this.addToHistory(theme);
        });
    },
    
    // 检测系统主题
    detectSystemTheme() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            this.systemTheme = 'dark';
        } else {
            this.systemTheme = 'light';
        }
    },
    
    // 处理系统主题变化
    handleSystemThemeChange(e) {
        this.systemTheme = e.matches ? 'dark' : 'light';
        
        // 如果用户设置为跟随系统
        if (App.settings.themeMode === 'system') {
            this.applyTheme(this.systemTheme);
        }
    },
    
    // 应用主题
    applyTheme(themeName) {
        const theme = this.predefinedThemes[themeName] || this.customThemes.get(themeName);
        if (!theme) {
            console.warn(`主题 ${themeName} 不存在`);
            return;
        }
        
        this.currentTheme = themeName;
        
        // 设置CSS变量
        const root = document.documentElement;
        root.style.setProperty('--primary-color', theme.primary);
        root.style.setProperty('--secondary-color', theme.secondary);
        root.style.setProperty('--accent-color', theme.accent);
        root.style.setProperty('--success-color', theme.success);
        root.style.setProperty('--warning-color', theme.warning);
        root.style.setProperty('--error-color', theme.error);
        root.style.setProperty('--bg-primary', theme.bgPrimary);
        root.style.setProperty('--bg-secondary', theme.bgSecondary);
        root.style.setProperty('--bg-card', theme.bgCard);
        root.style.setProperty('--text-primary', theme.textPrimary);
        root.style.setProperty('--text-secondary', theme.textSecondary);
        root.style.setProperty('--text-muted', theme.textMuted);
        root.style.setProperty('--border-color', theme.borderColor);
        
        // 设置data-theme属性
        root.setAttribute('data-theme', this.getThemeType(theme));
        
        // 更新应用设置
        App.settings.theme = themeName;
        this.saveThemeSettings();
        
        // 触发主题变化事件
        EventManager.emit('themeChanged', themeName);
        
        // 更新主题选择器
        this.updateThemeSelector();
        
        // 播放音效
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('success');
        }
        
        Utils.showNotification(`已切换到${theme.name}`, 'success');
    },
    
    // 获取主题类型（dark/light）
    getThemeType(theme) {
        // 根据背景色的亮度判断主题类型
        const bgColor = theme.bgPrimary;
        if (bgColor.includes('rgb')) {
            // 解析RGB值
            const rgb = bgColor.match(/\d+/g);
            if (rgb && rgb.length >= 3) {
                const brightness = (parseInt(rgb[0]) * 299 + parseInt(rgb[1]) * 587 + parseInt(rgb[2]) * 114) / 1000;
                return brightness > 128 ? 'light' : 'dark';
            }
        } else if (bgColor.includes('#')) {
            // 解析十六进制值
            const hex = bgColor.replace('#', '');
            const r = parseInt(hex.substr(0, 2), 16);
            const g = parseInt(hex.substr(2, 2), 16);
            const b = parseInt(hex.substr(4, 2), 16);
            const brightness = (r * 299 + g * 587 + b * 114) / 1000;
            return brightness > 128 ? 'light' : 'dark';
        }
        
        // 默认根据颜色名称判断
        return theme.bgPrimary.includes('f') || theme.bgPrimary.includes('white') ? 'light' : 'dark';
    },
    
    // 创建自定义主题
    createCustomTheme(name, colors) {
        const theme = {
            name: name,
            ...colors,
            custom: true,
            created: Date.now()
        };
        
        this.customThemes.set(name, theme);
        this.saveCustomThemes();
        
        Utils.showNotification(`自定义主题 "${name}" 已创建`, 'success');
        this.updateThemeSelector();
    },
    
    // 删除自定义主题
    deleteCustomTheme(name) {
        if (this.customThemes.has(name)) {
            this.customThemes.delete(name);
            this.saveCustomThemes();
            
            if (this.currentTheme === name) {
                this.applyTheme('dark');
            }
            
            Utils.showNotification(`自定义主题 "${name}" 已删除`, 'info');
            this.updateThemeSelector();
        }
    },
    
    // 创建主题选择器
    createThemeSelector() {
        const selector = document.createElement('div');
        selector.className = 'theme-selector';
        selector.innerHTML = `
            <div class="theme-selector-trigger">
                <button id="theme-selector-btn" class="theme-btn" title="选择主题">
                    🎨
                </button>
            </div>
            <div class="theme-selector-panel">
                <div class="theme-selector-header">
                    <h4>选择主题</h4>
                    <button class="theme-selector-close">×</button>
                </div>
                <div class="theme-selector-content">
                    <div class="theme-grid" id="theme-grid"></div>
                    <div class="theme-actions">
                        <button id="create-theme-btn" class="tool-btn secondary">创建自定义主题</button>
                        <button id="import-theme-btn" class="tool-btn secondary">导入主题</button>
                        <button id="export-theme-btn" class="tool-btn secondary">导出主题</button>
                    </div>
                </div>
            </div>
        `;
        
        // 插入到页面
        document.body.appendChild(selector);
        
        // 绑定事件
        this.bindSelectorEvents(selector);
        
        // 更新主题网格
        this.updateThemeSelector();
    },
    
    // 绑定选择器事件
    bindSelectorEvents(selector) {
        const trigger = selector.querySelector('#theme-selector-btn');
        const panel = selector.querySelector('.theme-selector-panel');
        const closeBtn = selector.querySelector('.theme-selector-close');
        
        // 切换面板显示
        trigger.addEventListener('click', () => {
            panel.classList.toggle('active');
        });
        
        // 关闭面板
        closeBtn.addEventListener('click', () => {
            panel.classList.remove('active');
        });
        
        // 点击外部关闭
        document.addEventListener('click', (e) => {
            if (!selector.contains(e.target)) {
                panel.classList.remove('active');
            }
        });
        
        // 创建自定义主题
        selector.querySelector('#create-theme-btn').addEventListener('click', () => {
            this.showThemeCreator();
        });
        
        // 导入主题
        selector.querySelector('#import-theme-btn').addEventListener('click', () => {
            this.importTheme();
        });
        
        // 导出主题
        selector.querySelector('#export-theme-btn').addEventListener('click', () => {
            this.exportTheme();
        });
    },
    
    // 更新主题选择器
    updateThemeSelector() {
        const grid = document.getElementById('theme-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        // 预定义主题
        Object.entries(this.predefinedThemes).forEach(([key, theme]) => {
            const item = this.createThemeItem(key, theme);
            grid.appendChild(item);
        });
        
        // 自定义主题
        this.customThemes.forEach((theme, key) => {
            const item = this.createThemeItem(key, theme);
            grid.appendChild(item);
        });
    },
    
    // 创建主题项
    createThemeItem(key, theme) {
        const item = document.createElement('div');
        item.className = `theme-item ${this.currentTheme === key ? 'active' : ''}`;
        item.innerHTML = `
            <div class="theme-preview" style="
                background: linear-gradient(135deg, ${theme.primary}, ${theme.secondary});
                border: 2px solid ${theme.borderColor};
            ">
                <div class="theme-colors">
                    <span style="background: ${theme.primary}"></span>
                    <span style="background: ${theme.secondary}"></span>
                    <span style="background: ${theme.accent}"></span>
                </div>
            </div>
            <div class="theme-name">${theme.name}</div>
            ${theme.custom ? '<button class="theme-delete" title="删除主题">×</button>' : ''}
        `;
        
        // 点击应用主题
        item.addEventListener('click', (e) => {
            if (!e.target.classList.contains('theme-delete')) {
                this.applyTheme(key);
            }
        });
        
        // 删除自定义主题
        if (theme.custom) {
            item.querySelector('.theme-delete').addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm(`确定要删除主题 "${theme.name}" 吗？`)) {
                    this.deleteCustomTheme(key);
                }
            });
        }
        
        return item;
    },
    
    // 显示主题创建器
    showThemeCreator() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">创建自定义主题</h3>
                    <button class="modal-close">×</button>
                </div>
                <div class="modal-body">
                    <div class="theme-creator">
                        <div class="form-group">
                            <label>主题名称:</label>
                            <input type="text" id="theme-name" placeholder="输入主题名称">
                        </div>
                        <div class="color-groups">
                            <div class="color-group">
                                <h4>主要颜色</h4>
                                <div class="color-inputs">
                                    <label>主色: <input type="color" id="primary-color" value="#667eea"></label>
                                    <label>辅色: <input type="color" id="secondary-color" value="#764ba2"></label>
                                    <label>强调: <input type="color" id="accent-color" value="#f093fb"></label>
                                </div>
                            </div>
                            <div class="color-group">
                                <h4>状态颜色</h4>
                                <div class="color-inputs">
                                    <label>成功: <input type="color" id="success-color" value="#4ecdc4"></label>
                                    <label>警告: <input type="color" id="warning-color" value="#ffe066"></label>
                                    <label>错误: <input type="color" id="error-color" value="#ff6b6b"></label>
                                </div>
                            </div>
                            <div class="color-group">
                                <h4>背景颜色</h4>
                                <div class="color-inputs">
                                    <label>主背景: <input type="color" id="bg-primary-color" value="#1a1a2e"></label>
                                    <label>次背景: <input type="color" id="bg-secondary-color" value="#16213e"></label>
                                </div>
                            </div>
                            <div class="color-group">
                                <h4>文字颜色</h4>
                                <div class="color-inputs">
                                    <label>主文字: <input type="color" id="text-primary-color" value="#ffffff"></label>
                                    <label>次文字: <input type="color" id="text-secondary-color" value="#b8c5d1"></label>
                                </div>
                            </div>
                        </div>
                        <div class="theme-preview-container">
                            <div class="theme-preview-demo" id="theme-preview-demo">
                                <div class="demo-card">
                                    <h4>预览效果</h4>
                                    <p>这是一个示例卡片</p>
                                    <button>示例按钮</button>
                                </div>
                            </div>
                        </div>
                        <div class="form-actions">
                            <button id="create-theme-confirm" class="tool-btn">创建主题</button>
                            <button id="create-theme-cancel" class="tool-btn secondary">取消</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('active'), 10);
        
        // 绑定事件
        this.bindThemeCreatorEvents(modal);
        
        // 初始预览
        this.updateThemePreview(modal);
    },
    
    // 绑定主题创建器事件
    bindThemeCreatorEvents(modal) {
        // 关闭按钮
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        });
        
        // 取消按钮
        modal.querySelector('#create-theme-cancel').addEventListener('click', () => {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        });
        
        // 确认创建
        modal.querySelector('#create-theme-confirm').addEventListener('click', () => {
            this.handleThemeCreation(modal);
        });
        
        // 颜色输入变化时更新预览
        modal.querySelectorAll('input[type="color"]').forEach(input => {
            input.addEventListener('input', () => {
                this.updateThemePreview(modal);
            });
        });
    },
    
    // 处理主题创建
    handleThemeCreation(modal) {
        const nameInput = modal.querySelector('#theme-name');
        const name = nameInput.value.trim();
        
        if (!name) {
            Utils.showNotification('请输入主题名称', 'warning');
            return;
        }
        
        if (this.predefinedThemes[name] || this.customThemes.has(name)) {
            Utils.showNotification('主题名称已存在', 'warning');
            return;
        }
        
        const colors = {
            primary: modal.querySelector('#primary-color').value,
            secondary: modal.querySelector('#secondary-color').value,
            accent: modal.querySelector('#accent-color').value,
            success: modal.querySelector('#success-color').value,
            warning: modal.querySelector('#warning-color').value,
            error: modal.querySelector('#error-color').value,
            bgPrimary: modal.querySelector('#bg-primary-color').value,
            bgSecondary: modal.querySelector('#bg-secondary-color').value,
            bgCard: `${modal.querySelector('#bg-primary-color').value}80`, // 添加透明度
            textPrimary: modal.querySelector('#text-primary-color').value,
            textSecondary: modal.querySelector('#text-secondary-color').value,
            textMuted: modal.querySelector('#text-secondary-color').value + '80',
            borderColor: `${modal.querySelector('#primary-color').value}33`
        };
        
        this.createCustomTheme(name, colors);
        
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    },
    
    // 更新主题预览
    updateThemePreview(modal) {
        const preview = modal.querySelector('#theme-preview-demo');
        if (!preview) return;
        
        const primary = modal.querySelector('#primary-color').value;
        const secondary = modal.querySelector('#secondary-color').value;
        const bgPrimary = modal.querySelector('#bg-primary-color').value;
        const bgSecondary = modal.querySelector('#bg-secondary-color').value;
        const textPrimary = modal.querySelector('#text-primary-color').value;
        
        preview.style.background = bgPrimary;
        preview.style.color = textPrimary;
        
        const card = preview.querySelector('.demo-card');
        card.style.background = bgSecondary;
        card.style.borderColor = primary;
        
        const button = preview.querySelector('button');
        button.style.background = `linear-gradient(135deg, ${primary}, ${secondary})`;
        button.style.color = '#ffffff';
    },
    
    // 导入主题
    importTheme() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const themeData = JSON.parse(e.target.result);
                    
                    if (this.validateThemeData(themeData)) {
                        const name = themeData.name || `导入主题_${Date.now()}`;
                        this.createCustomTheme(name, themeData);
                    } else {
                        Utils.showNotification('主题文件格式不正确', 'error');
                    }
                } catch (error) {
                    Utils.showNotification('主题文件解析失败', 'error');
                }
            };
            
            reader.readAsText(file);
        };
        
        input.click();
    },
    
    // 导出主题
    exportTheme() {
        const theme = this.predefinedThemes[this.currentTheme] || this.customThemes.get(this.currentTheme);
        if (!theme) return;
        
        const themeData = {
            ...theme,
            exportedAt: new Date().toISOString(),
            version: '1.0'
        };
        
        const blob = new Blob([JSON.stringify(themeData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `${theme.name.replace(/\s+/g, '_')}_theme.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        Utils.showNotification(`主题 "${theme.name}" 已导出`, 'success');
    },
    
    // 验证主题数据
    validateThemeData(data) {
        const requiredFields = ['primary', 'secondary', 'bgPrimary', 'textPrimary'];
        return requiredFields.every(field => data[field]);
    },
    
    // 添加到历史记录
    addToHistory(theme) {
        this.themeHistory.unshift({
            theme,
            timestamp: Date.now()
        });
        
        if (this.themeHistory.length > 10) {
            this.themeHistory.pop();
        }
        
        this.saveThemeSettings();
    },
    
    // 保存主题设置
    saveThemeSettings() {
        Storage.save('theme-settings', {
            currentTheme: this.currentTheme,
            themeHistory: this.themeHistory
        });
    },
    
    // 加载主题设置
    loadThemeSettings() {
        const settings = Storage.load('theme-settings', {});
        this.currentTheme = settings.currentTheme || 'dark';
        this.themeHistory = settings.themeHistory || [];
        
        this.loadCustomThemes();
        this.applyTheme(this.currentTheme);
    },
    
    // 保存自定义主题
    saveCustomThemes() {
        const themes = Object.fromEntries(this.customThemes);
        Storage.save('custom-themes', themes);
    },
    
    // 加载自定义主题
    loadCustomThemes() {
        const themes = Storage.load('custom-themes', {});
        this.customThemes = new Map(Object.entries(themes));
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        ThemeManager.init();
        
        // 添加主题选择器样式
        const style = document.createElement('style');
        style.textContent = `
            .theme-selector {
                position: fixed;
                top: var(--spacing-lg);
                right: calc(var(--spacing-lg) + 60px);
                z-index: 1400;
            }
            
            .theme-btn {
                width: 50px;
                height: 50px;
                background: var(--bg-card);
                border: 1px solid var(--border-color);
                border-radius: 50%;
                color: var(--text-primary);
                font-size: var(--font-xl);
                cursor: pointer;
                transition: all 0.3s ease;
                backdrop-filter: blur(20px);
            }
            
            .theme-btn:hover {
                transform: scale(1.1);
                box-shadow: var(--shadow-glow);
            }
            
            .theme-selector-panel {
                position: absolute;
                top: 60px;
                right: 0;
                width: 350px;
                background: var(--bg-card);
                border: 1px solid var(--border-color);
                border-radius: var(--radius-xl);
                backdrop-filter: blur(20px);
                opacity: 0;
                visibility: hidden;
                transform: translateY(-10px);
                transition: all 0.3s ease;
                box-shadow: var(--shadow-dark);
            }
            
            .theme-selector-panel.active {
                opacity: 1;
                visibility: visible;
                transform: translateY(0);
            }
            
            .theme-selector-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: var(--spacing-md);
                border-bottom: 1px solid var(--border-color);
            }
            
            .theme-selector-header h4 {
                margin: 0;
                color: var(--text-primary);
            }
            
            .theme-selector-close {
                background: transparent;
                border: none;
                font-size: var(--font-xl);
                color: var(--text-secondary);
                cursor: pointer;
                padding: var(--spacing-xs);
                border-radius: var(--radius-md);
            }
            
            .theme-selector-close:hover {
                background: var(--bg-secondary);
                color: var(--text-primary);
            }
            
            .theme-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: var(--spacing-sm);
                padding: var(--spacing-md);
            }
            
            .theme-item {
                position: relative;
                cursor: pointer;
                border-radius: var(--radius-md);
                overflow: hidden;
                transition: all 0.3s ease;
            }
            
            .theme-item:hover {
                transform: scale(1.05);
            }
            
            .theme-item.active {
                box-shadow: 0 0 0 2px var(--primary-color);
            }
            
            .theme-preview {
                height: 60px;
                border-radius: var(--radius-md);
                position: relative;
                overflow: hidden;
            }
            
            .theme-colors {
                position: absolute;
                bottom: 4px;
                right: 4px;
                display: flex;
                gap: 2px;
            }
            
            .theme-colors span {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                border: 1px solid rgba(255, 255, 255, 0.3);
            }
            
            .theme-name {
                padding: var(--spacing-xs);
                text-align: center;
                font-size: var(--font-xs);
                color: var(--text-secondary);
            }
            
            .theme-delete {
                position: absolute;
                top: 2px;
                right: 2px;
                width: 16px;
                height: 16px;
                background: var(--error-color);
                color: white;
                border: none;
                border-radius: 50%;
                font-size: 10px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            .theme-actions {
                padding: var(--spacing-md);
                border-top: 1px solid var(--border-color);
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: var(--spacing-xs);
            }
            
            .theme-actions button {
                font-size: var(--font-xs);
                padding: var(--spacing-xs);
            }
            
            .theme-creator {
                max-height: 70vh;
                overflow-y: auto;
            }
            
            .color-groups {
                display: grid;
                gap: var(--spacing-md);
                margin: var(--spacing-md) 0;
            }
            
            .color-group h4 {
                margin: 0 0 var(--spacing-sm) 0;
                color: var(--text-primary);
            }
            
            .color-inputs {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: var(--spacing-sm);
            }
            
            .color-inputs label {
                display: flex;
                flex-direction: column;
                gap: var(--spacing-xs);
                font-size: var(--font-sm);
                color: var(--text-secondary);
            }
            
            .color-inputs input[type="color"] {
                width: 100%;
                height: 40px;
                border-radius: var(--radius-md);
                cursor: pointer;
            }
            
            .theme-preview-container {
                margin: var(--spacing-md) 0;
                padding: var(--spacing-md);
                border: 1px solid var(--border-color);
                border-radius: var(--radius-lg);
            }
            
            .theme-preview-demo {
                padding: var(--spacing-md);
                border-radius: var(--radius-md);
                transition: all 0.3s ease;
            }
            
            .demo-card {
                padding: var(--spacing-md);
                border: 1px solid currentColor;
                border-radius: var(--radius-md);
                text-align: center;
            }
            
            .demo-card h4 {
                margin: 0 0 var(--spacing-sm) 0;
            }
            
            .demo-card button {
                margin-top: var(--spacing-sm);
                padding: var(--spacing-xs) var(--spacing-md);
                border: none;
                border-radius: var(--radius-md);
                cursor: pointer;
            }
            
            @media (max-width: 768px) {
                .theme-selector {
                    right: var(--spacing-md);
                }
                
                .theme-selector-panel {
                    width: 300px;
                }
                
                .color-inputs {
                    grid-template-columns: repeat(2, 1fr);
                }
                
                .theme-actions {
                    grid-template-columns: 1fr;
                }
            }
        `;
        
        document.head.appendChild(style);
    }, 500);
});

// 导出主题管理器
window.ThemeManager = ThemeManager;
