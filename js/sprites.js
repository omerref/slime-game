// ============================================
// SPRITES - Programmatic Pixel Art
// ============================================
// Each sprite is a 2D array of hex color strings (or 0 for transparent).
// Drawn to an offscreen canvas, then cached as images for fast blitting.

const SpriteCache = {};

function createSpriteCanvas(pixelData, scale) {
    scale = scale || 3;
    const h = pixelData.length;
    const w = pixelData[0].length;
    const c = document.createElement('canvas');
    c.width = w * scale;
    c.height = h * scale;
    const ctx = c.getContext('2d');
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const color = pixelData[y][x];
            if (color && color !== 0) {
                ctx.fillStyle = color;
                ctx.fillRect(x * scale, y * scale, scale, scale);
            }
        }
    }
    return c;
}

function flipSpriteCanvas(spriteCanvas) {
    const c = document.createElement('canvas');
    c.width = spriteCanvas.width;
    c.height = spriteCanvas.height;
    const ctx = c.getContext('2d');
    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(spriteCanvas, 0, 0);
    return c;
}

function tintSpriteCanvas(spriteCanvas, tintColor, amount) {
    const c = document.createElement('canvas');
    c.width = spriteCanvas.width;
    c.height = spriteCanvas.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(spriteCanvas, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = amount || 0.5;
    ctx.fillStyle = tintColor;
    ctx.fillRect(0, 0, c.width, c.height);
    return c;
}

// Color shorthand
const _ = 0; // transparent
const K = '#222222'; // black/outline
const W = '#ffffff'; // white
const S = '#cccccc'; // skin light
const Sk = '#ffccaa'; // skin
const Sd = '#dd9977'; // skin dark
const H = '#553311'; // hair brown
const Hd = '#331100'; // hair dark

// ============================================
// WARRIOR SPRITES (16w x 20h)
// ============================================
const WARRIOR_PALETTE = {
    armor: '#cc3333',
    armorDark: '#881111',
    armorLight: '#ee5555',
    helmet: '#888888',
    helmetDark: '#555555',
    sword: '#cccccc',
    swordDark: '#888888',
    swordHilt: '#886622',
};
const Wa = WARRIOR_PALETTE.armor;
const Wd = WARRIOR_PALETTE.armorDark;
const Wl = WARRIOR_PALETTE.armorLight;
const Wh = WARRIOR_PALETTE.helmet;
const Ws = WARRIOR_PALETTE.helmetDark;
const Sw = WARRIOR_PALETTE.sword;
const Sh = WARRIOR_PALETTE.swordHilt;

const WARRIOR_IDLE = [
    [_,_,_,_,_,K,K,K,K,K,K,_,_,_,_,_],
    [_,_,_,_,K,Wh,Wh,Wh,Wh,Wh,K,_,_,_,_,_],
    [_,_,_,_,K,Wh,Ws,Wh,Ws,Wh,K,_,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sk,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,K,Sk,Sk,K,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sd,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,_,K,Sk,Sd,Sd,Sd,Sk,K,_,_,_,_,_],
    [_,_,_,_,_,K,K,K,K,K,_,_,_,_,_,_],
    [_,_,K,K,K,Wa,Wa,Wa,Wa,Wa,K,K,K,_,_,_],
    [_,K,Wl,Wa,Wa,Wa,Wa,Wa,Wa,Wa,Wa,Wl,K,_,_,_],
    [_,K,Sk,K,Wa,Wa,Wa,Wa,Wa,Wa,K,Sk,K,_,_,_],
    [_,_,K,_,K,Wd,Wa,Wa,Wd,K,_,K,_,_,_,_],
    [_,_,_,_,K,Wd,Wa,Wa,Wd,K,_,_,_,_,_,_],
    [_,_,_,_,K,Wd,Wd,Wd,Wd,K,_,_,_,_,_,_],
    [_,_,_,_,K,Wa,Wa,Wa,Wa,K,_,_,_,_,_,_],
    [_,_,_,_,K,Wd,K,K,Wd,K,_,_,_,_,_,_],
    [_,_,_,K,Wd,Wd,K,K,Wd,Wd,K,_,_,_,_,_],
    [_,_,_,K,K,K,_,_,K,K,K,_,_,_,_,_],
    [_,_,K,H,H,K,_,_,K,H,H,K,_,_,_,_],
    [_,_,K,K,K,K,_,_,K,K,K,K,_,_,_,_],
];

const WARRIOR_WALK1 = [
    [_,_,_,_,_,K,K,K,K,K,K,_,_,_,_,_],
    [_,_,_,_,K,Wh,Wh,Wh,Wh,Wh,K,_,_,_,_,_],
    [_,_,_,_,K,Wh,Ws,Wh,Ws,Wh,K,_,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sk,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,K,Sk,Sk,K,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sd,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,_,K,Sk,Sd,Sd,Sd,Sk,K,_,_,_,_,_],
    [_,_,_,_,_,K,K,K,K,K,_,_,_,_,_,_],
    [_,_,K,K,K,Wa,Wa,Wa,Wa,Wa,K,K,K,_,_,_],
    [_,K,Wl,Wa,Wa,Wa,Wa,Wa,Wa,Wa,Wa,Wl,K,_,_,_],
    [_,K,Sk,K,Wa,Wa,Wa,Wa,Wa,Wa,K,Sk,K,_,_,_],
    [_,_,K,_,K,Wd,Wa,Wa,Wd,K,_,K,_,_,_,_],
    [_,_,_,_,K,Wd,Wa,Wa,Wd,K,_,_,_,_,_,_],
    [_,_,_,_,K,Wd,Wd,Wd,Wd,K,_,_,_,_,_,_],
    [_,_,_,_,K,Wa,Wa,Wa,Wa,K,_,_,_,_,_,_],
    [_,_,_,_,K,Wd,K,K,Wd,K,_,_,_,_,_,_],
    [_,_,_,K,Wd,K,_,_,_,Wd,K,_,_,_,_,_],
    [_,_,K,K,K,_,_,_,_,K,K,K,_,_,_,_],
    [_,K,H,H,K,_,_,_,_,_,K,H,K,_,_,_],
    [_,K,K,K,K,_,_,_,_,_,K,K,K,_,_,_],
];

const WARRIOR_ATTACK = [
    [_,_,_,_,_,K,K,K,K,K,K,_,_,_,_,_],
    [_,_,_,_,K,Wh,Wh,Wh,Wh,Wh,K,_,_,_,_,_],
    [_,_,_,_,K,Wh,Ws,Wh,Ws,Wh,K,_,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sk,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,K,Sk,Sk,K,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sd,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,_,K,Sk,Sd,Sd,Sd,Sk,K,_,_,_,_,_],
    [_,_,_,_,_,K,K,K,K,K,_,_,_,_,_,_],
    [_,_,K,K,K,Wa,Wa,Wa,Wa,Wa,K,K,K,Sw,Sw,_],
    [_,K,Wl,Wa,Wa,Wa,Wa,Wa,Wa,Wa,Wa,K,Sh,Sw,Sw,K],
    [_,K,Sk,K,Wa,Wa,Wa,Wa,Wa,Wa,K,Sk,K,Sw,Sw,K],
    [_,_,K,_,K,Wd,Wa,Wa,Wd,K,_,K,_,_,_,_],
    [_,_,_,_,K,Wd,Wa,Wa,Wd,K,_,_,_,_,_,_],
    [_,_,_,_,K,Wd,Wd,Wd,Wd,K,_,_,_,_,_,_],
    [_,_,_,_,K,Wa,Wa,Wa,Wa,K,_,_,_,_,_,_],
    [_,_,_,_,K,Wd,K,K,Wd,K,_,_,_,_,_,_],
    [_,_,_,K,Wd,Wd,K,K,Wd,Wd,K,_,_,_,_,_],
    [_,_,_,K,K,K,_,_,K,K,K,_,_,_,_,_],
    [_,_,K,H,H,K,_,_,K,H,H,K,_,_,_,_],
    [_,_,K,K,K,K,_,_,K,K,K,K,_,_,_,_],
];

// ============================================
// WIZARD SPRITES (16w x 20h)
// ============================================
const Rp = '#7b2ff7'; // robe purple
const Rd = '#5511aa'; // robe dark
const Rl = '#9955ff'; // robe light
const St = '#886622'; // staff
const Sg = '#44ffff'; // staff gem

const WIZARD_IDLE = [
    [_,_,_,_,_,_,K,K,K,_,_,_,_,_,_,_],
    [_,_,_,_,_,K,Rp,Rp,Rp,K,_,_,_,_,_,_],
    [_,_,_,_,K,Rp,Rd,Rp,Rd,Rp,K,_,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sk,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,K,Sk,Sk,K,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sd,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,_,K,Sk,Sd,Sd,Sd,Sk,K,_,_,_,_,_],
    [_,_,_,_,_,K,K,K,K,K,_,_,_,_,_,_],
    [_,_,K,K,K,Rp,Rp,Rp,Rp,Rp,K,K,K,_,_,_],
    [_,K,Rl,Rp,Rp,Rp,Rp,Rp,Rp,Rp,Rp,Rl,K,_,_,_],
    [_,K,Sk,K,Rp,Rp,Rp,Rp,Rp,Rp,K,Sk,K,_,_,_],
    [_,_,K,_,K,Rd,Rp,Rp,Rd,K,_,K,St,_,_,_],
    [_,_,_,_,K,Rd,Rp,Rp,Rd,K,_,_,St,_,_,_],
    [_,_,_,_,K,Rd,Rd,Rd,Rd,K,_,_,St,_,_,_],
    [_,_,_,_,K,Rp,Rp,Rp,Rp,K,_,_,St,_,_,_],
    [_,_,_,K,Rp,Rp,Rp,Rp,Rp,Rp,K,K,Sg,K,_,_],
    [_,_,K,Rp,Rp,K,K,K,Rp,Rp,K,_,_,_,_,_],
    [_,_,K,K,K,_,_,_,K,K,K,_,_,_,_,_],
    [_,_,K,Rd,K,_,_,_,K,Rd,K,_,_,_,_,_],
    [_,_,K,K,K,_,_,_,K,K,K,_,_,_,_,_],
];

const WIZARD_WALK1 = [
    [_,_,_,_,_,_,K,K,K,_,_,_,_,_,_,_],
    [_,_,_,_,_,K,Rp,Rp,Rp,K,_,_,_,_,_,_],
    [_,_,_,_,K,Rp,Rd,Rp,Rd,Rp,K,_,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sk,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,K,Sk,Sk,K,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sd,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,_,K,Sk,Sd,Sd,Sd,Sk,K,_,_,_,_,_],
    [_,_,_,_,_,K,K,K,K,K,_,_,_,_,_,_],
    [_,_,K,K,K,Rp,Rp,Rp,Rp,Rp,K,K,K,_,_,_],
    [_,K,Rl,Rp,Rp,Rp,Rp,Rp,Rp,Rp,Rp,Rl,K,_,_,_],
    [_,K,Sk,K,Rp,Rp,Rp,Rp,Rp,Rp,K,Sk,K,_,_,_],
    [_,_,K,_,K,Rd,Rp,Rp,Rd,K,_,K,St,_,_,_],
    [_,_,_,_,K,Rd,Rp,Rp,Rd,K,_,_,St,_,_,_],
    [_,_,_,_,K,Rd,Rd,Rd,Rd,K,_,_,St,_,_,_],
    [_,_,_,_,K,Rp,Rp,Rp,Rp,K,_,_,St,_,_,_],
    [_,_,_,K,Rp,Rp,Rp,Rp,Rp,Rp,K,K,Sg,K,_,_],
    [_,_,K,Rp,Rp,K,K,K,Rp,Rp,K,_,_,_,_,_],
    [_,K,K,K,_,_,_,_,_,K,K,K,_,_,_,_,_],
    [K,Rd,K,_,_,_,_,_,_,_,K,Rd,K,_,_,_],
    [K,K,K,_,_,_,_,_,_,_,K,K,K,_,_,_],
];

const WIZARD_ATTACK = [
    [_,_,_,_,_,_,K,K,K,_,_,_,_,_,_,_],
    [_,_,_,_,_,K,Rp,Rp,Rp,K,_,_,_,_,_,_],
    [_,_,_,_,K,Rp,Rd,Rp,Rd,Rp,K,_,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sk,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,K,Sk,Sk,K,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sd,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,_,K,Sk,Sd,Sd,Sd,Sk,K,_,_,_,_,_],
    [_,_,_,_,_,K,K,K,K,K,_,_,_,_,_,_],
    [_,_,K,K,K,Rp,Rp,Rp,Rp,Rp,K,K,K,_,_,_],
    [_,K,Rl,Rp,Rp,Rp,Rp,Rp,Rp,Rp,Rp,Rl,K,_,_,_],
    [_,K,Sk,Sk,K,Rp,Rp,Rp,Rp,K,Sk,Sk,K,_,_,_],
    [_,_,K,K,_,K,Rd,Rp,Rd,K,K,K,St,_,_,_],
    [_,_,_,_,_,K,Rd,Rp,Rd,K,_,K,Sg,K,_,_],
    [_,_,_,_,K,Rd,Rd,Rd,Rd,K,_,_,_,_,_,_],
    [_,_,_,_,K,Rp,Rp,Rp,Rp,K,_,_,_,_,_,_],
    [_,_,_,K,Rp,Rp,Rp,Rp,Rp,Rp,K,_,_,_,_,_],
    [_,_,K,Rp,Rp,K,K,K,Rp,Rp,K,_,_,_,_,_],
    [_,_,K,K,K,_,_,_,K,K,K,_,_,_,_,_],
    [_,_,K,Rd,K,_,_,_,K,Rd,K,_,_,_,_,_],
    [_,_,K,K,K,_,_,_,K,K,K,_,_,_,_,_],
];

// ============================================
// BOWMAN SPRITES (16w x 20h)
// ============================================
const Bg = '#2d6a4f'; // green tunic
const Bd = '#1b4332'; // dark green
const Bl = '#52b788'; // light green
const Bw = '#cccccc'; // bow silver
const Bk = '#888899'; // bow dark silver
const Bh = '#eeeeff'; // bow highlight
const Bs = '#88ccff'; // bowstring (light blue glow)

const BOWMAN_IDLE = [
    [_,_,_,_,_,K,K,K,K,K,_,_,_,_,_,_],
    [_,_,_,_,K,H,H,H,H,H,K,_,_,_,_,_],
    [_,_,_,_,K,H,H,H,H,H,K,_,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sk,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,K,Sk,Sk,K,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sd,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,_,K,Sk,Sd,Sd,Sd,Sk,K,_,_,_,_,_],
    [_,_,_,_,_,K,K,K,K,K,_,_,_,_,_,_],
    [_,_,_,K,K,Bg,Bg,Bg,Bg,Bg,K,K,_,_,_,_],
    [_,_,K,Bl,Bg,Bg,Bg,Bg,Bg,Bg,Bg,Bl,K,_,_,_],
    [_,_,K,Sk,K,Bg,Bg,Bg,Bg,Bg,K,Sk,K,_,_,_],
    [_,_,_,K,_,K,Bd,Bg,Bd,K,_,K,Bh,K,_,_],
    [_,_,_,_,_,K,Bd,Bg,Bd,K,_,Bw,Bs,Bk,_,_],
    [_,_,_,_,_,K,Bd,Bd,Bd,K,_,Bh,Bs,Bk,_,_],
    [_,_,_,_,_,K,Bg,Bg,Bg,K,_,_,Bs,_,_,_],
    [_,_,_,_,K,Bd,K,K,Bd,K,_,Bh,Bs,Bk,_,_],
    [_,_,_,_,K,K,_,_,K,K,_,K,Bw,K,_,_],
    [_,_,_,K,Bd,K,_,_,K,Bd,K,_,_,_,_,_],
    [_,_,_,K,K,K,_,_,K,K,K,_,_,_,_,_],
    [_,_,K,H,H,K,_,_,K,H,H,K,_,_,_,_],
];

const BOWMAN_WALK1 = [
    [_,_,_,_,_,K,K,K,K,K,_,_,_,_,_,_],
    [_,_,_,_,K,H,H,H,H,H,K,_,_,_,_,_],
    [_,_,_,_,K,H,H,H,H,H,K,_,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sk,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,K,Sk,Sk,K,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sd,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,_,K,Sk,Sd,Sd,Sd,Sk,K,_,_,_,_,_],
    [_,_,_,_,_,K,K,K,K,K,_,_,_,_,_,_],
    [_,_,_,K,K,Bg,Bg,Bg,Bg,Bg,K,K,_,_,_,_],
    [_,_,K,Bl,Bg,Bg,Bg,Bg,Bg,Bg,Bg,Bl,K,_,_,_],
    [_,_,K,Sk,K,Bg,Bg,Bg,Bg,Bg,K,Sk,K,_,_,_],
    [_,_,_,K,_,K,Bd,Bg,Bd,K,_,K,Bh,K,_,_],
    [_,_,_,_,_,K,Bd,Bg,Bd,K,_,Bw,Bs,Bk,_,_],
    [_,_,_,_,_,K,Bd,Bd,Bd,K,_,Bh,Bs,Bk,_,_],
    [_,_,_,_,_,K,Bg,Bg,Bg,K,_,_,Bs,_,_,_],
    [_,_,_,_,K,Bd,K,K,Bd,K,_,Bh,Bs,Bk,_,_],
    [_,_,_,K,Bd,K,_,_,_,Bd,K,K,Bw,K,_,_],
    [_,_,K,K,K,_,_,_,_,K,K,K,_,_,_,_],
    [_,K,H,H,K,_,_,_,_,_,K,H,K,_,_,_],
    [_,K,K,K,K,_,_,_,_,_,K,K,K,_,_,_],
];

const BOWMAN_ATTACK = [
    [_,_,_,_,_,K,K,K,K,K,_,_,_,_,_,_],
    [_,_,_,_,K,H,H,H,H,H,K,_,_,_,_,_],
    [_,_,_,_,K,H,H,H,H,H,K,_,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sk,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,K,Sk,Sk,K,Sk,Sk,K,_,_,_,_],
    [_,_,_,K,Sk,Sk,Sk,Sd,Sk,Sk,Sk,K,_,_,_,_],
    [_,_,_,_,K,Sk,Sd,Sd,Sd,Sk,K,_,_,_,_,_],
    [_,_,_,_,_,K,K,K,K,K,_,_,_,_,_,_],
    [_,_,_,K,K,Bg,Bg,Bg,Bg,Bg,K,K,_,_,_,_],
    [_,_,K,Bl,Bg,Bg,Bg,Bg,Bg,Bg,Bg,Bl,K,_,_,_],
    [_,_,K,Sk,Sk,K,Bg,Bg,Bg,K,Sk,Sk,Bh,K,_,_],
    [_,_,_,K,K,_,K,Bd,K,_,K,Bw,Bs,Bk,_,_],
    [_,_,_,_,_,_,K,Bd,K,_,Bh,Bs,Bs,Bs,Bk,_],
    [_,_,_,_,_,K,Bd,Bd,Bd,K,_,Bw,Bs,Bk,_,_],
    [_,_,_,_,_,K,Bg,Bg,Bg,K,_,_,Bs,_,_,_],
    [_,_,_,_,K,Bd,K,K,Bd,K,_,Bh,Bs,Bk,_,_],
    [_,_,_,_,K,K,_,_,K,K,_,K,Bw,K,_,_],
    [_,_,_,K,Bd,K,_,_,K,Bd,K,_,_,_,_,_],
    [_,_,_,K,K,K,_,_,K,K,K,_,_,_,_,_],
    [_,_,K,H,H,K,_,_,K,H,H,K,_,_,_,_],
];

// ============================================
// SLIME SPRITE GENERATOR
// ============================================
function generateSlimeSprite(bodyColor, eyeColor, size) {
    const data = [];
    const half = Math.floor(size / 2);
    for (let y = 0; y < size; y++) {
        const row = [];
        for (let x = 0; x < size; x++) {
            // body shape: rounded bottom, flat-ish top
            const cx = x - half;
            const cy = y - half;
            const topRadius = half * 0.8;
            const botRadius = half;
            const radius = y < half ? topRadius : botRadius;
            const dist = Math.sqrt(cx * cx + cy * cy * (y < half ? 1.2 : 0.8));

            if (dist < radius - 1) {
                // eyes
                const eyeY = Math.floor(size * 0.35);
                const eyeLeftX = Math.floor(size * 0.3);
                const eyeRightX = Math.floor(size * 0.65);
                const eyeSize = Math.max(1, Math.floor(size / 8));

                if (Math.abs(y - eyeY) <= eyeSize && (Math.abs(x - eyeLeftX) <= eyeSize || Math.abs(x - eyeRightX) <= eyeSize)) {
                    row.push(eyeColor);
                } else if (dist < radius - 3) {
                    // lighter inner
                    row.push(bodyColor);
                } else {
                    // slightly darker edge
                    row.push(eyeColor);
                }
            } else if (dist < radius) {
                row.push(K);
            } else {
                row.push(0);
            }
        }
        data.push(row);
    }
    return data;
}

// ============================================
// SPRITE INITIALIZATION
// ============================================
function initSprites() {
    const scale = 3;

    // Warrior sprites
    SpriteCache.warrior_idle_r = createSpriteCanvas(WARRIOR_IDLE, scale);
    SpriteCache.warrior_idle_l = flipSpriteCanvas(SpriteCache.warrior_idle_r);
    SpriteCache.warrior_walk1_r = createSpriteCanvas(WARRIOR_WALK1, scale);
    SpriteCache.warrior_walk1_l = flipSpriteCanvas(SpriteCache.warrior_walk1_r);
    SpriteCache.warrior_attack_r = createSpriteCanvas(WARRIOR_ATTACK, scale);
    SpriteCache.warrior_attack_l = flipSpriteCanvas(SpriteCache.warrior_attack_r);

    // Wizard sprites
    SpriteCache.wizard_idle_r = createSpriteCanvas(WIZARD_IDLE, scale);
    SpriteCache.wizard_idle_l = flipSpriteCanvas(SpriteCache.wizard_idle_r);
    SpriteCache.wizard_walk1_r = createSpriteCanvas(WIZARD_WALK1, scale);
    SpriteCache.wizard_walk1_l = flipSpriteCanvas(SpriteCache.wizard_walk1_r);
    SpriteCache.wizard_attack_r = createSpriteCanvas(WIZARD_ATTACK, scale);
    SpriteCache.wizard_attack_l = flipSpriteCanvas(SpriteCache.wizard_attack_r);

    // Bowman sprites
    SpriteCache.bowman_idle_r = createSpriteCanvas(BOWMAN_IDLE, scale);
    SpriteCache.bowman_idle_l = flipSpriteCanvas(SpriteCache.bowman_idle_r);
    SpriteCache.bowman_walk1_r = createSpriteCanvas(BOWMAN_WALK1, scale);
    SpriteCache.bowman_walk1_l = flipSpriteCanvas(SpriteCache.bowman_walk1_r);
    SpriteCache.bowman_attack_r = createSpriteCanvas(BOWMAN_ATTACK, scale);
    SpriteCache.bowman_attack_l = flipSpriteCanvas(SpriteCache.bowman_attack_r);

    // Slime sprites for each tier
    for (let i = 0; i < SLIME_TIERS.length; i++) {
        const tier = SLIME_TIERS[i];
        const slimeData = generateSlimeSprite(tier.color, tier.eyeColor, tier.size);
        SpriteCache['slime_' + i] = createSpriteCanvas(slimeData, scale);
        // Squished frame (for bounce)
        const squished = [];
        for (let y = 0; y < slimeData.length; y++) {
            if (y < 2 || y >= slimeData.length - 2) continue; // skip top/bottom
            squished.push(slimeData[y]);
        }
        SpriteCache['slime_' + i + '_squish'] = createSpriteCanvas(squished, scale);
    }

    // Damage flash versions (white tint)
    for (const key of Object.keys(SpriteCache)) {
        SpriteCache[key + '_hit'] = tintSpriteCanvas(SpriteCache[key], '#ffffff', 0.7);
    }
}

// Get the right sprite for a character class and state
function getCharacterSprite(className, state, facingRight) {
    const dir = facingRight ? '_r' : '_l';
    let suffix;
    switch (state) {
        case 'attack': suffix = '_attack'; break;
        case 'walk': suffix = '_walk1'; break;
        default: suffix = '_idle';
    }
    return SpriteCache[className + suffix + dir];
}

function getSlimeSprite(tierIndex, squished) {
    const suffix = squished ? '_squish' : '';
    return SpriteCache['slime_' + tierIndex + suffix];
}
