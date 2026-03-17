import * as THREE from 'three';
import {
  FIRE_RATE, MAX_AMMO, MAX_RESERVE, RELOAD_TIME,
  RECOIL_AMOUNT, RECOIL_RECOVERY,
} from './constants.js';

export class Weapon {
  constructor(camera) {
    this.camera = camera;
    this.ammo = MAX_AMMO;
    this.reserve = MAX_RESERVE;
    this.fireTimer = 0;
    this.reloading = false;
    this.reloadTimer = 0;
    this.recoilOffset = 0;

    // Muzzle flash
    this.flashLight = new THREE.PointLight(0xffaa33, 0, 6);
    this.flashTimer = 0;

    this._buildModel();
  }

  _buildModel() {
    this.group = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ color: 0x222222 });
    const matDark = new THREE.MeshLambertMaterial({ color: 0x111111 });

    // body
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.40), mat);
    this.group.add(body);

    // barrel
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.30), matDark);
    barrel.position.set(0, 0.015, -0.35);
    this.group.add(barrel);

    // magazine
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.10, 0.05), mat);
    mag.position.set(0, -0.07, 0.04);
    this.group.add(mag);

    // stock
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.15), mat);
    stock.position.set(0, -0.01, 0.27);
    this.group.add(stock);

    // sight
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.025, 0.04), matDark);
    sight.position.set(0, 0.05, -0.10);
    this.group.add(sight);

    // muzzle flash light
    this.flashLight.position.set(0, 0.015, -0.52);
    this.group.add(this.flashLight);

    // Flash sprite
    const spriteMat = new THREE.SpriteMaterial({
      color: 0xffcc44, transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
    });
    this.flashSprite = new THREE.Sprite(spriteMat);
    this.flashSprite.scale.set(0.15, 0.15, 1);
    this.flashSprite.position.copy(this.flashLight.position);
    this.group.add(this.flashSprite);

    // position gun in front of camera
    this.group.position.set(0.22, -0.18, -0.35);

    this.camera.add(this.group);
  }

  reset() {
    this.ammo = MAX_AMMO;
    this.reserve = MAX_RESERVE;
    this.reloading = false;
    this.reloadTimer = 0;
    this.fireTimer = 0;
    this.recoilOffset = 0;
  }

  update(dt, wantFire, wantReload) {
    const dtSec = dt / 1000;

    // reload
    if (this.reloading) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        const need = MAX_AMMO - this.ammo;
        const take = Math.min(need, this.reserve);
        this.ammo += take;
        this.reserve -= take;
        this.reloading = false;
      }
    }

    if (wantReload && !this.reloading && this.ammo < MAX_AMMO && this.reserve > 0) {
      this.reloading = true;
      this.reloadTimer = RELOAD_TIME;
    }

    // fire cooldown
    this.fireTimer = Math.max(0, this.fireTimer - dt);

    // recoil recovery
    this.recoilOffset = Math.max(0, this.recoilOffset - RECOIL_RECOVERY * dtSec);
    this.group.rotation.x = -this.recoilOffset;

    // muzzle flash decay
    if (this.flashTimer > 0) {
      this.flashTimer -= dt;
      if (this.flashTimer <= 0) {
        this.flashLight.intensity = 0;
        this.flashSprite.material.opacity = 0;
      }
    }

    // auto-reload when empty and trying to fire
    if (wantFire && this.ammo === 0 && !this.reloading && this.reserve > 0) {
      this.reloading = true;
      this.reloadTimer = RELOAD_TIME;
    }
  }

  /** Attempt to fire. Returns true if a shot was fired. */
  tryFire() {
    if (this.reloading || this.fireTimer > 0 || this.ammo <= 0) return false;

    this.ammo--;
    this.fireTimer = FIRE_RATE;
    this.recoilOffset = RECOIL_AMOUNT;

    // muzzle flash
    this.flashLight.intensity = 3;
    this.flashSprite.material.opacity = 0.9;
    this.flashTimer = 50;

    return true;
  }
}
