// 游戏状态
const gameState = {
    currentScene: 'start',
    health: 100,
    sanity: 100,
    inventory: [],
    flags: {}
};

// 场景数据
const scenes = {
    start: {
        text: `你站在一条陌生的山路上。

天色已晚，暮色像墨汁一样从四面八方渗过来。远处有一座村庄，灯火稀疏，却都泛着诡异的红光。

你不知道自己为什么会在这里。只记得...一张请柬？

"恭请莅临，共赴喜宴。"

请柬上这样写着，落款是一个你从未听过的名字。`,
        choices: [
            { text: '向村庄走去', next: 'village_gate', sanity: -5 },
            { text: '检查身上的物品', next: 'check_inventory' },
            { text: '转身离开，寻找其他路', next: 'dark_road', sanity: -10 }
        ]
    },
    
    village_gate: {
        text: `村庄的牌坊上写着"安宁村"三个字，但漆已经剥落大半，像是被什么东西抓过。

你走进村子，发现所有的房屋都挂着红灯笼。那些灯笼...没有风，却在轻轻摇晃。

一个老人坐在村口的老槐树下，背对着你。他的肩膀一抽一抽，像是在哭，又像是在笑。`,
        choices: [
            { text: '上前询问', next: 'talk_old_man', sanity: -5 },
            { text: '绕过他，继续深入村子', next: 'village_center' },
            { text: '仔细观察那些灯笼', next: 'observe_lanterns', sanity: -10 }
        ]
    },
    
    check_inventory: {
        text: `你检查了身上的物品：

- 那张奇怪的请柬
- 一个打火机（还剩半罐气）
- 一把折叠刀
- 手机（没有信号）

请柬背面有一行小字，之前没注意到：

"子时入席，逾时不候。"

你看了看手机，23:15。`,
        choices: [
            { text: '向村庄走去', next: 'village_gate', sanity: -5 }
        ]
    },
    
    dark_road: {
        text: `你转身离开，但身后的路已经不见了。

原本的山路变成了一片浓雾，雾中隐约有红色的光点在飘动，像是...灯笼？

你听到雾中传来唢呐声，喜庆的调子，却吹得断断续续，像是有人在哭。`,
        choices: [
            { text: '硬着头皮走向雾中', next: 'fog_death', health: -100 },
            { text: '退回村庄方向', next: 'village_gate' }
        ]
    },
    
    talk_old_man: {
        text: `"年轻人..."

老人的声音像是从很远的地方传来。他缓缓转过头——

那张脸上没有五官，只有一张红纸，上面写着"囍"字。

"你也是来参加婚礼的吗？"

他的声音从红纸后面传出，闷闷的，"新娘子...等了很久了。"`,
        choices: [
            { text: '问他新娘是谁', next: 'ask_bride', sanity: -15 },
            { text: '后退，离开这里', next: 'village_center', sanity: -5 },
            { text: '用打火机烧那张红纸', next: 'burn_paper', sanity: -20 }
        ]
    },
    
    fog_death: {
        text: `你走进雾中，唢呐声越来越近。

红色的光点围着你转圈，你才发现那是纸人——惨白的脸，两团红晕，嘴角咧到耳根。

它们笑着，伸手拉你：

"来啊，一起唱...一起跳..."

你感到呼吸困难，那些纸人没有重量，却把你压得喘不过气...

【你已死亡】`,
        choices: [
            { text: '读取存档', next: 'load_game' },
            { text: '重新开始', next: 'restart' }
        ]
    },
    
    // 更多场景待添加...
};

// 渲染场景
function renderScene(sceneId) {
    const scene = scenes[sceneId];
    if (!scene) {
        console.error('场景不存在:', sceneId);
        return;
    }
    
    gameState.currentScene = sceneId;
    
    // 更新文本
    const storyText = document.getElementById('story-text');
    storyText.innerHTML = scene.text.replace(/\n/g, '<br>');
    
    // 更新选择按钮
    const choicesDiv = document.getElementById('choices');
    choicesDiv.innerHTML = '';
    
    scene.choices.forEach(choice => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = choice.text;
        btn.onclick = () => makeChoice(choice);
        choicesDiv.appendChild(btn);
    });
    
    // 更新状态显示
    updateStats();
    
    // 自动存档
    autoSave();
}

// 做出选择
function makeChoice(choice) {
    // 应用状态变化
    if (choice.health) {
        gameState.health = Math.max(0, Math.min(100, gameState.health + choice.health));
    }
    if (choice.sanity) {
        gameState.sanity = Math.max(0, Math.min(100, gameState.sanity + choice.sanity));
    }
    
    // 检查死亡
    if (gameState.health <= 0) {
        renderScene('death');
        return;
    }
    
    // 特殊操作
    if (choice.next === 'load_game') {
        loadGame();
        return;
    }
    if (choice.next === 'restart') {
        restartGame();
        return;
    }
    
    // 进入下一场景
    renderScene(choice.next);
}

// 更新状态显示
function updateStats() {
    document.querySelector('#health span').textContent = gameState.health;
    document.querySelector('#sanity span').textContent = gameState.sanity;
    
    // 低理智时改变样式
    const storyText = document.getElementById('story-text');
    if (gameState.sanity < 30) {
        storyText.classList.add('blood-text');
    } else {
        storyText.classList.remove('blood-text');
    }
}

// 自动存档
function autoSave() {
    localStorage.setItem('textAdventure_save', JSON.stringify(gameState));
}

// 手动存档
function saveGame() {
    autoSave();
    alert('游戏已存档');
}

// 读档
function loadGame() {
    const saved = localStorage.getItem('textAdventure_save');
    if (saved) {
        const loaded = JSON.parse(saved);
        Object.assign(gameState, loaded);
        renderScene(gameState.currentScene);
        alert('存档已读取');
    } else {
        alert('没有找到存档');
    }
}

// 重新开始
function restartGame() {
    gameState.currentScene = 'start';
    gameState.health = 100;
    gameState.sanity = 100;
    gameState.inventory = [];
    gameState.flags = {};
    renderScene('start');
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('save-btn').onclick = saveGame;
    document.getElementById('load-btn').onclick = loadGame;
    renderScene('start');
});
