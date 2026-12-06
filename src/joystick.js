export class Joystick {
  constructor() {
    this.zone = document.getElementById('joystick-zone');
    this.stick = document.getElementById('joystick-stick');
    this.active = false;
    this.touchId = null;
    this.centerX = 0;
    this.centerY = 0;
    this.deltaX = 0;
    this.deltaY = 0;
    this.maxDist = 45;

    this.zone.addEventListener('touchstart', (e) => this.onStart(e), { passive: false });
    window.addEventListener('touchmove', (e) => this.onMove(e), { passive: false });
    window.addEventListener('touchend', (e) => this.onEnd(e), { passive: false });
    window.addEventListener('touchcancel', (e) => this.onEnd(e), { passive: false });
  }

  onStart(e) {
    e.preventDefault();
    const t = e.changedTouches[0];
    this.active = true;
    this.touchId = t.identifier;
    const rect = this.zone.getBoundingClientRect();
    this.centerX = rect.left + rect.width / 2;
    this.centerY = rect.top + rect.height / 2;
    this.updateStick(t.clientX, t.clientY);
  }

  onMove(e) {
    if (!this.active) return;
    for (const t of e.changedTouches) {
      if (t.identifier === this.touchId) {
        e.preventDefault();
        this.updateStick(t.clientX, t.clientY);
      }
    }
  }

  onEnd(e) {
    if (!this.active) return;
    for (const t of e.changedTouches) {
      if (t.identifier === this.touchId) {
        this.reset();
      }
    }
  }

  updateStick(x, y) {
    let dx = x - this.centerX;
    let dy = y - this.centerY;
    const dist = Math.min(Math.sqrt(dx * dx + dy * dy), this.maxDist);
    const angle = Math.atan2(dy, dx);
    dx = Math.cos(angle) * dist;
    dy = Math.sin(angle) * dist;
    this.stick.style.left = (40 + dx) + 'px';
    this.stick.style.top = (40 + dy) + 'px';
    this.deltaX = dx / this.maxDist;
    this.deltaY = dy / this.maxDist;
  }

  reset() {
    this.active = false;
    this.touchId = null;
    this.deltaX = 0;
    this.deltaY = 0;
    this.stick.style.left = '40px';
    this.stick.style.top = '40px';
  }
}
