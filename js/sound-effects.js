// 音效模块 - 提供各种音效播放功能

// 音效管理器
const SoundEffects = {
    context: null,
    sounds: new Map(),
    enabled: true,
    volume: 0.5,
    
    // 音效数据 (使用Web Audio API生成)
    soundDefinitions: {
        click: { type: 'click', frequency: 800, duration: 0.1 },
        success: { type: 'success', frequency: 600, duration: 0.3 },
        error: { type: 'error', frequency: 300, duration: 0.5 },
        generate: { type: 'chime', frequency: 1000, duration: 0.2 },
        color_generate: { type: 'sweep', startFreq: 400, endFreq: 800, duration: 0.3 },
        color_add: { type: 'pop', frequency: 1200, duration: 0.15 },
        draw: { type: 'soft', frequency: 600, duration: 0.05 },
        correct: { type: 'ding', frequency: 800, duration: 0.2 },
        wrong: { type: 'buzz', frequency: 200, duration: 0.3 },
        hit: { type: 'pop', frequency: 1000, duration: 0.1 },
        navigate: { type: 'whoosh', startFreq: 300, endFreq: 600, duration: 0.2 },
        menu_open: { type: 'rise', startFreq: 300, endFreq: 800, duration: 0.3 },
        menu_close: { type: 'fall', startFreq: 800, endFreq: 300, duration: 0.2 },
        calc_click: { type: 'tick', frequency: 1200, duration: 0.05 },
        calc_result: { type: 'result', frequency: 600, duration: 0.4 },
        calc_clear: { type: 'clear', frequency: 400, duration: 0.2 },
        excellent: { type: 'fanfare', frequency: 800, duration: 0.5 },
        good: { type: 'chime', frequency: 700, duration: 0.3 },
        ok: { type: 'beep', frequency: 600, duration: 0.2 },
        slow: { type: 'low', frequency: 300, duration: 0.3 }
    },
    
    // 初始化音效系统
    init() {
        this.initAudioContext();
        this.bindEvents();
        this.loadSettings();
    },
    
    // 初始化音频上下文
    initAudioContext() {
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            
            // 处理浏览器自动播放策略
            if (this.context.state === 'suspended') {
                const resumeAudio = () => {
                    this.context.resume();
                    document.removeEventListener('click', resumeAudio);
                    document.removeEventListener('touchstart', resumeAudio);
                };
                
                document.addEventListener('click', resumeAudio);
                document.addEventListener('touchstart', resumeAudio);
            }
        } catch (error) {
            console.warn('音频上下文初始化失败:', error);
            this.enabled = false;
        }
    },
    
    // 绑定事件
    bindEvents() {
        // 音效控制按钮
        const soundToggle = document.getElementById('sound-toggle');
        if (soundToggle) {
            soundToggle.addEventListener('click', () => {
                this.toggleSound();
            });
        }
        
        // 监听应用设置变化
        EventManager.on('appInitialized', () => {
            this.enabled = App.settings.soundEnabled;
            this.updateSoundButton();
        });
        
        // 页面可见性变化时暂停/恢复音效
        EventManager.on('pageHidden', () => {
            if (this.context && this.context.state === 'running') {
                this.context.suspend();
            }
        });
        
        EventManager.on('pageVisible', () => {
            if (this.context && this.context.state === 'suspended') {
                this.context.resume();
            }
        });
    },
    
    // 播放音效
    play(soundName, customOptions = {}) {
        if (!this.enabled || !this.context) return;
        
        const soundDef = this.soundDefinitions[soundName];
        if (!soundDef) {
            console.warn(`未找到音效: ${soundName}`);
            return;
        }
        
        try {
            // 合并自定义选项
            const options = { ...soundDef, ...customOptions };
            
            switch (options.type) {
                case 'click':
                    this.playClickSound(options);
                    break;
                case 'success':
                    this.playSuccessSound(options);
                    break;
                case 'error':
                    this.playErrorSound(options);
                    break;
                case 'chime':
                    this.playChimeSound(options);
                    break;
                case 'sweep':
                    this.playSweepSound(options);
                    break;
                case 'pop':
                    this.playPopSound(options);
                    break;
                case 'soft':
                    this.playSoftSound(options);
                    break;
                case 'ding':
                    this.playDingSound(options);
                    break;
                case 'buzz':
                    this.playBuzzSound(options);
                    break;
                case 'whoosh':
                    this.playWhooshSound(options);
                    break;
                case 'rise':
                    this.playRiseSound(options);
                    break;
                case 'fall':
                    this.playFallSound(options);
                    break;
                case 'tick':
                    this.playTickSound(options);
                    break;
                case 'result':
                    this.playResultSound(options);
                    break;
                case 'clear':
                    this.playClearSound(options);
                    break;
                case 'fanfare':
                    this.playFanfareSound(options);
                    break;
                case 'beep':
                    this.playBeepSound(options);
                    break;
                case 'low':
                    this.playLowSound(options);
                    break;
                default:
                    this.playSimpleBeep(options);
            }
        } catch (error) {
            console.warn('音效播放失败:', error);
        }
    },
    
    // 点击音效
    playClickSound(options) {
        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(options.frequency, this.context.currentTime);
        
        gainNode.gain.setValueAtTime(0, this.context.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, this.context.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + options.duration);
        
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + options.duration);
    },
    
    // 成功音效
    playSuccessSound(options) {
        const frequencies = [523, 659, 784]; // C, E, G 和弦
        
        frequencies.forEach((freq, index) => {
            const oscillator = this.context.createOscillator();
            const gainNode = this.context.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.context.destination);
            
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(freq, this.context.currentTime);
            
            const startTime = this.context.currentTime + index * 0.1;
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(this.volume * 0.2, startTime + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
            
            oscillator.start(startTime);
            oscillator.stop(startTime + 0.15);
        });
    },
    
    // 错误音效
    playErrorSound(options) {
        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);
        
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(options.frequency, this.context.currentTime);
        
        gainNode.gain.setValueAtTime(0, this.context.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.4, this.context.currentTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + options.duration);
        
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + options.duration);
    },
    
    // 钟声音效
    playChimeSound(options) {
        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(options.frequency, this.context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(options.frequency * 0.5, this.context.currentTime + options.duration);
        
        gainNode.gain.setValueAtTime(0, this.context.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, this.context.currentTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + options.duration);
        
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + options.duration);
    },
    
    // 扫频音效
    playSweepSound(options) {
        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(options.startFreq, this.context.currentTime);
        oscillator.frequency.linearRampToValueAtTime(options.endFreq, this.context.currentTime + options.duration);
        
        gainNode.gain.setValueAtTime(0, this.context.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.25, this.context.currentTime + 0.02);
        gainNode.gain.linearRampToValueAtTime(0, this.context.currentTime + options.duration);
        
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + options.duration);
    },
    
    // 弹出音效
    playPopSound(options) {
        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);
        
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(options.frequency, this.context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(options.frequency * 0.3, this.context.currentTime + options.duration);
        
        gainNode.gain.setValueAtTime(0, this.context.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.4, this.context.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + options.duration);
        
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + options.duration);
    },
    
    // 柔和音效
    playSoftSound(options) {
        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(options.frequency, this.context.currentTime);
        
        gainNode.gain.setValueAtTime(0, this.context.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.1, this.context.currentTime + 0.005);
        gainNode.gain.linearRampToValueAtTime(0, this.context.currentTime + options.duration);
        
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + options.duration);
    },
    
    // 叮当音效
    playDingSound(options) {
        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);
        
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(options.frequency, this.context.currentTime);
        
        gainNode.gain.setValueAtTime(0, this.context.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, this.context.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + options.duration);
        
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + options.duration);
    },
    
    // 蜂鸣音效
    playBuzzSound(options) {
        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);
        
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(options.frequency, this.context.currentTime);
        
        // 添加颤音效果
        const tremolo = this.context.createOscillator();
        const tremoloGain = this.context.createGain();
        
        tremolo.connect(tremoloGain);
        tremoloGain.connect(gainNode.gain);
        
        tremolo.type = 'sine';
        tremolo.frequency.setValueAtTime(10, this.context.currentTime);
        tremoloGain.gain.setValueAtTime(0.1, this.context.currentTime);
        
        gainNode.gain.setValueAtTime(this.volume * 0.3, this.context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + options.duration);
        
        oscillator.start(this.context.currentTime);
        tremolo.start(this.context.currentTime);
        
        oscillator.stop(this.context.currentTime + options.duration);
        tremolo.stop(this.context.currentTime + options.duration);
    },
    
    // 嗖声音效
    playWhooshSound(options) {
        const noise = this.context.createBufferSource();
        const buffer = this.context.createBuffer(1, this.context.sampleRate * options.duration, this.context.sampleRate);
        const output = buffer.getChannelData(0);
        
        // 生成白噪音
        for (let i = 0; i < buffer.length; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        
        noise.buffer = buffer;
        
        const filter = this.context.createBiquadFilter();
        const gainNode = this.context.createGain();
        
        noise.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.context.destination);
        
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(options.startFreq, this.context.currentTime);
        filter.frequency.exponentialRampToValueAtTime(options.endFreq, this.context.currentTime + options.duration);
        
        gainNode.gain.setValueAtTime(0, this.context.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.2, this.context.currentTime + 0.02);
        gainNode.gain.linearRampToValueAtTime(0, this.context.currentTime + options.duration);
        
        noise.start(this.context.currentTime);
        noise.stop(this.context.currentTime + options.duration);
    },
    
    // 上升音效
    playRiseSound(options) {
        this.playSweepSound(options);
    },
    
    // 下降音效
    playFallSound(options) {
        this.playSweepSound(options);
    },
    
    // 嘀嗒音效
    playTickSound(options) {
        this.playClickSound(options);
    },
    
    // 结果音效
    playResultSound(options) {
        this.playChimeSound(options);
    },
    
    // 清除音效
    playClearSound(options) {
        this.playSweepSound({
            ...options,
            startFreq: 800,
            endFreq: 200
        });
    },
    
    // 号角音效
    playFanfareSound(options) {
        const notes = [523, 659, 784, 1047]; // C, E, G, C
        
        notes.forEach((freq, index) => {
            setTimeout(() => {
                const oscillator = this.context.createOscillator();
                const gainNode = this.context.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.context.destination);
                
                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(freq, this.context.currentTime);
                
                gainNode.gain.setValueAtTime(0, this.context.currentTime);
                gainNode.gain.linearRampToValueAtTime(this.volume * 0.2, this.context.currentTime + 0.02);
                gainNode.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.1);
                
                oscillator.start(this.context.currentTime);
                oscillator.stop(this.context.currentTime + 0.1);
            }, index * 100);
        });
    },
    
    // 哔声音效
    playBeepSound(options) {
        this.playClickSound(options);
    },
    
    // 低音音效
    playLowSound(options) {
        this.playBuzzSound(options);
    },
    
    // 简单哔声
    playSimpleBeep(options) {
        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(options.frequency || 440, this.context.currentTime);
        
        gainNode.gain.setValueAtTime(0, this.context.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, this.context.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + (options.duration || 0.2));
        
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + (options.duration || 0.2));
    },
    
    // 切换音效开关
    toggleSound() {
        this.enabled = !this.enabled;
        App.settings.soundEnabled = this.enabled;
        Storage.save('app-settings', App.settings);
        
        this.updateSoundButton();
        
        if (this.enabled) {
            Utils.showNotification('音效已开启', 'success');
            this.play('success');
        } else {
            Utils.showNotification('音效已关闭', 'info');
        }
    },
    
    // 更新音效按钮
    updateSoundButton() {
        const soundToggle = document.getElementById('sound-toggle');
        if (soundToggle) {
            soundToggle.textContent = this.enabled ? '🔊' : '🔇';
            soundToggle.title = this.enabled ? '关闭音效' : '开启音效';
        }
    },
    
    // 设置音量
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        Storage.save('sound-volume', this.volume);
    },
    
    // 获取音量
    getVolume() {
        return this.volume;
    },
    
    // 加载音效设置
    loadSettings() {
        this.volume = Storage.load('sound-volume', 0.5);
        this.enabled = Storage.load('sound-enabled', true);
        this.updateSoundButton();
    },
    
    // 保存音效设置
    saveSettings() {
        Storage.save('sound-volume', this.volume);
        Storage.save('sound-enabled', this.enabled);
    },
    
    // 预加载音效
    preloadSounds() {
        // 为了避免首次播放延迟，预热音频上下文
        if (this.context && this.context.state === 'suspended') {
            this.context.resume();
        }
    },
    
    // 创建音效可视化
    createVisualizer() {
        if (!this.context) return null;
        
        const analyser = this.context.createAnalyser();
        analyser.fftSize = 256;
        
        return {
            analyser,
            dataArray: new Uint8Array(analyser.frequencyBinCount),
            connect: (source) => source.connect(analyser)
        };
    }
};

// 音效播放函数（全局访问）
function playSound(soundName) {
    SoundEffects.play(soundName);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        SoundEffects.init();
        
        // 为常用元素添加音效
        document.querySelectorAll('button').forEach(button => {
            // 避免重复绑定
            if (!button.dataset.soundBound) {
                button.addEventListener('click', () => {
                    if (!button.classList.contains('nav-btn')) {
                        SoundEffects.play('click');
                    }
                });
                button.dataset.soundBound = 'true';
            }
        });
        
        // 为导航按钮添加特殊音效
        document.querySelectorAll('.nav-btn').forEach(button => {
            button.addEventListener('click', () => {
                SoundEffects.play('navigate');
            });
        });
        
    }, 100);
});

// 导出音效对象
window.SoundEffects = SoundEffects;
window.playSound = playSound;
