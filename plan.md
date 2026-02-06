---
name: MapleStory-Style 2D Game
overview: Build a single-screen 2D pixel-art arena game using HTML5 Canvas and vanilla JavaScript, featuring three character classes fighting progressively tougher slime enemies, with a 10-level progression system.
todos:
  - id: setup
    content: Create project folder structure, index.html with canvas, style.css, and constants.js with all tuning values
    status: completed
  - id: sprites
    content: Build sprites.js -- programmatic pixel art for all 3 characters (idle, walk, attack frames), all 4 slime tiers, and ground/background tiles
    status: completed
  - id: input
    content: Build input.js -- keyboard input handler tracking key states for movement, jump, and attack keys
    status: completed
  - id: player
    content: Build player.js -- base Player class with physics (gravity, movement, jumping), then Warrior/Wizard/Bowman subclasses with unique attack logic
    status: completed
  - id: projectiles
    content: Build projectile.js -- arrow (with gravity arc), magic bolt (homing), exploding arrow (AoE on impact)
    status: completed
  - id: enemy
    content: Build enemy.js -- Slime class with AI state machine (Idle/Walking/Chasing/Attacking), random behavior timers, contact damage, and tiered difficulty scaling
    status: in_progress
  - id: particles
    content: Build particles.js -- floating damage numbers, hit sparks, explosion effects, level-up flash
    status: completed
  - id: level
    content: Build level.js -- XP table, level-up checks, stat scaling per level, attack color palette by level
    status: completed
  - id: ui
    content: Build ui.js -- HUD rendering (HP/Mana/XP bars, level, kills), title screen, character select screen, game over screen
    status: pending
  - id: main
    content: Build main.js -- game loop (update/render cycle), state machine (MENU/SELECT/PLAYING/GAMEOVER), spawn manager for slimes, collision detection
    status: pending
  - id: polish
    content: Polish pass -- camera shake on big hits, sound effects (optional), balance tuning, visual polish, background art
    status: pending
isProject: false
---

# MapleStory-Style 2D Slime Arena Game

## Technology

- **HTML5 Canvas + Vanilla JavaScript** -- zero dependencies, no build tools, just open in a browser
- All pixel art sprites drawn programmatically on canvas (no external assets needed)
- Single `index.html` entry point, with JS modules organized by concern

## Project Structure

```
C:\Users\Drori\slime-arena\
  index.html          -- Entry point, canvas setup, loads all scripts
  css\
    style.css         -- Fullscreen canvas, UI overlay styling
  js\
    main.js           -- Game loop, state machine (MENU / PLAYING / GAME_OVER)
    input.js          -- Keyboard input handler
    player.js         -- Base Player class + Warrior / Wizard / Bowman subclasses
    enemy.js          -- Slime class with random-walk AI state machine
    projectile.js     -- Arrows, magic missiles, exploding arrows
    particles.js      -- Hit effects, level-up flash, explosions
    sprites.js        -- Programmatic pixel-art sprite drawing functions
    level.js          -- XP table, level-up logic, stat scaling
    ui.js             -- HUD (HP/Mana/XP bars, level, kill count), menus
    camera.js         -- Simple camera shake utility
    constants.js      -- Tuning values (gravity, speeds, damage, colors)
```

## Game Design

### Screen Layout (single screen, no scrolling)

```
+----------------------------------------------+
|  HP [=======]  Mana [====]  Lv.3   Kills: 14 |
|                                                |
|          (sky / background)                    |
|                                                |
|     [slime]        [player]       [slime]      |
|                                                |
|  ============ GROUND PLATFORM ===============  |
+----------------------------------------------+
```

- The arena is a single flat ground platform spanning the screen width
- Optional: 1-2 small floating platforms for verticality
- Parallax pixel-art background (hills, trees, clouds) for MapleStory feel

### Character Classes


| Stat | Warrior | Wizard | Bowman |
| ---- | ------- | ------ | ------ |


(Details below as bullets since tables don't render in plan)

**Warrior**

- HP: 250, Mana: 0
- Speed: medium, Jump: normal
- Primary attack: Melee sword slash (short arc hitbox in front, ~60px range)
- No special attack (pure melee, but high damage + knockback)
- Visual: Bulky character with a sword, heavy armor pixel art

**Wizard**

- HP: 100, Mana: 250
- Speed: slow, Jump: normal
- Primary attack: Lock-on magic bolt -- auto-targets nearest enemy, fires a homing projectile (costs mana)
- Special attack: AoE magic burst around self (costs heavy mana)
- Visual: Robed character with a staff

**Bowman**

- HP: 150, Mana: 120
- Speed: fast, Jump: high (double jump)
- Primary attack: Arrow shot (travels in an arc with gravity, long range)
- Special attack: Exploding arrow (costs mana) -- on impact, creates AoE explosion damaging nearby enemies
- Visual: Agile character with a bow

### Leveling System (10 Levels)

- XP gained per slime kill (scales with slime tier)
- XP thresholds: `[50, 120, 220, 360, 550, 800, 1100, 1500, 2000, 2800]`
- Each level grants:
  - +15% base damage
  - +10% max HP
  - Slight speed boost
  - **Attack color change** through this palette progression:
    1. White
    2. Yellow
    3. Lime Green
    4. Cyan
    5. Dodger Blue
    6. Purple
    7. Hot Pink
    8. Orange-Red
    9. Crimson
    10. Gold (with sparkle particles)

### Slime Enemy AI (State Machine)

```mermaid
r (1-3s)"
"random timer (1-4s)"
"player within 150px"
"player within 150px"
"player beyond 200px"
"contact with player"
"after damage cooldown"
IdlestateDiagram-v2
    [*] --> Idle
    Idle --> Walking: "random timer (1-3s)"
    Walking --> Idle: "random timer (1-4s)"
    Walking --> Chasing: "player within 150px"
    Idle --> Chasing: "player within 150px"
    Chasing --> Walking: "player beyond 200px"
    Chasing --> Attacking: "contact with player"
    Attacking --> Chasing: "after damage cooldown"
```



- **Idle**: Stand still, play idle animation (bounce), wait 1-3 seconds
- **Walking**: Pick a random direction (left/right), walk at slow speed, for 1-4 seconds
- **Chasing**: Move toward the player at increased speed
- **Attacking**: On contact with player, deal damage (with a cooldown of ~1s so it doesn't shred instantly)
- Slimes are affected by gravity and stay on platforms
- Slimes spawn from screen edges at intervals

### Difficulty Scaling (based on total kill count)

- Every 5 kills: slime base HP +10%, slime damage +5%
- Every 10 kills: slime speed +5%, spawn rate increases
- Every 20 kills: new slime tier unlocked (visual change -- bigger, different color)
  - Tier 1 (0 kills): Green slime, small
  - Tier 2 (20 kills): Blue slime, medium, slightly faster
  - Tier 3 (40 kills): Red slime, large, aggressive
  - Tier 4 (60 kills): Purple slime, large, fast, high HP
- Max 8 slimes on screen at once

### Pixel Art Sprites (Programmatic)

All sprites rendered via canvas pixel manipulation in `sprites.js`:

- Each sprite defined as a 2D array of color values (e.g., 16x16 or 24x24 grids)
- Characters: ~24x32 pixels, with idle + walk + attack frames
- Slimes: ~16x16 pixels (small), 20x20 (medium), 28x28 (large), with bounce animation
- Draw functions scale sprites up by 2x-3x for visibility
- Attack effects drawn as colored arcs, circles, and lines

### Controls

- **Arrow Keys** or **A/D**: Move left/right
- **Space** or **W** or **Up Arrow**: Jump
- **Z** or **J**: Primary attack
- **X** or **K**: Special attack (if class has one)
- Attacks have brief cooldowns to prevent spam

### Game Flow

1. **Title Screen**: Game title "Slime Arena" in pixel font, "Press Enter to Start"
2. **Character Select**: Show three characters side by side with stats, click or press 1/2/3 to pick
3. **Gameplay**: Fight endless slimes, level up, survive as long as possible
4. **Game Over**: Show stats (kills, level reached, time survived), "Press Enter to Restart"

### HUD

- Top-left: HP bar (red), Mana bar (blue), XP bar (yellow)
- Top-center: Level indicator, Kill count
- Damage numbers float up from enemies when hit (MapleStory style)
- Level-up: brief screen flash + "LEVEL UP!" text

## Implementation Order

The files will be implemented in dependency order, starting from constants and utilities, then core game objects, then tying it all together with the game loop and UI.