// ============================================
// LEVELING SYSTEM
// ============================================

const LevelSystem = {
    // Check if enough XP for next level, return true if leveled up
    checkLevelUp(player) {
        if (player.level >= MAX_LEVEL) return false;
        const threshold = XP_THRESHOLDS[player.level - 1]; // level is 1-indexed
        if (player.xp >= threshold) {
            player.xp -= threshold;
            player.level++;
            this.applyLevelBonuses(player);
            return true;
        }
        return false;
    },

    // Apply stat boosts when leveling up
    applyLevelBonuses(player) {
        const baseStats = CLASS_STATS[player.className];
        // Recalculate max HP based on level
        player.maxHp = Math.floor(baseStats.hp * (1 + LEVEL_HP_BONUS * (player.level - 1)));
        // Full heal on level up
        player.hp = player.maxHp;
        player.mana = player.maxMana;
        // Recalculate damage
        player.damage = Math.floor(baseStats.damage * (1 + LEVEL_DAMAGE_BONUS * (player.level - 1)));
        // Boost jump with each level
        player.jumpForce = baseStats.jumpForce * (1 + LEVEL_JUMP_BONUS * (player.level - 1));
    },

    // Get the attack color for the current level
    getAttackColor(level) {
        return ATTACK_COLORS[Math.min(level, MAX_LEVEL) - 1];
    },

    // Get XP needed for next level
    getXpToNext(level) {
        if (level >= MAX_LEVEL) return 0;
        return XP_THRESHOLDS[level - 1];
    },

    // Get current XP progress ratio (0-1)
    getXpProgress(player) {
        if (player.level >= MAX_LEVEL) return 1;
        const needed = XP_THRESHOLDS[player.level - 1];
        return Math.min(player.xp / needed, 1);
    },
};
