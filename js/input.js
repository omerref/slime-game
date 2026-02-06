// ============================================
// INPUT HANDLER
// ============================================

const Input = {
    keys: {},
    justPressed: {},
    _previousKeys: {},

    init() {
        window.addEventListener('keydown', (e) => {
            e.preventDefault();
            this.keys[e.code] = true;
        });
        window.addEventListener('keyup', (e) => {
            e.preventDefault();
            this.keys[e.code] = false;
        });
        // Lose focus => release all
        window.addEventListener('blur', () => {
            this.keys = {};
        });
    },

    update() {
        // Compute just-pressed (rising edge) for each key
        this.justPressed = {};
        for (const code in this.keys) {
            if (this.keys[code] && !this._previousKeys[code]) {
                this.justPressed[code] = true;
            }
        }
        this._previousKeys = { ...this.keys };
    },

    // Movement
    get left() {
        return this.keys['ArrowLeft'] || this.keys['KeyA'];
    },
    get right() {
        return this.keys['ArrowRight'] || this.keys['KeyD'];
    },
    get up() {
        return this.justPressed['ArrowUp'] || this.justPressed['KeyW'] || this.justPressed['Space'];
    },
    get jump() {
        return this.up;
    },
    get jumpHeld() {
        return this.keys['ArrowUp'] || this.keys['KeyW'] || this.keys['Space'];
    },

    // Attacks
    get attack() {
        return this.justPressed['KeyZ'] || this.justPressed['KeyJ'];
    },
    get special() {
        return this.justPressed['KeyX'] || this.justPressed['KeyK'];
    },

    // Menu
    get enter() {
        return this.justPressed['Enter'];
    },
    get key1() {
        return this.justPressed['Digit1'];
    },
    get key2() {
        return this.justPressed['Digit2'];
    },
    get key3() {
        return this.justPressed['Digit3'];
    },
};
