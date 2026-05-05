class Game {
    constructor() {
        this.items = document.querySelectorAll('.item');
        this.repairBtn = document.getElementById('repairBtn');
        this.particleContainer = document.getElementById('particleContainer');
        this.destroySound = document.getElementById('destroySound');
        this.breakSound = document.getElementById('breakSound');
        this.repairSound = document.getElementById('repairSound');
        this.destroyCountEl = document.getElementById('destroyCount');
        this.comboEl = document.getElementById('combo');
        this.stressReliefEl = document.getElementById('stressRelief');
        
        this.destroyCount = 0;
        this.combo = 0;
        this.comboTimer = null;
        this.totalItems = this.items.length;
        this.specialItems = ['computer', 'phone', 'bed_curtain'];
        
        this.particlePool = [];
        this.maxParticles = 50;
        
        this.init();
    }
    
    init() {
        this.initItems();
        this.initEventListeners();
        this.initParticlePool();
        this.updateStats();
    }
    
    initItems() {
        this.items.forEach(item => {
            const maxHp = parseInt(item.dataset.hp);
            item.dataset.currentHp = maxHp;
            this.updateHpBar(item);
        });
    }
    
    initEventListeners() {
        this.items.forEach(item => {
            item.addEventListener('click', (e) => this.handleItemClick(e, item));
        });
        
        this.repairBtn.addEventListener('click', () => this.repairAll());
    }
    
    initParticlePool() {
        for (let i = 0; i < this.maxParticles; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.display = 'none';
            this.particleContainer.appendChild(particle);
            this.particlePool.push(particle);
        }
    }
    
    handleItemClick(e, item) {
        if (item.classList.contains('destroyed')) return;
        
        const currentHp = parseInt(item.dataset.currentHp);
        const newHp = currentHp - 1;
        item.dataset.currentHp = newHp;
        
        this.updateHpBar(item);
        this.increaseCombo();
        this.createHitEffect(e.clientX, e.clientY);
        this.playSound(this.destroySound);
        
        const itemType = item.dataset.item;
        if (this.specialItems.includes(itemType)) {
            this.showSpecialContent(item);
        }
        
        if (newHp <= 0) {
            this.destroyItem(item, e.clientX, e.clientY);
        } else {
            this.shakeItem(item);
        }
        
        this.updateStats();
    }
    
    updateHpBar(item) {
        const maxHp = parseInt(item.dataset.hp);
        const currentHp = parseInt(item.dataset.currentHp);
        const hpPercentage = (currentHp / maxHp) * 100;
        const hpFill = item.querySelector('.hp-fill');
        
        hpFill.style.width = `${hpPercentage}%`;
        
        item.classList.remove('damaged', 'critical');
        if (hpPercentage <= 50 && hpPercentage > 20) {
            item.classList.add('damaged');
        } else if (hpPercentage <= 20) {
            item.classList.add('critical');
        }
    }
    
    destroyItem(item, x, y) {
        item.classList.add('destroyed');
        this.createExplosionEffect(x, y);
        this.createDestroyParticles(x, y);
        this.playSound(this.breakSound);
        this.destroyCount++;
        
        const itemType = item.dataset.item;
        if (this.specialItems.includes(itemType)) {
            this.showSpecialContent(item);
        }
        
        setTimeout(() => {
            item.style.visibility = 'hidden';
        }, 500);
    }
    
    repairAll() {
        this.items.forEach(item => {
            item.classList.remove('destroyed', 'damaged', 'critical', 'show-special');
            item.style.visibility = 'visible';
            const maxHp = parseInt(item.dataset.hp);
            item.dataset.currentHp = maxHp;
            this.updateHpBar(item);
        });
        
        this.destroyCount = 0;
        this.resetCombo();
        this.updateStats();
        this.playSound(this.repairSound);
        this.createRepairEffect();
    }
    
    increaseCombo() {
        this.combo++;
        this.comboEl.textContent = this.combo;
        
        if (this.comboTimer) {
            clearTimeout(this.comboTimer);
        }
        
        this.comboTimer = setTimeout(() => {
            this.resetCombo();
        }, 2000);
    }
    
    resetCombo() {
        this.combo = 0;
        this.comboEl.textContent = this.combo;
    }
    
    updateStats() {
        this.destroyCountEl.textContent = this.destroyCount;
        const stressRelief = Math.min(Math.round((this.destroyCount / this.totalItems) * 100), 100);
        this.stressReliefEl.textContent = stressRelief;
    }
    
    showSpecialContent(item) {
        item.classList.remove('show-special');
        void item.offsetWidth;
        item.classList.add('show-special');
        setTimeout(() => {
            item.classList.remove('show-special');
        }, 5000);
    }
    
    shakeItem(item) {
        item.style.animation = 'pixelShake 0.2s ease';
        setTimeout(() => {
            item.style.animation = '';
        }, 200);
    }
    
    createHitEffect(x, y) {
        const particle = this.getParticleFromPool();
        if (!particle) return;
        
        particle.textContent = '💥';
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        particle.style.display = 'block';
        particle.style.setProperty('--x', Math.random() * 60 - 30);
        particle.style.setProperty('--y', Math.random() * -60 - 20);
        particle.style.setProperty('--rotate', Math.random() * 360);
        
        setTimeout(() => {
            particle.style.display = 'none';
            this.returnParticleToPool(particle);
        }, 1000);
    }
    
    createExplosionEffect(x, y) {
        const explosion = document.createElement('div');
        explosion.className = 'explosion-effect';
        explosion.style.left = `${x - 50}px`;
        explosion.style.top = `${y - 50}px`;
        explosion.textContent = '💥';
        explosion.style.fontSize = '80px';
        this.particleContainer.appendChild(explosion);
        
        setTimeout(() => {
            this.particleContainer.removeChild(explosion);
        }, 500);
        
        for (let i = 0; i < 8; i++) {
            const fragment = this.getParticleFromPool();
            if (!fragment) continue;
            
            const emojis = ['🧱', '🔩', '⚡', '🔥', '💨'];
            fragment.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            fragment.style.left = `${x}px`;
            fragment.style.top = `${y}px`;
            fragment.style.display = 'block';
            
            const angle = (Math.PI * 2 * i) / 8;
            const distance = Math.random() * 100 + 50;
            fragment.style.setProperty('--x', Math.cos(angle) * distance);
            fragment.style.setProperty('--y', Math.sin(angle) * distance);
            fragment.style.setProperty('--rotate', Math.random() * 720);
            
            setTimeout(() => {
                fragment.style.display = 'none';
                this.returnParticleToPool(fragment);
            }, 1000);
        }
    }
    
    createDestroyParticles(x, y) {
        for (let i = 0; i < 12; i++) {
            const particle = this.getParticleFromPool();
            if (!particle) continue;
            
            particle.textContent = '✨';
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            particle.style.display = 'block';
            particle.style.setProperty('--x', Math.random() * 200 - 100);
            particle.style.setProperty('--y', Math.random() * -200 - 50);
            particle.style.setProperty('--rotate', Math.random() * 720);
            
            setTimeout(() => {
                particle.style.display = 'none';
                this.returnParticleToPool(particle);
            }, 1000);
        }
    }
    
    createRepairEffect() {
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const particle = this.getParticleFromPool();
                if (!particle) return;
                
                particle.textContent = '🔧';
                const x = Math.random() * window.innerWidth;
                const y = Math.random() * window.innerHeight;
                particle.style.left = `${x}px`;
                particle.style.top = `${y}px`;
                particle.style.display = 'block';
                particle.style.setProperty('--x', 0);
                particle.style.setProperty('--y', Math.random() * -100 - 50);
                particle.style.setProperty('--rotate', Math.random() * 360);
                
                setTimeout(() => {
                    particle.style.display = 'none';
                    this.returnParticleToPool(particle);
                }, 1000);
            }, i * 50);
        }
    }
    
    getParticleFromPool() {
        return this.particlePool.find(p => p.style.display === 'none') || null;
    }
    
    returnParticleToPool(particle) {
        if (!this.particlePool.includes(particle)) {
            this.particlePool.push(particle);
        }
    }
    
    playSound(audioElement) {
        audioElement.currentTime = 0;
        audioElement.play().catch(err => {
            console.log('Audio play failed:', err);
        });
    }
}

const style = document.createElement('style');
style.textContent = `
    @keyframes pixelShake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', () => {
    new Game();
});

const config = {
    items: [
        { id: 'desk', hp: 3, name: '书桌', emoji: '🪑' },
        { id: 'computer', hp: 4, name: '电脑', emoji: '💻', special: true },
        { id: 'phone', hp: 2, name: '手机', emoji: '📱', special: true },
        { id: 'cup', hp: 1, name: '水杯', emoji: '🥛' },
        { id: 'books', hp: 5, name: '课本', emoji: '📚' },
        { id: 'lamp', hp: 2, name: '台灯', emoji: '💡' },
        { id: 'bed', hp: 6, name: '床', emoji: '🛏️' },
        { id: 'bed_curtain', hp: 3, name: '床帘', emoji: '🚪', special: true },
        { id: 'chair', hp: 2, name: '椅子', emoji: '🪑' },
        { id: 'clothes', hp: 1, name: '脏衣服', emoji: '👕' },
        { id: 'snack', hp: 1, name: '零食', emoji: '🍟' },
        { id: 'poster', hp: 2, name: '海报', emoji: '🖼️' }
    ],
    effects: {
        particleCount: 50,
        explosionParticleCount: 8,
        destroyParticleCount: 12,
        comboTimeout: 2000
    },
    performance: {
        maxActiveParticles: 30,
        animationFrameLimit: 60
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = config;
}
