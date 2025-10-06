// 绘画工具模块 - 在线绘画功能

// 绘画工具管理器
const DrawingTool = {
    canvas: null,
    ctx: null,
    isDrawing: false,
    currentTool: 'brush',
    brushSize: 5,
    brushColor: '#000000',
    lastX: 0,
    lastY: 0,
    drawingHistory: [],
    historyStep: -1,
    maxHistorySteps: 50,
    
    // 工具设置
    tools: {
        brush: { cursor: 'crosshair', globalCompositeOperation: 'source-over' },
        eraser: { cursor: 'crosshair', globalCompositeOperation: 'destination-out' },
        spray: { cursor: 'crosshair', globalCompositeOperation: 'source-over' },
        line: { cursor: 'crosshair', globalCompositeOperation: 'source-over' },
        rectangle: { cursor: 'crosshair', globalCompositeOperation: 'source-over' },
        circle: { cursor: 'crosshair', globalCompositeOperation: 'source-over' }
    },
    
    // 初始化绘画工具
    init() {
        this.canvas = document.getElementById('drawing-canvas');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.setupCanvas();
        this.bindEvents();
        this.saveState();
        
        // 添加工具栏
        this.createToolbar();
    },
    
    // 设置画布
    setupCanvas() {
        // 设置画布样式
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.imageSmoothingEnabled = true;
        
        // 清空画布为白色
        this.clearCanvas();
    },
    
    // 绑定事件
    bindEvents() {
        // 鼠标事件
        this.canvas.addEventListener('mousedown', this.startDrawing.bind(this));
        this.canvas.addEventListener('mousemove', this.draw.bind(this));
        this.canvas.addEventListener('mouseup', this.stopDrawing.bind(this));
        this.canvas.addEventListener('mouseout', this.stopDrawing.bind(this));
        
        // 触摸事件
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
        this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        this.canvas.addEventListener('touchend', this.stopDrawing.bind(this));
        
        // 工具控制事件
        const brushSizeInput = document.getElementById('brush-size');
        const brushSizeDisplay = document.getElementById('brush-size-display');
        const brushColorInput = document.getElementById('brush-color');
        const clearBtn = document.getElementById('clear-canvas');
        const saveBtn = document.getElementById('save-drawing');
        
        if (brushSizeInput && brushSizeDisplay) {
            brushSizeInput.addEventListener('input', (e) => {
                this.brushSize = parseInt(e.target.value);
                brushSizeDisplay.textContent = this.brushSize;
                this.updateCursor();
            });
        }
        
        if (brushColorInput) {
            brushColorInput.addEventListener('input', (e) => {
                this.brushColor = e.target.value;
            });
        }
        
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.confirmClear();
            });
        }
        
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                this.saveDrawing();
            });
        }
        
        // 键盘快捷键
        document.addEventListener('keydown', this.handleKeyboard.bind(this));
        
        // 防止右键菜单
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    },
    
    // 开始绘画
    startDrawing(e) {
        this.isDrawing = true;
        const rect = this.canvas.getBoundingClientRect();
        this.lastX = e.clientX - rect.left;
        this.lastY = e.clientY - rect.top;
        
        // 设置绘画属性
        this.ctx.globalCompositeOperation = this.tools[this.currentTool].globalCompositeOperation;
        this.ctx.strokeStyle = this.currentTool === 'eraser' ? '#FFFFFF' : this.brushColor;
        this.ctx.lineWidth = this.brushSize;
        
        // 对于某些工具，保存起始点
        if (['line', 'rectangle', 'circle'].includes(this.currentTool)) {
            this.startX = this.lastX;
            this.startY = this.lastY;
            this.saveCurrentState();
        }
        
        // 开始路径
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        
        // 播放音效
        this.playDrawingSound();
    },
    
    // 绘画
    draw(e) {
        if (!this.isDrawing) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const currentX = e.clientX - rect.left;
        const currentY = e.clientY - rect.top;
        
        switch (this.currentTool) {
            case 'brush':
            case 'eraser':
                this.drawBrush(currentX, currentY);
                break;
            case 'spray':
                this.drawSpray(currentX, currentY);
                break;
            case 'line':
                this.drawLine(currentX, currentY);
                break;
            case 'rectangle':
                this.drawRectangle(currentX, currentY);
                break;
            case 'circle':
                this.drawCircle(currentX, currentY);
                break;
        }
        
        this.lastX = currentX;
        this.lastY = currentY;
    },
    
    // 停止绘画
    stopDrawing() {
        if (this.isDrawing) {
            this.isDrawing = false;
            this.saveState();
        }
    },
    
    // 画笔绘画
    drawBrush(x, y) {
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
        this.ctx.beginPath();
        this.ctx.moveTo(x, y);
    },
    
    // 喷枪绘画
    drawSpray(x, y) {
        const density = this.brushSize * 2;
        const radius = this.brushSize;
        
        for (let i = 0; i < density; i++) {
            const offsetX = (Math.random() - 0.5) * radius * 2;
            const offsetY = (Math.random() - 0.5) * radius * 2;
            
            this.ctx.fillStyle = this.brushColor;
            this.ctx.beginPath();
            this.ctx.arc(x + offsetX, y + offsetY, 1, 0, Math.PI * 2);
            this.ctx.fill();
        }
    },
    
    // 直线绘画
    drawLine(x, y) {
        this.restoreCurrentState();
        this.ctx.beginPath();
        this.ctx.moveTo(this.startX, this.startY);
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
    },
    
    // 矩形绘画
    drawRectangle(x, y) {
        this.restoreCurrentState();
        const width = x - this.startX;
        const height = y - this.startY;
        
        this.ctx.beginPath();
        this.ctx.rect(this.startX, this.startY, width, height);
        this.ctx.stroke();
    },
    
    // 圆形绘画
    drawCircle(x, y) {
        this.restoreCurrentState();
        const radius = Math.sqrt(Math.pow(x - this.startX, 2) + Math.pow(y - this.startY, 2));
        
        this.ctx.beginPath();
        this.ctx.arc(this.startX, this.startY, radius, 0, Math.PI * 2);
        this.ctx.stroke();
    },
    
    // 触摸事件处理
    handleTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousedown', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        this.canvas.dispatchEvent(mouseEvent);
    },
    
    handleTouchMove(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousemove', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        this.canvas.dispatchEvent(mouseEvent);
    },
    
    // 键盘快捷键处理
    handleKeyboard(e) {
        if (App.currentSection !== 'drawing') return;
        
        // 检查是否在输入框中
        const activeElement = document.activeElement;
        if (activeElement && ['INPUT', 'TEXTAREA'].includes(activeElement.tagName)) {
            return;
        }
        
        switch (e.key.toLowerCase()) {
            case 'b':
                this.setTool('brush');
                break;
            case 'e':
                this.setTool('eraser');
                break;
            case 's':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.saveDrawing();
                } else {
                    this.setTool('spray');
                }
                break;
            case 'l':
                this.setTool('line');
                break;
            case 'r':
                this.setTool('rectangle');
                break;
            case 'c':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.confirmClear();
                } else {
                    this.setTool('circle');
                }
                break;
            case 'z':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    if (e.shiftKey) {
                        this.redo();
                    } else {
                        this.undo();
                    }
                }
                break;
            case '[':
                this.changeBrushSize(-1);
                break;
            case ']':
                this.changeBrushSize(1);
                break;
        }
    },
    
    // 设置工具
    setTool(tool) {
        if (this.tools[tool]) {
            this.currentTool = tool;
            this.canvas.style.cursor = this.tools[tool].cursor;
            this.updateToolbar();
            this.updateCursor();
            
            Utils.showNotification(`已切换到${this.getToolName(tool)}`, 'info', 1000);
        }
    },
    
    // 获取工具名称
    getToolName(tool) {
        const names = {
            brush: '画笔',
            eraser: '橡皮擦',
            spray: '喷枪',
            line: '直线',
            rectangle: '矩形',
            circle: '圆形'
        };
        return names[tool] || tool;
    },
    
    // 改变画笔大小
    changeBrushSize(delta) {
        this.brushSize = Math.max(1, Math.min(50, this.brushSize + delta));
        
        const brushSizeInput = document.getElementById('brush-size');
        const brushSizeDisplay = document.getElementById('brush-size-display');
        
        if (brushSizeInput) brushSizeInput.value = this.brushSize;
        if (brushSizeDisplay) brushSizeDisplay.textContent = this.brushSize;
        
        this.updateCursor();
    },
    
    // 更新光标
    updateCursor() {
        // 根据画笔大小创建自定义光标
        const size = Math.min(this.brushSize * 2, 32);
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        
        const ctx = canvas.getContext('2d');
        ctx.strokeStyle = this.currentTool === 'eraser' ? '#ff0000' : '#000000';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2);
        ctx.stroke();
        
        const dataURL = canvas.toDataURL();
        this.canvas.style.cursor = `url(${dataURL}) ${size/2} ${size/2}, crosshair`;
    },
    
    // 清空画布
    clearCanvas() {
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    },
    
    // 确认清空
    confirmClear() {
        if (confirm('确定要清空画布吗？此操作不可撤销。')) {
            this.clearCanvas();
            this.saveState();
            Utils.showNotification('画布已清空', 'success');
        }
    },
    
    // 保存状态
    saveState() {
        this.historyStep++;
        if (this.historyStep < this.drawingHistory.length) {
            this.drawingHistory.length = this.historyStep;
        }
        
        this.drawingHistory.push(this.canvas.toDataURL());
        
        if (this.drawingHistory.length > this.maxHistorySteps) {
            this.drawingHistory.shift();
            this.historyStep--;
        }
    },
    
    // 保存当前状态（临时）
    saveCurrentState() {
        this.tempState = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
    },
    
    // 恢复当前状态（临时）
    restoreCurrentState() {
        if (this.tempState) {
            this.ctx.putImageData(this.tempState, 0, 0);
        }
    },
    
    // 撤销
    undo() {
        if (this.historyStep > 0) {
            this.historyStep--;
            this.restoreState();
            Utils.showNotification('已撤销', 'info', 1000);
        } else {
            Utils.showNotification('没有可撤销的操作', 'warning', 1000);
        }
    },
    
    // 重做
    redo() {
        if (this.historyStep < this.drawingHistory.length - 1) {
            this.historyStep++;
            this.restoreState();
            Utils.showNotification('已重做', 'info', 1000);
        } else {
            Utils.showNotification('没有可重做的操作', 'warning', 1000);
        }
    },
    
    // 恢复状态
    restoreState() {
        const img = new Image();
        img.onload = () => {
            this.clearCanvas();
            this.ctx.drawImage(img, 0, 0);
        };
        img.src = this.drawingHistory[this.historyStep];
    },
    
    // 保存绘画
    saveDrawing() {
        try {
            const dataURL = this.canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = dataURL;
            link.download = `drawing_${new Date().getTime()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            Utils.showNotification('绘画已保存', 'success');
            this.playSuccessSound();
        } catch (error) {
            console.error('保存失败:', error);
            Utils.showNotification('保存失败', 'error');
        }
    },
    
    // 创建工具栏
    createToolbar() {
        const toolsContainer = document.querySelector('.drawing-tools');
        if (!toolsContainer) return;
        
        const toolbar = document.createElement('div');
        toolbar.className = 'drawing-toolbar';
        toolbar.innerHTML = `
            <div class="tool-group">
                <label>工具:</label>
                <div class="tool-buttons">
                    <button class="tool-btn active" data-tool="brush" title="画笔 (B)">🖌️</button>
                    <button class="tool-btn" data-tool="eraser" title="橡皮擦 (E)">🧽</button>
                    <button class="tool-btn" data-tool="spray" title="喷枪 (S)">🎨</button>
                    <button class="tool-btn" data-tool="line" title="直线 (L)">📏</button>
                    <button class="tool-btn" data-tool="rectangle" title="矩形 (R)">⬛</button>
                    <button class="tool-btn" data-tool="circle" title="圆形 (C)">⭕</button>
                </div>
            </div>
            <div class="tool-group">
                <button class="tool-btn secondary" onclick="DrawingTool.undo()" title="撤销 (Ctrl+Z)">↶</button>
                <button class="tool-btn secondary" onclick="DrawingTool.redo()" title="重做 (Ctrl+Shift+Z)">↷</button>
            </div>
        `;
        
        toolsContainer.appendChild(toolbar);
        
        // 绑定工具按钮事件
        toolbar.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
            btn.addEventListener('click', () => {
                const tool = btn.dataset.tool;
                this.setTool(tool);
            });
        });
    },
    
    // 更新工具栏
    updateToolbar() {
        const toolbar = document.querySelector('.drawing-toolbar');
        if (!toolbar) return;
        
        toolbar.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
            if (btn.dataset.tool === this.currentTool) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    },
    
    // 加载图片到画布
    loadImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                this.clearCanvas();
                
                // 计算缩放比例
                const scale = Math.min(
                    this.canvas.width / img.width,
                    this.canvas.height / img.height
                );
                
                const width = img.width * scale;
                const height = img.height * scale;
                const x = (this.canvas.width - width) / 2;
                const y = (this.canvas.height - height) / 2;
                
                this.ctx.drawImage(img, x, y, width, height);
                this.saveState();
                
                Utils.showNotification('图片已加载', 'success');
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    },
    
    // 播放绘画音效
    playDrawingSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('draw');
        }
    },
    
    // 播放成功音效
    playSuccessSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('success');
        }
    },
    
    // 获取绘画统计信息
    getDrawingStats() {
        return {
            historySteps: this.drawingHistory.length,
            currentStep: this.historyStep,
            currentTool: this.currentTool,
            brushSize: this.brushSize,
            brushColor: this.brushColor,
            canvasSize: {
                width: this.canvas.width,
                height: this.canvas.height
            }
        };
    }
};

// 绘画滤镜
const DrawingFilters = {
    // 应用滤镜
    applyFilter(canvas, filterType) {
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        switch (filterType) {
            case 'grayscale':
                this.grayscale(data);
                break;
            case 'sepia':
                this.sepia(data);
                break;
            case 'invert':
                this.invert(data);
                break;
            case 'blur':
                return this.blur(canvas);
            case 'sharpen':
                return this.sharpen(canvas);
            case 'emboss':
                return this.emboss(canvas);
        }
        
        ctx.putImageData(imageData, 0, 0);
    },
    
    // 灰度滤镜
    grayscale(data) {
        for (let i = 0; i < data.length; i += 4) {
            const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
            data[i] = gray;
            data[i + 1] = gray;
            data[i + 2] = gray;
        }
    },
    
    // 棕褐色滤镜
    sepia(data) {
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            data[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
            data[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
            data[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
        }
    },
    
    // 反色滤镜
    invert(data) {
        for (let i = 0; i < data.length; i += 4) {
            data[i] = 255 - data[i];
            data[i + 1] = 255 - data[i + 1];
            data[i + 2] = 255 - data[i + 2];
        }
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        DrawingTool.init();
        
        // 添加拖拽支持
        const canvas = document.getElementById('drawing-canvas');
        if (canvas) {
            canvas.addEventListener('dragover', (e) => {
                e.preventDefault();
                canvas.style.borderColor = 'var(--primary-color)';
            });
            
            canvas.addEventListener('dragleave', () => {
                canvas.style.borderColor = 'var(--border-color)';
            });
            
            canvas.addEventListener('drop', (e) => {
                e.preventDefault();
                canvas.style.borderColor = 'var(--border-color)';
                
                const files = e.dataTransfer.files;
                if (files.length > 0 && files[0].type.startsWith('image/')) {
                    DrawingTool.loadImage(files[0]);
                }
            });
        }
    }, 300);
});

// 导出绘画工具
window.DrawingTool = DrawingTool;
window.DrawingFilters = DrawingFilters;
