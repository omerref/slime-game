// ============================================
// UI - HUD, Menus, Screens
// ============================================

const UI = {
    // ========================================
    // HUD (in-game overlay)
    // ========================================
    drawHUD(ctx, player) {
        if (!player) return;

        const barX = 16;
        const barWidth = 180;
        const barHeight = 14;
        const barGap = 4;

        // ---- HP Bar ----
        let barY = 16;
        this._drawBar(ctx, barX, barY, barWidth, barHeight,
            player.hp / player.maxHp, '#cc3333', '#881111', 'HP');

        // ---- Mana Bar (only if class has mana) ----
        if (player.maxMana > 0) {
            barY += barHeight + barGap;
            this._drawBar(ctx, barX, barY, barWidth, barHeight,
                player.mana / player.maxMana, '#3388ee', '#114488', 'MP');
        }

        // ---- XP Bar ----
        barY += barHeight + barGap;
        const xpRatio = LevelSystem.getXpProgress(player);
        this._drawBar(ctx, barX, barY, barWidth, barHeight,
            xpRatio, '#ddaa22', '#886611', 'XP');

        // ---- Level & Kills ----
        barY += barHeight + barGap + 4;
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        const lvlText = 'Lv.' + player.level;
        ctx.strokeText(lvlText, barX, barY + 12);
        ctx.fillText(lvlText, barX, barY + 12);

        const killText = 'Kills: ' + player.kills;
        ctx.strokeText(killText, barX + 70, barY + 12);
        ctx.fillText(killText, barX + 70, barY + 12);

        // ---- Timer (top right) ----
        if (typeof Game !== 'undefined' && Game.playTime !== undefined) {
            const seconds = Math.floor(Game.playTime / 1000);
            const min = Math.floor(seconds / 60);
            const sec = seconds % 60;
            const timeStr = min + ':' + (sec < 10 ? '0' : '') + sec;
            ctx.font = 'bold 14px monospace';
            ctx.textAlign = 'right';
            ctx.strokeText(timeStr, CANVAS_WIDTH - 16, 28);
            ctx.fillText(timeStr, CANVAS_WIDTH - 16, 28);
            ctx.textAlign = 'left';
        }
    },

    _drawBar(ctx, x, y, width, height, ratio, fillColor, darkColor, label) {
        ratio = Math.max(0, Math.min(1, ratio));

        // Background
        ctx.fillStyle = '#222222';
        ctx.fillRect(x, y, width, height);

        // Fill
        ctx.fillStyle = darkColor;
        ctx.fillRect(x, y, width * ratio, height);
        ctx.fillStyle = fillColor;
        ctx.fillRect(x, y, width * ratio, height - 3);

        // Highlight on top
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fillRect(x, y, width * ratio, 3);

        // Border
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, width, height);

        // Label
        if (label) {
            ctx.font = 'bold 10px monospace';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'left';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.strokeText(label, x + 4, y + height - 4);
            ctx.fillText(label, x + 4, y + height - 4);
        }
    },

    // ========================================
    // TITLE SCREEN
    // ========================================
    drawTitleScreen(ctx) {
        // Background
        this._drawSkyBackground(ctx);
        this._drawGround(ctx);

        // Darken overlay
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Title
        ctx.textAlign = 'center';

        // Title shadow
        ctx.font = 'bold 56px monospace';
        ctx.fillStyle = '#000000';
        ctx.fillText('SLIME ARENA', CANVAS_WIDTH / 2 + 3, 160 + 3);

        // Title glow
        ctx.fillStyle = '#44cc44';
        ctx.fillText('SLIME ARENA', CANVAS_WIDTH / 2, 160);

        // Subtitle
        ctx.font = 'bold 16px monospace';
        ctx.fillStyle = '#cccccc';
        ctx.fillText('A MapleStory-Inspired Arena Brawler', CANVAS_WIDTH / 2, 200);

        // Prompt (blinking)
        if (Math.floor(Date.now() / 500) % 2 === 0) {
            ctx.font = 'bold 20px monospace';
            ctx.fillStyle = '#ffffff';
            ctx.fillText('Press ENTER to Start', CANVAS_WIDTH / 2, 350);
        }

        // Controls hint
        ctx.font = '12px monospace';
        ctx.fillStyle = '#888888';
        ctx.fillText('Arrow Keys / WASD: Move  |  Z/J: Attack  |  X/K: Special  |  Space: Jump', CANVAS_WIDTH / 2, 480);

        ctx.textAlign = 'left';
    },

    // ========================================
    // CHARACTER SELECT SCREEN
    // ========================================
    drawSelectScreen(ctx) {
        // Background
        this._drawSkyBackground(ctx);
        this._drawGround(ctx);

        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Title
        ctx.textAlign = 'center';
        ctx.font = 'bold 36px monospace';
        ctx.fillStyle = '#ffd700';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.strokeText('Choose Your Class', CANVAS_WIDTH / 2, 60);
        ctx.fillText('Choose Your Class', CANVAS_WIDTH / 2, 60);

        // Three character cards
        const classes = ['warrior', 'wizard', 'bowman'];
        const cardWidth = 240;
        const cardGap = 40;
        const totalWidth = cardWidth * 3 + cardGap * 2;
        const startX = (CANVAS_WIDTH - totalWidth) / 2;

        for (let i = 0; i < 3; i++) {
            const cls = classes[i];
            const stats = CLASS_STATS[cls];
            const cx = startX + i * (cardWidth + cardGap);
            const cy = 90;

            // Card background
            ctx.fillStyle = 'rgba(20,20,40,0.8)';
            ctx.strokeStyle = stats.color;
            ctx.lineWidth = 2;
            ctx.fillRect(cx, cy, cardWidth, 360);
            ctx.strokeRect(cx, cy, cardWidth, 360);

            // Key number
            ctx.font = 'bold 24px monospace';
            ctx.fillStyle = '#ffd700';
            ctx.fillText('[' + (i + 1) + ']', cx + cardWidth / 2, cy + 35);

            // Character name
            ctx.font = 'bold 20px monospace';
            ctx.fillStyle = stats.color;
            ctx.fillText(stats.name, cx + cardWidth / 2, cy + 65);

            // Draw character sprite
            const spriteKey = cls + '_idle_r';
            const sprite = SpriteCache[spriteKey];
            if (sprite) {
                ctx.drawImage(sprite, cx + cardWidth / 2 - sprite.width / 2, cy + 80);
            }

            // Stats
            ctx.font = '13px monospace';
            ctx.textAlign = 'left';
            const statX = cx + 20;
            let statY = cy + 165;
            const lineH = 22;

            ctx.fillStyle = '#cc3333';
            ctx.fillText('HP:    ' + stats.hp, statX, statY); statY += lineH;

            if (stats.mana > 0) {
                ctx.fillStyle = '#3388ee';
                ctx.fillText('Mana:  ' + stats.mana, statX, statY); statY += lineH;
            } else {
                ctx.fillStyle = '#666666';
                ctx.fillText('Mana:  ---', statX, statY); statY += lineH;
            }

            ctx.fillStyle = '#dddddd';
            ctx.fillText('Speed: ' + stats.speed, statX, statY); statY += lineH;
            ctx.fillText('DMG:   ' + stats.damage, statX, statY); statY += lineH;
            ctx.fillText('Range: ' + stats.attackRange + 'px', statX, statY); statY += lineH;

            if (stats.canDoubleJump) {
                ctx.fillStyle = '#44ffaa';
                ctx.fillText('Double Jump!', statX, statY); statY += lineH;
            }

            // Description
            statY += 8;
            ctx.fillStyle = '#aaaaaa';
            ctx.font = '11px monospace';
            const desc = this._getClassDescription(cls);
            const lines = this._wrapText(desc, cardWidth - 40);
            for (const line of lines) {
                ctx.fillText(line, statX, statY);
                statY += 15;
            }

            ctx.textAlign = 'center';
        }

        ctx.textAlign = 'left';
    },

    _getClassDescription(cls) {
        switch (cls) {
            case 'warrior': return 'Heavy melee fighter. High HP and damage with sword slash attacks. No mana needed.';
            case 'wizard': return 'Ranged magic caster. Homing bolts and AoE burst. Low HP but powerful spells.';
            case 'bowman': return 'Agile archer with double jump. Fires arrows with gravity arc. Exploding arrow special.';
            default: return '';
        }
    },

    _wrapText(text, maxWidth) {
        const words = text.split(' ');
        const lines = [];
        let line = '';
        for (const word of words) {
            const test = line + (line ? ' ' : '') + word;
            if (test.length * 6.5 > maxWidth && line) {
                lines.push(line);
                line = word;
            } else {
                line = test;
            }
        }
        if (line) lines.push(line);
        return lines;
    },

    // ========================================
    // GAME OVER SCREEN
    // ========================================
    drawGameOverScreen(ctx, player) {
        // Darken
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        ctx.textAlign = 'center';

        // Game Over title
        ctx.font = 'bold 52px monospace';
        ctx.fillStyle = '#cc3333';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.strokeText('GAME OVER', CANVAS_WIDTH / 2, 160);
        ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, 160);

        if (player) {
            ctx.font = 'bold 18px monospace';
            ctx.fillStyle = '#ffffff';

            let y = 230;
            const gap = 35;

            ctx.fillText('Class: ' + CLASS_STATS[player.className].name, CANVAS_WIDTH / 2, y); y += gap;
            ctx.fillText('Level Reached: ' + player.level, CANVAS_WIDTH / 2, y); y += gap;
            ctx.fillText('Total Kills: ' + player.kills, CANVAS_WIDTH / 2, y); y += gap;

            if (typeof Game !== 'undefined' && Game.playTime !== undefined) {
                const seconds = Math.floor(Game.playTime / 1000);
                const min = Math.floor(seconds / 60);
                const sec = seconds % 60;
                ctx.fillText('Time Survived: ' + min + ':' + (sec < 10 ? '0' : '') + sec, CANVAS_WIDTH / 2, y);
                y += gap;
            }
        }

        // Prompt
        if (Math.floor(Date.now() / 500) % 2 === 0) {
            ctx.font = 'bold 20px monospace';
            ctx.fillStyle = '#ffffff';
            ctx.fillText('Press ENTER to Retry', CANVAS_WIDTH / 2, 440);
        }

        ctx.textAlign = 'left';
    },

    // ========================================
    // BACKGROUND DRAWING
    // ========================================
    _drawSkyBackground(ctx) {
        // Gradient sky
        const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
        grad.addColorStop(0, '#1a1a3e');
        grad.addColorStop(0.4, '#2a2a5e');
        grad.addColorStop(0.7, '#3a3a7e');
        grad.addColorStop(1, '#4a5a8e');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);

        // Stars
        ctx.fillStyle = '#ffffff';
        const starSeed = 42;
        for (let i = 0; i < 60; i++) {
            const sx = ((starSeed * (i + 1) * 7) % CANVAS_WIDTH);
            const sy = ((starSeed * (i + 1) * 13) % (GROUND_Y - 60));
            const size = (i % 3 === 0) ? 2 : 1;
            ctx.globalAlpha = 0.3 + (i % 5) * 0.15;
            ctx.fillRect(sx, sy, size, size);
        }
        ctx.globalAlpha = 1;

        // Hills (parallax layers)
        this._drawHills(ctx, GROUND_Y, '#1a2a1a', 80, 0);
        this._drawHills(ctx, GROUND_Y, '#223322', 50, 200);
        this._drawHills(ctx, GROUND_Y, '#2a4a2a', 30, 400);

        // Trees
        this._drawTrees(ctx);
    },

    _drawHills(ctx, groundY, color, amplitude, offsetX) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        for (let x = 0; x <= CANVAS_WIDTH; x += 4) {
            const y = groundY - amplitude * 0.5 -
                Math.sin((x + offsetX) * 0.008) * amplitude * 0.5 -
                Math.sin((x + offsetX) * 0.003) * amplitude * 0.3;
            ctx.lineTo(x, y);
        }
        ctx.lineTo(CANVAS_WIDTH, groundY);
        ctx.closePath();
        ctx.fill();
    },

    _drawTrees(ctx) {
        const treePositions = [80, 200, 380, 600, 750, 880];
        for (const tx of treePositions) {
            const h = 40 + (tx * 7 % 30);
            const trunkW = 6;
            const trunkH = h * 0.4;
            const canopyR = h * 0.35;

            // Trunk
            ctx.fillStyle = '#3a2a1a';
            ctx.fillRect(tx - trunkW / 2, GROUND_Y - trunkH, trunkW, trunkH);

            // Canopy (triangle-ish)
            ctx.fillStyle = '#1a4a1a';
            ctx.beginPath();
            ctx.moveTo(tx, GROUND_Y - h);
            ctx.lineTo(tx - canopyR, GROUND_Y - trunkH + 5);
            ctx.lineTo(tx + canopyR, GROUND_Y - trunkH + 5);
            ctx.closePath();
            ctx.fill();

            // Second layer canopy
            ctx.fillStyle = '#2a5a2a';
            ctx.beginPath();
            ctx.moveTo(tx, GROUND_Y - h + 10);
            ctx.lineTo(tx - canopyR * 0.7, GROUND_Y - trunkH + 5);
            ctx.lineTo(tx + canopyR * 0.7, GROUND_Y - trunkH + 5);
            ctx.closePath();
            ctx.fill();
        }
    },

    _drawGround(ctx) {
        for (const plat of PLATFORMS) {
            if (plat.y === GROUND_Y) {
                // Main ground
                ctx.fillStyle = '#3a6a2a';
                ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

                // Grass top
                ctx.fillStyle = '#55aa33';
                ctx.fillRect(plat.x, plat.y, plat.width, 6);

                // Dirt texture
                ctx.fillStyle = '#5a4a2a';
                ctx.fillRect(plat.x, plat.y + 20, plat.width, plat.height - 20);

                // Dark bottom
                ctx.fillStyle = '#3a2a1a';
                ctx.fillRect(plat.x, plat.y + plat.height - 8, plat.width, 8);
            } else {
                // Floating platforms
                ctx.fillStyle = '#6a5a3a';
                ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

                // Top edge
                ctx.fillStyle = '#8a7a5a';
                ctx.fillRect(plat.x, plat.y, plat.width, 4);

                // Bottom shadow
                ctx.fillStyle = '#4a3a2a';
                ctx.fillRect(plat.x + 2, plat.y + plat.height, plat.width - 4, 3);
            }
        }
    },

    // Draw the full game background (called each frame during gameplay)
    drawBackground(ctx) {
        this._drawSkyBackground(ctx);
        this._drawGround(ctx);
    },
};
