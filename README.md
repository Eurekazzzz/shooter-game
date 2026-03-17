# 战术行动 / タクティカルオプス / Tactical Ops

> **在线试玩 / オンラインプレイ / Play Online:** https://eurekazzzz.github.io/shooter-game/

---

## 简介

基于 Three.js 构建的 3D 第一人称射击游戏（FPS），纯前端实现，无需任何构建工具。使用 WebGL 渲染，支持实时阴影、粒子特效和程序化纹理生成。

## 概要

Three.js で構築された 3D ファーストパーソン・シューティングゲーム（FPS）。フロントエンドのみで動作し、ビルドツール不要。WebGL レンダリング、リアルタイムシャドウ、パーティクルエフェクト、プロシージャルテクスチャ生成に対応。

## About

A 3D first-person shooter (FPS) built with Three.js. Pure frontend — no build tools required. Features WebGL rendering, real-time shadows, particle effects, and procedural texture generation.

---

## 功能特性 / 機能 / Features

- 基于 WebGL 的 3D 渲染 / WebGL ベースの 3D レンダリング / 3D rendering with WebGL
- 第一人称摄像机控制 / FPS カメラコントロール / FPS camera controller
- 射线命中检测射击系统 / ヒットスキャン射撃システム / Hitscan shooting system
- AI 敌人（巡逻/攻击状态机）/ AI 敵（パトロール/攻撃ステートマシン）/ AI enemies with patrol/attack state machine
- 粒子特效系统（火花、爆炸、弹孔）/ パーティクルエフェクト（スパーク、爆発、弾痕）/ Particle effects (sparks, explosions, bullet holes)
- 程序化纹理生成 / プロシージャルテクスチャ生成 / Procedural texture generation
- 实时阴影 / リアルタイムシャドウ / Real-time shadows

---

## 如何游玩 / プレイ方法 / How to Play

由于使用了 ES Modules，需要通过本地服务器运行：

ES Modules を使用しているため、ローカルサーバーが必要です：

The game uses ES Modules, so it must be served from a local server:

```bash
# Python
python -m http.server 8080

# Node.js
npx serve .

# VS Code Live Server 插件也可以 / VS Code Live Server 拡張機能でも可 / Or use VS Code Live Server extension
```

然后打开 / ブラウザで開く / Then open: `http://localhost:8080`

> **注意 / 注意 / Note:** 需要支持 WebGL 的浏览器 / WebGL 対応ブラウザが必要です / Requires a WebGL-capable browser.

---

## 操作方式 / 操作方法 / Controls

| 操作 / 操作 / Action | 按键 / キー / Key |
|---|---|
| 移动 / 移動 / Move | W A S D |
| 瞄准 / エイム / Aim | 鼠标 / マウス / Mouse |
| 射击 / 射撃 / Shoot | 鼠标左键 / 左クリック / Left Click |
| 换弹 / リロード / Reload | R |
| 冲刺 / スプリント / Sprint | Shift |
| 跳跃 / ジャンプ / Jump | Space |

---

## 项目结构 / プロジェクト構成 / Project Structure

```
shooter-game/
├── index.html          # 入口文件（Canvas、HUD）/ エントリ / Entry point
├── css/
│   └── style.css       # HUD 样式、准心、伤害特效 / HUD スタイル / HUD styling
├── js/
│   ├── main.js         # 程序入口 / エントリポイント / Entry point
│   ├── constants.js    # 游戏参数配置 / ゲームパラメータ / Game parameters
│   ├── input.js        # 键鼠输入 + Pointer Lock / 入力処理 / Input handling
│   ├── physics.js      # 碰撞检测 / 物理演算 / Collision & raycasting
│   ├── world.js        # 场景构建 / シーン構築 / Scene builder
│   ├── player.js       # 玩家控制器 / プレイヤー / Player controller
│   ├── weapon.js       # 武器系统 / 武器システム / Weapon system
│   ├── enemy.js        # 敌人 AI / 敵 AI / Enemy AI
│   ├── effects.js      # 粒子特效 / パーティクル / Particle effects
│   └── game.js         # 主游戏循环 / ゲームループ / Game loop
├── docs/
│   └── company-handbook.md  # SOP 文档 / SOP ドキュメント / SOP documentation
└── README.md
```

---

## 技术栈 / 技術スタック / Tech Stack

- [Three.js](https://threejs.org/) — 3D 渲染引擎 / 3D レンダリングエンジン / 3D rendering engine
- WebGL — 图形 API / グラフィックス API / Graphics API
- Pointer Lock API — 鼠标锁定 / マウスロック / Mouse capture
- ES Modules — 模块化 / モジュール管理 / Module system

---

## 文档 / ドキュメント / Documentation

详细的 SOP 手册请参阅 / 詳細な SOP マニュアルはこちら / See the full SOP manual at: [`docs/company-handbook.md`](docs/company-handbook.md)
