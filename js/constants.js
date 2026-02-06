// ============================================
// CONSTANTS & TUNING VALUES
// ============================================

const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 540;

// Physics
const GRAVITY = 0.6;
const GROUND_Y = CANVAS_HEIGHT - 60; // top of ground platform
const TERMINAL_VELOCITY = 12;

// Platforms: [{x, y, width, height}]
const PLATFORMS = [
    { x: -100, y: GROUND_Y, width: CANVAS_WIDTH + 200, height: 60 },
    { x: 80,  y: GROUND_Y - 100, width: 160, height: 18 },
    { x: 350, y: GROUND_Y - 130, width: 200, height: 18 },
    { x: 650, y: GROUND_Y - 100, width: 160, height: 18 },
    { x: 200, y: GROUND_Y - 230, width: 140, height: 18 },
    { x: 500, y: GROUND_Y - 260, width: 180, height: 18 },
    { x: 780, y: GROUND_Y - 200, width: 140, height: 18 },
];

// Character base stats
const CLASS_STATS = {
    warrior: {
        name: 'Warrior',
        hp: 250,
        mana: 0,
        speed: 3.5,
        jumpForce: -13,
        damage: 30,
        attackRange: 65,
        attackCooldown: 400,  // ms
        specialCooldown: 0,
        specialManaCost: 0,
        canDoubleJump: false,
        color: '#e63946',
    },
    wizard: {
        name: 'Wizard',
        hp: 100,
        mana: 250,
        speed: 2.5,
        jumpForce: -12.5,
        damage: 22,
        attackRange: 300,
        attackCooldown: 600,
        specialCooldown: 2000,
        specialManaCost: 60,
        manaCostPerShot: 8,
        canDoubleJump: false,
        color: '#7b2ff7',
    },
    bowman: {
        name: 'Bowman',
        hp: 150,
        mana: 120,
        speed: 4.5,
        jumpForce: -13,
        damage: 18,
        attackRange: 400,
        attackCooldown: 450,
        specialCooldown: 1500,
        specialManaCost: 30,
        canDoubleJump: true,
        color: '#2d6a4f',
    },
};

// Slime tiers (XP follows 1:2:4:6 ratio)
const SLIME_TIERS = [
    { name: 'Green Slime', color: '#44cc44', eyeColor: '#226622', size: 16, hp: 40, damage: 8, speed: 2.2, xp: 15 },
    { name: 'Blue Slime', color: '#4488ee', eyeColor: '#223388', size: 20, hp: 70, damage: 12, speed: 2.8, xp: 30 },
    { name: 'Red Slime', color: '#ee4444', eyeColor: '#882222', size: 24, hp: 120, damage: 18, speed: 3.4, xp: 60 },
    { name: 'Purple Slime', color: '#aa44ee', eyeColor: '#552288', size: 28, hp: 200, damage: 25, speed: 4.0, xp: 90 },
];

// Tier unlock kill thresholds
const TIER_UNLOCK_KILLS = [0, 20, 40, 60];

// Difficulty scaling
const DIFFICULTY = {
    hpBoostInterval: 5,      // every N kills
    hpBoostPercent: 0.10,
    dmgBoostInterval: 5,
    dmgBoostPercent: 0.05,
    speedBoostInterval: 10,
    speedBoostPercent: 0.05,
    spawnRateInterval: 10,   // every N kills, spawn faster
    maxSlimesOnScreen: 8,
    baseSpawnInterval: 3000, // ms
    minSpawnInterval: 800,
};

// Leveling
const XP_THRESHOLDS = [50, 120, 220, 360, 550, 800, 1100, 1500, 2000, 2800];
const MAX_LEVEL = 10;
const LEVEL_DAMAGE_BONUS = 0.15;  // +15% per level
const LEVEL_HP_BONUS = 0.10;      // +10% max HP per level
const LEVEL_JUMP_BONUS = 0.05;    // +5% jump height per level

// Attack color palette by level (1-indexed, level 1 = index 0)
const ATTACK_COLORS = [
    '#ffffff',  // 1: White
    '#ffdd44',  // 2: Yellow
    '#44ff44',  // 3: Lime Green
    '#44ffff',  // 4: Cyan
    '#1e90ff',  // 5: Dodger Blue
    '#9944ff',  // 6: Purple
    '#ff69b4',  // 7: Hot Pink
    '#ff4500',  // 8: Orange-Red
    '#dc143c',  // 9: Crimson
    '#ffd700',  // 10: Gold
];

// Game states
const STATE_MENU = 'MENU';
const STATE_SELECT = 'SELECT';
const STATE_PLAYING = 'PLAYING';
const STATE_GAMEOVER = 'GAMEOVER';

// Mana regen
const MANA_REGEN_RATE = 0.03; // per frame

// Camera shake
const SHAKE_DECAY = 0.9;
const SHAKE_MAX = 8;

// Spawn
const SPAWN_EDGE_MARGIN = 30;

// Knockback
const KNOCKBACK_FORCE = 6;
const KNOCKBACK_UP = -4;

// Variable jump height
const JUMP_CUT_MULT = 0.4;       // velocity multiplier when jump released early
const MAX_JUMP_HOLD_FRAMES = 15;  // max frames before jump extension stops

// Fire Tree
const FIRE_TREE_STATS = {
    hp: 80,
    xp: 20,
    damage: 15,
    detectionRange: 200,
    fireRate: 90,      // frames between shots
    fireSpeed: 4,
};
const FIRE_TREE_RESPAWN_TIME = 25000; // ms

// Pickups
const PICKUP_HP_RESTORE = 0.30;       // 30% of max HP
const PICKUP_MP_RESTORE = 0.40;       // 40% of max MP
const PICKUP_RESPAWN_TIME = 20000;     // ms
