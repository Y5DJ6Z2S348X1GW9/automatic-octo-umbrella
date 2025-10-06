// 生成器模块 - 随机名字生成器、引言生成器、密码生成器等

// 生成器管理器
const GeneratorManager = {
    history: new Map(),
    maxHistorySize: 50,
    
    // 初始化生成器
    init() {
        this.bindEvents();
        this.loadHistory();
    },
    
    // 绑定事件
    bindEvents() {
        // 名字生成器
        const generateNameBtn = document.getElementById('generate-name');
        if (generateNameBtn) {
            generateNameBtn.addEventListener('click', () => {
                NameGenerator.generate();
            });
        }
        
        // 引言生成器
        const generateQuoteBtn = document.getElementById('generate-quote');
        if (generateQuoteBtn) {
            generateQuoteBtn.addEventListener('click', () => {
                QuoteGenerator.generate();
            });
        }
        
        // 密码生成器
        const generatePasswordBtn = document.getElementById('generate-password');
        const copyPasswordBtn = document.getElementById('copy-password');
        
        if (generatePasswordBtn) {
            generatePasswordBtn.addEventListener('click', () => {
                PasswordGenerator.generate();
            });
        }
        
        if (copyPasswordBtn) {
            copyPasswordBtn.addEventListener('click', () => {
                PasswordGenerator.copyPassword();
            });
        }
        
        // 密码长度变化
        const passwordLengthInput = document.getElementById('password-length');
        if (passwordLengthInput) {
            passwordLengthInput.addEventListener('input', () => {
                PasswordGenerator.generate();
            });
        }
        
        // 包含符号变化
        const includeSymbolsInput = document.getElementById('include-symbols');
        if (includeSymbolsInput) {
            includeSymbolsInput.addEventListener('change', () => {
                PasswordGenerator.generate();
            });
        }
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            if (App.currentSection === 'generators' && !this.isInputFocused()) {
                if (e.key === 'n' || e.key === 'N') {
                    e.preventDefault();
                    NameGenerator.generate();
                } else if (e.key === 'q' || e.key === 'Q') {
                    e.preventDefault();
                    QuoteGenerator.generate();
                } else if (e.key === 'p' || e.key === 'P') {
                    e.preventDefault();
                    PasswordGenerator.generate();
                }
            }
        });
    },
    
    // 检查是否有输入框获得焦点
    isInputFocused() {
        const activeElement = document.activeElement;
        return activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeElement.tagName);
    },
    
    // 添加到历史记录
    addToHistory(type, item) {
        const key = type;
        let history = this.history.get(key) || [];
        
        // 避免重复
        history = history.filter(h => h.content !== item.content);
        history.unshift(item);
        
        // 限制历史记录长度
        if (history.length > this.maxHistorySize) {
            history = history.slice(0, this.maxHistorySize);
        }
        
        this.history.set(key, history);
        this.saveHistory();
    },
    
    // 保存历史记录
    saveHistory() {
        const historyObj = Object.fromEntries(this.history);
        Storage.save('generator-history', historyObj);
    },
    
    // 加载历史记录
    loadHistory() {
        const historyObj = Storage.load('generator-history', {});
        this.history = new Map(Object.entries(historyObj));
    },
    
    // 获取历史记录
    getHistory(type) {
        return this.history.get(type) || [];
    }
};

// 名字生成器
const NameGenerator = {
    chineseFirstNames: ['李', '王', '张', '刘', '陈', '杨', '赵', '黄', '周', '吴', '徐', '孙', '胡', '朱', '高', '林', '何', '郭', '马', '罗'],
    chineseLastNames: ['伟', '芳', '娜', '秀英', '敏', '静', '丽', '强', '磊', '军', '洋', '勇', '艳', '杰', '娟', '涛', '明', '超', '秀兰', '霞'],
    
    englishFirstNames: ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Christopher', 'Karen'],
    englishLastNames: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'],
    
    fantasyPrefixes: ['Aer', 'Ael', 'Bel', 'Cel', 'Del', 'Eld', 'Fel', 'Gel', 'Hel', 'Iel', 'Jel', 'Kel', 'Lel', 'Mel', 'Nel', 'Oel', 'Pel', 'Qel', 'Rel', 'Sel'],
    fantasySuffixes: ['ion', 'ius', 'orn', 'eth', 'ara', 'iel', 'wen', 'lyn', 'dor', 'mir', 'tar', 'win', 'dar', 'gar', 'var', 'nor', 'thor', 'vor', 'mor', 'lor'],
    
    currentName: '',
    
    // 生成名字
    generate() {
        const typeSelect = document.getElementById('name-type');
        const type = typeSelect ? typeSelect.value : 'chinese';
        
        let name = '';
        
        switch (type) {
            case 'chinese':
                name = this.generateChineseName();
                break;
            case 'english':
                name = this.generateEnglishName();
                break;
            case 'fantasy':
                name = this.generateFantasyName();
                break;
        }
        
        this.currentName = name;
        this.displayName(name);
        this.addToHistory(name, type);
        this.playGenerateSound();
        
        return name;
    },
    
    // 生成中文名字
    generateChineseName() {
        const firstName = Utils.randomElement(this.chineseFirstNames);
        const lastName = Utils.randomElement(this.chineseLastNames);
        
        // 可能生成双字名
        if (Math.random() > 0.6) {
            const lastName2 = Utils.randomElement(this.chineseLastNames);
            return firstName + lastName + lastName2;
        }
        
        return firstName + lastName;
    },
    
    // 生成英文名字
    generateEnglishName() {
        const firstName = Utils.randomElement(this.englishFirstNames);
        const lastName = Utils.randomElement(this.englishLastNames);
        return `${firstName} ${lastName}`;
    },
    
    // 生成幻想名字
    generateFantasyName() {
        const prefix = Utils.randomElement(this.fantasyPrefixes);
        const suffix = Utils.randomElement(this.fantasySuffixes);
        return prefix + suffix;
    },
    
    // 显示名字
    displayName(name) {
        const resultEl = document.getElementById('name-result');
        if (resultEl) {
            resultEl.textContent = name;
            resultEl.classList.add('generating');
            
            setTimeout(() => {
                resultEl.classList.remove('generating');
            }, 500);
            
            // 点击复制
            resultEl.onclick = () => {
                Utils.copyToClipboard(name);
            };
        }
    },
    
    // 添加到历史记录
    addToHistory(name, type) {
        GeneratorManager.addToHistory('names', {
            content: name,
            type: type,
            timestamp: Date.now()
        });
    },
    
    // 播放生成音效
    playGenerateSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('generate');
        }
    }
};

// 引言生成器
const QuoteGenerator = {
    quotes: [
        "成功不是终点，失败不是致命的，继续前进的勇气才是最重要的。",
        "生活就像骑自行车，想保持平衡就得往前走。",
        "不要等待机会，而要创造机会。",
        "今天的成就是昨天的积累，明天的成功靠今天的努力。",
        "困难是人生的教科书，挫折是成长的垫脚石。",
        "相信自己，你比想象中更强大。",
        "每一个不曾起舞的日子，都是对生命的辜负。",
        "世界上只有一种真正的英雄主义，就是认清生活的真相后依然热爱生活。",
        "做你自己，因为别人都有人做了。",
        "梦想是一个天真的词，实现梦想是个残酷的词。",
        "不要害怕你的生活将要结束，应该担心你的生活永远不会真正开始。",
        "生命不在于长短，而在于是否痛快地活过。",
        "要么出众，要么出局。",
        "人生没有彩排，每一天都是现场直播。",
        "与其抱怨黑暗，不如点亮蜡烛。",
        "成功的秘诀就是每天都进步一点点。",
        "人生最大的敌人是自己，最大的失败是自大。",
        "时间是治愈创伤的良药，也是检验真理的标准。",
        "勇敢的人不是不害怕，而是带着恐惧前行。",
        "生活的美好不在于你拥有多少，而在于你感恩多少。"
    ],
    
    inspirationalQuotes: [
        "The only way to do great work is to love what you do. - Steve Jobs",
        "Innovation distinguishes between a leader and a follower. - Steve Jobs",
        "Stay hungry, stay foolish. - Steve Jobs",
        "The future belongs to those who believe in the beauty of their dreams. - Eleanor Roosevelt",
        "It is during our darkest moments that we must focus to see the light. - Aristotle",
        "Success is not final, failure is not fatal: it is the courage to continue that counts. - Winston Churchill",
        "The only impossible journey is the one you never begin. - Tony Robbins",
        "In the end, we will remember not the words of our enemies, but the silence of our friends. - Martin Luther King Jr."
    ],
    
    currentQuote: '',
    
    // 生成引言
    generate() {
        const allQuotes = [...this.quotes, ...this.inspirationalQuotes];
        const quote = Utils.randomElement(allQuotes);
        
        this.currentQuote = quote;
        this.displayQuote(quote);
        this.addToHistory(quote);
        this.playGenerateSound();
        
        return quote;
    },
    
    // 显示引言
    displayQuote(quote) {
        const resultEl = document.getElementById('quote-result');
        if (resultEl) {
            resultEl.classList.add('generating');
            
            setTimeout(() => {
                resultEl.textContent = quote;
                resultEl.classList.remove('generating');
            }, 300);
            
            // 点击复制
            resultEl.onclick = () => {
                Utils.copyToClipboard(quote);
            };
        }
    },
    
    // 添加到历史记录
    addToHistory(quote) {
        GeneratorManager.addToHistory('quotes', {
            content: quote,
            timestamp: Date.now()
        });
    },
    
    // 播放生成音效
    playGenerateSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('generate');
        }
    }
};

// 密码生成器
const PasswordGenerator = {
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
    
    currentPassword: '',
    
    // 生成密码
    generate() {
        const lengthInput = document.getElementById('password-length');
        const includeSymbolsInput = document.getElementById('include-symbols');
        
        const length = lengthInput ? parseInt(lengthInput.value) : 12;
        const includeSymbols = includeSymbolsInput ? includeSymbolsInput.checked : true;
        
        let chars = this.lowercase + this.uppercase + this.numbers;
        if (includeSymbols) {
            chars += this.symbols;
        }
        
        let password = '';
        
        // 确保至少包含一个小写字母、大写字母和数字
        password += Utils.randomElement(this.lowercase);
        password += Utils.randomElement(this.uppercase);
        password += Utils.randomElement(this.numbers);
        
        if (includeSymbols) {
            password += Utils.randomElement(this.symbols);
        }
        
        // 生成剩余字符
        for (let i = password.length; i < length; i++) {
            password += Utils.randomElement(chars);
        }
        
        // 打乱密码字符顺序
        password = this.shuffleString(password);
        
        this.currentPassword = password;
        this.displayPassword(password);
        this.addToHistory(password, length, includeSymbols);
        this.playGenerateSound();
        
        return password;
    },
    
    // 打乱字符串
    shuffleString(str) {
        const array = str.split('');
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array.join('');
    },
    
    // 显示密码
    displayPassword(password) {
        const resultEl = document.getElementById('password-result');
        if (resultEl) {
            resultEl.textContent = password;
            resultEl.style.fontFamily = 'Courier New, monospace';
            
            // 点击复制
            resultEl.onclick = () => {
                this.copyPassword();
            };
        }
        
        // 更新复制按钮状态
        const copyBtn = document.getElementById('copy-password');
        if (copyBtn) {
            copyBtn.disabled = false;
            copyBtn.classList.remove('copy-success');
        }
    },
    
    // 复制密码
    async copyPassword() {
        if (!this.currentPassword) {
            Utils.showNotification('请先生成密码', 'warning');
            return;
        }
        
        const success = await Utils.copyToClipboard(this.currentPassword);
        if (success) {
            const copyBtn = document.getElementById('copy-password');
            if (copyBtn) {
                copyBtn.classList.add('copy-success');
                copyBtn.textContent = '已复制';
                
                setTimeout(() => {
                    copyBtn.classList.remove('copy-success');
                    copyBtn.textContent = '复制';
                }, 2000);
            }
        }
    },
    
    // 添加到历史记录
    addToHistory(password, length, includeSymbols) {
        GeneratorManager.addToHistory('passwords', {
            content: password,
            length: length,
            includeSymbols: includeSymbols,
            timestamp: Date.now(),
            strength: this.calculateStrength(password)
        });
    },
    
    // 计算密码强度
    calculateStrength(password) {
        let score = 0;
        
        // 长度得分
        if (password.length >= 8) score += 25;
        if (password.length >= 12) score += 25;
        
        // 字符类型得分
        if (/[a-z]/.test(password)) score += 10;
        if (/[A-Z]/.test(password)) score += 10;
        if (/[0-9]/.test(password)) score += 10;
        if (/[^a-zA-Z0-9]/.test(password)) score += 20;
        
        if (score < 50) return '弱';
        if (score < 80) return '中';
        return '强';
    },
    
    // 播放生成音效
    playGenerateSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('generate');
        }
    }
};

// 其他生成器
const OtherGenerators = {
    // 生成随机数
    generateRandomNumber(min = 1, max = 100) {
        return Utils.random(min, max);
    },
    
    // 生成随机颜色
    generateRandomColor() {
        return Utils.randomColor();
    },
    
    // 生成随机日期
    generateRandomDate(startYear = 1990, endYear = 2030) {
        const start = new Date(startYear, 0, 1);
        const end = new Date(endYear, 11, 31);
        
        const randomTime = start.getTime() + Math.random() * (end.getTime() - start.getTime());
        return new Date(randomTime);
    },
    
    // 生成随机UUID
    generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    },
    
    // 生成随机IP地址
    generateRandomIP() {
        return `${Utils.random(1, 255)}.${Utils.random(0, 255)}.${Utils.random(0, 255)}.${Utils.random(1, 255)}`;
    },
    
    // 生成随机MAC地址
    generateRandomMAC() {
        const hex = '0123456789ABCDEF';
        let mac = '';
        for (let i = 0; i < 6; i++) {
            if (i > 0) mac += ':';
            mac += hex[Math.floor(Math.random() * 16)];
            mac += hex[Math.floor(Math.random() * 16)];
        }
        return mac;
    }
};

// 历史记录查看器
const HistoryViewer = {
    // 显示历史记录
    show(type) {
        const history = GeneratorManager.getHistory(type);
        if (history.length === 0) {
            Utils.showNotification('没有历史记录', 'info');
            return;
        }
        
        const modal = this.createModal(type, history);
        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('active'), 10);
    },
    
    // 创建历史记录模态框
    createModal(type, history) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">${this.getTypeTitle(type)}历史记录</h3>
                    <button class="modal-close">×</button>
                </div>
                <div class="modal-body">
                    <div class="history-list">
                        ${this.generateHistoryHTML(history)}
                    </div>
                </div>
            </div>
        `;
        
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
        
        return modal;
    },
    
    // 获取类型标题
    getTypeTitle(type) {
        const titles = {
            names: '名字',
            quotes: '引言',
            passwords: '密码'
        };
        return titles[type] || type;
    },
    
    // 生成历史记录HTML
    generateHistoryHTML(history) {
        return history.map(item => `
            <div class="history-item">
                <div class="history-content">${item.content}</div>
                <div class="history-meta">
                    ${new Date(item.timestamp).toLocaleString()}
                    ${item.type ? `· ${item.type}` : ''}
                    ${item.strength ? `· 强度: ${item.strength}` : ''}
                </div>
            </div>
        `).join('');
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        GeneratorManager.init();
        
        // 自动生成初始内容
        NameGenerator.generate();
        QuoteGenerator.generate();
        PasswordGenerator.generate();
        
        // 添加历史记录按钮
        const generatorsSection = document.getElementById('generators');
        if (generatorsSection) {
            const historyBtn = document.createElement('button');
            historyBtn.className = 'tool-btn secondary';
            historyBtn.textContent = '查看历史记录';
            historyBtn.style.marginTop = 'var(--spacing-lg)';
            historyBtn.addEventListener('click', () => {
                const menu = document.createElement('div');
                menu.className = 'quick-nav-menu active';
                menu.innerHTML = `
                    <div class="quick-nav-backdrop"></div>
                    <div class="quick-nav-content">
                        <div class="quick-nav-header">
                            <h3>选择历史记录类型</h3>
                            <button class="quick-nav-close">×</button>
                        </div>
                        <div class="quick-nav-items">
                            <div class="quick-nav-item" data-type="names">
                                <div class="quick-nav-text">名字历史记录</div>
                            </div>
                            <div class="quick-nav-item" data-type="quotes">
                                <div class="quick-nav-text">引言历史记录</div>
                            </div>
                            <div class="quick-nav-item" data-type="passwords">
                                <div class="quick-nav-text">密码历史记录</div>
                            </div>
                        </div>
                    </div>
                `;
                
                document.body.appendChild(menu);
                
                menu.querySelector('.quick-nav-close').addEventListener('click', () => {
                    menu.remove();
                });
                
                menu.querySelector('.quick-nav-backdrop').addEventListener('click', () => {
                    menu.remove();
                });
                
                menu.querySelectorAll('.quick-nav-item').forEach(item => {
                    item.addEventListener('click', () => {
                        const type = item.dataset.type;
                        HistoryViewer.show(type);
                        menu.remove();
                    });
                });
            });
            
            generatorsSection.appendChild(historyBtn);
        }
    }, 300);
});

// 导出生成器对象
window.GeneratorManager = GeneratorManager;
window.NameGenerator = NameGenerator;
window.QuoteGenerator = QuoteGenerator;
window.PasswordGenerator = PasswordGenerator;
window.OtherGenerators = OtherGenerators;
window.HistoryViewer = HistoryViewer;
