export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = {};
    this.mouseDX = 0;
    this.mouseDY = 0;
    this.mouseDown = false;
    this.locked = false;

    document.addEventListener('keydown', e => {
      this.keys[e.code] = true;
      if (['Space', 'KeyR'].includes(e.code)) e.preventDefault();
    });
    document.addEventListener('keyup', e => {
      this.keys[e.code] = false;
    });
    document.addEventListener('mousemove', e => {
      if (document.pointerLockElement === canvas) {
        this.mouseDX += e.movementX;
        this.mouseDY += e.movementY;
      }
    });
    document.addEventListener('mousedown', e => {
      if (e.button === 0) this.mouseDown = true;
    });
    document.addEventListener('mouseup', e => {
      if (e.button === 0) this.mouseDown = false;
    });
    document.addEventListener('pointerlockchange', () => {
      this.locked = !!document.pointerLockElement;
    });
  }

  requestLock() {
    this.canvas.requestPointerLock();
  }

  consumeMouse() {
    const dx = this.mouseDX;
    const dy = this.mouseDY;
    this.mouseDX = 0;
    this.mouseDY = 0;
    return { dx, dy };
  }

  isPressed(code) {
    return !!this.keys[code];
  }

  getState() {
    return {
      forward:  this.isPressed('KeyW') || this.isPressed('ArrowUp'),
      backward: this.isPressed('KeyS') || this.isPressed('ArrowDown'),
      left:     this.isPressed('KeyA') || this.isPressed('ArrowLeft'),
      right:    this.isPressed('KeyD') || this.isPressed('ArrowRight'),
      jump:     this.isPressed('Space'),
      sprint:   this.isPressed('ShiftLeft') || this.isPressed('ShiftRight'),
      reload:   this.isPressed('KeyR'),
      fire:     this.mouseDown,
    };
  }

  reset() {
    this.keys = {};
    this.mouseDown = false;
    this.mouseDX = 0;
    this.mouseDY = 0;
  }
}
