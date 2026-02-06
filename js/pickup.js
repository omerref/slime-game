// ============================================
// PICKUP SYSTEM - HP and MP drops
// ============================================

class Pickup {
    constructor(x, platformY, type) {
        this.x = x;
        this.y = platformY - 12; // float above platform
        this.baseY = this.y;
        this.type = type; // 'hp' or 'mp'
        this.alive = true;
        this.width = 16;
        this.height = 16;
        this.bobTimer = Math.random() * Math.PI * 2;
        this.glowTimer = 0;
    }

    update() {
        if (!this.alive) return;
        this.bobTimer += 0.04;
        this.glowTimer += 0.06;
        this.y = this.baseY + Math.sin(this.bobTimer) * 4;
    }

    draw(ctx) {
        if (!this.alive) return;

        const color = this.type === 'hp' ? '#ff4466' : '#4488ff';
        const glowColor = this.type === 'hp' ? '#ff2244' : '#2266ff';
        const pulse = Math.sin(this.glowTimer) * 0.2 + 0.8;

        // Glow
        ctx.globalAlpha = 0.15 * pulse;
        ctx.fillStyle = glowColor;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 16, 0, Math.PI * 2);
        ctx.fill();

        // Outer circle
        ctx.globalAlpha = 0.6 * pulse;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
        ctx.fill();

        // Inner bright
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
        ctx.fill();

        // Symbol
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = color;
        ctx.fillText(this.type === 'hp' ? '+' : '\u2605', this.x, this.y + 4);
        ctx.textAlign = 'left';

        ctx.globalAlpha = 1;
    }

    getHitbox() {
        return {
            x: this.x - this.width / 2,
            y: this.y - this.height / 2,
            width: this.width,
            height: this.height,
        };
    }

    collect(player) {
        if (!this.alive) return;
        this.alive = false;

        if (this.type === 'hp') {
            const heal = Math.floor(player.maxHp * PICKUP_HP_RESTORE);
            player.hp = Math.min(player.maxHp, player.hp + heal);
            Particles.spawnHitSparks(this.x, this.y, '#ff4466', 8);
            Particles.list.push({
                type: 'damage',
                x: this.x,
                y: this.y - 10,
                vy: -2.5,
                text: '+' + heal + ' HP',
                color: '#44ff44',
                alpha: 1,
                life: 60,
                maxLife: 60,
                scale: 1,
            });
        } else {
            if (player.maxMana > 0) {
                const restore = Math.floor(player.maxMana * PICKUP_MP_RESTORE);
                player.mana = Math.min(player.maxMana, player.mana + restore);
                Particles.spawnHitSparks(this.x, this.y, '#4488ff', 8);
                Particles.list.push({
                    type: 'damage',
                    x: this.x,
                    y: this.y - 10,
                    vy: -2.5,
                    text: '+' + restore + ' MP',
                    color: '#44aaff',
                    alpha: 1,
                    life: 60,
                    maxLife: 60,
                    scale: 1,
                });
            } else {
                // No mana class (Warrior) - give a small HP heal instead
                const heal = Math.floor(player.maxHp * PICKUP_HP_RESTORE * 0.5);
                player.hp = Math.min(player.maxHp, player.hp + heal);
                Particles.spawnHitSparks(this.x, this.y, '#ff4466', 8);
                Particles.list.push({
                    type: 'damage',
                    x: this.x,
                    y: this.y - 10,
                    vy: -2.5,
                    text: '+' + heal + ' HP',
                    color: '#44ff44',
                    alpha: 1,
                    life: 60,
                    maxLife: 60,
                    scale: 1,
                });
            }
        }
    }
}

// ============================================
// PICKUP MANAGER
// ============================================

const PickupManager = {
    list: [],

    clear() {
        this.list = [];
    },

    add(pickup) {
        this.list.push(pickup);
    },

    update() {
        for (let i = this.list.length - 1; i >= 0; i--) {
            this.list[i].update();
            if (!this.list[i].alive) {
                this.list.splice(i, 1);
            }
        }
    },

    draw(ctx) {
        for (const p of this.list) {
            p.draw(ctx);
        }
    },
};
