// ============================================
// MAIN - Game Loop, State Machine, Spawn Manager
// ============================================

const Game = {
    canvas: null,
    ctx: null,
    state: STATE_MENU,
    player: null,
    playTime: 0,
    playStartTime: 0,
    spawnTimer: 0,
    lastFrameTime: 0,
    _dropSpots: [],

    // ========================================
    // INITIALIZATION
    // ========================================
    init() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // Disable image smoothing for pixel art
        this.ctx.imageSmoothingEnabled = false;

        // Initialize systems
        initSprites();
        Input.init();

        // Start game loop
        this.lastFrameTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    },

    // ========================================
    // GAME LOOP
    // ========================================
    loop(timestamp) {
        const dt = timestamp - this.lastFrameTime;
        this.lastFrameTime = timestamp;

        Input.update();
        this.update(dt);
        this.render();

        requestAnimationFrame((t) => this.loop(t));
    },

    // ========================================
    // UPDATE
    // ========================================
    update(dt) {
        switch (this.state) {
            case STATE_MENU:
                this.updateMenu();
                break;
            case STATE_SELECT:
                this.updateSelect();
                break;
            case STATE_PLAYING:
                this.updatePlaying(dt);
                break;
            case STATE_GAMEOVER:
                this.updateGameOver();
                break;
        }
    },

    updateMenu() {
        if (Input.enter) {
            this.state = STATE_SELECT;
        }
    },

    updateSelect() {
        if (Input.key1) {
            this.startGame('warrior');
        } else if (Input.key2) {
            this.startGame('wizard');
        } else if (Input.key3) {
            this.startGame('bowman');
        }
    },

    updatePlaying(dt) {
        if (!this.player || !this.player.alive) {
            this.state = STATE_GAMEOVER;
            return;
        }

        // Track play time
        this.playTime = Date.now() - this.playStartTime;

        // Update player (warrior melee can kill enemies here)
        this.player.update(EnemyManager.list);

        // Credit kills from melee attacks before dead enemies are removed
        this._creditPendingKills();

        // Update projectiles
        ProjectileManager.update();

        // --- Collision Detection (projectile hits, contact damage) ---
        this.checkCollisions();

        // Credit any kills from projectile hits
        this._creditPendingKills();

        // Now remove dead enemies
        EnemyManager.update(this.player);

        // Update pickups
        PickupManager.update();

        // Update particles
        Particles.update();

        // Update camera
        Camera.update();

        // --- Spawning ---
        this.updateSpawner(dt);

        // --- Drop spots (fire tree + pickup respawning) ---
        this._updateDropSpots(dt);
    },

    updateGameOver() {
        if (Input.enter) {
            this.state = STATE_SELECT;
        }
    },

    // ========================================
    // START GAME
    // ========================================
    startGame(className) {
        this.player = createPlayer(className);
        EnemyManager.clear();
        ProjectileManager.clear();
        Particles.clear();
        PickupManager.clear();
        Camera.reset();
        this.playStartTime = Date.now();
        this.playTime = 0;
        this.spawnTimer = 0;
        this._dropSpots = [];
        this.state = STATE_PLAYING;

        // Spawn initial slimes
        this._spawnSlime();
        this._spawnSlime();

        // Init fire tree + pickup drop spots on platforms
        this._initDropSpots();
    },

    // ========================================
    // COLLISION DETECTION
    // ========================================
    checkCollisions() {
        const player = this.player;
        if (!player || !player.alive) return;

        // Enemy contact damage -> player
        for (const slime of EnemyManager.list) {
            if (!slime.alive) continue;
            slime.dealContactDamage(player);
        }

        // Projectile -> enemy hits (skip hostile/enemy projectiles)
        for (let i = ProjectileManager.list.length - 1; i >= 0; i--) {
            const proj = ProjectileManager.list[i];
            if (!proj.alive || proj.hostile) continue;
            const pBox = proj.getHitbox();

            for (const slime of EnemyManager.list) {
                if (!slime.alive) continue;
                const sBox = slime.getHitbox();

                if (rectsOverlap(pBox, sBox)) {
                    // Check if it's an exploding arrow
                    if (proj instanceof ExplodingArrow) {
                        const hits = proj.explode(EnemyManager.list);
                        for (const hit of hits) {
                            const dir = hit.enemy.x > proj.x ? 1 : -1;
                            hit.enemy.takeDamage(hit.damage, dir);
                            Particles.spawnDamageNumber(hit.enemy.x, hit.enemy.y - 20, Math.round(hit.damage),
                                LevelSystem.getAttackColor(player.level));
                            Particles.spawnHitSparks(hit.enemy.x, hit.enemy.y, proj.color, 6);
                        }
                        Camera.shake(5);
                    } else {
                        // Normal projectile hit
                        const dir = slime.x > proj.x ? 1 : -1;
                        slime.takeDamage(proj.damage, dir);
                        Particles.spawnDamageNumber(slime.x, slime.y - 20, proj.damage, proj.color);
                        Particles.spawnHitSparks(slime.x, slime.y, proj.color, 6);
                        proj.alive = false;
                        Camera.shake(2);
                    }
                    break; // projectile only hits one enemy (unless AoE)
                }
            }
        }

        // Hostile projectile -> player hits
        for (let i = ProjectileManager.list.length - 1; i >= 0; i--) {
            const proj = ProjectileManager.list[i];
            if (!proj.alive || !proj.hostile) continue;
            const pBox = proj.getHitbox();
            const playerBox = player.getHitbox();
            if (rectsOverlap(pBox, playerBox)) {
                player.takeDamage(proj.damage);
                proj.alive = false;
                const dir = player.x > proj.x ? 1 : -1;
                player.vx = dir * KNOCKBACK_FORCE * 0.5;
                player.vy = KNOCKBACK_UP * 0.5;
                Particles.spawnHitSparks(player.x, player.y, '#ff6600', 5);
            }
        }

        // Pickup -> player collection
        for (const pickup of PickupManager.list) {
            if (!pickup.alive) continue;
            const pickupBox = pickup.getHitbox();
            const playerBox = player.getHitbox();
            if (rectsOverlap(pickupBox, playerBox)) {
                pickup.collect(player);
            }
        }
    },

    _creditPendingKills() {
        for (const enemy of EnemyManager.list) {
            if (!enemy.alive && !enemy._killCredited) {
                enemy._killCredited = true;
                if (!enemy.isFireTree) {
                    this.player.kills++;
                }
                this.player.addXP(enemy.xpReward);
            }
        }
    },

    // ========================================
    // SPAWN MANAGER
    // ========================================
    updateSpawner(dt) {
        this.spawnTimer += dt;

        // Calculate current spawn interval based on kills
        const kills = this.player ? this.player.kills : 0;
        const speedups = Math.floor(kills / DIFFICULTY.spawnRateInterval);
        const spawnInterval = Math.max(
            DIFFICULTY.minSpawnInterval,
            DIFFICULTY.baseSpawnInterval - speedups * 300
        );

        if (this.spawnTimer >= spawnInterval && EnemyManager.getAliveCount() < DIFFICULTY.maxSlimesOnScreen) {
            this.spawnTimer = 0;
            this._spawnSlime();
        }
    },

    _spawnSlime() {
        const kills = this.player ? this.player.kills : 0;

        // Determine max tier unlocked
        let maxTier = 0;
        for (let i = TIER_UNLOCK_KILLS.length - 1; i >= 0; i--) {
            if (kills >= TIER_UNLOCK_KILLS[i]) {
                maxTier = i;
                break;
            }
        }

        // Weighted random tier (higher tiers less common)
        let tier = 0;
        const roll = Math.random();
        if (maxTier >= 3 && roll > 0.85) tier = 3;
        else if (maxTier >= 2 && roll > 0.65) tier = 2;
        else if (maxTier >= 1 && roll > 0.35) tier = 1;
        else tier = 0;

        // 40% chance to spawn on a platform, 60% from screen edges
        if (Math.random() < 0.4 && PLATFORMS.length > 1) {
            // Pick a random non-ground platform
            const platIndex = 1 + Math.floor(Math.random() * (PLATFORMS.length - 1));
            const plat = PLATFORMS[platIndex];
            const x = plat.x + Math.random() * plat.width;
            const slime = new Slime(tier, x, kills);
            slime.y = plat.y - slime.height / 2;
            // Start idle on platform instead of walking toward center
            slime._enterState(SLIME_STATE.IDLE);
            EnemyManager.add(slime);
        } else {
            // Spawn from left or right edge
            const fromLeft = Math.random() > 0.5;
            const x = fromLeft ? -SPAWN_EDGE_MARGIN : CANVAS_WIDTH + SPAWN_EDGE_MARGIN;
            const slime = new Slime(tier, x, kills);
            EnemyManager.add(slime);
        }
    },

    // ========================================
    // DROP SPOTS (Fire Trees + Pickups)
    // ========================================
    _initDropSpots() {
        this._dropSpots = [];

        // Pick 2 random floating platforms (indices 1+)
        const platIndices = [];
        for (let i = 1; i < PLATFORMS.length; i++) {
            platIndices.push(i);
        }
        // Shuffle
        for (let i = platIndices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = platIndices[i];
            platIndices[i] = platIndices[j];
            platIndices[j] = tmp;
        }

        const numSpots = Math.min(2, platIndices.length);
        for (let i = 0; i < numSpots; i++) {
            const spot = {
                platIndex: platIndices[i],
                type: i === 0 ? 'hp' : 'mp',
                tree: null,
                pickup: null,
                treeRespawnTimer: 0,
                pickupRespawnTimer: 0,
            };
            this._spawnFireTree(spot);
            this._spawnPickup(spot);
            this._dropSpots.push(spot);
        }
    },

    _spawnFireTree(spot) {
        const plat = PLATFORMS[spot.platIndex];
        const tree = new FireTree(plat.x + plat.width * 0.35, plat.y);
        EnemyManager.add(tree);
        spot.tree = tree;
        spot.treeRespawnTimer = 0;
    },

    _spawnPickup(spot) {
        const plat = PLATFORMS[spot.platIndex];
        const pickup = new Pickup(plat.x + plat.width * 0.65, plat.y, spot.type);
        PickupManager.add(pickup);
        spot.pickup = pickup;
        spot.pickupRespawnTimer = 0;
    },

    _updateDropSpots(dt) {
        for (const spot of this._dropSpots) {
            // Fire tree respawn
            if (spot.tree && !spot.tree.alive && spot.treeRespawnTimer <= 0) {
                spot.treeRespawnTimer = FIRE_TREE_RESPAWN_TIME;
                spot.tree = null;
            }
            if (!spot.tree && spot.treeRespawnTimer > 0) {
                spot.treeRespawnTimer -= dt;
                if (spot.treeRespawnTimer <= 0) {
                    this._spawnFireTree(spot);
                }
            }

            // Pickup respawn
            if (spot.pickup && !spot.pickup.alive && spot.pickupRespawnTimer <= 0) {
                spot.pickupRespawnTimer = PICKUP_RESPAWN_TIME;
                spot.pickup = null;
            }
            if (!spot.pickup && spot.pickupRespawnTimer > 0) {
                spot.pickupRespawnTimer -= dt;
                if (spot.pickupRespawnTimer <= 0) {
                    // Alternate type on respawn
                    spot.type = spot.type === 'hp' ? 'mp' : 'hp';
                    this._spawnPickup(spot);
                }
            }
        }
    },

    // ========================================
    // RENDER
    // ========================================
    render() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        switch (this.state) {
            case STATE_MENU:
                UI.drawTitleScreen(ctx);
                break;

            case STATE_SELECT:
                UI.drawSelectScreen(ctx);
                break;

            case STATE_PLAYING:
                ctx.save();
                Camera.apply(ctx);

                // Background
                UI.drawBackground(ctx);

                // Game objects
                EnemyManager.draw(ctx);
                PickupManager.draw(ctx);
                if (this.player) this.player.draw(ctx);
                ProjectileManager.draw(ctx);
                Particles.draw(ctx);

                ctx.restore();

                // HUD (not affected by camera shake)
                UI.drawHUD(ctx, this.player);
                break;

            case STATE_GAMEOVER:
                ctx.save();
                // Draw the game scene frozen
                UI.drawBackground(ctx);
                EnemyManager.draw(ctx);
                PickupManager.draw(ctx);
                if (this.player) this.player.draw(ctx);
                ProjectileManager.draw(ctx);
                Particles.draw(ctx);
                ctx.restore();

                // Overlay
                UI.drawGameOverScreen(ctx, this.player);
                break;
        }
    },
};

// ========================================
// BOOT
// ========================================
window.addEventListener('load', () => {
    Game.init();
});
