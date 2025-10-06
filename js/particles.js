// 粒子效果模块 - 创建动态背景粒子系统

// 粒子类
class Particle {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.reset();
        this.opacity = Math.random();
        this.fadeDirection = Math.random() > 0.5 ? 1 : -1;
    }
    
    reset() {
        this.x = Math.random() * this.canvas.width;
        this.y = Math.random() * this.canvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.color = this.getRandomColor();
        this.life = 1;
        this.maxLife = Math.random() * 200 + 100;
    }
    
    getRandomColor() {
        const colors = [
            'rgba(102, 126, 234',  // primary
            'rgba(118, 75, 162',   // secondary  
            'rgba(240, 147, 251',  // accent
            'rgba(78, 205, 196',   // success
            'rgba(255, 224, 102',  // warning
        ];
        return Utils.randomElement(colors);
    }
    
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        
        // 边界处理
        if (this.x < 0 || this.x > this.canvas.width) {
            this.speedX = -this.speedX;
        }
        if (this.y < 0 || this.y > this.canvas.height) {
            this.speedY = -this.speedY;
        }
        
        // 透明度变化
        this.opacity += this.fadeDirection * 0.01;
        if (this.opacity <= 0 || this.opacity >= 1) {
            this.fadeDirection = -this.fadeDirection;
        }
        
        // 生命周期
        this.life++;
        if (this.life >= this.maxLife) {
            this.reset();
            this.life = 0;
        }
    }
    
    draw() {
        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, Math.min(1, this.opacity * 0.6));
        this.ctx.fillStyle = `${this.color}, ${this.opacity})`;
        this.ctx.beginPath();
        this.ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
    }
}

// 连接线类
class Connection {
    constructor(p1, p2, canvas) {
        this.p1 = p1;
        this.p2 = p2;
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
    }
    
    draw() {
        const distance = this.getDistance();
        const maxDistance = 150;
        
        if (distance < maxDistance) {
            const opacity = (1 - distance / maxDistance) * 0.2;
            this.ctx.save();
            this.ctx.globalAlpha = opacity;
            this.ctx.strokeStyle = `rgba(102, 126, 234, ${opacity})`;
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(this.p1.x, this.p1.y);
            this.ctx.lineTo(this.p2.x, this.p2.y);
            this.ctx.stroke();
            this.ctx.restore();
        }
    }
    
    getDistance() {
        return Math.sqrt(
            Math.pow(this.p2.x - this.p1.x, 2) + 
            Math.pow(this.p2.y - this.p1.y, 2)
        );
    }
}

// 粒子系统管理器
const ParticleSystem = {
    canvas: null,
    ctx: null,
    particles: [],
    connections: [],
    animationId: null,
    mouseParticle: null,
    isRunning: false,
    settings: {
        particleCount: 50,
        showConnections: true,
        followMouse: true,
        colorful: true,
        speed: 1
    },
    
    // 初始化粒子系统
    init() {
        this.createCanvas();
        this.setupEventListeners();
        this.createParticles();
        this.createMouseParticle();
        this.start();
        
        // 监听设置变化
        EventManager.on('themeChanged', () => {
            this.updateColors();
        });
        
        EventManager.on('pageHidden', () => {
            this.pause();
        });
        
        EventManager.on('pageVisible', () => {
            this.resume();
        });
    },
    
    // 创建画布
    createCanvas() {
        this.canvas = document.createElement('canvas');
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.zIndex = '-1';
        
        this.ctx = this.canvas.getContext('2d');
        
        // 插入到粒子容器中
        const container = document.getElementById('particles-container');
        if (container) {
            container.appendChild(this.canvas);
        } else {
            document.body.appendChild(this.canvas);
        }
        
        this.updateCanvasSize();
    },
    
    // 更新画布尺寸
    updateCanvasSize() {
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        
        this.ctx.scale(dpr, dpr);
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
    },
    
    // 设置事件监听器
    setupEventListeners() {
        // 窗口大小调整
        window.addEventListener('resize', Utils.debounce(() => {
            this.updateCanvasSize();
        }, 250));
        
        // 鼠标移动
        if (this.settings.followMouse) {
            document.addEventListener('mousemove', (e) => {
                if (this.mouseParticle) {
                    this.mouseParticle.x = e.clientX;
                    this.mouseParticle.y = e.clientY;
                }
            });
        }
        
        // 触摸移动
        document.addEventListener('touchmove', (e) => {
            if (this.mouseParticle && e.touches.length > 0) {
                const touch = e.touches[0];
                this.mouseParticle.x = touch.clientX;
                this.mouseParticle.y = touch.clientY;
            }
        }, { passive: true });
    },
    
    // 创建粒子
    createParticles() {
        this.particles = [];
        for (let i = 0; i < this.settings.particleCount; i++) {
            this.particles.push(new Particle(this.canvas));
        }
    },
    
    // 创建鼠标粒子
    createMouseParticle() {
        if (this.settings.followMouse) {
            this.mouseParticle = {
                x: window.innerWidth / 2,
                y: window.innerHeight / 2,
                size: 5,
                color: 'rgba(102, 126, 234',
                opacity: 0.8
            };
        }
    },
    
    // 开始动画
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.animate();
    },
    
    // 暂停动画
    pause() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    },
    
    // 恢复动画
    resume() {
        if (!this.isRunning) {
            this.start();
        }
    },
    
    // 停止动画
    stop() {
        this.pause();
        this.clearCanvas();
    },
    
    // 动画循环
    animate() {
        if (!this.isRunning) return;
        
        this.clearCanvas();
        this.updateParticles();
        this.drawParticles();
        
        if (this.settings.showConnections) {
            this.drawConnections();
        }
        
        if (this.mouseParticle) {
            this.drawMouseParticle();
        }
        
        this.animationId = requestAnimationFrame(() => this.animate());
    },
    
    // 清空画布
    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    },
    
    // 更新粒子
    updateParticles() {
        this.particles.forEach(particle => {
            particle.update();
        });
    },
    
    // 绘制粒子
    drawParticles() {
        this.particles.forEach(particle => {
            particle.draw();
        });
    },
    
    // 绘制连接线
    drawConnections() {
        const allParticles = [...this.particles];
        if (this.mouseParticle) {
            allParticles.push(this.mouseParticle);
        }
        
        for (let i = 0; i < allParticles.length; i++) {
            for (let j = i + 1; j < allParticles.length; j++) {
                const connection = new Connection(allParticles[i], allParticles[j], this.canvas);
                connection.draw();
            }
        }
    },
    
    // 绘制鼠标粒子
    drawMouseParticle() {
        const particle = this.mouseParticle;
        this.ctx.save();
        this.ctx.globalAlpha = particle.opacity;
        this.ctx.fillStyle = `${particle.color}, ${particle.opacity})`;
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        this.ctx.fill();
        
        // 添加发光效果
        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = `${particle.color}, 0.5)`;
        this.ctx.fill();
        
        this.ctx.restore();
    },
    
    // 更新颜色
    updateColors() {
        this.particles.forEach(particle => {
            particle.color = particle.getRandomColor();
        });
    },
    
    // 添加爆炸效果
    addExplosion(x, y, count = 10) {
        for (let i = 0; i < count; i++) {
            const particle = new Particle(this.canvas);
            particle.x = x;
            particle.y = y;
            particle.speedX = (Math.random() - 0.5) * 4;
            particle.speedY = (Math.random() - 0.5) * 4;
            particle.size = Math.random() * 5 + 2;
            particle.life = 0;
            particle.maxLife = 60;
            this.particles.push(particle);
        }
        
        // 限制粒子数量
        if (this.particles.length > this.settings.particleCount * 2) {
            this.particles.splice(0, count);
        }
    },
    
    // 设置配置
    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        
        if (newSettings.particleCount !== undefined) {
            this.createParticles();
        }
        
        if (newSettings.followMouse !== undefined) {
            if (newSettings.followMouse) {
                this.createMouseParticle();
            } else {
                this.mouseParticle = null;
            }
        }
    },
    
    // 获取性能信息
    getPerformanceInfo() {
        return {
            particleCount: this.particles.length,
            fps: this.getFPS(),
            isRunning: this.isRunning,
            canvasSize: {
                width: this.canvas.width,
                height: this.canvas.height
            }
        };
    },
    
    // 计算FPS
    getFPS() {
        if (!this.fpsCounter) {
            this.fpsCounter = {
                frames: 0,
                lastTime: Date.now(),
                fps: 0
            };
        }
        
        this.fpsCounter.frames++;
        const now = Date.now();
        
        if (now - this.fpsCounter.lastTime >= 1000) {
            this.fpsCounter.fps = this.fpsCounter.frames;
            this.fpsCounter.frames = 0;
            this.fpsCounter.lastTime = now;
        }
        
        return this.fpsCounter.fps;
    }
};

// 粒子效果控制面板
const ParticleControls = {
    panel: null,
    isVisible: false,
    
    // 创建控制面板
    createPanel() {
        this.panel = document.createElement('div');
        this.panel.className = 'particle-controls';
        this.panel.innerHTML = `
            <div class="particle-controls-header">
                <h4>粒子效果设置</h4>
                <button class="particle-controls-close">×</button>
            </div>
            <div class="particle-controls-content">
                <div class="control-group">
                    <label>粒子数量: <span id="particle-count-value">${ParticleSystem.settings.particleCount}</span></label>
                    <input type="range" id="particle-count" min="10" max="100" value="${ParticleSystem.settings.particleCount}">
                </div>
                <div class="control-group">
                    <label>
                        <input type="checkbox" id="show-connections" ${ParticleSystem.settings.showConnections ? 'checked' : ''}>
                        显示连接线
                    </label>
                </div>
                <div class="control-group">
                    <label>
                        <input type="checkbox" id="follow-mouse" ${ParticleSystem.settings.followMouse ? 'checked' : ''}>
                        跟随鼠标
                    </label>
                </div>
                <div class="control-group">
                    <label>
                        <input type="checkbox" id="colorful-particles" ${ParticleSystem.settings.colorful ? 'checked' : ''}>
                        彩色粒子
                    </label>
                </div>
                <div class="control-group">
                    <button id="reset-particles" class="tool-btn secondary">重置粒子</button>
                    <button id="add-explosion" class="tool-btn">添加爆炸效果</button>
                </div>
                <div class="performance-info">
                    <small>FPS: <span id="fps-counter">0</span> | 粒子: <span id="particle-counter">0</span></small>
                </div>
            </div>
        `;
        
        document.body.appendChild(this.panel);
        this.bindEvents();
        this.updatePerformanceInfo();
    },
    
    // 绑定事件
    bindEvents() {
        // 关闭按钮
        this.panel.querySelector('.particle-controls-close').addEventListener('click', () => {
            this.hide();
        });
        
        // 粒子数量滑块
        const countSlider = this.panel.querySelector('#particle-count');
        const countValue = this.panel.querySelector('#particle-count-value');
        countSlider.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            countValue.textContent = value;
            ParticleSystem.updateSettings({ particleCount: value });
        });
        
        // 复选框事件
        this.panel.querySelector('#show-connections').addEventListener('change', (e) => {
            ParticleSystem.updateSettings({ showConnections: e.target.checked });
        });
        
        this.panel.querySelector('#follow-mouse').addEventListener('change', (e) => {
            ParticleSystem.updateSettings({ followMouse: e.target.checked });
        });
        
        this.panel.querySelector('#colorful-particles').addEventListener('change', (e) => {
            ParticleSystem.updateSettings({ colorful: e.target.checked });
        });
        
        // 按钮事件
        this.panel.querySelector('#reset-particles').addEventListener('click', () => {
            ParticleSystem.createParticles();
            Utils.showNotification('粒子已重置', 'success');
        });
        
        this.panel.querySelector('#add-explosion').addEventListener('click', () => {
            const x = Math.random() * window.innerWidth;
            const y = Math.random() * window.innerHeight;
            ParticleSystem.addExplosion(x, y, 15);
            Utils.showNotification('爆炸效果已添加', 'success');
        });
    },
    
    // 显示面板
    show() {
        if (!this.panel) {
            this.createPanel();
        }
        this.panel.classList.add('active');
        this.isVisible = true;
    },
    
    // 隐藏面板
    hide() {
        if (this.panel) {
            this.panel.classList.remove('active');
        }
        this.isVisible = false;
    },
    
    // 更新性能信息
    updatePerformanceInfo() {
        if (!this.panel || !this.isVisible) return;
        
        const info = ParticleSystem.getPerformanceInfo();
        const fpsCounter = this.panel.querySelector('#fps-counter');
        const particleCounter = this.panel.querySelector('#particle-counter');
        
        if (fpsCounter) fpsCounter.textContent = info.fps;
        if (particleCounter) particleCounter.textContent = info.particleCount;
        
        setTimeout(() => this.updatePerformanceInfo(), 1000);
    }
};

// 添加粒子控制面板样式
function addParticleStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .particle-controls {
            position: fixed;
            top: 50%;
            right: -350px;
            transform: translateY(-50%);
            width: 320px;
            background: var(--bg-card);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-xl);
            backdrop-filter: blur(20px);
            z-index: 1500;
            transition: right 0.3s ease;
        }
        
        .particle-controls.active {
            right: var(--spacing-lg);
        }
        
        .particle-controls-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: var(--spacing-md);
            border-bottom: 1px solid var(--border-color);
        }
        
        .particle-controls-header h4 {
            margin: 0;
            color: var(--text-primary);
        }
        
        .particle-controls-close {
            background: transparent;
            border: none;
            font-size: var(--font-xl);
            color: var(--text-secondary);
            cursor: pointer;
            padding: var(--spacing-xs);
            border-radius: var(--radius-md);
        }
        
        .particle-controls-close:hover {
            background: var(--bg-secondary);
            color: var(--text-primary);
        }
        
        .particle-controls-content {
            padding: var(--spacing-md);
        }
        
        .control-group {
            margin-bottom: var(--spacing-md);
        }
        
        .control-group label {
            display: block;
            color: var(--text-secondary);
            margin-bottom: var(--spacing-xs);
        }
        
        .control-group input[type="range"] {
            width: 100%;
        }
        
        .control-group button {
            margin-right: var(--spacing-sm);
            margin-bottom: var(--spacing-xs);
        }
        
        .performance-info {
            margin-top: var(--spacing-md);
            padding-top: var(--spacing-md);
            border-top: 1px solid var(--border-color);
            text-align: center;
            color: var(--text-muted);
        }
        
        @media (max-width: 768px) {
            .particle-controls {
                width: 280px;
            }
            
            .particle-controls.active {
                right: var(--spacing-sm);
            }
        }
    `;
    
    document.head.appendChild(style);
}

// 创建粒子控制触发器
function createParticleControlTrigger() {
    const trigger = document.createElement('button');
    trigger.innerHTML = '✨';
    trigger.title = '粒子效果设置';
    trigger.style.cssText = `
        position: fixed;
        top: 50%;
        right: var(--spacing-lg);
        transform: translateY(-50%);
        width: 50px;
        height: 50px;
        background: var(--bg-card);
        border: 1px solid var(--border-color);
        border-radius: 50%;
        color: var(--text-primary);
        font-size: var(--font-xl);
        cursor: pointer;
        z-index: 1400;
        transition: all 0.3s ease;
        backdrop-filter: blur(20px);
    `;
    
    trigger.addEventListener('click', () => {
        if (ParticleControls.isVisible) {
            ParticleControls.hide();
        } else {
            ParticleControls.show();
        }
    });
    
    trigger.addEventListener('mouseenter', () => {
        trigger.style.transform = 'translateY(-50%) scale(1.1)';
        trigger.style.boxShadow = 'var(--shadow-glow)';
    });
    
    trigger.addEventListener('mouseleave', () => {
        trigger.style.transform = 'translateY(-50%) scale(1)';
        trigger.style.boxShadow = 'none';
    });
    
    document.body.appendChild(trigger);
}

// 初始化粒子系统
function initializeParticles() {
    // 检查设备性能，移动设备减少粒子数量
    if (Utils.isMobile()) {
        ParticleSystem.settings.particleCount = 25;
        ParticleSystem.settings.showConnections = false;
    }
    
    // 添加样式
    addParticleStyles();
    
    // 创建控制触发器
    createParticleControlTrigger();
    
    // 初始化粒子系统
    ParticleSystem.init();
    
    // 监听点击事件，添加爆炸效果
    document.addEventListener('click', (e) => {
        if (ParticleSystem.settings.colorful && Math.random() > 0.7) {
            ParticleSystem.addExplosion(e.clientX, e.clientY, 5);
        }
    });
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initializeParticles, 200);
});

// 导出粒子系统
window.ParticleSystem = ParticleSystem;
window.ParticleControls = ParticleControls;
