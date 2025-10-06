// 游戏模块 - 记忆游戏、反应测试、点击游戏等小游戏

// 游戏管理器
const GameManager = {
    currentGame: null,
    gameStats: new Map(),
    
    // 初始化游戏
    init() {
        this.bindEvents();
        this.loadStats();
    },
    
    // 绑定事件
    bindEvents() {
        // 监听区域切换
        EventManager.on('navigationChanged', (data) => {
            if (data.from === 'games') {
                this.pauseAllGames();
            }
        });
    },
    
    // 暂停所有游戏
    pauseAllGames() {
        if (MemoryGame.isPlaying) MemoryGame.pauseGame();
        if (ReactionTest.isPlaying) ReactionTest.stopTest();
        if (ClickGame.isPlaying) ClickGame.stopGame();
    },
    
    // 保存统计数据
    saveStats() {
        const stats = Object.fromEntries(this.gameStats);
        Storage.save('game-stats', stats);
    },
    
    // 加载统计数据
    loadStats() {
        const stats = Storage.load('game-stats', {});
        this.gameStats = new Map(Object.entries(stats));
    },
    
    // 更新游戏统计
    updateStats(gameType, score, level = 1) {
        const key = gameType;
        const currentStats = this.gameStats.get(key) || {
            bestScore: 0,
            totalPlays: 0,
            totalScore: 0,
            bestLevel: 0
        };
        
        currentStats.totalPlays++;
        currentStats.totalScore += score;
        currentStats.bestScore = Math.max(currentStats.bestScore, score);
        currentStats.bestLevel = Math.max(currentStats.bestLevel, level);
        
        this.gameStats.set(key, currentStats);
        this.saveStats();
    }
};

// 记忆游戏
const MemoryGame = {
    grid: null,
    sequence: [],
    playerSequence: [],
    level: 1,
    score: 0,
    isPlaying: false,
    isShowingSequence: false,
    currentStep: 0,
    colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffc048', '#ff9ff3'],
    
    // 初始化记忆游戏
    init() {
        this.grid = document.getElementById('memory-grid');
        this.bindEvents();
        this.createGrid();
        this.updateDisplay();
    },
    
    // 绑定事件
    bindEvents() {
        const startBtn = document.getElementById('start-memory');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                if (this.isPlaying) {
                    this.pauseGame();
                } else {
                    this.startGame();
                }
            });
        }
    },
    
    // 创建游戏网格
    createGrid() {
        if (!this.grid) return;
        
        this.grid.innerHTML = '';
        for (let i = 0; i < 9; i++) {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.dataset.index = i;
            card.addEventListener('click', () => this.cardClicked(i));
            this.grid.appendChild(card);
        }
    },
    
    // 开始游戏
    startGame() {
        this.isPlaying = true;
        this.level = 1;
        this.score = 0;
        this.sequence = [];
        this.playerSequence = [];
        this.currentStep = 0;
        
        this.updateDisplay();
        this.updateStartButton();
        this.nextLevel();
        
        Utils.showNotification('记忆游戏开始！', 'success');
    },
    
    // 暂停游戏
    pauseGame() {
        this.isPlaying = false;
        this.updateStartButton();
        Utils.showNotification('游戏已暂停', 'info');
    },
    
    // 下一关
    nextLevel() {
        this.level++;
        this.playerSequence = [];
        this.currentStep = 0;
        
        // 添加新的序列
        const newIndex = Utils.random(0, 8);
        this.sequence.push(newIndex);
        
        this.updateDisplay();
        this.showSequence();
    },
    
    // 显示序列
    showSequence() {
        this.isShowingSequence = true;
        let index = 0;
        
        const showNext = () => {
            if (index < this.sequence.length) {
                const cardIndex = this.sequence[index];
                this.highlightCard(cardIndex, 600);
                
                setTimeout(() => {
                    index++;
                    showNext();
                }, 800);
            } else {
                this.isShowingSequence = false;
                Utils.showNotification('请重复刚才的序列', 'info');
            }
        };
        
        setTimeout(showNext, 500);
    },
    
    // 高亮卡片
    highlightCard(index, duration = 300) {
        const card = this.grid.children[index];
        if (!card) return;
        
        const color = this.colors[index % this.colors.length];
        card.style.backgroundColor = color;
        card.classList.add('flipped');
        
        setTimeout(() => {
            card.style.backgroundColor = '';
            card.classList.remove('flipped');
        }, duration);
    },
    
    // 卡片点击
    cardClicked(index) {
        if (!this.isPlaying || this.isShowingSequence) return;
        
        // 检查是否正确
        if (this.sequence[this.currentStep] === index) {
            this.playerSequence.push(index);
            this.currentStep++;
            
            // 正确的反馈
            this.highlightCard(index, 200);
            this.playCorrectSound();
            
            // 检查是否完成当前级别
            if (this.currentStep >= this.sequence.length) {
                this.score += this.level * 10;
                this.updateDisplay();
                
                setTimeout(() => {
                    Utils.showNotification(`第${this.level}关完成！`, 'success');
                    this.nextLevel();
                }, 500);
            }
        } else {
            // 错误的反馈
            this.showWrongCard(index);
            this.playWrongSound();
            this.gameOver();
        }
    },
    
    // 显示错误卡片
    showWrongCard(index) {
        const card = this.grid.children[index];
        if (!card) return;
        
        card.style.backgroundColor = '#ff6b6b';
        card.classList.add('wrong');
        
        setTimeout(() => {
            card.style.backgroundColor = '';
            card.classList.remove('wrong');
        }, 300);
    },
    
    // 游戏结束
    gameOver() {
        this.isPlaying = false;
        this.updateStartButton();
        
        // 更新统计
        GameManager.updateStats('memory', this.score, this.level);
        
        setTimeout(() => {
            Utils.showNotification(`游戏结束！得分：${this.score}，等级：${this.level}`, 'info', 3000);
        }, 500);
    },
    
    // 更新显示
    updateDisplay() {
        const scoreEl = document.getElementById('memory-score');
        const levelEl = document.getElementById('memory-level');
        
        if (scoreEl) scoreEl.textContent = this.score;
        if (levelEl) levelEl.textContent = this.level;
    },
    
    // 更新开始按钮
    updateStartButton() {
        const startBtn = document.getElementById('start-memory');
        if (startBtn) {
            startBtn.textContent = this.isPlaying ? '暂停游戏' : '开始游戏';
            startBtn.className = this.isPlaying ? 'tool-btn secondary' : 'tool-btn';
        }
    },
    
    // 播放正确音效
    playCorrectSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('correct');
        }
    },
    
    // 播放错误音效
    playWrongSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('wrong');
        }
    }
};

// 反应测试游戏
const ReactionTest = {
    area: null,
    result: null,
    isPlaying: false,
    startTime: 0,
    timeout: null,
    reactionTimes: [],
    
    // 初始化反应测试
    init() {
        this.area = document.getElementById('reaction-area');
        this.result = document.getElementById('reaction-result');
        this.bindEvents();
    },
    
    // 绑定事件
    bindEvents() {
        const startBtn = document.getElementById('start-reaction');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                this.startTest();
            });
        }
        
        if (this.area) {
            this.area.addEventListener('click', () => {
                this.handleClick();
            });
        }
    },
    
    // 开始测试
    startTest() {
        if (this.isPlaying) return;
        
        this.isPlaying = true;
        this.area.textContent = '等待绿色出现...';
        this.area.className = 'reaction-area waiting';
        this.result.textContent = '';
        
        // 随机延迟后显示绿色
        const delay = Utils.random(2000, 5000);
        this.timeout = setTimeout(() => {
            if (this.isPlaying) {
                this.showGreen();
            }
        }, delay);
        
        Utils.showNotification('反应测试开始！等待绿色出现后立即点击', 'info');
    },
    
    // 显示绿色
    showGreen() {
        this.area.textContent = '点击！';
        this.area.className = 'reaction-area ready';
        this.startTime = Date.now();
    },
    
    // 处理点击
    handleClick() {
        if (!this.isPlaying) return;
        
        if (this.area.classList.contains('waiting')) {
            // 太早点击
            this.area.textContent = '太早了！再试一次';
            this.area.className = 'reaction-area too-early';
            this.playWrongSound();
            
            setTimeout(() => {
                this.resetTest();
            }, 1500);
        } else if (this.area.classList.contains('ready')) {
            // 正确点击
            const reactionTime = Date.now() - this.startTime;
            this.showResult(reactionTime);
            this.reactionTimes.push(reactionTime);
            
            // 更新统计
            GameManager.updateStats('reaction', Math.round(1000 / reactionTime * 100));
            
            setTimeout(() => {
                this.resetTest();
            }, 2000);
        }
    },
    
    // 显示结果
    showResult(time) {
        this.area.textContent = `反应时间: ${time}ms`;
        this.area.className = 'reaction-area';
        
        let message = '';
        let className = '';
        
        if (time < 200) {
            message = '反应神速！🚀';
            className = 'fast';
            this.playExcellentSound();
        } else if (time < 300) {
            message = '反应很快！⚡';
            className = 'fast';
            this.playGoodSound();
        } else if (time < 500) {
            message = '反应良好！👍';
            className = 'average';
            this.playOkSound();
        } else {
            message = '还需加油！💪';
            className = 'slow';
            this.playSlowSound();
        }
        
        this.result.textContent = message;
        this.result.className = `reaction-result ${className}`;
        
        this.isPlaying = false;
    },
    
    // 重置测试
    resetTest() {
        this.area.textContent = '点击开始测试反应速度';
        this.area.className = 'reaction-area';
        this.result.textContent = '';
        this.result.className = 'reaction-result';
    },
    
    // 停止测试
    stopTest() {
        this.isPlaying = false;
        if (this.timeout) {
            clearTimeout(this.timeout);
            this.timeout = null;
        }
        this.resetTest();
    },
    
    // 获取平均反应时间
    getAverageTime() {
        if (this.reactionTimes.length === 0) return 0;
        const sum = this.reactionTimes.reduce((a, b) => a + b, 0);
        return Math.round(sum / this.reactionTimes.length);
    },
    
    // 播放音效
    playExcellentSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('excellent');
        }
    },
    
    playGoodSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('good');
        }
    },
    
    playOkSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('ok');
        }
    },
    
    playSlowSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('slow');
        }
    },
    
    playWrongSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('wrong');
        }
    }
};

// 点击游戏
const ClickGame = {
    area: null,
    target: null,
    scoreEl: null,
    timeEl: null,
    score: 0,
    timeLeft: 10,
    isPlaying: false,
    gameInterval: null,
    targetTimeout: null,
    
    // 初始化点击游戏
    init() {
        this.area = document.getElementById('click-area');
        this.target = document.getElementById('click-target');
        this.scoreEl = document.getElementById('click-score');
        this.timeEl = document.getElementById('click-time');
        this.bindEvents();
    },
    
    // 绑定事件
    bindEvents() {
        const startBtn = document.getElementById('start-click');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                if (this.isPlaying) {
                    this.stopGame();
                } else {
                    this.startGame();
                }
            });
        }
        
        if (this.target) {
            this.target.addEventListener('click', () => {
                this.targetClicked();
            });
        }
    },
    
    // 开始游戏
    startGame() {
        this.isPlaying = true;
        this.score = 0;
        this.timeLeft = 10;
        
        this.updateDisplay();
        this.updateStartButton();
        this.spawnTarget();
        
        // 开始倒计时
        this.gameInterval = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();
            
            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);
        
        Utils.showNotification('疯狂点击开始！快速点击目标得分', 'success');
    },
    
    // 停止游戏
    stopGame() {
        this.isPlaying = false;
        this.clearTimers();
        this.hideTarget();
        this.updateStartButton();
        Utils.showNotification('游戏已停止', 'info');
    },
    
    // 结束游戏
    endGame() {
        this.isPlaying = false;
        this.clearTimers();
        this.hideTarget();
        this.updateStartButton();
        
        // 更新统计
        GameManager.updateStats('click', this.score);
        
        const message = this.getScoreMessage();
        Utils.showNotification(`游戏结束！${message} 得分：${this.score}`, 'info', 3000);
    },
    
    // 获取得分评价
    getScoreMessage() {
        if (this.score >= 50) return '神级手速！🚀';
        if (this.score >= 30) return '反应超快！⚡';
        if (this.score >= 20) return '不错的成绩！👍';
        if (this.score >= 10) return '还不错！😊';
        return '多多练习！💪';
    },
    
    // 生成目标
    spawnTarget() {
        if (!this.isPlaying) return;
        
        const areaRect = this.area.getBoundingClientRect();
        const targetSize = 40;
        
        const x = Utils.random(0, areaRect.width - targetSize);
        const y = Utils.random(0, areaRect.height - targetSize);
        
        this.target.style.left = x + 'px';
        this.target.style.top = y + 'px';
        this.target.style.display = 'block';
        
        // 目标自动移动
        this.targetTimeout = setTimeout(() => {
            if (this.isPlaying) {
                this.spawnTarget();
            }
        }, Utils.random(800, 1500));
    },
    
    // 隐藏目标
    hideTarget() {
        if (this.target) {
            this.target.style.display = 'none';
        }
    },
    
    // 目标被点击
    targetClicked() {
        if (!this.isPlaying) return;
        
        this.score++;
        this.updateDisplay();
        
        // 添加点击效果
        this.addHitEffect();
        this.playHitSound();
        
        // 清除当前目标计时器并立即生成新目标
        if (this.targetTimeout) {
            clearTimeout(this.targetTimeout);
        }
        this.spawnTarget();
    },
    
    // 添加击中效果
    addHitEffect() {
        const effect = document.createElement('div');
        effect.className = 'hit-effect';
        effect.style.left = this.target.style.left;
        effect.style.top = this.target.style.top;
        
        this.area.appendChild(effect);
        
        setTimeout(() => {
            if (effect.parentNode) {
                effect.parentNode.removeChild(effect);
            }
        }, 500);
        
        // 分数动画
        const scoreAnimation = document.createElement('div');
        scoreAnimation.className = 'score-animation';
        scoreAnimation.textContent = '+1';
        scoreAnimation.style.left = this.target.style.left;
        scoreAnimation.style.top = this.target.style.top;
        
        this.area.appendChild(scoreAnimation);
        
        setTimeout(() => {
            if (scoreAnimation.parentNode) {
                scoreAnimation.parentNode.removeChild(scoreAnimation);
            }
        }, 1000);
    },
    
    // 清除定时器
    clearTimers() {
        if (this.gameInterval) {
            clearInterval(this.gameInterval);
            this.gameInterval = null;
        }
        
        if (this.targetTimeout) {
            clearTimeout(this.targetTimeout);
            this.targetTimeout = null;
        }
    },
    
    // 更新显示
    updateDisplay() {
        if (this.scoreEl) this.scoreEl.textContent = this.score;
        if (this.timeEl) this.timeEl.textContent = this.timeLeft;
    },
    
    // 更新开始按钮
    updateStartButton() {
        const startBtn = document.getElementById('start-click');
        if (startBtn) {
            startBtn.textContent = this.isPlaying ? '停止游戏' : '开始游戏';
            startBtn.className = this.isPlaying ? 'tool-btn secondary' : 'tool-btn';
        }
    },
    
    // 播放击中音效
    playHitSound() {
        if (App.settings.soundEnabled && window.SoundEffects) {
            window.SoundEffects.play('hit');
        }
    }
};

// 游戏排行榜
const GameLeaderboard = {
    // 显示排行榜
    show() {
        const modal = this.createModal();
        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('active'), 10);
    },
    
    // 创建排行榜模态框
    createModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">游戏排行榜</h3>
                    <button class="modal-close">×</button>
                </div>
                <div class="modal-body">
                    ${this.generateLeaderboardHTML()}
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
    
    // 生成排行榜HTML
    generateLeaderboardHTML() {
        const stats = GameManager.gameStats;
        
        let html = '<div class="leaderboard-games">';
        
        const games = [
            { key: 'memory', name: '记忆游戏', scoreLabel: '最高分数', levelLabel: '最高等级' },
            { key: 'reaction', name: '反应测试', scoreLabel: '最佳成绩', levelLabel: '平均反应' },
            { key: 'click', name: '疯狂点击', scoreLabel: '最高分数', levelLabel: '总点击数' }
        ];
        
        games.forEach(game => {
            const gameStats = stats.get(game.key) || {
                bestScore: 0,
                totalPlays: 0,
                bestLevel: 0
            };
            
            html += `
                <div class="leaderboard-game">
                    <h4>${game.name}</h4>
                    <div class="game-stats">
                        <div class="stat-item">
                            <span class="stat-label">${game.scoreLabel}:</span>
                            <span class="stat-value">${gameStats.bestScore}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">${game.levelLabel}:</span>
                            <span class="stat-value">${gameStats.bestLevel}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">游戏次数:</span>
                            <span class="stat-value">${gameStats.totalPlays}</span>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        
        if (stats.size === 0) {
            html = '<p style="text-align: center; color: var(--text-secondary);">还没有游戏记录，快去玩游戏吧！</p>';
        }
        
        return html;
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        GameManager.init();
        MemoryGame.init();
        ReactionTest.init();
        ClickGame.init();
        
        // 添加排行榜按钮
        const gamesSection = document.getElementById('games');
        if (gamesSection) {
            const leaderboardBtn = document.createElement('button');
            leaderboardBtn.className = 'tool-btn';
            leaderboardBtn.textContent = '查看排行榜';
            leaderboardBtn.style.marginTop = 'var(--spacing-lg)';
            leaderboardBtn.addEventListener('click', () => {
                GameLeaderboard.show();
            });
            
            gamesSection.appendChild(leaderboardBtn);
        }
    }, 300);
});

// 导出游戏对象
window.GameManager = GameManager;
window.MemoryGame = MemoryGame;
window.ReactionTest = ReactionTest;
window.ClickGame = ClickGame;
window.GameLeaderboard = GameLeaderboard;
