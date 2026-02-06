// ============================================
// CAMERA (screen shake)
// ============================================

const Camera = {
    shakeX: 0,
    shakeY: 0,
    shakeIntensity: 0,

    shake(intensity) {
        this.shakeIntensity = Math.min(intensity, SHAKE_MAX);
    },

    update() {
        if (this.shakeIntensity > 0.5) {
            this.shakeX = (Math.random() - 0.5) * this.shakeIntensity * 2;
            this.shakeY = (Math.random() - 0.5) * this.shakeIntensity * 2;
            this.shakeIntensity *= SHAKE_DECAY;
        } else {
            this.shakeX = 0;
            this.shakeY = 0;
            this.shakeIntensity = 0;
        }
    },

    apply(ctx) {
        ctx.translate(this.shakeX, this.shakeY);
    },

    reset() {
        this.shakeX = 0;
        this.shakeY = 0;
        this.shakeIntensity = 0;
    },
};
