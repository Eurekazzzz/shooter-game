import * as THREE from 'three';
import { MAX_HP, WEAPON_DAMAGE, HEADSHOT_MULT } from './constants.js';
import { Player } from './player.js';
import { Weapon } from './weapon.js';
import { World } from './world.js';
import { EnemyManager } from './enemy.js';
import { EffectsManager } from './effects.js';
import { InputManager } from './input.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.state = 'idle'; // idle | playing | over

    // --- Three.js core ---
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
    this.scene.add(this.camera);

    // --- Systems ---
    this.input = new InputManager(canvas);
    this.world = new World(this.scene);
    this.player = new Player(this.camera);
    this.weapon = new Weapon(this.camera);
    this.enemies = new EnemyManager(this.scene, this.world.enemySpawns);
    this.effects = new EffectsManager(this.scene);
    this.worldMeshes = [];  // cached for raycasting

    // --- State ---
    this.kills = 0;
    this.lastTime = 0;
    this._bound_loop = this._loop.bind(this);

    // --- DOM refs ---
    this.dom = {
      hud:          document.getElementById('hud'),
      hpBar:        document.getElementById('hp-bar'),
      hpText:       document.getElementById('hp-text'),
      ammoCurrent:  document.getElementById('ammo-current'),
      ammoReserve:  document.getElementById('ammo-reserve'),
      killCount:    document.getElementById('kill-count'),
      killFeed:     document.getElementById('kill-feed'),
      reloadHint:   document.getElementById('reload-hint'),
      hitMarker:    document.getElementById('hit-marker'),
      damageOverlay:document.getElementById('damage-overlay'),
      startScreen:  document.getElementById('start-screen'),
      gameOver:     document.getElementById('game-over'),
      finalKills:   document.getElementById('final-kills'),
    };

    this._resize();
    window.addEventListener('resize', () => this._resize());

    // click to start / restart — listen on document so overlays don't block
    document.addEventListener('click', () => {
      if (this.state === 'idle' || this.state === 'over') {
        this.start();
      }
    });
    document.addEventListener('pointerlockchange', () => {
      if (!document.pointerLockElement && this.state === 'playing') {
        // paused — but we keep running so enemies don't freeze
      }
    });
  }

  start() {
    try { this.input.requestLock(); } catch (_) { /* ignored */ }
    this.player.reset();
    this.weapon.reset();
    this.kills = 0;
    this.state = 'playing';

    this.dom.startScreen.classList.add('hidden');
    this.dom.gameOver.classList.add('hidden');
    this.dom.hud.classList.remove('hidden');

    // reset enemies
    this.enemies.dispose();
    this.enemies = new EnemyManager(this.scene, this.world.enemySpawns);

    // cache world meshes for raycasting (only static geometry)
    this.worldMeshes = [];
    this.scene.traverse(child => {
      if (child.isMesh && !child.isSprite && !child.userData.isEnemy) {
        this.worldMeshes.push(child);
      }
    });

    this.lastTime = performance.now();
    requestAnimationFrame(this._bound_loop);
  }

  _loop(now) {
    if (this.state !== 'playing') return;

    const dt = Math.min(now - this.lastTime, 50); // cap dt
    this.lastTime = now;

    this._update(dt);
    this._render();
    this._updateHUD();

    requestAnimationFrame(this._bound_loop);
  }

  _update(dt) {
    const input = this.input.getState();
    const mouse = this.input.consumeMouse();

    // Player
    this.player.update(dt, input, mouse, this.world.colliders2D);

    // Weapon
    this.weapon.update(dt, input.fire, input.reload);

    // Shooting
    if (input.fire && this.weapon.tryFire()) {
      this._processShot();
    }

    // Enemies
    const playerPos = this.player.getPosition();
    const damage = this.enemies.update(dt, playerPos, this.world.colliders3D, this.world.colliders2D);

    if (damage > 0 && this.player.alive) {
      const killed = this.player.takeDamage(damage);
      this._showDamageFlash();
      if (killed) this._gameOver();
    }

    // Effects
    this.effects.update(dt);
  }

  _processShot() {
    const origin = this.player.getPosition();
    const dir = this.player.getDirection();
    const ray = new THREE.Raycaster(
      new THREE.Vector3(origin.x, origin.y, origin.z),
      dir.clone().normalize(), 0.1, 200,
    );

    // Combine enemy meshes + cached world meshes for a single raycast
    const enemyMap = this.enemies.buildTargetMap();
    const allMeshes = [...this.enemies.getTargetMeshes(), ...this.worldMeshes];
    const hits = ray.intersectObjects(allMeshes, false);

    if (hits.length > 0) {
      const h = hits[0];
      const info = enemyMap.get(h.object.id);

      if (info) {
        // Hit an enemy (and enemy is closer than any wall)
        const e = info.enemy;
        const dmg = info.headshot ? WEAPON_DAMAGE * HEADSHOT_MULT : WEAPON_DAMAGE;
        const dead = e.takeDamage(dmg);
        this.effects.spawnBlood(h.point.x, h.point.y, h.point.z);
        this._showHitMarker();

        if (dead) {
          this.kills++;
          this.effects.spawnExplosion(e.x, 1, e.z);
          this._addKillFeed(info.headshot ? 'HEADSHOT!' : 'Enemy eliminated');
        }
      } else {
        // Hit wall / crate
        this.effects.spawnWallHit(h.point.x, h.point.y, h.point.z);
      }
    }
  }

  _showHitMarker() {
    const el = this.dom.hitMarker;
    el.classList.remove('hidden');
    clearTimeout(this._hitMarkerTimer);
    this._hitMarkerTimer = setTimeout(() => el.classList.add('hidden'), 150);
  }

  _showDamageFlash() {
    const el = this.dom.damageOverlay;
    el.classList.add('active');
    clearTimeout(this._damageTimer);
    this._damageTimer = setTimeout(() => el.classList.remove('active'), 200);
  }

  _addKillFeed(msg) {
    const el = document.createElement('div');
    el.className = 'kill-msg';
    el.textContent = msg;
    this.dom.killFeed.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  _gameOver() {
    this.state = 'over';
    this.dom.hud.classList.add('hidden');
    this.dom.gameOver.classList.remove('hidden');
    this.dom.finalKills.textContent = this.kills;
    document.exitPointerLock();
  }

  _updateHUD() {
    const hp = this.player.hp;
    this.dom.hpBar.style.width = (hp / MAX_HP * 100) + '%';
    this.dom.hpText.textContent = Math.ceil(hp);
    this.dom.ammoCurrent.textContent = this.weapon.ammo;
    this.dom.ammoReserve.textContent = this.weapon.reserve;
    this.dom.killCount.textContent = this.kills;
    this.dom.reloadHint.classList.toggle('hidden', !this.weapon.reloading);

    // ammo color
    this.dom.ammoCurrent.style.color = this.weapon.ammo <= 5 ? '#f44' : '#fff';
  }

  _render() {
    // Billboard HP bars
    this.enemies.billboardBars(this.camera);
    this.renderer.render(this.scene, this.camera);
  }

  _resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
}
