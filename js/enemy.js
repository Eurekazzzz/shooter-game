import * as THREE from 'three';
import {
  ENEMY_HP, ENEMY_SPEED, ENEMY_FIRE_RATE, ENEMY_SIGHT_RANGE,
  ENEMY_DAMAGE, RESPAWN_TIME, PLAYER_HEIGHT,
} from './constants.js';
import { raycastWorld } from './physics.js';

/* ---- Single Enemy ---- */
class Enemy {
  constructor(scene, spawnPoint) {
    this.scene = scene;
    this.spawn = { ...spawnPoint };
    this.x = spawnPoint.x;
    this.z = spawnPoint.z;
    this.y = 0;
    this.hp = ENEMY_HP;
    this.alive = true;
    this.respawnTimer = 0;

    // AI
    this.state = 'patrol';     // patrol | alert | attack | dead
    this.patrolTarget = null;
    this.alertTimer = 0;
    this.fireTimer = 0;
    this.lostSightTimer = 0;

    this._buildMesh();
    this._pickPatrolTarget();
  }

  _buildMesh() {
    this.group = new THREE.Group();

    // body
    const bodyGeo = new THREE.BoxGeometry(0.6, 1.2, 0.4);
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0x994422 });
    this.bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    this.bodyMesh.position.y = 0.9;
    this.bodyMesh.castShadow = true;
    this.bodyMesh.userData.isEnemy = true;
    this.group.add(this.bodyMesh);

    // head
    const headGeo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
    const headMat = new THREE.MeshLambertMaterial({ color: 0xddaa88 });
    this.headMesh = new THREE.Mesh(headGeo, headMat);
    this.headMesh.position.y = 1.7;
    this.headMesh.castShadow = true;
    this.headMesh.userData.isEnemy = true;
    this.group.add(this.headMesh);

    // legs
    const legGeo = new THREE.BoxGeometry(0.2, 0.6, 0.25);
    const legMat = new THREE.MeshLambertMaterial({ color: 0x333355 });
    const legL = new THREE.Mesh(legGeo, legMat);
    legL.position.set(-0.15, 0.3, 0);
    legL.userData.isEnemy = true;
    this.group.add(legL);
    const legR = new THREE.Mesh(legGeo, legMat);
    legR.position.set(0.15, 0.3, 0);
    legR.userData.isEnemy = true;
    this.group.add(legR);

    // hp bar background
    const barBgGeo = new THREE.PlaneGeometry(0.8, 0.08);
    const barBgMat = new THREE.MeshBasicMaterial({ color: 0x333333, side: THREE.DoubleSide });
    this.hpBarBg = new THREE.Mesh(barBgGeo, barBgMat);
    this.hpBarBg.position.y = 2.1;
    this.group.add(this.hpBarBg);

    // hp bar fill
    const barGeo = new THREE.PlaneGeometry(0.8, 0.08);
    const barMat = new THREE.MeshBasicMaterial({ color: 0x44cc44, side: THREE.DoubleSide });
    this.hpBar = new THREE.Mesh(barGeo, barMat);
    this.hpBar.position.y = 2.1;
    this.group.add(this.hpBar);

    this.group.position.set(this.x, 0, this.z);
    this.scene.add(this.group);
  }

  _pickPatrolTarget() {
    const angle = Math.random() * Math.PI * 2;
    const dist = 3 + Math.random() * 4;
    this.patrolTarget = {
      x: this.spawn.x + Math.cos(angle) * dist,
      z: this.spawn.z + Math.sin(angle) * dist,
    };
  }

  update(dt, playerPos, worldBoxes3D, colliders2D) {
    if (!this.alive) {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) this._respawn();
      return null; // no damage to player
    }

    const dtSec = dt / 1000;
    this.fireTimer = Math.max(0, this.fireTimer - dt);

    // Check line of sight to player
    const canSee = this._canSeePlayer(playerPos, worldBoxes3D);
    const distToPlayer = this._distTo(playerPos.x, playerPos.z);

    let damageToPlayer = 0;

    if (canSee && distToPlayer < ENEMY_SIGHT_RANGE) {
      this.state = 'attack';
      this.lostSightTimer = 0;

      // Face player
      const dx = playerPos.x - this.x;
      const dz = playerPos.z - this.z;
      const angle = Math.atan2(dx, dz);
      this.group.rotation.y = angle;

      // Move toward player (but keep some distance)
      if (distToPlayer > 8) {
        this.x += Math.sin(angle) * ENEMY_SPEED * dtSec;
        this.z += Math.cos(angle) * ENEMY_SPEED * dtSec;
      }

      // Shoot
      if (this.fireTimer <= 0) {
        this.fireTimer = ENEMY_FIRE_RATE * (0.8 + Math.random() * 0.4);
        // accuracy decreases with distance
        const accuracy = Math.max(0.3, 1 - distToPlayer / ENEMY_SIGHT_RANGE);
        if (Math.random() < accuracy) {
          damageToPlayer = ENEMY_DAMAGE;
        }
      }

      // make body flash red briefly when attacking
      this.bodyMesh.material.emissive.setHex(this.fireTimer > ENEMY_FIRE_RATE - 100 ? 0x331100 : 0x000000);

    } else {
      // Patrol
      this.bodyMesh.material.emissive.setHex(0x000000);

      if (this.state === 'attack') {
        this.lostSightTimer += dt;
        if (this.lostSightTimer > 3000) {
          this.state = 'patrol';
          this._pickPatrolTarget();
        }
      }

      if (this.state === 'patrol' && this.patrolTarget) {
        const dx = this.patrolTarget.x - this.x;
        const dz = this.patrolTarget.z - this.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < 0.5) {
          this._pickPatrolTarget();
        } else {
          const angle = Math.atan2(dx, dz);
          this.group.rotation.y = angle;
          this.x += (dx / dist) * ENEMY_SPEED * 0.5 * dtSec;
          this.z += (dz / dist) * ENEMY_SPEED * 0.5 * dtSec;
        }
      }
    }

    // Update mesh position
    this.group.position.set(this.x, 0, this.z);

    // HP bar faces camera (billboard) — handled by lookAt in render step
    this.hpBar.scale.x = this.hp / ENEMY_HP;

    return damageToPlayer;
  }

  _canSeePlayer(playerPos, worldBoxes3D) {
    const eyeY = this.y + 1.6;
    const origin = { x: this.x, y: eyeY, z: this.z };
    const dx = playerPos.x - this.x;
    const dy = playerPos.y - eyeY;
    const dz = playerPos.z - this.z;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (dist > ENEMY_SIGHT_RANGE || dist < 0.1) return false;

    const dir = { x: dx / dist, y: dy / dist, z: dz / dist };
    const hit = raycastWorld(origin, dir, worldBoxes3D, dist);
    return hit === null; // no wall in the way
  }

  _distTo(px, pz) {
    const dx = px - this.x;
    const dz = pz - this.z;
    return Math.sqrt(dx * dx + dz * dz);
  }

  takeDamage(amount) {
    this.hp -= amount;
    // flash white
    this.bodyMesh.material.emissive.setHex(0xffffff);
    setTimeout(() => {
      if (this.bodyMesh) this.bodyMesh.material.emissive.setHex(0x000000);
    }, 60);

    if (this.hp <= 0) {
      this._die();
      return true;
    }
    return false;
  }

  _die() {
    this.alive = false;
    this.group.visible = false;
    this.respawnTimer = RESPAWN_TIME;
  }

  _respawn() {
    this.alive = true;
    this.hp = ENEMY_HP;
    this.x = this.spawn.x + (Math.random() - 0.5) * 4;
    this.z = this.spawn.z + (Math.random() - 0.5) * 4;
    this.state = 'patrol';
    this._pickPatrolTarget();
    this.group.visible = true;
    this.group.position.set(this.x, 0, this.z);
    this.hpBar.scale.x = 1;
  }

  /** Get all renderable meshes for raycasting */
  getTargetMeshes() {
    return [this.bodyMesh, this.headMesh];
  }

  dispose() {
    this.scene.remove(this.group);
  }
}

/* ---- Enemy Manager ---- */
export class EnemyManager {
  constructor(scene, spawns) {
    this.enemies = spawns.map(sp => new Enemy(scene, sp));
  }

  update(dt, playerPos, worldBoxes3D, colliders2D) {
    let totalDamage = 0;
    for (const e of this.enemies) {
      const dmg = e.update(dt, playerPos, worldBoxes3D, colliders2D);
      if (dmg) totalDamage += dmg;
    }
    return totalDamage;
  }

  /** Returns a Map: meshId → { enemy, headshot } for raycasting */
  buildTargetMap() {
    const map = new Map();
    for (const e of this.enemies) {
      if (!e.alive) continue;
      map.set(e.bodyMesh.id, { enemy: e, headshot: false });
      map.set(e.headMesh.id, { enemy: e, headshot: true });
    }
    return map;
  }

  /** All alive enemy meshes for raycasting */
  getTargetMeshes() {
    const meshes = [];
    for (const e of this.enemies) {
      if (!e.alive) continue;
      meshes.push(e.bodyMesh, e.headMesh);
    }
    return meshes;
  }

  /** Make HP bars face camera */
  billboardBars(camera) {
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.hpBarBg.lookAt(camera.position);
      e.hpBar.lookAt(camera.position);
    }
  }

  dispose() {
    for (const e of this.enemies) e.dispose();
  }
}
