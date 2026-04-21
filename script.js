// 游戏配置
const GAME_WIDTH = 10;
const GAME_HEIGHT = 20;
const BLOCK_SIZE = 30;

// 游戏模式
const GAME_MODES = {
    CLASSIC: 'classic',
    TIME_CHALLENGE: 'timeChallenge',
    ENDLESS: 'endless',
    CHALLENGE: 'challenge'
};

// 挑战模式关卡数据
const CHALLENGE_LEVELS = [
    { // 关卡 1
        targetScore: 1000,
        targetLines: 10,
        timeLimit: 120, // 2分钟
        description: '在2分钟内获得1000分并消除10行'
    },
    { // 关卡 2
        targetScore: 3000,
        targetLines: 20,
        timeLimit: 180, // 3分钟
        description: '在3分钟内获得3000分并消除20行'
    },
    { // 关卡 3
        targetScore: 5000,
        targetLines: 30,
        timeLimit: 240, // 4分钟
        description: '在4分钟内获得5000分并消除30行'
    },
    { // 关卡 4
        targetScore: 8000,
        targetLines: 40,
        timeLimit: 300, // 5分钟
        description: '在5分钟内获得8000分并消除40行'
    },
    { // 关卡 5
        targetScore: 12000,
        targetLines: 50,
        timeLimit: 360, // 6分钟
        description: '在6分钟内获得12000分并消除50行'
    }
];

// 方块类型和形状
const TETROMINOS = {
    // 普通方块
    I: {
        shape: [
            [0, 0, 0, 0],
            [1, 1, 1, 1],
            [0, 0, 0, 0],
            [0, 0, 0, 0]
        ],
        color: 'I',
        type: 'normal'
    },
    J: {
        shape: [
            [1, 0, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: 'J',
        type: 'normal'
    },
    L: {
        shape: [
            [0, 0, 1],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: 'L',
        type: 'normal'
    },
    O: {
        shape: [
            [1, 1],
            [1, 1]
        ],
        color: 'O',
        type: 'normal'
    },
    S: {
        shape: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0]
        ],
        color: 'S',
        type: 'normal'
    },
    T: {
        shape: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: 'T',
        type: 'normal'
    },
    Z: {
        shape: [
            [1, 1, 0],
            [0, 1, 1],
            [0, 0, 0]
        ],
        color: 'Z',
        type: 'normal'
    },
    // 特殊方块
    BOMB: {
        shape: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 1, 0]
        ],
        color: 'B',
        type: 'bomb', // 爆炸方块
        effect: 'explode'
    },
    COLOR: {
        shape: [
            [1, 1],
            [1, 1]
        ],
        color: 'C',
        type: 'color', // 变色方块
        effect: 'colorize'
    },
    PENETRATE: {
        shape: [
            [0, 0, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: 'P',
        type: 'penetrate', // 穿透方块
        effect: 'penetrate'
    },
    FREEZE: {
        shape: [
            [1, 0, 1],
            [0, 1, 0],
            [1, 0, 1]
        ],
        color: 'F',
        type: 'freeze', // 冻结方块
        effect: 'freeze'
    }
};

// 道具类型
const POWER_UPS = {
    SPEED: 'speed', // 加速
    SLOW: 'slow', // 减速
    HINT: 'hint', // 提示
    UNDO: 'undo', // 撤销
    SHUFFLE: 'shuffle' // 洗牌
};

// 游戏状态
let gameState = {
    board: Array(GAME_HEIGHT).fill().map(() => Array(GAME_WIDTH).fill(0)),
    currentPiece: null,
    nextPiece: null,
    score: 0,
    lines: 0,
    highScore: 0,
    gameOver: false,
    isPaused: false,
    dropInterval: 1000,
    dropCounter: 0,
    lastTime: 0,
    gameMode: null,
    timeLeft: 60, // 时间挑战模式的剩余时间
    timeElapsed: 0, // 无尽模式的已用时间
    challengeLevel: 1, // 挑战模式的当前关卡
    challengeTargetScore: 0, // 挑战模式的目标分数
    challengeTargetLines: 0, // 挑战模式的目标行数
    challengeTimeLimit: 0, // 挑战模式的时间限制
    timeInterval: null, // 计时器间隔
    endlessTimeInterval: null, // 无尽模式计时器间隔
    unlockedLevels: 1, // 已解锁的关卡
    powerUps: [], // 道具列表
    boardHistory: [] // 用于撤销操作的历史记录
};

// DOM 元素
const gameBoard = document.getElementById('gameBoard');
const nextBoard = document.getElementById('nextBoard');
const scoreElement = document.getElementById('score');
const linesElement = document.getElementById('lines');
const highScoreElement = document.getElementById('gameHighScore');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');
const endBtn = document.getElementById('endBtn');
const shareBtn = document.getElementById('shareBtn');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const playAgainBtn = document.getElementById('playAgainBtn');

// 模式选择界面元素
const modeSelect = document.getElementById('modeSelect');
const classicModeBtn = document.getElementById('classicModeBtn');
const timeModeBtn = document.getElementById('timeModeBtn');
const endlessModeBtn = document.getElementById('endlessModeBtn');
const challengeModeBtn = document.getElementById('challengeModeBtn');
const backToMenuBtn = document.getElementById('backToMenuBtn');

// 游戏模式相关元素
const timeItem = document.getElementById('timeItem');
const timeElement = document.getElementById('time');
const endlessTimeItem = document.getElementById('endlessTimeItem');
const endlessTimeElement = document.getElementById('endlessTime');
const challengeItem = document.getElementById('challengeItem');
const challengeLevelElement = document.getElementById('challengeLevel');

// 道具栏元素
const powerUp1 = document.getElementById('powerUp1');
const powerUp2 = document.getElementById('powerUp2');
const powerUp3 = document.getElementById('powerUp3');

// 粒子效果元素
const particlesContainer = document.createElement('div');
particlesContainer.className = 'particles-container';
document.body.appendChild(particlesContainer);

// 成就界面元素
const achievements = document.getElementById('achievements');
const achievementsList = document.getElementById('achievementsList');
const achievementsBtn = document.getElementById('achievementsBtn');
const backFromAchievementsBtn = document.getElementById('backFromAchievementsBtn');

// 设置界面元素
const settings = document.getElementById('settings');
const settingsBtn = document.getElementById('settingsBtn');
const backFromSettingsBtn = document.getElementById('backFromSettingsBtn');
const themeSelector = document.getElementById('themeSelector');
const skinSelector = document.getElementById('skinSelector');

// 统计界面元素
const stats = document.getElementById('stats');
const statsBtn = document.getElementById('statsBtn');
const backFromStatsBtn = document.getElementById('backFromStatsBtn');
const totalGamesElement = document.getElementById('totalGames');
const statsHighScoreElement = document.getElementById('highScore');
const totalLinesElement = document.getElementById('totalLines');
const totalScoreElement = document.getElementById('totalScore');
const tetrisCountElement = document.getElementById('tetrisCount');
const specialBlocksUsedElement = document.getElementById('specialBlocksUsed');
const powerUpsUsedElement = document.getElementById('powerUpsUsed');
const maxGameTimeElement = document.getElementById('maxGameTime');
const scoreChartCanvas = document.getElementById('scoreChart');

// 音效系统
let audioContext;

const sounds = {
    move: null,
    rotate: null,
    clear: null,
    drop: null,
    gameOver: null,
    powerUp: null,
    special: null
};

// 预加载音效
function preloadSounds() {
    // 这里使用Web Audio API创建简单的音效
    // 实际项目中可以替换为真实的音效文件
    sounds.move = createBeep(440, 0.1);
    sounds.rotate = createBeep(523.25, 0.15);
    sounds.clear = createBeep(659.25, 0.2);
    sounds.drop = createBeep(349.23, 0.1);
    sounds.gameOver = createBeep(220, 0.5);
    sounds.powerUp = createBeep(783.99, 0.2);
    sounds.special = createBeep(880, 0.25);
}

// 创建简单的蜂鸣音效
function createBeep(frequency, duration) {
    return function() {
        if (!window.audioContext) return;
        
        const oscillator = window.audioContext.createOscillator();
        const gainNode = window.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(window.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(frequency, window.audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.1, window.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, window.audioContext.currentTime + duration);
        
        oscillator.start(window.audioContext.currentTime);
        oscillator.stop(window.audioContext.currentTime + duration);
    };
}

// 播放音效
function playSound(soundName) {
    if (sounds[soundName]) {
        sounds[soundName]();
    }
}

// 成就系统
const achievementsData = [
    {
        id: 'first_game',
        title: '初次尝试',
        description: '完成第一局游戏',
        requirement: { type: 'games_played', value: 1 },
        unlocked: false,
        progress: 0
    },
    {
        id: 'score_1000',
        title: '得分达人',
        description: '单局游戏得分达到1000分',
        requirement: { type: 'score', value: 1000 },
        unlocked: false,
        progress: 0
    },
    {
        id: 'lines_50',
        title: '消除大师',
        description: '单局游戏消除50行',
        requirement: { type: 'lines', value: 50 },
        unlocked: false,
        progress: 0
    },
    {
        id: 'tetris',
        title: '俄罗斯方块',
        description: '一次消除4行',
        requirement: { type: 'tetris', value: 1 },
        unlocked: false,
        progress: 0
    },
    {
        id: 'special_blocks',
        title: '特殊方块爱好者',
        description: '使用特殊方块10次',
        requirement: { type: 'special_blocks', value: 10 },
        unlocked: false,
        progress: 0
    },
    {
        id: 'power_ups',
        title: '道具大师',
        description: '使用道具20次',
        requirement: { type: 'power_ups', value: 20 },
        unlocked: false,
        progress: 0
    },
    {
        id: 'time_challenge',
        title: '时间挑战',
        description: '完成时间挑战模式',
        requirement: { type: 'time_challenge', value: 1 },
        unlocked: false,
        progress: 0
    },
    {
        id: 'endless_master',
        title: '无尽大师',
        description: '在无尽模式中存活5分钟',
        requirement: { type: 'endless_time', value: 300 },
        unlocked: false,
        progress: 0
    }
];

// 游戏统计数据
let gameStats = {
    gamesPlayed: 0,
    highScore: 0,
    totalLines: 0,
    totalScore: 0,
    tetrisCount: 0,
    specialBlocksUsed: 0,
    powerUpsUsed: 0,
    timeChallengeCompleted: 0,
    maxEndlessTime: 0
};

// 加载成就和统计数据
function loadAchievementsAndStats() {
    const savedAchievements = localStorage.getItem('tetris_achievements');
    if (savedAchievements) {
        const parsedAchievements = JSON.parse(savedAchievements);
        achievementsData.forEach(achievement => {
            const savedAchievement = parsedAchievements.find(a => a.id === achievement.id);
            if (savedAchievement) {
                achievement.unlocked = savedAchievement.unlocked;
                achievement.progress = savedAchievement.progress;
            }
        });
    }
    
    const savedStats = localStorage.getItem('tetris_stats');
    if (savedStats) {
        gameStats = { ...gameStats, ...JSON.parse(savedStats) };
    }
}

// 保存成就和统计数据
function saveAchievementsAndStats() {
    localStorage.setItem('tetris_achievements', JSON.stringify(achievementsData));
    localStorage.setItem('tetris_stats', JSON.stringify(gameStats));
}

// 检查成就
function checkAchievements() {
    let anyUnlocked = false;
    
    achievementsData.forEach(achievement => {
        if (!achievement.unlocked) {
            let progress = 0;
            
            switch (achievement.requirement.type) {
                case 'games_played':
                    progress = gameStats.gamesPlayed;
                    break;
                case 'score':
                    progress = gameState.score;
                    break;
                case 'lines':
                    progress = gameState.lines;
                    break;
                case 'tetris':
                    progress = gameStats.tetrisCount;
                    break;
                case 'special_blocks':
                    progress = gameStats.specialBlocksUsed;
                    break;
                case 'power_ups':
                    progress = gameStats.powerUpsUsed;
                    break;
                case 'time_challenge':
                    progress = gameStats.timeChallengeCompleted;
                    break;
                case 'endless_time':
                    progress = gameStats.maxEndlessTime;
                    break;
            }
            
            achievement.progress = progress;
            
            if (progress >= achievement.requirement.value) {
                achievement.unlocked = true;
                anyUnlocked = true;
                playSound('powerUp');
            }
        }
    });
    
    if (anyUnlocked) {
        saveAchievementsAndStats();
    }
}

// 渲染成就界面
function renderAchievements() {
    achievementsList.innerHTML = '';
    
    achievementsData.forEach(achievement => {
        const achievementItem = document.createElement('div');
        achievementItem.className = `achievement-item ${achievement.unlocked ? 'unlocked' : 'locked'}`;
        
        const icon = document.createElement('div');
        icon.className = 'achievement-icon';
        icon.textContent = achievement.unlocked ? '✓' : '?';
        
        const info = document.createElement('div');
        info.className = 'achievement-info';
        
        const title = document.createElement('div');
        title.className = 'achievement-title';
        title.textContent = achievement.title;
        
        const desc = document.createElement('div');
        desc.className = 'achievement-desc';
        desc.textContent = achievement.description;
        
        const progress = document.createElement('div');
        progress.className = 'achievement-progress';
        progress.textContent = `${Math.min(achievement.progress, achievement.requirement.value)}/${achievement.requirement.value}`;
        
        info.appendChild(title);
        info.appendChild(desc);
        info.appendChild(progress);
        
        achievementItem.appendChild(icon);
        achievementItem.appendChild(info);
        
        achievementsList.appendChild(achievementItem);
    });
}

// 显示成就界面
function showAchievements() {
    renderAchievements();
    modeSelect.style.display = 'none';
    achievements.style.display = 'block';
}

// 隐藏成就界面
function hideAchievements() {
    achievements.style.display = 'none';
    modeSelect.style.display = 'block';
}

// 主题和皮肤系统
let currentTheme = 'pink';
let currentSkin = 'classic';

// 加载主题和皮肤设置
function loadThemeAndSkin() {
    const savedTheme = localStorage.getItem('tetris_theme');
    if (savedTheme) {
        currentTheme = savedTheme;
    }
    
    const savedSkin = localStorage.getItem('tetris_skin');
    if (savedSkin) {
        currentSkin = savedSkin;
    }
    
    applyTheme(currentTheme);
    applySkin(currentSkin);
    updateThemeButtons();
    updateSkinButtons();
}

// 保存主题和皮肤设置
function saveThemeAndSkin() {
    localStorage.setItem('tetris_theme', currentTheme);
    localStorage.setItem('tetris_skin', currentSkin);
}

// 应用主题
function applyTheme(theme) {
    // 移除所有主题类
    document.body.classList.remove('theme-pink', 'theme-tech', 'theme-retro');
    // 添加新主题类
    document.body.classList.add(`theme-${theme}`);
    currentTheme = theme;
    saveThemeAndSkin();
}

// 应用皮肤
function applySkin(skin) {
    // 移除所有皮肤类
    document.body.classList.remove('skin-classic', 'skin-neon', 'skin-pastel');
    // 添加新皮肤类
    document.body.classList.add(`skin-${skin}`);
    currentSkin = skin;
    saveThemeAndSkin();
    // 重新渲染游戏以应用新皮肤
    if (gameState.currentPiece) {
        renderGame();
    }
}

// 更新主题按钮状态
function updateThemeButtons() {
    const themeButtons = themeSelector.querySelectorAll('.theme-btn');
    themeButtons.forEach(btn => {
        if (btn.dataset.theme === currentTheme) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// 更新皮肤按钮状态
function updateSkinButtons() {
    const skinButtons = skinSelector.querySelectorAll('.skin-btn');
    skinButtons.forEach(btn => {
        if (btn.dataset.skin === currentSkin) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// 显示设置界面
function showSettings() {
    modeSelect.style.display = 'none';
    settings.style.display = 'block';
}

// 隐藏设置界面
function hideSettings() {
    settings.style.display = 'none';
    modeSelect.style.display = 'block';
}

// 统计系统
let scoreChart = null;

// 渲染统计数据
function renderStats() {
    totalGamesElement.textContent = gameStats.gamesPlayed;
    statsHighScoreElement.textContent = gameStats.highScore;
    totalLinesElement.textContent = gameStats.totalLines;
    totalScoreElement.textContent = gameStats.totalScore;
    tetrisCountElement.textContent = gameStats.tetrisCount;
    specialBlocksUsedElement.textContent = gameStats.specialBlocksUsed;
    powerUpsUsedElement.textContent = gameStats.powerUpsUsed;
    
    // 格式化最长游戏时间（秒转分:秒）
    const minutes = Math.floor(gameStats.maxEndlessTime / 60);
    const seconds = gameStats.maxEndlessTime % 60;
    maxGameTimeElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    // 生成分数趋势图表
    generateScoreChart();
}

// 生成分数趋势图表
function generateScoreChart() {
    // 模拟最近10局游戏的分数数据
    const labels = [];
    const scores = [];
    
    for (let i = 1; i <= 10; i++) {
        labels.push(`游戏 ${i}`);
        // 生成随机分数数据（实际项目中应该从存储中获取）
        scores.push(Math.floor(Math.random() * 2000) + 100);
    }
    
    // 销毁旧图表
    if (scoreChart) {
        scoreChart.destroy();
    }
    
    // 创建新图表
    scoreChart = new Chart(scoreChartCanvas, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: '分数',
                data: scores,
                borderColor: '#FF69B4',
                backgroundColor: 'rgba(255, 105, 180, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: '分数'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: '游戏次数'
                    }
                }
            }
        }
    });
}

// 显示统计界面
function showStats() {
    renderStats();
    modeSelect.style.display = 'none';
    stats.style.display = 'block';
}

// 隐藏统计界面
function hideStats() {
    stats.style.display = 'none';
    modeSelect.style.display = 'block';
}

// 初始化游戏
function initGame() {
    // 加载最高分数
    loadHighScore();
    // 加载成就和统计数据
    loadAchievementsAndStats();
    // 加载主题和皮肤设置
    loadThemeAndSkin();
    // 创建游戏板
    createGameBoard();
    // 绑定事件
    bindEvents();
    // 解析分享链接
    const isShareLink = parseShareLink();
    // 显示模式选择界面（如果不是分享链接）
    if (!isShareLink) {
        showModeSelect();
    }
}

// 显示模式选择界面
function showModeSelect() {
    modeSelect.style.display = 'block';
    document.querySelector('.game-main').style.display = 'none';
    gameOverElement.style.display = 'none';
}

// 隐藏模式选择界面
function hideModeSelect() {
    modeSelect.style.display = 'none';
    document.querySelector('.game-main').style.display = 'flex';
}

// 设置游戏模式
function setGameMode(mode) {
    gameState.gameMode = mode;
    resetGame();
    hideModeSelect();
    
    // 根据模式显示不同的信息
    switch (mode) {
        case GAME_MODES.CLASSIC:
            timeItem.style.display = 'none';
            endlessTimeItem.style.display = 'none';
            challengeItem.style.display = 'none';
            break;
        case GAME_MODES.TIME_CHALLENGE:
            timeItem.style.display = 'block';
            endlessTimeItem.style.display = 'none';
            challengeItem.style.display = 'none';
            startTimer();
            break;
        case GAME_MODES.ENDLESS:
            timeItem.style.display = 'none';
            endlessTimeItem.style.display = 'block';
            challengeItem.style.display = 'none';
            startEndlessTimer();
            break;
        case GAME_MODES.CHALLENGE:
            timeItem.style.display = 'block';
            endlessTimeItem.style.display = 'none';
            challengeItem.style.display = 'block';
            
            // 设置挑战模式的目标和时间限制
            const levelIndex = gameState.challengeLevel - 1;
            if (levelIndex < CHALLENGE_LEVELS.length) {
                const level = CHALLENGE_LEVELS[levelIndex];
                gameState.challengeTargetScore = level.targetScore;
                gameState.challengeTargetLines = level.targetLines;
                gameState.timeLeft = level.timeLimit;
                timeElement.textContent = gameState.timeLeft;
                startTimer();
            }
            break;
    }
}

// 创建游戏板
function createGameBoard() {
    gameBoard.innerHTML = '';
    for (let y = 0; y < GAME_HEIGHT; y++) {
        for (let x = 0; x < GAME_WIDTH; x++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.x = x;
            cell.dataset.y = y;
            gameBoard.appendChild(cell);
        }
    }
}

// 生成随机方块
function generatePiece() {
    // 普通方块和特殊方块的生成概率
    const isSpecial = Math.random() < 0.1; // 10%的概率生成特殊方块
    
    let tetrominoKey;
    if (isSpecial) {
        // 特殊方块类型
        const specialKeys = ['BOMB', 'COLOR', 'PENETRATE', 'FREEZE'];
        tetrominoKey = specialKeys[Math.floor(Math.random() * specialKeys.length)];
    } else {
        // 普通方块类型
        const normalKeys = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];
        tetrominoKey = normalKeys[Math.floor(Math.random() * normalKeys.length)];
    }
    
    return {
        tetromino: TETROMINOS[tetrominoKey],
        position: { x: Math.floor(GAME_WIDTH / 2) - 2, y: 0 }
    };
}

// 渲染游戏
function renderGame() {
    // 清除游戏板
    const cells = gameBoard.querySelectorAll('.cell');
    cells.forEach(cell => {
        cell.className = 'cell';
    });
    
    // 渲染已固定的方块
    for (let y = 0; y < GAME_HEIGHT; y++) {
        for (let x = 0; x < GAME_WIDTH; x++) {
            if (gameState.board[y][x]) {
                const cell = gameBoard.querySelector(`[data-x="${x}"][data-y="${y}"]`);
                cell.className = `cell filled ${gameState.board[y][x]}`;
            }
        }
    }
    
    // 渲染当前方块
    if (gameState.currentPiece) {
        const { tetromino, position } = gameState.currentPiece;
        const { shape, color } = tetromino;
        
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    const boardX = position.x + x;
                    const boardY = position.y + y;
                    
                    if (boardX >= 0 && boardX < GAME_WIDTH && boardY >= 0 && boardY < GAME_HEIGHT) {
                        const cell = gameBoard.querySelector(`[data-x="${boardX}"][data-y="${boardY}"]`);
                        cell.className = `cell filled ${color} falling`;
                    }
                }
            }
        }
    }
}

// 渲染下一个方块
function renderNextPiece() {
    nextBoard.innerHTML = '';
    const { tetromino } = gameState.nextPiece;
    const { shape, color } = tetromino;
    
    for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            if (y < shape.length && x < shape[y].length && shape[y][x]) {
                cell.className = `cell filled ${color}`;
            }
            nextBoard.appendChild(cell);
        }
    }
}

// 检查碰撞
function checkCollision(position, shape) {
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x]) {
                const boardX = position.x + x;
                const boardY = position.y + y;
                
                if (boardX < 0 || boardX >= GAME_WIDTH || boardY >= GAME_HEIGHT) {
                    return true;
                }
                
                if (boardY >= 0 && gameState.board[boardY][boardX]) {
                    return true;
                }
            }
        }
    }
    return false;
}

// 旋转方块
function rotate(matrix) {
    const N = matrix.length;
    const result = Array(N).fill().map(() => Array(N).fill(0));
    for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
            result[x][N - 1 - y] = matrix[y][x];
        }
    }
    return result;
}

// 移动方块
function movePiece(dx, dy) {
    if (!gameState.currentPiece || gameState.isPaused || gameState.gameOver) return;
    
    const newPosition = {
        x: gameState.currentPiece.position.x + dx,
        y: gameState.currentPiece.position.y + dy
    };
    
    // 处理穿透方块的特殊逻辑
    if (gameState.currentPiece.tetromino.type === 'penetrate' && dy > 0) {
        // 穿透方块可以穿透其他方块下落
        // 检查是否到达底部
        let canMoveDown = true;
        let finalY = newPosition.y;
        
        // 找到最终的下落位置
        while (canMoveDown) {
            const testPosition = { x: newPosition.x, y: finalY + 1 };
            if (checkCollision(testPosition, gameState.currentPiece.tetromino.shape)) {
                canMoveDown = false;
            } else {
                finalY++;
            }
        }
        
        // 移动到最终位置
        gameState.currentPiece.position = { x: newPosition.x, y: finalY };
        renderGame();
        lockPiece();
        return false;
    }
    
    // 普通方块的碰撞检测
    if (!checkCollision(newPosition, gameState.currentPiece.tetromino.shape)) {
        gameState.currentPiece.position = newPosition;
        renderGame();
        playSound('move');
        return true;
    }
    
    if (dy > 0) {
        // 方块落地，固定到游戏板
        lockPiece();
        return false;
    }
    
    return false;
}

// 旋转方块
function rotatePiece() {
    if (!gameState.currentPiece || gameState.isPaused || gameState.gameOver) return;
    
    const rotatedShape = rotate(gameState.currentPiece.tetromino.shape);
    if (!checkCollision(gameState.currentPiece.position, rotatedShape)) {
        // 为当前方块添加旋转动画
        const { position, tetromino } = gameState.currentPiece;
        const { shape } = tetromino;
        
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    const boardX = position.x + x;
                    const boardY = position.y + y;
                    
                    if (boardX >= 0 && boardX < GAME_WIDTH && boardY >= 0 && boardY < GAME_HEIGHT) {
                        const cell = gameBoard.querySelector(`[data-x="${boardX}"][data-y="${boardY}"]`);
                        cell.classList.add('rotating');
                    }
                }
            }
        }
        
        // 应用旋转
        gameState.currentPiece.tetromino.shape = rotatedShape;
        playSound('rotate');
        
        // 延迟渲染以显示动画
        setTimeout(() => {
            renderGame();
        }, 150);
    }
}

// 固定方块到游戏板
function lockPiece() {
    // 保存游戏板状态到历史记录
    saveBoardState();
    
    const { tetromino, position } = gameState.currentPiece;
    const { shape, color, type, effect } = tetromino;
    
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x]) {
                const boardX = position.x + x;
                const boardY = position.y + y;
                
                if (boardY >= 0) {
                    gameState.board[boardY][boardX] = color;
                }
            }
        }
    }
    
    // 检查并处理特殊方块效果
    if (type !== 'normal') {
        handleSpecialEffect(effect, position);
    }
    
    // 检查并消除完整行
    clearLines();
    
    // 生成新方块
    gameState.currentPiece = gameState.nextPiece;
    gameState.nextPiece = generatePiece();
    
    // 检查游戏是否结束
    if (checkCollision(gameState.currentPiece.position, gameState.currentPiece.tetromino.shape)) {
        gameOver();
    }
    
    // 更新难度
    updateDifficulty();
    
    // 渲染游戏和下一个方块
    renderGame();
    renderNextPiece();
}

// 处理特殊方块效果
function handleSpecialEffect(effect, position) {
    // 播放特殊方块音效
    playSound('special');
    
    // 更新特殊方块使用次数
    gameStats.specialBlocksUsed++;
    
    switch (effect) {
        case 'explode':
            // 爆炸方块：消除周围3x3范围内的方块
            explodeEffect(position);
            break;
        case 'colorize':
            // 变色方块：随机改变周围方块的颜色
            colorizeEffect(position);
            break;
        case 'penetrate':
            // 穿透方块：已经在下落时处理
            break;
        case 'freeze':
            // 冻结方块：暂时停止其他方块的下落
            freezeEffect();
            break;
    }
}

// 爆炸效果
function explodeEffect(position) {
    const centerX = position.x + Math.floor(gameState.currentPiece.tetromino.shape[0].length / 2);
    const centerY = position.y + Math.floor(gameState.currentPiece.tetromino.shape.length / 2);
    
    // 清除周围3x3范围内的方块
    for (let y = centerY - 1; y <= centerY + 1; y++) {
        for (let x = centerX - 1; x <= centerX + 1; x++) {
            if (x >= 0 && x < GAME_WIDTH && y >= 0 && y < GAME_HEIGHT) {
                gameState.board[y][x] = 0;
            }
        }
    }
}

// 变色效果
function colorizeEffect(position) {
    const centerX = position.x + Math.floor(gameState.currentPiece.tetromino.shape[0].length / 2);
    const centerY = position.y + Math.floor(gameState.currentPiece.tetromino.shape.length / 2);
    
    // 随机改变周围3x3范围内的方块颜色
    const colors = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];
    for (let y = centerY - 1; y <= centerY + 1; y++) {
        for (let x = centerX - 1; x <= centerX + 1; x++) {
            if (x >= 0 && x < GAME_WIDTH && y >= 0 && y < GAME_HEIGHT && gameState.board[y][x]) {
                const randomColor = colors[Math.floor(Math.random() * colors.length)];
                gameState.board[y][x] = randomColor;
            }
        }
    }
}

// 冻结效果
function freezeEffect() {
    // 暂时停止方块下落3秒
    const originalDropInterval = gameState.dropInterval;
    gameState.dropInterval = 3000; // 3秒
    
    // 3秒后恢复正常速度
    setTimeout(() => {
        gameState.dropInterval = originalDropInterval;
    }, 3000);
}

// 消除完整行
function clearLines() {
    let linesCleared = 0;
    const linesToClear = [];
    
    // 找到所有要消除的行
    for (let y = GAME_HEIGHT - 1; y >= 0; y--) {
        if (gameState.board[y].every(cell => cell)) {
            linesToClear.push(y);
        }
    }
    
    if (linesToClear.length > 0) {
        // 为要消除的行添加动画
        linesToClear.forEach(y => {
            for (let x = 0; x < GAME_WIDTH; x++) {
                const cell = gameBoard.querySelector(`[data-x="${x}"][data-y="${y}"]`);
                cell.classList.add('clearing');
            }
        });
        
        // 延迟执行消除操作，让动画有时间显示
        setTimeout(() => {
            // 实际消除行
            for (let i = 0; i < linesToClear.length; i++) {
                gameState.board.splice(linesToClear[i] - i, 1);
                gameState.board.unshift(Array(GAME_WIDTH).fill(0));
            }
            
            linesCleared = linesToClear.length;
            
            // 检查是否有tetris（一次消除4行）
            if (linesCleared === 4) {
                gameStats.tetrisCount++;
            }
            
            // 计算分数
            const points = [0, 100, 300, 500, 800];
            gameState.score += points[linesCleared] * Math.floor(gameState.lines / 10 + 1);
            gameState.lines += linesCleared;
            
            // 时间挑战模式：每消除一行增加时间
            if (gameState.gameMode === GAME_MODES.TIME_CHALLENGE) {
                const timeBonus = linesCleared * 2; // 每消除一行增加2秒
                gameState.timeLeft += timeBonus;
                timeElement.textContent = gameState.timeLeft;
            }
            
            // 挑战模式：检查是否完成关卡目标
            if (gameState.gameMode === GAME_MODES.CHALLENGE) {
                checkChallengeLevelComplete();
            }
            
            // 更新分数显示
            scoreElement.textContent = gameState.score;
            linesElement.textContent = gameState.lines;
            
            // 保存最高分数
            saveHighScore();
            
            // 随机生成道具（每消除一行有30%的概率生成道具）
            for (let i = 0; i < linesCleared; i++) {
                if (Math.random() < 0.3 && gameState.powerUps.length < 3) {
                    gameState.powerUps.push(generatePowerUp());
                    renderPowerUps();
                }
            }
            
            // 播放消除音效
            playSound('clear');
            
            // 重新渲染游戏
            renderGame();
        }, 300);
    }
}

// 检查挑战模式关卡是否完成
function checkChallengeLevelComplete() {
    const levelIndex = gameState.challengeLevel - 1;
    if (levelIndex < CHALLENGE_LEVELS.length) {
        const level = CHALLENGE_LEVELS[levelIndex];
        
        if (gameState.score >= level.targetScore && gameState.lines >= level.targetLines) {
            // 关卡完成，解锁下一关
            gameState.unlockedLevels = Math.max(gameState.unlockedLevels, gameState.challengeLevel + 1);
            
            // 进入下一关
            gameState.challengeLevel++;
            
            // 检查是否还有下一关
            if (gameState.challengeLevel <= CHALLENGE_LEVELS.length) {
                // 重置游戏状态，进入下一关
                resetGame();
                setGameMode(GAME_MODES.CHALLENGE);
                
                // 显示关卡完成提示
                alert(`恭喜！关卡 ${gameState.challengeLevel - 1} 完成！进入关卡 ${gameState.challengeLevel}。`);
            } else {
                // 所有关卡完成
                gameOver();
                alert('恭喜！所有关卡都完成了！');
            }
        }
    }
}

// 更新难度
function updateDifficulty() {
    const level = Math.floor(gameState.lines / 10) + 1;
    
    // 无尽模式：难度可以无限递增，没有最低限制
    if (gameState.gameMode === GAME_MODES.ENDLESS) {
        gameState.dropInterval = Math.max(50, 1000 - (level - 1) * 100);
    } else {
        // 其他模式：保持最低限制
        gameState.dropInterval = Math.max(100, 1000 - (level - 1) * 100);
    }
}

// 游戏结束
function gameOver() {
    gameState.gameOver = true;
    
    // 清除计时器
    if (gameState.timeInterval) {
        clearInterval(gameState.timeInterval);
    }
    if (gameState.endlessTimeInterval) {
        clearInterval(gameState.endlessTimeInterval);
    }
    
    // 更新统计数据
    gameStats.gamesPlayed++;
    gameStats.totalScore += gameState.score;
    gameStats.totalLines += gameState.lines;
    gameStats.highScore = Math.max(gameStats.highScore, gameState.score);
    
    // 更新特定模式的统计数据
    if (gameState.gameMode === GAME_MODES.TIME_CHALLENGE) {
        gameStats.timeChallengeCompleted++;
    } else if (gameState.gameMode === GAME_MODES.ENDLESS) {
        gameStats.maxEndlessTime = Math.max(gameStats.maxEndlessTime, gameState.timeElapsed);
    }
    
    // 检查成就
    checkAchievements();
    
    // 保存成就和统计数据
    saveAchievementsAndStats();
    
    finalScoreElement.textContent = gameState.score;
    gameOverElement.style.display = 'flex';
    startBtn.disabled = true;
    pauseBtn.disabled = true;
    restartBtn.disabled = true;
    
    // 播放游戏结束音效
    playSound('gameOver');
}

// 主动结束游戏
function endGame() {
    gameState.gameOver = true;
    
    // 清除计时器
    if (gameState.timeInterval) {
        clearInterval(gameState.timeInterval);
    }
    if (gameState.endlessTimeInterval) {
        clearInterval(gameState.endlessTimeInterval);
    }
    
    // 更新统计数据
    gameStats.gamesPlayed++;
    gameStats.totalScore += gameState.score;
    gameStats.totalLines += gameState.lines;
    gameStats.highScore = Math.max(gameStats.highScore, gameState.score);
    
    // 更新特定模式的统计数据
    if (gameState.gameMode === GAME_MODES.TIME_CHALLENGE) {
        gameStats.timeChallengeCompleted++;
    } else if (gameState.gameMode === GAME_MODES.ENDLESS) {
        gameStats.maxEndlessTime = Math.max(gameStats.maxEndlessTime, gameState.timeElapsed);
    }
    
    // 保存成就和统计数据
    saveAchievementsAndStats();
    
    finalScoreElement.textContent = gameState.score;
    gameOverElement.style.display = 'flex';
    startBtn.disabled = true;
    pauseBtn.disabled = true;
    restartBtn.disabled = true;
    endBtn.disabled = true;
    shareBtn.disabled = true;
    
    // 播放游戏结束音效
    playSound('gameOver');
}

// 生成分享链接
function generateShareLink() {
    // 收集游戏状态信息
    const gameStateData = {
        mode: gameState.gameMode,
        score: gameState.score,
        lines: gameState.lines,
        level: gameState.challengeLevel,
        timeLeft: gameState.timeLeft,
        timeElapsed: gameState.timeElapsed,
        board: gameState.board,
        currentPiece: gameState.currentPiece,
        nextPiece: gameState.nextPiece,
        timestamp: Date.now()
    };
    
    // 将游戏状态转换为JSON字符串并编码
    const gameStateJson = JSON.stringify(gameStateData);
    const encodedState = btoa(unescape(encodeURIComponent(gameStateJson)));
    
    // 生成唯一标识符
    const uniqueId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    // 构建分享链接
    const shareUrl = `${window.location.origin}${window.location.pathname}?share=${uniqueId}&state=${encodedState}`;
    
    // 尝试使用Web Share API
    if (navigator.share) {
        navigator.share({
            title: '俄罗斯方块游戏',
            text: `来玩俄罗斯方块！当前分数: ${gameState.score}`,
            url: shareUrl
        })
        .catch(err => {
            // 如果Web Share API不可用，使用传统方法
            copyToClipboard(shareUrl);
        });
    } else {
        // 传统方法：复制到剪贴板
        copyToClipboard(shareUrl);
    }
}

// 复制到剪贴板
function copyToClipboard(text) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text)
        .then(() => {
            alert('分享链接已复制到剪贴板！');
        })
        .catch(err => {
            // 备用方法
            fallbackCopyTextToClipboard(text);
        });
    } else {
        fallbackCopyTextToClipboard(text);
    }
}

// 备用复制方法
function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        document.execCommand('copy');
        alert('分享链接已复制到剪贴板！');
    } catch (err) {
        alert('无法复制链接，请手动复制: ' + text);
    } finally {
        document.body.removeChild(textArea);
    }
}

// 解析分享链接
function parseShareLink() {
    const urlParams = new URLSearchParams(window.location.search);
    const stateParam = urlParams.get('state');
    
    if (stateParam) {
        try {
            // 解码游戏状态
            const decodedState = decodeURIComponent(escape(atob(stateParam)));
            const gameStateData = JSON.parse(decodedState);
            
            // 验证时间戳，确保链接不超过24小时
            const now = Date.now();
            const linkTime = gameStateData.timestamp;
            const timeDiff = now - linkTime;
            const maxAge = 24 * 60 * 60 * 1000; // 24小时
            
            if (timeDiff > maxAge) {
                alert('分享链接已过期，请使用最新的链接。');
                return false;
            }
            
            // 恢复游戏状态
            gameState.gameMode = gameStateData.mode;
            gameState.score = gameStateData.score;
            gameState.lines = gameStateData.lines;
            gameState.challengeLevel = gameStateData.level;
            gameState.timeLeft = gameStateData.timeLeft;
            gameState.timeElapsed = gameStateData.timeElapsed;
            gameState.board = gameStateData.board;
            gameState.currentPiece = gameStateData.currentPiece;
            gameState.nextPiece = gameStateData.nextPiece;
            
            // 更新UI
            scoreElement.textContent = gameState.score;
            linesElement.textContent = gameState.lines;
            challengeLevelElement.textContent = gameState.challengeLevel;
            timeElement.textContent = gameState.timeLeft;
            updateEndlessTimeDisplay();
            
            // 显示游戏界面
            modeSelect.style.display = 'none';
            document.querySelector('.game-main').style.display = 'flex';
            
            // 开始游戏
            startGame();
            
            return true;
        } catch (err) {
            console.error('解析分享链接失败:', err);
            alert('分享链接无效，请检查链接是否正确。');
            return false;
        }
    }
    
    return false;
}

// 开始游戏
function startGame() {
    if (gameState.gameOver) {
        resetGame();
        
        // 根据游戏模式重新启动计时器
        switch (gameState.gameMode) {
            case GAME_MODES.TIME_CHALLENGE:
                startTimer();
                break;
            case GAME_MODES.ENDLESS:
                startEndlessTimer();
                break;
        }
    }
    
    gameState.isPaused = false;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    restartBtn.disabled = false;
    endBtn.disabled = false;
    shareBtn.disabled = false;
    animate();
}

// 暂停游戏
function pauseGame() {
    gameState.isPaused = !gameState.isPaused;
    pauseBtn.textContent = gameState.isPaused ? '继续' : '暂停';
    
    if (!gameState.isPaused) {
        gameState.lastTime = 0;
        animate();
    }
}

// 开始时间挑战模式的计时器
function startTimer() {
    // 清除之前的计时器
    if (gameState.timeInterval) {
        clearInterval(gameState.timeInterval);
    }
    
    gameState.timeLeft = 60;
    timeElement.textContent = gameState.timeLeft;
    
    gameState.timeInterval = setInterval(() => {
        if (!gameState.isPaused && !gameState.gameOver) {
            gameState.timeLeft--;
            timeElement.textContent = gameState.timeLeft;
            
            if (gameState.timeLeft <= 0) {
                clearInterval(gameState.timeInterval);
                gameOver();
            }
        }
    }, 1000);
}

// 开始无尽模式的计时器
function startEndlessTimer() {
    // 清除之前的计时器
    if (gameState.endlessTimeInterval) {
        clearInterval(gameState.endlessTimeInterval);
    }
    
    gameState.timeElapsed = 0;
    updateEndlessTimeDisplay();
    
    gameState.endlessTimeInterval = setInterval(() => {
        if (!gameState.isPaused && !gameState.gameOver) {
            gameState.timeElapsed++;
            updateEndlessTimeDisplay();
        }
    }, 1000);
}

// 生成随机道具
function generatePowerUp() {
    const powerUpTypes = Object.values(POWER_UPS);
    const randomType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
    return randomType;
}

// 渲染道具栏
function renderPowerUps() {
    const powerUpSlots = [powerUp1, powerUp2, powerUp3];
    
    for (let i = 0; i < powerUpSlots.length; i++) {
        const slot = powerUpSlots[i];
        slot.innerHTML = '';
        
        if (i < gameState.powerUps.length) {
            const powerUpType = gameState.powerUps[i];
            const powerUpElement = document.createElement('div');
            powerUpElement.className = `power-up-${powerUpType}`;
            
            // 添加道具图标
            switch (powerUpType) {
                case POWER_UPS.SPEED:
                    powerUpElement.textContent = '↑';
                    break;
                case POWER_UPS.SLOW:
                    powerUpElement.textContent = '↓';
                    break;
                case POWER_UPS.HINT:
                    powerUpElement.textContent = '?';
                    break;
                case POWER_UPS.UNDO:
                    powerUpElement.textContent = '↶';
                    break;
                case POWER_UPS.SHUFFLE:
                    powerUpElement.textContent = '⟳';
                    break;
            }
            
            powerUpElement.addEventListener('click', () => usePowerUp(i));
            slot.appendChild(powerUpElement);
            slot.classList.add('active');
        } else {
            slot.classList.remove('active');
        }
    }
}

// 使用道具
function usePowerUp(index) {
    if (index >= gameState.powerUps.length || gameState.gameOver || gameState.isPaused) return;
    
    const powerUpType = gameState.powerUps[index];
    
    switch (powerUpType) {
        case POWER_UPS.SPEED:
            // 加速下落
            gameState.dropInterval = Math.max(100, gameState.dropInterval - 200);
            break;
        case POWER_UPS.SLOW:
            // 减速下落
            gameState.dropInterval += 200;
            break;
        case POWER_UPS.HINT:
            // 显示最佳放置位置
            showHint();
            break;
        case POWER_UPS.UNDO:
            // 撤销上一次操作
            undoMove();
            break;
        case POWER_UPS.SHUFFLE:
            // 重新生成下一个方块
            gameState.nextPiece = generatePiece();
            renderNextPiece();
            break;
    }
    
    // 从道具列表中移除使用的道具
    gameState.powerUps.splice(index, 1);
    renderPowerUps();
    
    // 更新道具使用次数
    gameStats.powerUpsUsed++;
    
    // 播放道具使用音效
    playSound('powerUp');
}

// 显示最佳放置位置
function showHint() {
    // 简单实现：找到最低的放置位置
    const originalPosition = { ...gameState.currentPiece.position };
    
    // 模拟下落到底部
    while (movePiece(0, 1)) {}
    
    // 高亮显示当前位置
    const { tetromino, position } = gameState.currentPiece;
    const { shape, color } = tetromino;
    
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x]) {
                const boardX = position.x + x;
                const boardY = position.y + y;
                
                if (boardX >= 0 && boardX < GAME_WIDTH && boardY >= 0 && boardY < GAME_HEIGHT) {
                    const cell = gameBoard.querySelector(`[data-x="${boardX}"][data-y="${boardY}"]`);
                    cell.style.boxShadow = '0 0 10px #FFD700';
                }
            }
        }
    }
    
    // 恢复原始位置
    gameState.currentPiece.position = originalPosition;
    renderGame();
    
    // 3秒后移除高亮
    setTimeout(() => {
        renderGame();
    }, 3000);
}

// 撤销上一次操作
function undoMove() {
    if (gameState.boardHistory.length === 0) return;
    
    // 恢复上一次的游戏板状态
    gameState.board = gameState.boardHistory.pop();
    
    // 重新生成当前和下一个方块
    gameState.currentPiece = generatePiece();
    gameState.nextPiece = generatePiece();
    
    renderGame();
    renderNextPiece();
}

// 保存游戏板状态到历史记录
function saveBoardState() {
    // 深拷贝游戏板状态
    const boardCopy = gameState.board.map(row => [...row]);
    gameState.boardHistory.push(boardCopy);
    
    // 限制历史记录长度
    if (gameState.boardHistory.length > 5) {
        gameState.boardHistory.shift();
    }
}

// 更新无尽模式的时间显示
function updateEndlessTimeDisplay() {
    const minutes = Math.floor(gameState.timeElapsed / 60);
    const seconds = gameState.timeElapsed % 60;
    endlessTimeElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// 重新开始游戏
function resetGame() {
    // 清除计时器
    if (gameState.timeInterval) {
        clearInterval(gameState.timeInterval);
    }
    if (gameState.endlessTimeInterval) {
        clearInterval(gameState.endlessTimeInterval);
    }
    
    gameState.board = Array(GAME_HEIGHT).fill().map(() => Array(GAME_WIDTH).fill(0));
    gameState.currentPiece = generatePiece();
    gameState.nextPiece = generatePiece();
    gameState.score = 0;
    gameState.lines = 0;
    gameState.gameOver = false;
    gameState.isPaused = false;
    gameState.dropInterval = 1000;
    gameState.dropCounter = 0;
    gameState.lastTime = 0;
    gameState.timeLeft = 60;
    gameState.timeElapsed = 0;
    gameState.challengeLevel = 1;
    gameState.powerUps = [];
    gameState.boardHistory = [];
    
    scoreElement.textContent = gameState.score;
    linesElement.textContent = gameState.lines;
    timeElement.textContent = gameState.timeLeft;
    updateEndlessTimeDisplay();
    challengeLevelElement.textContent = gameState.challengeLevel;
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    restartBtn.disabled = true;
    endBtn.disabled = true;
    shareBtn.disabled = true;
    pauseBtn.textContent = '暂停';
    gameOverElement.style.display = 'none';
    
    // 生成初始道具
    generateInitialPowerUps();
    
    renderGame();
    renderNextPiece();
    renderPowerUps();
}

// 生成初始道具
function generateInitialPowerUps() {
    // 生成2个初始道具
    for (let i = 0; i < 2; i++) {
        gameState.powerUps.push(generatePowerUp());
    }
}

// 游戏主循环
function animate(time = 0) {
    if (gameState.isPaused || gameState.gameOver) return;
    
    const deltaTime = time - gameState.lastTime;
    gameState.lastTime = time;
    
    gameState.dropCounter += deltaTime;
    if (gameState.dropCounter > gameState.dropInterval) {
        movePiece(0, 1);
        gameState.dropCounter = 0;
    }
    
    requestAnimationFrame(animate);
}

// 保存最高分数
function saveHighScore() {
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        highScoreElement.textContent = gameState.highScore;
        localStorage.setItem('tetrisHighScore', gameState.highScore);
    }
}

// 加载最高分数
function loadHighScore() {
    const savedHighScore = localStorage.getItem('tetrisHighScore');
    if (savedHighScore) {
        gameState.highScore = parseInt(savedHighScore);
        highScoreElement.textContent = gameState.highScore;
    }
}

// 绑定事件
function bindEvents() {
    // 键盘控制
    document.addEventListener('keydown', (e) => {
        if (gameState.gameOver) return;
        
        // 阻止方向键和空格键的默认行为（防止页面滚动）
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
            e.preventDefault();
        }
        
        switch (e.key) {
            case 'ArrowLeft':
                movePiece(-1, 0);
                break;
            case 'ArrowRight':
                movePiece(1, 0);
                break;
            case 'ArrowDown':
                movePiece(0, 1);
                break;
            case 'ArrowUp':
                rotatePiece();
                break;
            case ' ':
                // 快速下落
                while (movePiece(0, 1)) {}
                break;
        }
    });
    
    // 模式选择按钮
    classicModeBtn.addEventListener('click', () => setGameMode(GAME_MODES.CLASSIC));
    timeModeBtn.addEventListener('click', () => setGameMode(GAME_MODES.TIME_CHALLENGE));
    endlessModeBtn.addEventListener('click', () => setGameMode(GAME_MODES.ENDLESS));
    challengeModeBtn.addEventListener('click', () => setGameMode(GAME_MODES.CHALLENGE));
    
    // 额外按钮
    achievementsBtn.addEventListener('click', showAchievements);
    backFromAchievementsBtn.addEventListener('click', hideAchievements);
    settingsBtn.addEventListener('click', showSettings);
    backFromSettingsBtn.addEventListener('click', hideSettings);
    statsBtn.addEventListener('click', showStats);
    backFromStatsBtn.addEventListener('click', hideStats);
    
    // 主题选择按钮
    themeSelector.addEventListener('click', (e) => {
        if (e.target.classList.contains('theme-btn')) {
            const theme = e.target.dataset.theme;
            applyTheme(theme);
            updateThemeButtons();
        }
    });
    
    // 皮肤选择按钮
    skinSelector.addEventListener('click', (e) => {
        if (e.target.classList.contains('skin-btn')) {
            const skin = e.target.dataset.skin;
            applySkin(skin);
            updateSkinButtons();
        }
    });
    
    // 游戏控制按钮
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', pauseGame);
    restartBtn.addEventListener('click', resetGame);
    endBtn.addEventListener('click', endGame);
    shareBtn.addEventListener('click', generateShareLink);
    playAgainBtn.addEventListener('click', resetGame);
    backToMenuBtn.addEventListener('click', showModeSelect);
}

// 粒子效果管理
function initParticles() {
    // 生成粒子
    function createParticle() {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // 随机位置
        particle.style.left = Math.random() * 100 + '%';
        
        // 随机大小
        const size = Math.random() * 4 + 2;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        
        // 随机颜色
        const colors = ['rgba(255, 255, 255, 0.8)', 'rgba(255, 182, 193, 0.8)', 'rgba(135, 206, 235, 0.8)'];
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        
        // 随机动画持续时间
        const duration = Math.random() * 4 + 4;
        particle.style.animationDuration = duration + 's';
        
        particlesContainer.appendChild(particle);
        
        // 动画结束后移除粒子
        setTimeout(() => {
            particle.remove();
        }, duration * 1000);
    }
    
    // 持续生成粒子
    setInterval(createParticle, 500);
}

// 初始化游戏
initGame();

// 初始化粒子效果
initParticles();

// 延迟预加载音效，直到用户交互
function initAudio() {
    if (typeof audioContext === 'undefined') {
        window.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    preloadSounds();
}

// 监听用户交互，初始化音效
document.addEventListener('click', initAudio, { once: true });
document.addEventListener('keydown', initAudio, { once: true });