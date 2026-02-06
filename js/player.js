// ============================================
// PLAYER CLASSES
// ============================================

class Player {
    constructor(className) {
        this.className = className;
        const stats = CLASS_STATS[className];

        // Position & size
        this.x = CANVAS_WIDTH / 2;
        this.y = GROUND_Y - 60;
        this.width = 16 * 3;  // sprite width * scale
        this.height = 20 * 3; // sprite height * scale
        this.facingRight = true;

        // Physics
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;
        this.speed = stats.speed;
        this.jumpForce = stats.jumpForce;
        this.canDoubleJump = stats.canDoubleJump;
        this.hasDoubleJumped = false;
        this._isJumping = false;
        this._jumpFrames = 0;

        // Stats
        this.maxHp = stats.hp;
        this.hp = stats.hp;
        this.maxMana = stats.mana;
        this.mana = stats.mana;
        this.damage = stats.damage;
        this.attackRange = stats.attackRange;
        this.attackCooldown = stats.attackCooldown;
        this.specialCooldown = stats.specialCooldown;
        this.specialManaCost = stats.specialManaCost;

        // Timers
        this.lastAttackTime = 0;
        this.lastSpecialTime = 0;
        this.attackAnimTimer = 0;
        this.hurtTimer = 0; // invincibility frames
        this.hurtFlash = 0;

        // Leveling
        this.level = 1;
        this.xp = 0;
        this.kills = 0;

        // State
        this.state = 'idle'; // idle, walk, attack
        this.alive = true;
    }

    update(enemies) {
        if (!this.alive) return;

        // Timers
        if (this.attackAnimTimer > 0) this.attackAnimTimer--;
        if (this.hurtTimer > 0) this.hurtTimer--;
        if (this.hurtFlash > 0) this.hurtFlash--;

        // Mana regen
        if (this.maxMana > 0) {
            this.mana = Math.min(this.maxMana, this.mana + MANA_REGEN_RATE * this.maxMana / 100);
        }

        // Movement
        this.vx = 0;
        if (Input.left) {
            this.vx = -this.speed;
            this.facingRight = false;
        }
        if (Input.right) {
            this.vx = this.speed;
            this.facingRight = true;
        }

        // Jump (variable height: hold for higher jump)
        if (Input.jump) {
            if (this.onGround) {
                this.vy = this.jumpForce;
                this.onGround = false;
                this.hasDoubleJumped = false;
                this._isJumping = true;
                this._jumpFrames = 0;
            } else if (this.canDoubleJump && !this.hasDoubleJumped) {
                this.vy = this.jumpForce * 0.85;
                this.hasDoubleJumped = true;
                this._isJumping = true;
                this._jumpFrames = 0;
            }
        }

        // Variable jump height - cut velocity on early release
        if (this._isJumping) {
            this._jumpFrames++;
            if (!Input.jumpHeld && this.vy < 0) {
                this.vy *= JUMP_CUT_MULT;
                this._isJumping = false;
            } else if (this._jumpFrames >= MAX_JUMP_HOLD_FRAMES) {
                this._isJumping = false;
            }
        }

        // Gravity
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
                this.hasDoubleJumped = false;
                this._isJumping = false;
            }
        }

        // Screen bounds
        if (this.x - this.width / 2 < 0) this.x = this.width / 2;
        if (this.x + this.width / 2 > CANVAS_WIDTH) this.x = CANVAS_WIDTH - this.width / 2;

        // State for animation
        if (this.attackAnimTimer > 0) {
            this.state = 'attack';
        } else if (Math.abs(this.vx) > 0.5) {
            this.state = 'walk';
        } else {
            this.state = 'idle';
        }

        // Attack input
        const now = Date.now();
        if (Input.attack && now - this.lastAttackTime > this.attackCooldown) {
            this.primaryAttack(enemies, now);
        }
        if (Input.special && this.specialCooldown > 0 && now - this.lastSpecialTime > this.specialCooldown) {
            this.specialAttack(enemies, now);
        }
    }

    primaryAttack(enemies, now) {
        // Override in subclasses
    }

    specialAttack(enemies, now) {
        // Override in subclasses
    }

    takeDamage(amount) {
        if (this.hurtTimer > 0) return; // invincible
        this.hp -= amount;
        this.hurtTimer = 30; // ~0.5s invincibility
        this.hurtFlash = 20;
        Camera.shake(4);
        Particles.spawnDamageNumber(this.x, this.y - this.height / 2, amount, '#ff4444');
        if (this.hp <= 0) {
            this.hp = 0;
            this.alive = false;
        }
    }

    addXP(amount) {
        this.xp += amount;
        if (LevelSystem.checkLevelUp(this)) {
            Particles.spawnLevelUp(this.x, this.y - this.height / 2);
            Camera.shake(6);
        }
    }

    draw(ctx) {
        if (!this.alive) return;

        // Hurt flash blink
        if (this.hurtFlash > 0 && Math.floor(this.hurtFlash / 3) % 2 === 0) {
            return; // blink invisible
        }

        const sprite = getCharacterSprite(this.className, this.state, this.facingRight);
        if (sprite) {
            const drawX = this.x - sprite.width / 2;
            const drawY = this.y - sprite.height / 2;

            if (this.hurtFlash > 0) {
                // Draw hit-tinted version
                const hitKey = this.className + '_' +
                    (this.state === 'attack' ? 'attack' : this.state === 'walk' ? 'walk1' : 'idle') +
                    (this.facingRight ? '_r' : '_l') + '_hit';
                const hitSprite = SpriteCache[hitKey];
                if (hitSprite) {
                    ctx.drawImage(hitSprite, drawX, drawY);
                    return;
                }
            }
            ctx.drawImage(sprite, drawX, drawY);
        }
    }

    getHitbox() {
        return {
            x: this.x - this.width / 2 + 8,
            y: this.y - this.height / 2 + 4,
            width: this.width - 16,
            height: this.height - 4,
        };
    }
}

// ============================================
// WARRIOR
// ============================================
class Warrior extends Player {
    constructor() {
        super('warrior');
    }

    primaryAttack(enemies, now) {
        this.lastAttackTime = now;
        this.attackAnimTimer = 12;
        const color = LevelSystem.getAttackColor(this.level);

        // Melee slash - check all enemies in range
        const attackX = this.facingRight ? this.x + 10 : this.x - 10;
        let hitAny = false;

        for (const enemy of enemies) {
            if (!enemy.alive) continue;
            const dx = enemy.x - attackX;
            const dy = enemy.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Check direction
            const inFront = this.facingRight ? enemy.x > this.x - 10 : enemy.x < this.x + 10;

            if (dist < this.attackRange && inFront) {
                enemy.takeDamage(this.damage, this.facingRight ? 1 : -1);
                Particles.spawnHitSparks(enemy.x, enemy.y, color, 8);
                Particles.spawnDamageNumber(enemy.x, enemy.y - 20, this.damage, color);
                hitAny = true;
            }
        }

        // Draw slash effect
        this._slashEffect = {
            timer: 8,
            color: color,
            x: this.facingRight ? this.x + 30 : this.x - 30,
            y: this.y,
            right: this.facingRight,
        };

        if (hitAny) Camera.shake(3);
    }

    draw(ctx) {
        super.draw(ctx);

        // Draw slash arc effect
        if (this._slashEffect && this._slashEffect.timer > 0) {
            const s = this._slashEffect;
            s.timer--;
            const progress = 1 - s.timer / 8;
            ctx.globalAlpha = 1 - progress;
            ctx.strokeStyle = s.color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            const startAngle = s.right ? -Math.PI * 0.6 : Math.PI * 0.6;
            const endAngle = s.right ? Math.PI * 0.6 : Math.PI + Math.PI * 0.4;
            ctx.arc(s.x, s.y, 30 + progress * 20, startAngle, endAngle);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }
    }
}

// ============================================
// WIZARD
// ============================================
class Wizard extends Player {
    constructor() {
        super('wizard');
    }

    primaryAttack(enemies, now) {
        const manaCost = CLASS_STATS.wizard.manaCostPerShot;
        if (this.mana < manaCost) return;

        this.mana -= manaCost;
        this.lastAttackTime = now;
        this.attackAnimTimer = 10;
        const color = LevelSystem.getAttackColor(this.level);

        // Find nearest enemy
        let nearest = null;
        let nearestDist = Infinity;
        for (const enemy of enemies) {
            if (!enemy.alive) continue;
            const dx = enemy.x - this.x;
            const dy = enemy.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < nearestDist) {
                nearestDist = dist;
                nearest = enemy;
            }
        }

        // Fire homing bolt
        const spawnX = this.facingRight ? this.x + 20 : this.x - 20;
        const bolt = new MagicBolt(spawnX, this.y - 5, nearest, this.damage, color, this);
        ProjectileManager.add(bolt);

        Particles.spawnHitSparks(spawnX, this.y - 5, color, 4);
    }

    specialAttack(enemies, now) {
        if (this.mana < this.specialManaCost) return;

        this.mana -= this.specialManaCost;
        this.lastSpecialTime = now;
        this.attackAnimTimer = 15;
        const color = LevelSystem.getAttackColor(this.level);

        // AoE burst around self
        const burstRadius = 100;
        for (const enemy of enemies) {
            if (!enemy.alive) continue;
            const dx = enemy.x - this.x;
            const dy = enemy.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < burstRadius) {
                const dmg = this.damage * 2;
                enemy.takeDamage(dmg, dx > 0 ? 1 : -1);
                Particles.spawnDamageNumber(enemy.x, enemy.y - 20, dmg, color);
            }
        }

        Particles.spawnExplosion(this.x, this.y, color, burstRadius);
        Camera.shake(5);

        // AoE ring visual
        this._aoeEffect = { timer: 12, color: color, radius: 10, maxRadius: burstRadius };
    }

    draw(ctx) {
        super.draw(ctx);

        if (this._aoeEffect && this._aoeEffect.timer > 0) {
            const e = this._aoeEffect;
            e.timer--;
            e.radius += (e.maxRadius - e.radius) * 0.3;
            ctx.globalAlpha = e.timer / 12 * 0.5;
            ctx.strokeStyle = e.color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(this.x, this.y, e.radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }
    }
}

// ============================================
// BOWMAN
// ============================================
class Bowman extends Player {
    constructor() {
        super('bowman');
    }

    primaryAttack(enemies, now) {
        this.lastAttackTime = now;
        this.attackAnimTimer = 10;
        const color = LevelSystem.getAttackColor(this.level);

        const dir = this.facingRight ? 1 : -1;
        const spawnX = this.x + dir * 25;
        const spawnY = this.y - 5;

        const arrow = new Arrow(spawnX, spawnY, dir * 8, -2, this.damage, color, this);
        ProjectileManager.add(arrow);
    }

    specialAttack(enemies, now) {
        if (this.mana < this.specialManaCost) return;

        this.mana -= this.specialManaCost;
        this.lastSpecialTime = now;
        this.attackAnimTimer = 12;
        const color = LevelSystem.getAttackColor(this.level);

        const dir = this.facingRight ? 1 : -1;
        const spawnX = this.x + dir * 25;
        const spawnY = this.y - 5;

        const arrow = new ExplodingArrow(spawnX, spawnY, dir * 7, -2.5, this.damage * 1.5, color, this);
        ProjectileManager.add(arrow);
    }
}

// Factory
function createPlayer(className) {
    switch (className) {
        case 'warrior': return new Warrior();
        case 'wizard': return new Wizard();
        case 'bowman': return new Bowman();
        default: return new Warrior();
    }
}
