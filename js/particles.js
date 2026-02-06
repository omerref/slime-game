// ============================================
// PARTICLE SYSTEM
// ============================================

const Particles = {
    list: [],

    clear() {
        this.list = [];
    },

    // Floating damage number
    spawnDamageNumber(x, y, amount, color) {
        this.list.push({
            type: 'damage',
            x: x + (Math.random() - 0.5) * 20,
            y: y,
            vy: -2.5,
            text: Math.round(amount).toString(),
            color: color || '#ffffff',
            alpha: 1,
            life: 60, // frames
            maxLife: 60,
            scale: 1,
        });
    },

    // Hit spark effect
    spawnHitSparks(x, y, color, count) {
        count = count || 6;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 3;
            this.list.push({
                type: 'spark',
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1,
                color: color || '#ffff00',
                alpha: 1,
                life: 15 + Math.random() * 15,
                maxLife: 30,
                size: 2 + Math.random() * 3,
            });
        }
    },

    // Explosion effect (for bowman special)
    spawnExplosion(x, y, color, radius) {
        radius = radius || 60;
        // Ring of particles
        for (let i = 0; i < 20; i++) {
            const angle = (i / 20) * Math.PI * 2;
            const speed = 2 + Math.random() * 2;
            this.list.push({
                type: 'spark',
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: color,
                alpha: 1,
                life: 20 + Math.random() * 10,
                maxLife: 30,
                size: 3 + Math.random() * 4,
            });
        }
        // Flash circle
        this.list.push({
            type: 'explosion_ring',
            x: x,
            y: y,
            radius: 5,
            maxRadius: radius,
            color: color,
            alpha: 0.8,
            life: 15,
            maxLife: 15,
        });
    },

    // Level up flash
    spawnLevelUp(x, y) {
        // Burst of gold particles
        for (let i = 0; i < 30; i++) {
            const angle = (i / 30) * Math.PI * 2;
            const speed = 2 + Math.random() * 4;
            this.list.push({
                type: 'spark',
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 2,
                color: Math.random() > 0.5 ? '#ffd700' : '#ffffff',
                alpha: 1,
                life: 30 + Math.random() * 30,
                maxLife: 60,
                size: 2 + Math.random() * 4,
            });
        }
        // "LEVEL UP!" text
        this.list.push({
            type: 'text',
            x: x,
            y: y - 30,
            vy: -1,
            text: 'LEVEL UP!',
            color: '#ffd700',
            alpha: 1,
            life: 90,
            maxLife: 90,
            scale: 2,
        });
    },

    // Kill burst
    spawnDeathBurst(x, y, color) {
        for (let i = 0; i < 12; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 3;
            this.list.push({
                type: 'spark',
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 2,
                color: color,
                alpha: 1,
                life: 20 + Math.random() * 20,
                maxLife: 40,
                size: 3 + Math.random() * 4,
            });
        }
    },

    update() {
        for (let i = this.list.length - 1; i >= 0; i--) {
            const p = this.list[i];
            p.life--;
            if (p.life <= 0) {
                this.list.splice(i, 1);
                continue;
            }

            const lifeRatio = p.life / p.maxLife;

            switch (p.type) {
                case 'damage':
                case 'text':
                    p.y += p.vy;
                    p.alpha = Math.min(1, lifeRatio * 2);
                    break;
                case 'spark':
                    p.x += p.vx;
                    p.y += p.vy;
                    p.vy += 0.05; // slight gravity
                    p.alpha = lifeRatio;
                    p.size *= 0.97;
                    break;
                case 'explosion_ring':
                    p.radius += (p.maxRadius - p.radius) * 0.2;
                    p.alpha = lifeRatio * 0.6;
                    break;
            }
        }
    },

    draw(ctx) {
        for (const p of this.list) {
            ctx.globalAlpha = p.alpha;
            switch (p.type) {
                case 'damage':
                    ctx.font = 'bold 16px monospace';
                    ctx.fillStyle = p.color;
                    ctx.strokeStyle = '#000000';
                    ctx.lineWidth = 3;
                    ctx.strokeText(p.text, p.x, p.y);
                    ctx.fillText(p.text, p.x, p.y);
                    break;
                case 'text':
                    ctx.font = 'bold 22px monospace';
                    ctx.fillStyle = p.color;
                    ctx.strokeStyle = '#000000';
                    ctx.lineWidth = 3;
                    ctx.textAlign = 'center';
                    ctx.strokeText(p.text, p.x, p.y);
                    ctx.fillText(p.text, p.x, p.y);
                    ctx.textAlign = 'left';
                    break;
                case 'spark':
                    ctx.fillStyle = p.color;
                    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
                    break;
                case 'explosion_ring':
                    ctx.strokeStyle = p.color;
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                    ctx.stroke();
                    break;
            }
        }
        ctx.globalAlpha = 1;
    },
};
