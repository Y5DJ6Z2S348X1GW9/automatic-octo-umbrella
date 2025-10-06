// 颜色工具模块 - 随机颜色生成器、调色板制作器、颜色混合器

// 颜色工具管理器
const ColorTools = {
    currentColor: '#ff6b6b',
    palette: [],
    colorHistory: [],
    maxHistorySize: 20,
    
    // 初始化颜色工具
    init() {
        this.bindEvents();
        this.loadPalette();
        this.generateRandomColor();
        this.updateColorDisplay();
    },
    
    // 绑定事件
    bindEvents() {
        // 生成随机颜色按钮
        const generateBtn = document.getElementById('generate-color-btn');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => {
                this.generateRandomColor();
                this.playColorSound();
            });
        }
        
        // 添加到调色板按钮
        const addToPaletteBtn = document.getElementById('add-to-palette');
        if (addToPaletteBtn) {
            addToPaletteBtn.addEventListener('click', () => {
                this.addToPalette(this.currentColor);
            });
        }
        
        // 清空调色板按钮
        const clearPaletteBtn = document.getElementById('clear-palette');
        if (clearPaletteBtn) {
            clearPaletteBtn.addEventListener('click', () => {
                this.clearPalette();
            });
        }
        
        // 保存调色板按钮
        const savePaletteBtn = document.getElementById('save-palette');
        if (savePaletteBtn) {
            savePaletteBtn.addEventListener('click', () => {
                this.savePalette();
            });
        }
        
        // 颜色显示区域点击复制
        const colorDisplay = document.getElementById('random-color');
        if (colorDisplay) {
            colorDisplay.addEventListener('click', () => {
                Utils.copyToClipboard(this.currentColor);
            });
        }
        
        // 颜色信息点击复制
        const colorHex = document.getElementById('color-hex');
        const colorRgb = document.getElementById('color-rgb');
        
        if (colorHex) {
            colorHex.addEventListener('click', () => {
                Utils.copyToClipboard(this.currentColor);
            });
        }
        
        if (colorRgb) {
            colorRgb.addEventListener('click', () => {
                const rgb = Utils.hexToRgb(this.currentColor);
                if (rgb) {
                    Utils.copyToClipboard(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`);
                }
            });
        }
        
        // 颜色混合器
        const color1Input = document.getElementById('color1');
        const color2Input = document.getElementById('color2');
        const mixBtn = document.getElementById('mix-colors');
        
        if (color1Input && color2Input && mixBtn) {
            mixBtn.addEventListener('click', () => {
                this.mixColors(color1Input.value, color2Input.value);
            });
            
            // 实时混合
            color1Input.addEventListener('input', () => {
                this.mixColors(color1Input.value, color2Input.value);
            });
            
            color2Input.addEventListener('input', () => {
                this.mixColors(color1Input.value, color2Input.value);
            });
        }
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            if (App.currentSection === 'color-tools' && !this.isInputFocused()) {
                if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    this.generateRandomColor();
                    this.playColorSound();
                } else if (e.key === 'a' || e.key === 'A') {
                    e.preventDefault();
                    this.addToPalette(this.currentColor);
                }
            }
        });
    },
    
    // 检查是否有输入框获得焦点
    isInputFocused() {
        const activeElement = document.activeElement;
        return activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeElement.tagName);
    },
    
    // 生成随机颜色
    generateRandomColor() {
        const colorTypes = ['vibrant', 'pastel', 'dark', 'bright', 'warm', 'cool'];
        const type = Utils.randomElement(colorTypes);
        
        this.currentColor = this.generateColorByType(type);
        this.addToHistory(this.currentColor);
        this.updateColorDisplay();
        
        // 添加生成动画
        const colorDisplay = document.getElementById('random-color');
        if (colorDisplay) {
            Animation.pulse(colorDisplay, 1.1, 300);
        }
        
        return this.currentColor;
    },
    
    // 根据类型生成颜色
    generateColorByType(type) {
        let h, s, l;
        
        switch (type) {
            case 'vibrant':
                h = Math.random() * 360;
                s = 80 + Math.random() * 20;
                l = 50 + Math.random() * 30;
                break;
            case 'pastel':
                h = Math.random() * 360;
                s = 30 + Math.random() * 40;
                l = 70 + Math.random() * 20;
                break;
            case 'dark':
                h = Math.random() * 360;
                s = 40 + Math.random() * 60;
                l = 20 + Math.random() * 30;
                break;
            case 'bright':
                h = Math.random() * 360;
                s = 90 + Math.random() * 10;
                l = 60 + Math.random() * 20;
                break;
            case 'warm':
                h = Math.random() * 60 + 300; // 红-黄范围
                if (h >= 360) h -= 360;
                s = 60 + Math.random() * 40;
                l = 40 + Math.random() * 40;
                break;
            case 'cool':
                h = 180 + Math.random() * 120; // 蓝-绿范围
                s = 60 + Math.random() * 40;
                l = 40 + Math.random() * 40;
                break;
            default:
                h = Math.random() * 360;
                s = Math.random() * 100;
                l = Math.random() * 100;
        }
        
        return this.hslToHex(h, s, l);
    },
    
    // HSL转十六进制
    hslToHex(h, s, l) {
        s /= 100;
        l /= 100;
        
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs((h / 60) % 2 - 1));
        const m = l - c / 2;
        
        let r = 0, g = 0, b = 0;
        
        if (0 <= h && h < 60) {
            r = c; g = x; b = 0;
        } else if (60 <= h && h < 120) {
            r = x; g = c; b = 0;
        } else if (120 <= h && h < 180) {
            r = 0; g = c; b = x;
        } else if (180 <= h && h < 240) {
            r = 0; g = x; b = c;
        } else if (240 <= h && h < 300) {
            r = x; g = 0; b = c;
        } else if (300 <= h && h < 360) {
            r = c; g = 0; b = x;
        }
        
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
        
        return Utils.rgbToHex(r, g, b);
    },
    
    // 更新颜色显示
    updateColorDisplay() {
        const colorDisplay = document.getElementById('random-color');
        const colorHex = document.getElementById('color-hex');
        const colorRgb = document.getElementById('color-rgb');
        
        if (colorDisplay) {
            colorDisplay.style.background = this.currentColor;
        }
        
        if (colorHex) {
            colorHex.textContent = this.currentColor.toUpperCase();
        }
        
        if (colorRgb) {
            const rgb = Utils.hexToRgb(this.currentColor);
            if (rgb) {
                colorRgb.textContent = `RGB(${rgb.r}, ${rgb.g}, ${rgb.b})`;
            }
        }
    },
    
    // 添加到历史记录
    addToHistory(color) {
        if (!this.colorHistory.includes(color)) {
            this.colorHistory.unshift(color);
            if (this.colorHistory.length > this.maxHistorySize) {
                this.colorHistory.pop();
            }
        }
    },
    
    // 添加到调色板
    addToPalette(color) {
        if (!this.palette.includes(color)) {
            this.palette.push(color);
            this.updatePaletteDisplay();
            this.savePaletteToStorage();
            
            Utils.showNotification(`颜色 ${color} 已添加到调色板`, 'success');
            
            // 播放音效
            this.playAddSound();
        } else {
            Utils.showNotification('该颜色已在调色板中', 'warning');
        }
    },
    
    // 从调色板移除颜色
    removeFromPalette(color) {
        const index = this.palette.indexOf(color);
        if (index > -1) {
            this.palette.splice(index, 1);
            this.updatePaletteDisplay();
            this.savePaletteToStorage();
            
            Utils.showNotification(`颜色 ${color} 已从调色板移除`, 'info');
        }
    },
    
    // 更新调色板显示
    updatePaletteDisplay() {
        const paletteContainer = document.getElementById('color-palette');
        if (!paletteContainer) return;
        
        if (this.palette.length === 0) {
            paletteContainer.innerHTML = '<div class="palette-empty">调色板为空，点击"添加当前颜色"来添加颜色</div>';
            return;
        }
        
        paletteContainer.innerHTML = this.palette.map(color => `
            <div class="palette-color" 
                 style="background-color: ${color}" 
                 data-color="${color}"
                 title="${color}">
            </div>
        `).join('');
        
        // 绑定调色板颜色点击事件
        paletteContainer.querySelectorAll('.palette-color').forEach(colorEl => {
            colorEl.addEventListener('click', () => {
                const color = colorEl.dataset.color;
                this.currentColor = color;
                this.updateColorDisplay();
                Animation.pulse(colorEl);
            });
            
            // 右键删除
            colorEl.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                const color = colorEl.dataset.color;
                this.removeFromPalette(color);
            });
        });
    },
    
    // 清空调色板
    clearPalette() {
        if (this.palette.length === 0) {
            Utils.showNotification('调色板已经是空的', 'info');
            return;
        }
        
        if (confirm('确定要清空调色板吗？此操作不可撤销。')) {
            this.palette = [];
            this.updatePaletteDisplay();
            this.savePaletteToStorage();
            
            Utils.showNotification('调色板已清空', 'success');
        }
    },
    
    // 保存调色板到存储
    savePaletteToStorage() {
        Storage.save('color-palette', this.palette);
    },
    
    // 从存储加载调色板
    loadPalette() {
        this.palette = Storage.load('color-palette', []);
        this.updatePaletteDisplay();
    },
    
    // 保存调色板为文件
    savePalette() {
        if (this.palette.length === 0) {
            Utils.showNotification('调色板为空，无法保存', 'warning');
            return;
        }
        
        const paletteData = {
            name: `调色板_${new Date().toLocaleDateString()}`,
            colors: this.palette,
            created: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(paletteData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `palette_${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        Utils.showNotification('调色板已保存到文件', 'success');
    },
    
    // 混合颜色
    mixColors(color1, color2, ratio = 0.5) {
        const mixedColor = Utils.mixColors(color1, color2, ratio);
        
        const resultEl = document.getElementById('mixed-result');
        if (resultEl) {
            resultEl.style.background = mixedColor;
            resultEl.dataset.color = mixedColor;
            
            // 点击复制
            resultEl.onclick = () => {
                Utils.copyToClipboard(mixedColor);
            };
            
            // 双击添加到调色板
            resultEl.ondblclick = () => {
                this.addToPalette(mixedColor);
            };
        }
        
        return mixedColor;
    },
    
    // 生成渐变色
    generateGradient(startColor, endColor, steps = 5) {
        const gradient = [];
        const startRgb = Utils.hexToRgb(startColor);
        const endRgb = Utils.hexToRgb(endColor);
        
        if (!startRgb || !endRgb) return gradient;
        
        for (let i = 0; i < steps; i++) {
            const ratio = i / (steps - 1);
            const r = Math.round(startRgb.r * (1 - ratio) + endRgb.r * ratio);
            const g = Math.round(startRgb.g * (1 - ratio) + endRgb.g * ratio);
            const b = Math.round(startRgb.b * (1 - ratio) + endRgb.b * ratio);
            
            gradient.push(Utils.rgbToHex(r, g, b));
        }
        
        return gradient;
    },
    
    // 生成互补色
    getComplementaryColor(color) {
        const rgb = Utils.hexToRgb(color);
        if (!rgb) return color;
        
        const complementary = {
            r: 255 - rgb.r,
            g: 255 - rgb.g,
            b: 255 - rgb.b
        };
        
        return Utils.rgbToHex(complementary.r, complementary.g, complementary.b);
    },
    
    // 生成相似色
    getSimilarColors(color, count = 4) {
        const colors = [];
        const rgb = Utils.hexToRgb(color);
        if (!rgb) return colors;
        
        for (let i = 0; i < count; i++) {
            const variation = 30;
            const newRgb = {
                r: Math.max(0, Math.min(255, rgb.r + (Math.random() - 0.5) * variation)),
                g: Math.max(0, Math.min(255, rgb.g + (Math.random() - 0.5) * variation)),
                b: Math.max(0, Math.min(255, rgb.b + (Math.random() - 0.5) * variation))
            };
            
            colors.push(Utils.rgbToHex(Math.round(newRgb.r), Math.round(newRgb.g), Math.round(newRgb.b)));
        }
        
        return colors;
    },
    
    // 播放颜色生成音效
    playColorSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('color_generate');
        }
    },
    
    // 播放添加音效
    playAddSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('color_add');
        }
    },
    
    // 获取颜色统计信息
    getColorStats() {
        return {
            currentColor: this.currentColor,
            paletteSize: this.palette.length,
            historySize: this.colorHistory.length,
            favoriteColor: this.getFavoriteColor()
        };
    },
    
    // 获取最常用的颜色
    getFavoriteColor() {
        if (this.colorHistory.length === 0) return null;
        
        const colorCount = {};
        this.colorHistory.forEach(color => {
            colorCount[color] = (colorCount[color] || 0) + 1;
        });
        
        return Object.keys(colorCount).reduce((a, b) => 
            colorCount[a] > colorCount[b] ? a : b
        );
    }
};

// 颜色工具扩展功能
const ColorExtensions = {
    // 创建颜色选择器
    createColorPicker(container, callback) {
        const picker = document.createElement('div');
        picker.className = 'color-picker-custom';
        
        const canvas = document.createElement('canvas');
        canvas.width = 300;
        canvas.height = 200;
        const ctx = canvas.getContext('2d');
        
        // 绘制颜色渐变
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
        gradient.addColorStop(0, '#ff0000');
        gradient.addColorStop(1/6, '#ffff00');
        gradient.addColorStop(2/6, '#00ff00');
        gradient.addColorStop(3/6, '#00ffff');
        gradient.addColorStop(4/6, '#0000ff');
        gradient.addColorStop(5/6, '#ff00ff');
        gradient.addColorStop(1, '#ff0000');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 添加亮度渐变
        const brightnessGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        brightnessGradient.addColorStop(0, 'rgba(255,255,255,1)');
        brightnessGradient.addColorStop(0.5, 'rgba(255,255,255,0)');
        brightnessGradient.addColorStop(0.5, 'rgba(0,0,0,0)');
        brightnessGradient.addColorStop(1, 'rgba(0,0,0,1)');
        
        ctx.fillStyle = brightnessGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        picker.appendChild(canvas);
        container.appendChild(picker);
        
        // 点击事件
        canvas.addEventListener('click', (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const imageData = ctx.getImageData(x, y, 1, 1);
            const [r, g, b] = imageData.data;
            const color = Utils.rgbToHex(r, g, b);
            
            if (callback) callback(color);
        });
    },
    
    // 分析图片颜色
    analyzeImageColors(imageFile, callback) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);
                
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const colors = this.extractDominantColors(imageData.data);
                
                if (callback) callback(colors);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(imageFile);
    },
    
    // 提取主要颜色
    extractDominantColors(imageData, maxColors = 5) {
        const colorCounts = {};
        
        // 采样像素点
        for (let i = 0; i < imageData.length; i += 16) { // 每4个像素采样一次
            const r = imageData[i];
            const g = imageData[i + 1];
            const b = imageData[i + 2];
            const a = imageData[i + 3];
            
            if (a > 128) { // 忽略透明像素
                const color = Utils.rgbToHex(r, g, b);
                colorCounts[color] = (colorCounts[color] || 0) + 1;
            }
        }
        
        // 按出现频率排序
        return Object.entries(colorCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, maxColors)
            .map(([color, count]) => ({ color, count }));
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    // 延迟初始化，确保DOM完全加载
    setTimeout(() => {
        ColorTools.init();
    }, 300);
});

// 导出颜色工具
window.ColorTools = ColorTools;
window.ColorExtensions = ColorExtensions;
