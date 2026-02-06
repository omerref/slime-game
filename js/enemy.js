// ============================================
// ENEMY - Slime with AI State Machine
// ============================================

const SLIME_STATE = {
    IDLE: 'idle',
    WALKING: 'walking',
    CHASING: 'chasing',
    ATTACKING: 'attacking',
};

class Slime {
    constructor(tier, x, killCount) {
        this.tier = tier;
        const tierData = SLIME_TIERS[tier];

        // Position & size
        this.x = x;
        this.y = GROUND_Y - tierData.size * 3 / 2;
        this.width = tierData.size * 3;
        this.height = tierData.size * 3;
        this.facingRight = Math.random() > 0.5;

        // Stats (scaled by kill count)
        const hpScale = 1 + Math.floor(killCount / DIFFICULTY.hpBoostInterval) * DIFFICULTY.hpBoostPercent;
        const dmgScale = 1 + Math.floor(killCount / DIFFICULTY.dmgBoostInterval) * DIFFICULTY.dmgBoostPercent;
        const spdScale = 1 + Math.floor(killCount / DIFFICULTY.speedBoostInterval) * DIFFICULTY.speedBoostPercent;

        this.maxHp = Math.floor(tierData.hp * hpScale);
        this.hp = this.maxHp;
        this.damage = Math.floor(tierData.damage * dmgScale);
        this.speed = tierData.speed * spdScale;
        this.xpReward = tierData.xp;
        this.color = tierData.color;

        // AI state machine -- start walking toward center so they enter the screen
        this.state = SLIME_STATE.WALKING;
        this.stateTimer = 0;
        this.stateTimerMax = 0;
        this._enterState(SLIME_STATE.WALKING);
        // Override random direction to walk toward center
        this.facingRight = x < CANVAS_WIDTH / 2;
        this.vx = (this.facingRight ? 1 : -1) * this.speed * 0.5;

        // Physics
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;

        // Combat
        this.alive = true;
        this.attackCooldown = 0; // frames until can damage player again
        this.hitFlash = 0;

        // Animation
        this.bounceTimer = Math.random() * Math.PI * 2; // random start phase
        this.squished = false;
    }

    _enterState(newState) {
        this.state = newState;
        switch (newState) {
            case SLIME_STATE.IDLE:
                this.stateTimerMax = 60 + Math.random() * 120; // 1-3 sec at 60fps
                this.vx = 0;
                break;
            case SLIME_STATE.WALKING:
                this.stateTimerMax = 60 + Math.random() * 180; // 1-4 sec
                this.facingRight = Math.random() > 0.5;
                this.vx = (this.facingRight ? 1 : -1) * this.speed * 0.5;
                break;
            case SLIME_STATE.CHASING:
                this.stateTimerMax = 300; // max 5 sec chase
                break;
            case SLIME_STATE.ATTACKING:
                this.stateTimerMax = 60; // 1 sec in attack state
                this.vx = 0;
                break;
        }
        this.stateTimer = 0;
    }

    update(player) {
        if (!this.alive) return;

        this.stateTimer++;
        if (this.attackCooldown > 0) this.attackCooldown--;
        if (this.hitFlash > 0) this.hitFlash--;

        // Animation
        this.bounceTimer += 0.08;
        this.squished = Math.sin(this.bounceTimer) < -0.5;

        // Distance to player
        let distToPlayer = Infinity;
        let dirToPlayer = 1;
        if (player && player.alive) {
            const dx = player.x - this.x;
            const dy = player.y - this.y;
            distToPlayer = Math.sqrt(dx * dx + dy * dy);
            dirToPlayer = dx > 0 ? 1 : -1;
        }

        // AI state machine transitions
        switch (this.state) {
            case SLIME_STATE.IDLE:
                if (player && player.alive && distToPlayer < 150) {
                    this._enterState(SLIME_STATE.CHASING);
                } else if (this.stateTimer >= this.stateTimerMax) {
                    this._enterState(SLIME_STATE.WALKING);
                }
                break;

            case SLIME_STATE.WALKING:
                if (player && player.alive && distToPlayer < 150) {
                    this._enterState(SLIME_STATE.CHASING);
                } else if (this.stateTimer >= this.stateTimerMax) {
                    this._enterState(SLIME_STATE.IDLE);
                }
                break;

            case SLIME_STATE.CHASING:
                if (!player || !player.alive || distToPlayer > 200) {
                    this._enterState(SLIME_STATE.WALKING);
                } else if (distToPlayer < 40) {
                    this._enterState(SLIME_STATE.ATTACKING);
                } else {
                    // Move toward player
                    this.facingRight = dirToPlayer > 0;
                    this.vx = dirToPlayer * this.speed;
                }
                break;

            case SLIME_STATE.ATTACKING:
                if (this.stateTimer >= this.stateTimerMax) {
                    this._enterState(SLIME_STATE.CHASING);
                }
                break;
        }

        // Apply gravity
        this.vy += GRAVITY;
        if (this.vy > TERMINAL_VELOCITY) this.vy = TERMINAL_VELOCITY;

        // Apply movement
        this.x += this.vx;
        this.y += this.vy;

        // Platform collision
        this.onGround = false;
        for (const plat of PLATFORMS) {
            if (this.vy >= 0 &&
                this.x + this.width / 2 > plat.x &&
                this.x - this.width / 2 < plat.x + plat.width &&
                this.y + this.height / 2 >= plat.y &&
                this.y + this.height / 2 - this.vy <= plat.y + 4) {
                this.y = plat.y - this.height / 2;
                this.vy = 0;
                this.onGround = true;
            }
        }

        // Screen bounds (wrap or clamp)
        if (this.x < -this.width) {
            this.x = -this.width;
            this.facingRight = true;
            this.vx = Math.abs(this.vx);
        }
        if (this.x > CANVAS_WIDTH + this.width) {
            this.x = CANVAS_WIDTH + this.width;
            this.facingRight = false;
            this.vx = -Math.abs(this.vx);
        }

        // Fall off screen = despawn
        if (this.y > CANVAS_HEIGHT + 100) {
            this.alive = false;
        }
    }

    // Check if this slime should deal contact damage to the player
    canDamagePlayer(player) {
        if (!this.alive || !player.alive) return false;
        if (this.attackCooldown > 0) return false;
        if (player.hurtTimer > 0) return false;

        const hb = this.getHitbox();
        const pb = player.getHitbox();
        return rectsOverlap(hb, pb);
    }

    dealContactDamage(player) {
        if (!this.canDamagePlayer(player)) return false;
        player.takeDamage(this.damage);
        this.attackCooldown = 60; // 1 second cooldown
        // Knockback player away from slime
        const dir = player.x > this.x ? 1 : -1;
        player.vx = dir * KNOCKBACK_FORCE;
        player.vy = KNOCKBACK_UP;
        return true;
    }

    takeDamage(amount, directionX) {
        if (!this.alive) return;
        this.hp -= amount;
        this.hitFlash = 8;

        // Knockback
        if (directionX) {
            this.vx = directionX * KNOCKBACK_FORCE * 0.5;
            this.vy = KNOCKBACK_UP * 0.5;
        }

        if (this.hp <= 0) {
            this.hp = 0;
            this.alive = false;
            Particles.spawnDeathBurst(this.x, this.y, this.color);
        }
    }

    draw(ctx) {
        if (!this.alive) return;

        const tierIndex = this.tier;
        let spriteKey = 'slime_' + tierIndex + (this.squished ? '_squish' : '');

        if (this.hitFlash > 0) {
            spriteKey += '_hit';
        }

        const sprite = SpriteCache[spriteKey];
        if (sprite) {
            const drawX = this.x - sprite.width / 2;
            const drawY = this.y - sprite.height / 2 + (this.squished ? 6 : 0);
            ctx.drawImage(sprite, drawX, drawY);
        }

        // HP bar above slime (only if damaged)
        if (this.hp < this.maxHp) {
            const barWidth = this.width * 0.8;
            const barHeight = 4;
            const barX = this.x - barWidth / 2;
            const barY = this.y - this.height / 2 - 10;

            // Background
            ctx.fillStyle = '#333333';
            ctx.fillRect(barX, barY, barWidth, barHeight);

            // HP fill
            const hpRatio = this.hp / this.maxHp;
            const fillColor = hpRatio > 0.5 ? '#44cc44' : hpRatio > 0.25 ? '#cccc44' : '#cc4444';
            ctx.fillStyle = fillColor;
            ctx.fillRect(barX, barY, barWidth * hpRatio, barHeight);

            // Border
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 1;
            ctx.strokeRect(barX, barY, barWidth, barHeight);
        }
    }

    getHitbox() {
        return {
            x: this.x - this.width / 2 + 4,
            y: this.y - this.height / 2 + 4,
            width: this.width - 8,
            height: this.height - 4,
        };
    }
}

// ============================================
// FIRE TREE - Stationary mob that guards pickups
// ============================================

class FireTree {
    constructor(x, platformY) {
        this.x = x;
        this.y = platformY - 24; // centered above platform
        this.width = 30;
        this.height = 48;

        this.maxHp = FIRE_TREE_STATS.hp;
        this.hp = this.maxHp;
        this.xpReward = FIRE_TREE_STATS.xp;
        this.alive = true;
        this.hitFlash = 0;
        this.isFireTree = true;
        this._killCredited = false;

        // Combat
        this.fireCooldown = 0;
        this.detectionRange = FIRE_TREE_STATS.detectionRange;

        // Animation
        this.flameTimer = Math.random() * Math.PI * 2;

        // Physics (stationary, but needs these for compatibility)
        this.vx = 0;
        this.vy = 0;
        this.onGround = true;
    }

    update(player) {
        if (!this.alive) return;

        if (this.hitFlash > 0) this.hitFlash--;
        this.flameTimer += 0.05;

        if (this.fireCooldown > 0) this.fireCooldown--;

        // Shoot at player if in range
        if (player && player.alive && this.fireCooldown <= 0) {
            const dx = player.x - this.x;
            const dy = player.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < this.detectionRange) {
                this.fireCooldown = FIRE_TREE_STATS.fireRate;
                const fireball = new FireBall(
                    this.x, this.y - 10,
                    player.x, player.y,
                    FIRE_TREE_STATS.damage,
                    this
                );
                ProjectileManager.add(fireball);
                Particles.spawnHitSparks(this.x, this.y - 10, '#ff6600', 3);
            }
        }
    }

    canDamagePlayer() {
        return false; // No contact damage
    }

    dealContactDamage() {
        return false;
    }

    takeDamage(amount, directionX) {
        if (!this.alive) return;
        this.hp -= amount;
        this.hitFlash = 8;

        if (this.hp <= 0) {
            this.hp = 0;
            this.alive = false;
            Particles.spawnDeathBurst(this.x, this.y, '#ff6600');
        }
    }

    draw(ctx) {
        if (!this.alive) return;

        const baseX = this.x;
        const baseY = this.y + this.height / 2;

        // Hit flash
        if (this.hitFlash > 0 && Math.floor(this.hitFlash / 2) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }

        // Trunk
        ctx.fillStyle = '#664422';
        ctx.fillRect(baseX - 4, baseY - 18, 8, 18);

        // Trunk base (wider)
        ctx.fillStyle = '#553311';
        ctx.fillRect(baseX - 7, baseY - 4, 14, 4);

        // Flame canopy - animated flicker
        const flicker = Math.sin(this.flameTimer) * 2;
        const flicker2 = Math.cos(this.flameTimer * 1.3) * 1.5;

        // Bottom layer (dark red)
        ctx.fillStyle = '#cc3300';
        ctx.beginPath();
        ctx.moveTo(baseX, baseY - 46 + flicker);
        ctx.lineTo(baseX - 16, baseY - 18);
        ctx.lineTo(baseX + 16, baseY - 18);
        ctx.closePath();
        ctx.fill();

        // Middle layer (orange)
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.moveTo(baseX, baseY - 42 + flicker2);
        ctx.lineTo(baseX - 13, baseY - 20);
        ctx.lineTo(baseX + 13, baseY - 20);
        ctx.closePath();
        ctx.fill();

        // Top layer (amber)
        ctx.fillStyle = '#ffaa00';
        ctx.beginPath();
        ctx.moveTo(baseX, baseY - 38 + flicker);
        ctx.lineTo(baseX - 9, baseY - 22);
        ctx.lineTo(baseX + 9, baseY - 22);
        ctx.closePath();
        ctx.fill();

        // Bright core
        ctx.fillStyle = '#ffdd44';
        ctx.beginPath();
        ctx.moveTo(baseX, baseY - 34 + flicker2);
        ctx.lineTo(baseX - 5, baseY - 24);
        ctx.lineTo(baseX + 5, baseY - 24);
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = 1;

        // HP bar (only if damaged)
        if (this.hp < this.maxHp) {
            const barWidth = this.width * 0.8;
            const barHeight = 4;
            const barX = this.x - barWidth / 2;
            const barY = this.y - this.height / 2 - 10;

            ctx.fillStyle = '#333333';
            ctx.fillRect(barX, barY, barWidth, barHeight);

            const hpRatio = this.hp / this.maxHp;
            const fillColor = hpRatio > 0.5 ? '#44cc44' : hpRatio > 0.25 ? '#cccc44' : '#cc4444';
            ctx.fillStyle = fillColor;
            ctx.fillRect(barX, barY, barWidth * hpRatio, barHeight);

            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 1;
            ctx.strokeRect(barX, barY, barWidth, barHeight);
        }
    }

    getHitbox() {
        return {
            x: this.x - this.width / 2 + 2,
            y: this.y - this.height / 2 + 2,
            width: this.width - 4,
            height: this.height - 4,
        };
    }
}

// ============================================
// UTILITY: Rectangle overlap
// ============================================
function rectsOverlap(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}

// ============================================
// ENEMY MANAGER
// ============================================
const EnemyManager = {
    list: [],

    clear() {
        this.list = [];
    },

    add(slime) {
        this.list.push(slime);
    },

    update(player) {
        for (let i = this.list.length - 1; i >= 0; i--) {
            const slime = this.list[i];
            slime.update(player);
            if (!slime.alive) {
                this.list.splice(i, 1);
            }
        }
    },

    draw(ctx) {
        for (const slime of this.list) {
            slime.draw(ctx);
        }
    },

    getAliveCount() {
        return this.list.filter(s => s.alive && !s.isFireTree).length;
    },
};
