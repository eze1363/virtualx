export class ThirdPersonCamera {
  constructor(camera, target) {
    this.camera = camera;
    this.target = target;
    this.angle = 0;
    this.distance = 8;
    this.height = 4;
    this.touchId = null;
    this.lastX = 0;

    window.addEventListener('touchstart', (e) => {
      for (const t of e.changedTouches) {
        if (this.touchId !== null) continue;
        if (t.target.closest && t.target.closest('#joystick-zone')) continue;
        if (t.target.closest && t.target.closest('#action-panel')) continue;
        if (t.target.closest && t.target.closest('#dialogue')) continue;
        this.touchId = t.identifier;
        this.lastX = t.clientX;
      }
    });

    window.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.touchId) {
          this.angle -= (t.clientX - this.lastX) * 0.005;
          this.lastX = t.clientX;
        }
      }
    });

    const end = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.touchId) this.touchId = null;
      }
    };
    window.addEventListener('touchend', end);
    window.addEventListener('touchcancel', end);
  }

  update() {
    const p = this.target.position;
    this.camera.position.set(
      p.x + Math.sin(this.angle) * this.distance,
      p.y + this.height,
      p.z + Math.cos(this.angle) * this.distance
    );
    this.camera.lookAt(p.x, p.y + 1, p.z);
  }
}
