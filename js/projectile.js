// ============================================
// PROJECTILE SYSTEM
// ============================================

class Projectile {
    constructor(x, y, vx, vy, damage, color, owner) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.damage = damage;
        this.color = color;
        this.owner = owner; // reference to player
        this.alive = true;
        this.hostile = false; // true = enemy projectile that hits the player
        this.width = 8;
        this.height = 4;
        this.trail = [];
    }

    update() {
        // Store trail
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 8) this.trail.shift();

        this.x += this.vx;
        this.y += this.vy;

        // Out of bounds
        if (this.x < -50 || this.x > CANVAS_WIDTH + 50 || this.y > CANVAS_HEIGHT + 50 || this.y < -100) {
            this.alive = false;
        }
    }

    draw(ctx) {
        // Trail
        for (let i = 0; i < this.trail.length; i++) {
            const t = this.trail[i];
            const alpha = (i / this.trail.length) * 0.4;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = this.color;
            ctx.fillRect(t.x - 2, t.y - 1, 4, 2);
        }
        ctx.globalAlpha = 1;

        // Main projectile
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);

        // Glow
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(this.x - this.width / 2 + 1, this.y - this.height / 2, this.width - 2, 1);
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
}

// Arrow with gravity arc (Bowman primary)
class Arrow extends Projectile {
    constructor(x, y, vx, vy, damage, color, owner) {
        super(x, y, vx, vy, damage, color, owner);
        this.width = 12;
        this.height = 3;
        this.gravity = 0.15;
    }

    update() {
        this.vy += this.gravity;
        super.update();
    }

    draw(ctx) {
        // Calculate angle from velocity
        const angle = Math.atan2(this.vy, this.vx);

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(angle);

        // Trail
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = (i / this.trail.length) * 0.3;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = this.color;
            const dx = this.trail[i].x - this.x;
            const dy = this.trail[i].y - this.y;
            const lx = Math.cos(-angle) * dx - Math.sin(-angle) * dy;
            const ly = Math.sin(-angle) * dx + Math.cos(-angle) * dy;
            ctx.fillRect(lx - 2, ly - 1, 4, 2);
        }
        ctx.globalAlpha = 1;

        // Arrow shaft
        ctx.fillStyle = '#886622';
        ctx.fillRect(-this.width / 2, -1, this.width, 2);

        // Arrow head
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(this.width / 2 + 4, 0);
        ctx.lineTo(this.width / 2 - 2, -3);
        ctx.lineTo(this.width / 2 - 2, 3);
        ctx.closePath();
        ctx.fill();

        // Fletching
        ctx.fillStyle = '#cc4444';
        ctx.fillRect(-this.width / 2 - 2, -2, 3, 1);
        ctx.fillRect(-this.width / 2 - 2, 1, 3, 1);

        ctx.restore();
    }
}

// Exploding Arrow (Bowman special)
class ExplodingArrow extends Arrow {
    constructor(x, y, vx, vy, damage, color, owner) {
        super(x, y, vx, vy, damage, color, owner);
        this.explosionRadius = 80;
        this.exploded = false;
    }

    explode(enemies) {
        if (this.exploded) return [];
        this.exploded = true;
        this.alive = false;

        Particles.spawnExplosion(this.x, this.y, this.color, this.explosionRadius);

        // Damage all enemies in radius
        const hit = [];
        for (const enemy of enemies) {
            const dx = enemy.x - this.x;
            const dy = enemy.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < this.explosionRadius) {
                const falloff = 1 - (dist / this.explosionRadius) * 0.5; // 50-100% damage based on distance
                hit.push({ enemy, damage: this.damage * falloff });
            }
        }
        return hit;
    }

    draw(ctx) {
        // Glowing effect
        ctx.globalAlpha = 0.3 + Math.sin(Date.now() * 0.02) * 0.2;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        super.draw(ctx);
    }
}

// Magic Bolt (Wizard primary) - homing projectile
class MagicBolt extends Projectile {
    constructor(x, y, target, damage, color, owner) {
        const speed = 5;
        super(x, y, 0, 0, damage, color, owner);
        this.target = target;
        this.speed = speed;
        this.width = 10;
        this.height = 10;
        this.turnRate = 0.08;
        this.lifetime = 180; // frames before fizzle

        // Initial direction toward target
        if (target) {
            const dx = target.x - x;
            const dy = target.y - y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            this.vx = (dx / dist) * speed;
            this.vy = (dy / dist) * speed;
        } else {
            this.vx = speed * (owner.facingRight ? 1 : -1);
            this.vy = 0;
        }
    }

    update() {
        this.lifetime--;
        if (this.lifetime <= 0) {
            this.alive = false;
            return;
        }

        // Home toward target if alive
        if (this.target && this.target.alive !== false && this.target.hp > 0) {
            const dx = this.target.x - this.x;
            const dy = this.target.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 0) {
                const desiredVx = (dx / dist) * this.speed;
                const desiredVy = (dy / dist) * this.speed;
                this.vx += (desiredVx - this.vx) * this.turnRate;
                this.vy += (desiredVy - this.vy) * this.turnRate;
                // Normalize speed
                const currentSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
                if (currentSpeed > 0) {
                    this.vx = (this.vx / currentSpeed) * this.speed;
                    this.vy = (this.vy / currentSpeed) * this.speed;
                }
            }
        }

        super.update();
    }

    draw(ctx) {
        // Glowing orb
        const pulse = Math.sin(Date.now() * 0.01) * 0.2 + 0.8;

        // Outer glow
        ctx.globalAlpha = 0.2 * pulse;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
        ctx.fill();

        // Inner orb
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);
        ctx.fill();

        // Bright center
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fill();

        // Trail particles
        for (let i = 0; i < this.trail.length; i++) {
            const t = this.trail[i];
            const alpha = (i / this.trail.length) * 0.4;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = this.color;
            const size = (i / this.trail.length) * 4;
            ctx.beginPath();
            ctx.arc(t.x, t.y, size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }
}

// FireBall (Fire Tree projectile - hostile, aimed at player)
class FireBall extends Projectile {
    constructor(x, y, targetX, targetY, damage, owner) {
        const dx = targetX - x;
        const dy = targetY - y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const speed = FIRE_TREE_STATS.fireSpeed;
        super(x, y, (dx / dist) * speed, (dy / dist) * speed, damage, '#ff6600', owner);
        this.hostile = true;
        this.width = 10;
        this.height = 10;
        this.lifetime = 180; // 3 seconds
    }

    update() {
        this.lifetime--;
        if (this.lifetime <= 0) {
            this.alive = false;
            return;
        }
        super.update();
    }

    draw(ctx) {
        // Outer glow
        ctx.globalAlpha = 0.3 + Math.sin(Date.now() * 0.015) * 0.15;
        ctx.fillStyle = '#ff4400';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 10, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#ff8800';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);
        ctx.fill();

        // Bright center
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffdd00';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fill();

        // Trail
        for (let i = 0; i < this.trail.length; i++) {
            const t = this.trail[i];
            const alpha = (i / this.trail.length) * 0.4;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#ff6600';
            const size = (i / this.trail.length) * 4;
            ctx.beginPath();
            ctx.arc(t.x, t.y, size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }
}

// Projectile manager
const ProjectileManager = {
    list: [],

    clear() {
        this.list = [];
    },

    add(projectile) {
        this.list.push(projectile);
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
