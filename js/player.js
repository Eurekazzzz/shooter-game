import * as THREE from 'three';
import {
  PLAYER_HEIGHT, PLAYER_RADIUS, PLAYER_SPEED, SPRINT_MULTIPLIER,
  JUMP_FORCE, GRAVITY, MOUSE_SENSITIVITY, MAX_HP,
} from './constants.js';
import { moveAndSlide } from './physics.js';

export class Player {
  constructor(camera) {
    this.camera = camera;
    this.yaw = 0;      // horizontal rotation (radians)
    this.pitch = 0;    // vertical rotation (radians)
    this.x = 0;
    this.y = 0;        // feet position (0 = ground)
    this.z = 15;
    this.vy = 0;       // vertical velocity
    this.onGround = true;
    this.hp = MAX_HP;
    this.alive = true;
    this._syncCamera();
  }

  reset() {
    this.x = 0;
    this.z = 15;
    this.y = 0;
    this.vy = 0;
    this.yaw = Math.PI;  // face north
    this.pitch = 0;
    this.hp = MAX_HP;
    this.alive = true;
    this.onGround = true;
    this._syncCamera();
  }

  update(dt, inputState, mouse, colliders) {
    if (!this.alive) return;
    const dtSec = dt / 1000;

    // --- Mouse look ---
    this.yaw   -= mouse.dx * MOUSE_SENSITIVITY;
    this.pitch -= mouse.dy * MOUSE_SENSITIVITY;
    this.pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, this.pitch));

    // --- Movement ---
    const speed = PLAYER_SPEED * (inputState.sprint ? SPRINT_MULTIPLIER : 1);
    let moveX = 0, moveZ = 0;

    const sinY = Math.sin(this.yaw);
    const cosY = Math.cos(this.yaw);

    if (inputState.forward)  { moveX -= sinY; moveZ -= cosY; }
    if (inputState.backward) { moveX += sinY; moveZ += cosY; }
    if (inputState.left)     { moveX -= cosY; moveZ += sinY; }
    if (inputState.right)    { moveX += cosY; moveZ -= sinY; }

    // normalize diagonal
    const len = Math.sqrt(moveX * moveX + moveZ * moveZ);
    if (len > 0) {
      moveX = (moveX / len) * speed * dtSec;
      moveZ = (moveZ / len) * speed * dtSec;
    }

    const resolved = moveAndSlide(this.x, this.z, this.x + moveX, this.z + moveZ, PLAYER_RADIUS, colliders);
    this.x = resolved.x;
    this.z = resolved.z;

    // --- Jumping / Gravity ---
    if (inputState.jump && this.onGround) {
      this.vy = JUMP_FORCE;
      this.onGround = false;
    }
    this.vy -= GRAVITY * dtSec;
    this.y += this.vy * dtSec;
    if (this.y <= 0) {
      this.y = 0;
      this.vy = 0;
      this.onGround = true;
    }

    this._syncCamera();
  }

  /** Apply damage, return true if killed */
  takeDamage(amount) {
    if (!this.alive) return false;
    this.hp = Math.max(0, this.hp - amount);
    if (this.hp <= 0) {
      this.alive = false;
      return true;
    }
    return false;
  }

  getPosition() {
    return { x: this.x, y: this.y + PLAYER_HEIGHT, z: this.z };
  }

  getDirection() {
    const dir = new THREE.Vector3(0, 0, -1);
    dir.applyEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));
    return dir;
  }

  _syncCamera() {
    this.camera.position.set(this.x, this.y + PLAYER_HEIGHT, this.z);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }
}
