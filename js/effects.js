import * as THREE from 'three';

/**
 * Lightweight particle / visual effects manager.
 * Uses a fixed-size pool of sprite particles.
 */

const POOL_SIZE = 200;

export class EffectsManager {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];

    // shared material for particles
    this.matYellow = new THREE.SpriteMaterial({ color: 0xffcc33, transparent: true, blending: THREE.AdditiveBlending });
    this.matWhite  = new THREE.SpriteMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending });
    this.matRed    = new THREE.SpriteMaterial({ color: 0xff3333, transparent: true, blending: THREE.AdditiveBlending });

    // impact decals (small dark circles on walls)
    this.decals = [];
    this.decalGeo = new THREE.PlaneGeometry(0.08, 0.08);
    this.decalMat = new THREE.MeshBasicMaterial({
      color: 0x111111, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false,
    });

    // pre-create particle pool
    for (let i = 0; i < POOL_SIZE; i++) {
      const sprite = new THREE.Sprite(this.matYellow.clone());
      sprite.visible = false;
      sprite.scale.set(0.1, 0.1, 1);
      scene.add(sprite);
      this.particles.push({
        sprite,
        vx: 0, vy: 0, vz: 0,
        life: 0, maxLife: 0,
        active: false,
      });
    }
  }

  _spawn(x, y, z, vx, vy, vz, life, size, color) {
    for (const p of this.particles) {
      if (p.active) continue;
      p.sprite.position.set(x, y, z);
      p.vx = vx; p.vy = vy; p.vz = vz;
      p.life = life; p.maxLife = life;
      p.sprite.scale.set(size, size, 1);
      p.sprite.material.color.setHex(color);
      p.sprite.material.opacity = 1;
      p.sprite.visible = true;
      p.active = true;
      return;
    }
  }

  /** Sparks at bullet impact point on wall */
  spawnWallHit(x, y, z) {
    for (let i = 0; i < 5; i++) {
      const speed = 1 + Math.random() * 2;
      const angle = Math.random() * Math.PI * 2;
      const vy = Math.random() * 2;
      this._spawn(x, y, z,
        Math.cos(angle) * speed, vy, Math.sin(angle) * speed,
        200 + Math.random() * 150, 0.06 + Math.random() * 0.04, 0xffcc44,
      );
    }

    // bullet hole decal
    if (this.decals.length > 50) {
      const old = this.decals.shift();
      this.scene.remove(old);
    }
    const decal = new THREE.Mesh(this.decalGeo, this.decalMat);
    decal.position.set(x, y, z);
    // orient randomly (doesn't need to be perfect)
    decal.lookAt(x + (Math.random()-0.5), y + (Math.random()-0.5), z + (Math.random()-0.5));
    this.scene.add(decal);
    this.decals.push(decal);
  }

  /** Blood effect when enemy is hit */
  spawnBlood(x, y, z) {
    for (let i = 0; i < 8; i++) {
      const speed = 1.5 + Math.random() * 2;
      const angle = Math.random() * Math.PI * 2;
      const vy = Math.random() * 2 - 0.5;
      this._spawn(x, y, z,
        Math.cos(angle) * speed, vy, Math.sin(angle) * speed,
        250 + Math.random() * 200, 0.08 + Math.random() * 0.06, 0xcc1111,
      );
    }
  }

  /** Enemy death explosion */
  spawnExplosion(x, y, z) {
    for (let i = 0; i < 20; i++) {
      const speed = 2 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      this._spawn(x, y, z,
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.cos(phi) * speed,
        Math.sin(phi) * Math.sin(theta) * speed,
        300 + Math.random() * 300,
        0.08 + Math.random() * 0.12,
        [0xff4400, 0xffaa00, 0xff6600, 0xffcc00][Math.floor(Math.random() * 4)],
      );
    }
  }

  update(dt) {
    const dtSec = dt / 1000;
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        p.sprite.visible = false;
        continue;
      }
      p.sprite.position.x += p.vx * dtSec;
      p.sprite.position.y += p.vy * dtSec;
      p.sprite.position.z += p.vz * dtSec;
      p.vy -= 4 * dtSec; // gravity
      p.sprite.material.opacity = p.life / p.maxLife;
      const shrink = 0.98;
      p.sprite.scale.x *= shrink;
      p.sprite.scale.y *= shrink;
    }
  }

  dispose() {
    for (const p of this.particles) this.scene.remove(p.sprite);
    for (const d of this.decals) this.scene.remove(d);
  }
}
