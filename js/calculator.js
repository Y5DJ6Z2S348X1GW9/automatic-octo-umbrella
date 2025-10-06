// 计算器模块 - 趣味计算器功能

// 计算器管理器
const Calculator = {
    currentInput: '0',
    previousInput: '',
    operator: null,
    waitingForNewInput: false,
    history: [],
    maxHistorySize: 100,
    
    // 初始化计算器
    init() {
        this.bindEvents();
        this.loadHistory();
        this.updateDisplay();
    },
    
    // 绑定事件
    bindEvents() {
        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (App.currentSection === 'calculator') {
                this.handleKeyboard(e);
            }
        });
        
        // 年龄计算器
        const calculateAgeBtn = document.querySelector('button[onclick="calculateAge()"]');
        if (calculateAgeBtn) {
            calculateAgeBtn.onclick = () => this.calculateAge();
        }
        
        // BMI计算器
        const calculateBMIBtn = document.querySelector('button[onclick="calculateBMI()"]');
        if (calculateBMIBtn) {
            calculateBMIBtn.onclick = () => this.calculateBMI();
        }
    },
    
    // 键盘事件处理
    handleKeyboard(e) {
        const activeElement = document.activeElement;
        if (activeElement && ['INPUT', 'TEXTAREA'].includes(activeElement.tagName)) {
            return;
        }
        
        e.preventDefault();
        
        if (e.key >= '0' && e.key <= '9') {
            this.addNumber(e.key);
        } else if (e.key === '.') {
            this.addNumber('.');
        } else if (e.key === '+') {
            this.addOperator('+');
        } else if (e.key === '-') {
            this.addOperator('-');
        } else if (e.key === '*') {
            this.addOperator('×');
        } else if (e.key === '/') {
            this.addOperator('÷');
        } else if (e.key === 'Enter' || e.key === '=') {
            this.calculateResult();
        } else if (e.key === 'Escape') {
            this.clearCalculator();
        } else if (e.key === 'Backspace') {
            this.deleteLast();
        } else if (e.key === '%') {
            this.calculatePercentage();
        }
    },
    
    // 更新显示
    updateDisplay() {
        const resultEl = document.getElementById('calc-result');
        const expressionEl = document.getElementById('calc-expression');
        
        if (resultEl) {
            resultEl.textContent = this.formatNumber(this.currentInput);
        }
        
        if (expressionEl) {
            let expression = '';
            if (this.previousInput && this.operator) {
                expression = `${this.formatNumber(this.previousInput)} ${this.operator}`;
                if (!this.waitingForNewInput) {
                    expression += ` ${this.formatNumber(this.currentInput)}`;
                }
            }
            expressionEl.textContent = expression;
        }
    },
    
    // 格式化数字显示
    formatNumber(num) {
        if (num === '') return '0';
        
        const number = parseFloat(num);
        if (isNaN(number)) return '0';
        
        // 处理科学记数法
        if (Math.abs(number) >= 1e12 || (Math.abs(number) < 1e-6 && number !== 0)) {
            return number.toExponential(6);
        }
        
        // 处理小数位数
        if (number % 1 === 0) {
            return number.toLocaleString();
        } else {
            return parseFloat(number.toFixed(10)).toLocaleString();
        }
    },
    
    // 添加数字
    addNumber(num) {
        if (this.waitingForNewInput) {
            this.currentInput = num === '.' ? '0.' : num;
            this.waitingForNewInput = false;
        } else {
            if (num === '.' && this.currentInput.includes('.')) {
                return;
            }
            
            if (this.currentInput === '0' && num !== '.') {
                this.currentInput = num;
            } else {
                this.currentInput += num;
            }
        }
        
        this.updateDisplay();
        this.playClickSound();
    },
    
    // 添加运算符
    addOperator(op) {
        if (this.operator && !this.waitingForNewInput) {
            this.calculateResult();
        }
        
        this.previousInput = this.currentInput;
        this.operator = op;
        this.waitingForNewInput = true;
        
        this.updateDisplay();
        this.playClickSound();
    },
    
    // 计算结果
    calculateResult() {
        if (!this.operator || this.waitingForNewInput) {
            return;
        }
        
        const prev = parseFloat(this.previousInput);
        const current = parseFloat(this.currentInput);
        let result = 0;
        
        if (isNaN(prev) || isNaN(current)) {
            this.showError('数字格式错误');
            return;
        }
        
        switch (this.operator) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '×':
                result = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    this.showError('不能除以零');
                    return;
                }
                result = prev / current;
                break;
            default:
                return;
        }
        
        // 添加到历史记录
        this.addToHistory(`${this.previousInput} ${this.operator} ${this.currentInput} = ${result}`);
        
        this.currentInput = result.toString();
        this.previousInput = '';
        this.operator = null;
        this.waitingForNewInput = true;
        
        this.updateDisplay();
        this.playResultSound();
        
        // 添加计算动画
        const resultEl = document.getElementById('calc-result');
        if (resultEl) {
            Animation.pulse(resultEl, 1.1, 300);
        }
    },
    
    // 清空计算器
    clearCalculator() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.waitingForNewInput = false;
        
        this.updateDisplay();
        this.playClearSound();
    },
    
    // 删除最后一位
    deleteLast() {
        if (this.waitingForNewInput) {
            return;
        }
        
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
        
        this.updateDisplay();
        this.playClickSound();
    },
    
    // 计算百分比
    calculatePercentage() {
        const current = parseFloat(this.currentInput);
        if (!isNaN(current)) {
            this.currentInput = (current / 100).toString();
            this.updateDisplay();
            this.playClickSound();
        }
    },
    
    // 显示错误
    showError(message) {
        const resultEl = document.getElementById('calc-result');
        if (resultEl) {
            resultEl.textContent = 'ERROR';
            Animation.shake(resultEl);
        }
        
        Utils.showNotification(message, 'error');
        this.playErrorSound();
        
        setTimeout(() => {
            this.clearCalculator();
        }, 2000);
    },
    
    // 计算年龄
    calculateAge() {
        const birthDateInput = document.getElementById('birth-date');
        const resultEl = document.getElementById('age-result');
        
        if (!birthDateInput || !resultEl) return;
        
        const birthDate = new Date(birthDateInput.value);
        if (!birthDateInput.value || isNaN(birthDate)) {
            resultEl.textContent = '请选择有效的出生日期';
            return;
        }
        
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        // 计算详细信息
        const nextBirthday = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());
        if (nextBirthday < today) {
            nextBirthday.setFullYear(today.getFullYear() + 1);
        }
        
        const daysUntilBirthday = Math.ceil((nextBirthday - today) / (1000 * 60 * 60 * 24));
        const totalDays = Math.floor((today - birthDate) / (1000 * 60 * 60 * 24));
        
        resultEl.innerHTML = `
            <div><strong>${age} 岁</strong></div>
            <div style="font-size: var(--font-sm); color: var(--text-secondary); margin-top: var(--spacing-xs);">
                距离下次生日还有 ${daysUntilBirthday} 天<br>
                您已经在地球上生活了 ${totalDays.toLocaleString()} 天
            </div>
        `;
        
        this.playResultSound();
    },
    
    // 计算BMI
    calculateBMI() {
        const heightInput = document.getElementById('height');
        const weightInput = document.getElementById('weight');
        const resultEl = document.getElementById('bmi-result');
        
        if (!heightInput || !weightInput || !resultEl) return;
        
        const height = parseFloat(heightInput.value);
        const weight = parseFloat(weightInput.value);
        
        if (!height || !weight || height <= 0 || weight <= 0) {
            resultEl.textContent = '请输入有效的身高和体重';
            return;
        }
        
        const heightInMeters = height / 100;
        const bmi = weight / (heightInMeters * heightInMeters);
        
        let category = '';
        let color = '';
        
        if (bmi < 18.5) {
            category = '偏瘦';
            color = 'var(--warning-color)';
        } else if (bmi < 25) {
            category = '正常';
            color = 'var(--success-color)';
        } else if (bmi < 30) {
            category = '超重';
            color = 'var(--warning-color)';
        } else {
            category = '肥胖';
            color = 'var(--error-color)';
        }
        
        resultEl.innerHTML = `
            <div><strong style="color: ${color};">BMI: ${bmi.toFixed(1)}</strong></div>
            <div style="font-size: var(--font-sm); color: var(--text-secondary); margin-top: var(--spacing-xs);">
                体重状态: <span style="color: ${color};">${category}</span><br>
                建议定期监测体重变化
            </div>
        `;
        
        this.playResultSound();
    },
    
    // 添加到历史记录
    addToHistory(calculation) {
        this.history.unshift({
            calculation: calculation,
            timestamp: new Date().toLocaleString()
        });
        
        if (this.history.length > this.maxHistorySize) {
            this.history.pop();
        }
        
        this.saveHistory();
    },
    
    // 保存历史记录
    saveHistory() {
        Storage.save('calculator-history', this.history);
    },
    
    // 加载历史记录
    loadHistory() {
        this.history = Storage.load('calculator-history', []);
    },
    
    // 显示历史记录
    showHistory() {
        if (this.history.length === 0) {
            Utils.showNotification('暂无计算历史', 'info');
            return;
        }
        
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">计算历史</h3>
                    <button class="modal-close">×</button>
                </div>
                <div class="modal-body">
                    <div class="calculator-history">
                        ${this.history.map(item => `
                            <div class="history-item">
                                <div class="history-calculation">${item.calculation}</div>
                                <div class="history-time">${item.timestamp}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('active'), 10);
        
        // 绑定关闭事件
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
                setTimeout(() => modal.remove(), 300);
            }
        });
    },
    
    // 科学计算器功能
    calculateSquare() {
        const current = parseFloat(this.currentInput);
        if (!isNaN(current)) {
            this.currentInput = (current * current).toString();
            this.updateDisplay();
            this.addToHistory(`${current}² = ${this.currentInput}`);
        }
    },
    
    calculateSquareRoot() {
        const current = parseFloat(this.currentInput);
        if (!isNaN(current) && current >= 0) {
            this.currentInput = Math.sqrt(current).toString();
            this.updateDisplay();
            this.addToHistory(`√${current} = ${this.currentInput}`);
        } else {
            this.showError('无法计算负数的平方根');
        }
    },
    
    calculateSin() {
        const current = parseFloat(this.currentInput);
        if (!isNaN(current)) {
            const result = Math.sin(current * Math.PI / 180);
            this.currentInput = result.toString();
            this.updateDisplay();
            this.addToHistory(`sin(${current}°) = ${this.currentInput}`);
        }
    },
    
    calculateCos() {
        const current = parseFloat(this.currentInput);
        if (!isNaN(current)) {
            const result = Math.cos(current * Math.PI / 180);
            this.currentInput = result.toString();
            this.updateDisplay();
            this.addToHistory(`cos(${current}°) = ${this.currentInput}`);
        }
    },
    
    calculateTan() {
        const current = parseFloat(this.currentInput);
        if (!isNaN(current)) {
            const result = Math.tan(current * Math.PI / 180);
            this.currentInput = result.toString();
            this.updateDisplay();
            this.addToHistory(`tan(${current}°) = ${this.currentInput}`);
        }
    },
    
    calculateLog() {
        const current = parseFloat(this.currentInput);
        if (!isNaN(current) && current > 0) {
            this.currentInput = Math.log10(current).toString();
            this.updateDisplay();
            this.addToHistory(`log(${current}) = ${this.currentInput}`);
        } else {
            this.showError('对数的真数必须大于0');
        }
    },
    
    calculateLn() {
        const current = parseFloat(this.currentInput);
        if (!isNaN(current) && current > 0) {
            this.currentInput = Math.log(current).toString();
            this.updateDisplay();
            this.addToHistory(`ln(${current}) = ${this.currentInput}`);
        } else {
            this.showError('自然对数的真数必须大于0');
        }
    },
    
    // 播放音效
    playClickSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('calc_click');
        }
    },
    
    playResultSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('calc_result');
        }
    },
    
    playClearSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('calc_clear');
        }
    },
    
    playErrorSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('error');
        }
    }
};

// 全局函数（供HTML调用）
function addNumber(num) {
    Calculator.addNumber(num);
}

function addOperator(op) {
    Calculator.addOperator(op);
}

function calculateResult() {
    Calculator.calculateResult();
}

function clearCalculator() {
    Calculator.clearCalculator();
}

function deleteLast() {
    Calculator.deleteLast();
}

function calculatePercentage() {
    Calculator.calculatePercentage();
}

function calculateAge() {
    Calculator.calculateAge();
}

function calculateBMI() {
    Calculator.calculateBMI();
}

// 高级计算器功能
const AdvancedCalculator = {
    // 进制转换
    convertBase(number, fromBase, toBase) {
        const decimal = parseInt(number, fromBase);
        if (isNaN(decimal)) return 'Invalid number';
        return decimal.toString(toBase).toUpperCase();
    },
    
    // 单位转换
    convertLength(value, fromUnit, toUnit) {
        // 先转换为米
        const toMeters = {
            'mm': 0.001,
            'cm': 0.01,
            'm': 1,
            'km': 1000,
            'in': 0.0254,
            'ft': 0.3048,
            'yd': 0.9144,
            'mi': 1609.34
        };
        
        if (!toMeters[fromUnit] || !toMeters[toUnit]) {
            return 'Invalid unit';
        }
        
        const meters = value * toMeters[fromUnit];
        return meters / toMeters[toUnit];
    },
    
    convertWeight(value, fromUnit, toUnit) {
        // 先转换为克
        const toGrams = {
            'mg': 0.001,
            'g': 1,
            'kg': 1000,
            'oz': 28.3495,
            'lb': 453.592
        };
        
        if (!toGrams[fromUnit] || !toGrams[toUnit]) {
            return 'Invalid unit';
        }
        
        const grams = value * toGrams[fromUnit];
        return grams / toGrams[toUnit];
    },
    
    convertTemperature(value, fromUnit, toUnit) {
        let celsius;
        
        // 先转换为摄氏度
        switch (fromUnit) {
            case 'C':
                celsius = value;
                break;
            case 'F':
                celsius = (value - 32) * 5/9;
                break;
            case 'K':
                celsius = value - 273.15;
                break;
            default:
                return 'Invalid unit';
        }
        
        // 从摄氏度转换为目标单位
        switch (toUnit) {
            case 'C':
                return celsius;
            case 'F':
                return celsius * 9/5 + 32;
            case 'K':
                return celsius + 273.15;
            default:
                return 'Invalid unit';
        }
    },
    
    // 数学函数
    factorial(n) {
        if (n < 0) return NaN;
        if (n === 0 || n === 1) return 1;
        
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    },
    
    fibonacci(n) {
        if (n <= 0) return 0;
        if (n === 1) return 1;
        
        let a = 0, b = 1;
        for (let i = 2; i <= n; i++) {
            [a, b] = [b, a + b];
        }
        return b;
    },
    
    isPrime(n) {
        if (n < 2) return false;
        if (n === 2) return true;
        if (n % 2 === 0) return false;
        
        for (let i = 3; i <= Math.sqrt(n); i += 2) {
            if (n % i === 0) return false;
        }
        return true;
    },
    
    gcd(a, b) {
        while (b !== 0) {
            [a, b] = [b, a % b];
        }
        return a;
    },
    
    lcm(a, b) {
        return Math.abs(a * b) / this.gcd(a, b);
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        Calculator.init();
        
        // 添加历史记录按钮
        const calculatorSection = document.getElementById('calculator');
        if (calculatorSection) {
            const historyBtn = document.createElement('button');
            historyBtn.className = 'tool-btn secondary';
            historyBtn.textContent = '查看历史记录';
            historyBtn.style.marginTop = 'var(--spacing-lg)';
            historyBtn.addEventListener('click', () => {
                Calculator.showHistory();
            });
            
            calculatorSection.appendChild(historyBtn);
        }
    }, 300);
});

// 导出计算器对象
window.Calculator = Calculator;
window.AdvancedCalculator = AdvancedCalculator;
