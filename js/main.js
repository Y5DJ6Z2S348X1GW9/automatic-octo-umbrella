// 主JavaScript文件 - 全局功能和初始化

// 全局变量
const App = {
    initialized: false,
    currentSection: 'home',
    sounds: new Map(),
    particles: [],
    settings: {
        soundEnabled: true,
        particles: true,
        theme: 'dark'
    }
};

// DOM元素缓存
const Elements = {};

// 工具函数
const Utils = {
    // 生成随机数
    random(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    // 生成随机颜色
    randomColor() {
        return `#${Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')}`;
    },

    // 颜色格式转换
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    },

    rgbToHex(r, g, b) {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    },

    // 混合两个颜色
    mixColors(color1, color2, ratio = 0.5) {
        const rgb1 = this.hexToRgb(color1);
        const rgb2 = this.hexToRgb(color2);
        
        if (!rgb1 || !rgb2) return color1;
        
        const r = Math.round(rgb1.r * (1 - ratio) + rgb2.r * ratio);
        const g = Math.round(rgb1.g * (1 - ratio) + rgb2.g * ratio);
        const b = Math.round(rgb1.b * (1 - ratio) + rgb2.b * ratio);
        
        return this.rgbToHex(r, g, b);
    },

    // 复制到剪贴板
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showNotification('已复制到剪贴板', 'success');
            return true;
        } catch (err) {
            console.error('复制失败:', err);
            this.showNotification('复制失败', 'error');
            return false;
        }
    },

    // 显示通知
    showNotification(message, type = 'info', duration = 3000) {
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-icon">${icons[type] || icons.info}</div>
                <div class="notification-text">
                    <div class="notification-message">${message}</div>
                </div>
            </div>
        `;

        document.body.appendChild(notification);
        
        // 触发显示动画
        setTimeout(() => notification.classList.add('show'), 100);

        // 自动隐藏
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, duration);
    },

    // 格式化数字
    formatNumber(num) {
        return new Intl.NumberFormat('zh-CN').format(num);
    },

    // 获取随机元素
    randomElement(array) {
        return array[Math.floor(Math.random() * array.length)];
    },

    // 防抖函数
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // 节流函数
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // 动画帧请求
    requestAnimationFrame(callback) {
        return window.requestAnimationFrame(callback);
    },

    // 检测移动设备
    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    },

    // 检测触摸设备
    isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }
};

// 动画工具
const Animation = {
    // 淡入动画
    fadeIn(element, duration = 300) {
        element.style.opacity = '0';
        element.style.display = 'block';
        
        let start = null;
        const animate = (timestamp) => {
            if (!start) start = timestamp;
            const progress = timestamp - start;
            const opacity = Math.min(progress / duration, 1);
            
            element.style.opacity = opacity;
            
            if (progress < duration) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    },

    // 淡出动画
    fadeOut(element, duration = 300) {
        let start = null;
        const animate = (timestamp) => {
            if (!start) start = timestamp;
            const progress = timestamp - start;
            const opacity = Math.max(1 - progress / duration, 0);
            
            element.style.opacity = opacity;
            
            if (progress < duration) {
                requestAnimationFrame(animate);
            } else {
                element.style.display = 'none';
            }
        };
        
        requestAnimationFrame(animate);
    },

    // 滑动动画
    slideIn(element, direction = 'up', duration = 300) {
        const directions = {
            up: 'translateY(20px)',
            down: 'translateY(-20px)',
            left: 'translateX(20px)',
            right: 'translateX(-20px)'
        };

        element.style.transform = directions[direction];
        element.style.opacity = '0';
        element.style.display = 'block';

        setTimeout(() => {
            element.style.transition = `all ${duration}ms ease`;
            element.style.transform = 'translate(0)';
            element.style.opacity = '1';
        }, 10);
    },

    // 脉冲动画
    pulse(element, intensity = 1.1, duration = 200) {
        const originalTransform = element.style.transform;
        
        element.style.transition = `transform ${duration}ms ease`;
        element.style.transform = `${originalTransform} scale(${intensity})`;
        
        setTimeout(() => {
            element.style.transform = originalTransform;
        }, duration);
    },

    // 摇摆动画
    shake(element, intensity = 5, duration = 500) {
        const originalTransform = element.style.transform;
        let start = null;
        
        const animate = (timestamp) => {
            if (!start) start = timestamp;
            const progress = timestamp - start;
            const shake = Math.sin(progress / 50) * intensity * (1 - progress / duration);
            
            element.style.transform = `${originalTransform} translateX(${shake}px)`;
            
            if (progress < duration) {
                requestAnimationFrame(animate);
            } else {
                element.style.transform = originalTransform;
            }
        };
        
        requestAnimationFrame(animate);
    }
};

// 本地存储管理
const Storage = {
    // 保存数据
    save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('保存数据失败:', e);
            return false;
        }
    },

    // 加载数据
    load(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (e) {
            console.error('加载数据失败:', e);
            return defaultValue;
        }
    },

    // 删除数据
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('删除数据失败:', e);
            return false;
        }
    },

    // 清空所有数据
    clear() {
        try {
            localStorage.clear();
            return true;
        } catch (e) {
            console.error('清空数据失败:', e);
            return false;
        }
    }
};

// 事件管理器
const EventManager = {
    listeners: new Map(),

    // 添加事件监听器
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    },

    // 移除事件监听器
    off(event, callback) {
        if (this.listeners.has(event)) {
            const callbacks = this.listeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    },

    // 触发事件
    emit(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (e) {
                    console.error('事件回调执行失败:', e);
                }
            });
        }
    }
};

// 性能监控
const Performance = {
    start(name) {
        performance.mark(`${name}-start`);
    },

    end(name) {
        performance.mark(`${name}-end`);
        performance.measure(name, `${name}-start`, `${name}-end`);
        
        const measure = performance.getEntriesByName(name)[0];
        if (measure) {
            console.log(`${name}: ${measure.duration.toFixed(2)}ms`);
        }
    }
};

// 初始化函数
function initializeElements() {
    // 缓存常用DOM元素
    Elements.sections = document.querySelectorAll('.section');
    Elements.navButtons = document.querySelectorAll('.nav-btn');
    Elements.featureCards = document.querySelectorAll('.feature-card');
    Elements.themeButton = document.getElementById('theme-btn');
    Elements.soundPlayer = document.getElementById('sound-player');
    Elements.particlesContainer = document.getElementById('particles-container');
}

// 初始化设置
function initializeSettings() {
    // 加载保存的设置
    const savedSettings = Storage.load('app-settings', App.settings);
    App.settings = { ...App.settings, ...savedSettings };
    
    // 应用主题
    document.documentElement.setAttribute('data-theme', App.settings.theme);
    
    // 更新主题按钮
    if (Elements.themeButton) {
        Elements.themeButton.textContent = App.settings.theme === 'dark' ? '🌙' : '☀️';
    }
}

// 初始化事件监听器
function initializeEventListeners() {
    // 导航按钮点击事件
    Elements.navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const section = btn.dataset.section;
            if (section) {
                showSection(section);
                updateNavigation(section);
            }
        });
    });

    // 功能卡片点击事件
    Elements.featureCards.forEach(card => {
        card.addEventListener('click', () => {
            const target = card.dataset.target;
            if (target) {
                showSection(target);
                updateNavigation(target);
            }
        });
    });

    // 主题切换按钮
    if (Elements.themeButton) {
        Elements.themeButton.addEventListener('click', toggleTheme);
    }

    // 键盘快捷键
    document.addEventListener('keydown', handleKeyboard);

    // 窗口调整大小
    window.addEventListener('resize', Utils.debounce(handleResize, 250));

    // 页面可见性变化
    document.addEventListener('visibilitychange', handleVisibilityChange);
}

// 显示指定区域
function showSection(sectionId) {
    Elements.sections.forEach(section => {
        if (section.id === sectionId) {
            section.classList.add('active');
            Animation.slideIn(section);
        } else {
            section.classList.remove('active');
        }
    });
    
    App.currentSection = sectionId;
    EventManager.emit('sectionChanged', sectionId);
}

// 更新导航状态
function updateNavigation(activeSection) {
    Elements.navButtons.forEach(btn => {
        if (btn.dataset.section === activeSection) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// 主题切换
function toggleTheme() {
    const currentTheme = App.settings.theme;
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    App.settings.theme = newTheme;
    document.documentElement.setAttribute('data-theme', newTheme);
    
    if (Elements.themeButton) {
        Elements.themeButton.textContent = newTheme === 'dark' ? '🌙' : '☀️';
    }
    
    // 保存设置
    Storage.save('app-settings', App.settings);
    
    // 触发主题变化事件
    EventManager.emit('themeChanged', newTheme);
    
    Utils.showNotification(`已切换到${newTheme === 'dark' ? '深色' : '浅色'}主题`, 'success');
}

// 键盘事件处理
function handleKeyboard(e) {
    // Escape键关闭模态框
    if (e.key === 'Escape') {
        const modal = document.querySelector('.modal.active');
        if (modal) {
            modal.classList.remove('active');
        }
    }
    
    // 数字键快速切换区域
    if (e.key >= '1' && e.key <= '6') {
        const sections = ['home', 'color-tools', 'drawing', 'games', 'generators', 'calculator'];
        const index = parseInt(e.key) - 1;
        if (sections[index]) {
            showSection(sections[index]);
            updateNavigation(sections[index]);
        }
    }
    
    // T键切换主题
    if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey) {
        const activeElement = document.activeElement;
        if (!activeElement || !['INPUT', 'TEXTAREA'].includes(activeElement.tagName)) {
            toggleTheme();
        }
    }
}

// 窗口大小调整处理
function handleResize() {
    EventManager.emit('windowResized', {
        width: window.innerWidth,
        height: window.innerHeight
    });
}

// 页面可见性变化处理
function handleVisibilityChange() {
    if (document.hidden) {
        EventManager.emit('pageHidden');
    } else {
        EventManager.emit('pageVisible');
    }
}

// 应用初始化
function initializeApp() {
    if (App.initialized) return;
    
    Performance.start('app-init');
    
    try {
        initializeElements();
        initializeSettings();
        initializeEventListeners();
        
        // 显示默认区域
        showSection(App.currentSection);
        updateNavigation(App.currentSection);
        
        App.initialized = true;
        EventManager.emit('appInitialized');
        
        Utils.showNotification('欢迎使用趣味工具合集！', 'success');
        
        Performance.end('app-init');
        
    } catch (error) {
        console.error('应用初始化失败:', error);
        Utils.showNotification('应用初始化失败，请刷新页面重试', 'error', 5000);
    }
}

// 页面加载完成时初始化
document.addEventListener('DOMContentLoaded', initializeApp);

// 导出全局对象
window.App = App;
window.Utils = Utils;
window.Animation = Animation;
window.Storage = Storage;
window.EventManager = EventManager;
window.Performance = Performance;