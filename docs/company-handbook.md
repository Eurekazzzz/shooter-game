# 🏢 战术行动 3D 射击股份有限公司 —— 员工手册与运营指南

> **致每一位新入职的同事：**
>
> 欢迎加入「战术行动股份有限公司」！我们经营的是一款基于 HTML5 + Three.js 的第一人称 3D 射击游戏（FPS）。玩家以第一人称视角操控战机在 3D 世界中移动、瞄准、射击敌人。本手册基于项目真实代码编写，每一位"员工"对应一个真实的 `.js` 文件，每一条 SOP 对应代码中的真实函数。
>
> 本手册是"贪吃蛇""三消乐园"系列的第三部。如果说贪吃蛇是一间小卖部，三消是一家便利店，那 3D 射击就是一座**大型游乐城**——涉及 3D 渲染引擎、物理碰撞、射线检测、AI 行为、粒子特效等全方位技术。

---

## 目录

1. [公司总览：3D FPS 到底在干嘛？](#1-公司总览3d-fps-到底在干嘛)
2. [和前几家公司的对比：跳跃式升级](#2-和前几家公司的对比跳跃式升级)
3. [组织架构图](#3-组织架构图)
4. [各部门详细介绍](#4-各部门详细介绍)
   - 4.1 [办公大楼（index.html）—— 不只是大楼，还有进口设备清单](#41-办公大楼indexhtml)
   - 4.2 [装修部（style.css）—— HUD、准星与特效界面](#42-装修部stylecss)
   - 4.3 [政策法规部（constants.js）—— 63 个可调旋钮](#43-政策法规部constantsjs)
   - 4.4 [前台接待部（input.js）—— 键盘 + 鼠标的持续监听](#44-前台接待部inputjs)
   - 4.5 [安全监察部（physics.js）—— 碰撞与射线](#45-安全监察部physicsjs)
   - 4.6 [基建工程部（world.js）—— 3D 世界的建造者](#46-基建工程部worldjs)
   - 4.7 [飞行员管理部（player.js）—— 第一人称控制器](#47-飞行员管理部playerjs)
   - 4.8 [军火部（weapon.js）—— 枪械系统](#48-军火部weaponjs)
   - 4.9 [敌情司令部（enemy.js）—— 敌人 AI 与管理](#49-敌情司令部enemyjs)
   - 4.10 [烟火特效部（effects.js）—— 粒子池系统](#410-烟火特效部effectsjs)
   - 4.11 [核心业务部（game.js）—— 游戏主循环](#411-核心业务部gamejs)
   - 4.12 [总经理办公室（main.js）—— 一行代码的入口](#412-总经理办公室mainjs)
5. [一局完整的工作流程](#5-一局完整的工作流程)
6. [核心难点深度拆解](#6-核心难点深度拆解)
7. [四家公司横向对比](#7-四家公司横向对比)
8. [建议的学习路径](#8-建议的学习路径)
9. [术语对照表](#9-术语对照表)

---

## 1. 公司总览：3D FPS 到底在干嘛？

### 给完全没玩过 FPS 的人解释

想象你站在一个 3D 的房间里。你眼前看到的就是你的"视野"——墙壁、箱子、地面、远处的建筑。你手里拿着一把步枪，枪出现在屏幕右下角。

你用鼠标控制"看哪里"（向左转头、向右转头、抬头、低头）。用键盘的 WASD 控制"往哪走"。按鼠标左键开枪——一条看不见的射线从你的准星中心飞出去，如果射线碰到了敌人，敌人就受伤。

敌人是一些在地图上走来走去的人形。他们有自己的巡逻路线，但如果"看到"你（通过视线检测），就会停下来、面向你、开枪还击。你的血量降到 0 就 Game Over。

### 和 2D 游戏的根本区别

在贪吃蛇和三消里，世界是**平面的**——一个 2D 网格，画在 Canvas 2D 上。而 FPS 里：

- **世界是 3D 的**：有长、宽、高三个维度。墙壁有高度，箱子有体积，你可以跳起来。
- **视角是第一人称的**：你不是"俯视上帝"，而是"身临其境"。屏幕显示的是你的角色"眼睛"看到的画面。
- **渲染靠 GPU**：不再是 `ctx.fillRect()` 画方块，而是 Three.js 调用 WebGL，让显卡计算数十万个三角形的光照、阴影、透视。

这意味着我们需要一个完全不同的"渲染引擎"——**Three.js**——来帮我们处理 3D 数学和 GPU 通信。

### Three.js 是谁？

Three.js 是一个开源的 JavaScript 3D 库。它把复杂的 WebGL API（几百个函数、矩阵运算、着色器语言）包装成了人类可读的接口：

```
想创建一个立方体？
  new THREE.BoxGeometry(宽, 高, 深)

想给它上色？
  new THREE.MeshStandardMaterial({ color: 0xff0000 })

想把它放到世界里？
  scene.add(mesh)

想渲染画面？
  renderer.render(scene, camera)
```

如果没有 Three.js，你需要手动写 WebGL 着色器代码（一种类似 C 语言的 GPU 编程语言），手动管理顶点缓冲区、矩阵变换、光照计算……复杂度翻 10 倍以上。

在我们的项目中，Three.js 通过 CDN 引入，不需要安装：

```html
<script type="importmap">
{
  "imports": {
    "three": "https://unpkg.com/three@0.160.0/build/three.module.js"
  }
}
</script>
```

`importmap` 告诉浏览器："当代码里写 `import * as THREE from 'three'` 时，去这个 URL 加载。"

---

## 2. 和前几家公司的对比：跳跃式升级

| 维度 | 贪吃蛇 | 三消 | 3D FPS |
|---|---|---|---|
| 渲染技术 | Canvas 2D | Canvas 2D | **WebGL (Three.js)** |
| 空间维度 | 2D 网格 | 2D 网格 | **真 3D 世界** |
| 视角 | 俯视 | 俯视 | **第一人称** |
| 坐标系 | x, y | row, col | **x, y, z + 欧拉角** |
| 输入 | 方向键（离散） | 鼠标点击（离散） | **键盘持续 + 鼠标增量（连续）** |
| 碰撞检测 | 点 vs 点 | 无 | **圆柱 vs AABB + 射线 vs AABB** |
| AI | 无 | 无 | **状态机（巡逻→发现→攻击）+ 视线检测** |
| 光照 | 无 | 无 | **环境光 + 方向光 + 点光源（枪口闪光）** |
| 阴影 | 无 | 无 | **实时阴影贴图** |
| 性能优化 | 不需要 | 不需要 | **粒子池、网格缓存、像素比限制** |
| 外部依赖 | 无 | 无 | **Three.js** |
| 浏览器 API | Canvas 2D | Canvas 2D | **WebGL + Pointer Lock API** |

---

## 3. 组织架构图

```
                      ┌──────────────────────────┐
                      │       办公大楼            │
                      │     (index.html)          │
                      │  HTML + importmap + HUD   │
                      └────────────┬─────────────┘
                                   │
                      ┌────────────▼─────────────┐
                      │     总经理办公室          │
                      │      (main.js)            │
                      │   创建 Game 实例          │
                      └────────────┬─────────────┘
                                   │
                      ┌────────────▼─────────────┐
                      │     核心业务部            │
                      │      (game.js)            │
                      │  主循环 · 协调一切        │
                      └──┬──┬──┬──┬──┬──┬────────┘
                         │  │  │  │  │  │
      ┌──────────────────┘  │  │  │  │  └──────────────────┐
      │          ┌──────────┘  │  │  └──────────┐          │
      │          │             │  │             │          │
┌─────▼─────┐┌───▼──────┐┌────▼──▼────┐┌───────▼────┐┌────▼──────┐
│ 前台接待  ││ 飞行员   ││   军火部   ││  敌情司令  ││ 烟火特效  │
│ (input)   ││ 管理部   ││ (weapon)   ││   部       ││   部      │
│键盘+鼠标  ││(player)  ││枪·弹药·后坐││ (enemy)    ││(effects)  │
└───────────┘│FPS相机   │└────────────┘│AI·生成·重生│└───────────┘
             │移动·跳跃 │              └─────┬──────┘
             └────┬─────┘                    │
                  │                          │
           ┌──────▼──────────────────────────▼──────┐
           │          安全监察部 (physics.js)        │
           │  圆柱碰撞(移动) · 射线检测(视线+射击)  │
           └────────────────────────────────────────┘

           ┌────────────────────────────────────────┐
           │        基建工程部 (world.js)            │
           │  Three.js 场景构建 · 地图 · 碰撞体列表 │
           └────────────────────────────────────────┘

  政策法规部 (constants.js) —— 被所有部门引用
  装修部 (style.css) —— 负责 HUD、准星、画面外观
```

### 实际文件结构

```
shooter-game/
├── index.html           # 办公大楼
├── css/
│   └── style.css        # 装修部
└── js/
    ├── constants.js     # 政策法规部（所有可调参数）
    ├── input.js         # 前台接待部（键盘+鼠标+Pointer Lock）
    ├── physics.js       # 安全监察部（碰撞检测+射线追踪）
    ├── world.js         # 基建工程部（3D地图+碰撞体+灯光）
    ├── player.js        # 飞行员管理部（FPS相机+移动+跳跃）
    ├── weapon.js        # 军火部（枪模型+弹药+后坐力+枪口闪光）
    ├── enemy.js         # 敌情司令部（敌人AI+血条+重生）
    ├── effects.js       # 烟火特效部（粒子池+弹孔+爆炸）
    ├── game.js          # 核心业务部（主循环+射击判定+HUD更新）
    └── main.js          # 总经理办公室（一行代码入口）
```

---

## 4. 各部门详细介绍

---

### 4.1 办公大楼（index.html）

#### 和之前项目的不同

之前的 HTML 只需要一个 `<canvas>` 和几个 `<div>`。这次多了一个关键新概念——**Import Map**。

```html
<script type="importmap">
{
  "imports": {
    "three": "https://unpkg.com/three@0.160.0/build/three.module.js"
  }
}
</script>
```

Import Map 是浏览器的"依赖配置表"。当 JS 代码中写 `import * as THREE from 'three'` 时，浏览器不知道 `'three'` 对应哪个文件——除非你在 Import Map 里告诉它。

这就像公司的通讯录：当员工说"请联系 Three.js 先生"时，通讯录里写着"Three.js 先生的地址是 https://unpkg.com/three@0.160.0/..."。

#### 大楼平面图

| 区域 | HTML 元素 | 用途 |
|---|---|---|
| 渲染画布 | `<canvas id="game-canvas">` | Three.js 在这里输出 3D 画面 |
| 准星 | `#crosshair` + 4 个 `.ch` span | 屏幕正中央的十字准星 |
| 命中标记 | `#hit-marker` | 打中敌人时短暂闪烁的 × 标记 |
| 血量条 | `#hp-section` | 左下角的红色血量条 |
| 弹药计数 | `#ammo-section` | 右下角的 `30/90` 弹药显示 |
| 击杀数 | `#score-section` | 右上角的 `KILLS: 0` |
| 击杀信息流 | `#kill-feed` | 右侧弹出的"Enemy eliminated"消息 |
| 换弹提示 | `#reload-hint` | 换弹时显示的"换弹中..."闪烁文字 |
| 受伤闪屏 | `#damage-overlay` | 被打中时屏幕边缘的红色闪烁 |
| 开始画面 | `#start-screen` | 标题 + 操作说明 |
| 结束画面 | `#game-over` | 最终击杀数 + 重新开始 |

所有 HUD 元素都是纯 HTML/CSS，叠加在 Canvas 上方（`position: fixed`，`pointer-events: none`）。这比在 Canvas 内部用 `fillText()` 画文字更灵活、更清晰，而且完全不影响 3D 渲染性能。

---

### 4.2 装修部（style.css）

#### 准星的实现

CS 风格的准星是 4 条短线，中间留空：

```
      |
      |
  ----  ----
      |
      |
```

CSS 实现：
```css
.ch-t { width: 2px; height: 10px; left: -1px; top: -14px; }  /* 上 */
.ch-b { width: 2px; height: 10px; left: -1px; top: 4px; }    /* 下 */
.ch-l { width: 10px; height: 2px; left: -14px; top: -1px; }  /* 左 */
.ch-r { width: 10px; height: 2px; left: 4px;  top: -1px; }   /* 右 */
```

4 个 `<span>` 元素，绝对定位在 `#crosshair` 容器内。容器在屏幕正中央（`top: 50%; left: 50%; transform: translate(-50%, -50%)`）。每条线长 10px 宽 2px，中间留 4px 的间隙。

#### 命中标记（Hit Marker）

打中敌人时，准星中央会短暂出现一个白色 × 标记。CSS 实现原理是 4 条旋转 45° 的短线：

```css
.hm-1 { transform: translate(-8px,-8px) rotate(45deg); }   /* 左上 \ */
.hm-2 { transform: translate(2px,-8px) rotate(-45deg); }    /* 右上 / */
.hm-3 { transform: translate(-8px,6px) rotate(-45deg); }    /* 左下 / */
.hm-4 { transform: translate(2px,6px) rotate(45deg); }      /* 右下 \ */
```

JS 控制它的显示/隐藏：显示 150ms 后自动隐藏。

#### 受伤闪屏

```css
#damage-overlay {
  background: radial-gradient(ellipse at center, transparent 40%, rgba(180,0,0,0.4) 100%);
}
```

径向渐变——中心透明，边缘红色。当玩家受伤时添加 `.active` 类使其可见，200ms 后移除。效果是"屏幕边缘闪红"，经典的 FPS 受伤反馈。

---

### 4.3 政策法规部（constants.js）

#### 员工档案

| 属性 | 内容 |
|---|---|
| 姓名 | 老规（constants.js） |
| 职责 | 定义所有可调参数，让调参不用改业务代码 |

#### 参数一览（按类别）

**玩家参数：**

| 常量 | 值 | 含义 | 调参建议 |
|---|---|---|---|
| `PLAYER_HEIGHT` | 1.7 | 视角高度（米） | 改小=矮子视角，改大=巨人视角 |
| `PLAYER_RADIUS` | 0.35 | 碰撞半径 | 太大=被卡住，太小=穿墙 |
| `PLAYER_SPEED` | 6 | 移动速度（单位/秒） | CS 原版约 5-7 |
| `SPRINT_MULTIPLIER` | 1.6 | 冲刺倍率 | 1.0=无冲刺，2.0=飞起来 |
| `JUMP_FORCE` | 8 | 跳跃初速度 | 和 GRAVITY 配合调整跳跃高度 |
| `GRAVITY` | 22 | 重力加速度 | 真实值约 9.8，游戏中加倍手感更爽 |
| `MOUSE_SENSITIVITY` | 0.002 | 鼠标灵敏度 | CS 玩家通常在 0.001~0.003 |
| `MAX_HP` | 100 | 最大血量 | — |

**武器参数：**

| 常量 | 值 | 含义 |
|---|---|---|
| `WEAPON_DAMAGE` | 28 | 每发伤害（身体） |
| `HEADSHOT_MULT` | 2.5 | 爆头倍率（28×2.5=70） |
| `FIRE_RATE` | 110 | 射击间隔（毫秒），约 9 发/秒 |
| `MAX_AMMO` | 30 | 弹匣容量 |
| `MAX_RESERVE` | 90 | 备弹数 |
| `RELOAD_TIME` | 2200 | 换弹时长（毫秒） |
| `RECOIL_AMOUNT` | 0.035 | 后坐力幅度（弧度） |
| `RECOIL_RECOVERY` | 6 | 后坐力恢复速度 |
| `WEAPON_RANGE` | 200 | 最大射程 |

**敌人参数：**

| 常量 | 值 | 含义 |
|---|---|---|
| `ENEMY_SPEED` | 2.5 | 敌人移动速度 |
| `ENEMY_HP` | 100 | 敌人血量 |
| `ENEMY_DAMAGE` | 8 | 敌人每次命中伤害 |
| `ENEMY_FIRE_RATE` | 900 | 敌人射击间隔 |
| `ENEMY_SIGHT_RANGE` | 35 | 敌人视野范围 |
| `MAX_ENEMIES` | 8 | 最大敌人数 |
| `RESPAWN_TIME` | 4000 | 击杀后重生时间 |

**世界参数：**

| 常量 | 值 | 含义 |
|---|---|---|
| `MAP_SIZE` | 40 | 地图尺寸（40×40 单位） |
| `WALL_HEIGHT` | 3.5 | 墙壁高度 |
| `WALL_THICKNESS` | 0.3 | 墙壁厚度 |

---

### 4.4 前台接待部（input.js）—— 键盘 + 鼠标的持续监听

#### 员工档案

| 属性 | 内容 |
|---|---|
| 姓名 | 小听（input.js） |
| 职位 | 首席接待官 |
| 职责 | 追踪键盘按住状态 + 鼠标移动增量 + Pointer Lock |

#### 和之前项目的重大区别

**贪吃蛇**：按一下键 = 一个方向指令（事件式）。
**三消**：点一下鼠标 = 选中一颗宝石（事件式）。
**FPS**：按**住** W = **持续**向前走；鼠标**持续移动** = **持续**转向（连续式）。

所以小听需要维护两种数据：

1. **按键状态表**（`keys` 对象）：记录每个键"当前是否被按着"

```
keydown 事件 → keys['KeyW'] = true   （按下了 W）
keyup 事件   → keys['KeyW'] = false  （松开了 W）
```

每帧查询一次"W 按着没？"，比监听每次按键事件效率更高。

2. **鼠标移动增量**（`mouseDX`, `mouseDY`）：累积鼠标自上一帧以来移动了多少

```
mousemove 事件 → mouseDX += e.movementX
                 mouseDY += e.movementY
```

每帧通过 `consumeMouse()` 读取并清零：

```javascript
consumeMouse() {
  const dx = this.mouseDX, dy = this.mouseDY;
  this.mouseDX = 0;
  this.mouseDY = 0;
  return { dx, dy };
}
```

**为什么要"累积后清零"而不是直接用最新的 movementX？** 因为一帧内可能触发多次 mousemove 事件（鼠标移得快时），直接用最后一次会丢失中间的移动量。累积后一次性消费，保证不丢失。

#### Pointer Lock —— FPS 的基础设施

普通网页里，鼠标在屏幕上有一个可见的光标，移到屏幕边缘就停了。但 FPS 需要**无限旋转**——鼠标永远不能到边缘。

**Pointer Lock API** 解决这个问题：

```javascript
canvas.requestPointerLock();  // 锁定鼠标
```

锁定后：
- 鼠标光标消失
- 鼠标不再有"位置"（不能碰到边缘）
- 只有"移动增量"（`e.movementX`、`e.movementY`）
- 按 Esc 可以解除锁定

这就像把鼠标放进了一个无限大的空间——你可以永远向左转，鼠标永远不会到边。

**安全限制：** 浏览器要求 `requestPointerLock` 必须在**用户主动交互**（如 click）的回调中调用。不能在页面加载时自动锁定——否则恶意网站可以锁住你的鼠标。这就是为什么我们需要"点击屏幕开始游戏"。

#### 📋 SOP 1：`getState()` —— 汇总当前输入状态

```javascript
getState() {
  return {
    forward:  按住 W 或 ↑,
    backward: 按住 S 或 ↓,
    left:     按住 A 或 ←,
    right:    按住 D 或 →,
    jump:     按住 Space,
    sprint:   按住 Shift,
    reload:   按住 R,
    fire:     鼠标左键按住,
  };
}
```

每帧 Game 先生调用一次，得到一个"此刻所有输入"的快照。

**为什么用 `e.code` 而不是 `e.key`？** `e.key` 是字符（"a"/"A"），受大小写和输入法影响。`e.code` 是物理键位（"KeyA"），不管什么键盘布局都是固定的。FPS 游戏必须用 `code`。

---

### 4.5 安全监察部（physics.js）—— 碰撞与射线

#### 员工档案

| 属性 | 内容 |
|---|---|
| 姓名 | 老碰（physics.js） |
| 职位 | 安全监察总监 |
| 职责 | 提供两种物理检测工具：碰撞检测（移动时不穿墙）和射线追踪（射击/视线） |

这是 FPS 游戏的**物理引擎**——虽然很简化，但覆盖了 FPS 最核心的两个物理需求。

#### 工具一：圆柱 vs AABB 碰撞（用于玩家移动）

玩家在 3D 世界中是一个**圆柱体**——从俯视角度看是一个圆（半径 `PLAYER_RADIUS` = 0.35），从侧面看是一个有高度的柱子。

墙壁和箱子都是**AABB**（轴对齐包围盒）——从俯视角度看是一个矩形。

碰撞检测只关心**俯视（XZ 平面）**——因为墙壁是全高的，只要水平位置碰上了，不管你跳多高都是碰上了。

##### 📋 SOP 2：`testCircleAABB(cx, cz, radius, box)` —— 圆和矩形是否重叠

```
1. 找到矩形上离圆心最近的点：
   closestX = clamp(cx, box.minX, box.maxX)
   closestZ = clamp(cz, box.minZ, box.maxZ)

2. 计算该最近点和圆心的距离：
   dx = cx - closestX
   dz = cz - closestZ
   distSq = dx² + dz²

3. 如果 distSq < radius² → 重叠！
```

**直觉理解：** 找矩形上离圆心最近的那个点，如果这个点在圆内，就碰上了。

```
              ┌─────────────┐
              │             │
    (cx,cz) ○─── closest ──│  ← 找到最近点
              │   point     │
              └─────────────┘

  如果 ○ 到 closest point 的距离 < 半径 → 碰撞
```

##### 📋 SOP 3：`moveAndSlide(ox, oz, nx, nz, radius, colliders)` —— 移动并滑墙

```
尝试只移动 X：如果 (nx, oz) 不碰撞 → 接受新 X
尝试只移动 Z：如果 (当前X, nz) 不碰撞 → 接受新 Z
```

**分轴解算**的妙处：如果你朝着一面横墙跑（同时有 X 和 Z 分量），X 方向被墙挡住了但 Z 方向没被挡，结果就是你沿着墙"滑动"——这正是所有 FPS 游戏的标准行为。

#### 工具二：射线 vs AABB（用于射击和视线检测）

射线是一条从起点沿某方向无限延伸的线。"射线和盒子是否相交"是 FPS 最核心的算法。

##### 📋 SOP 4：`rayAABB(origin, dir, box)` —— 射线和 3D 盒子的交点

```
对于 X、Y、Z 三个轴分别计算：
  射线进入该轴"夹板"的时间 t1
  射线离开该轴"夹板"的时间 t2

  tmin = max(所有 t1)  ← 最晚进入的那个轴
  tmax = min(所有 t2)  ← 最早离开的那个轴

如果 tmin > tmax → 射线没有穿过盒子（擦肩而过）
如果 tmin < 0 且 tmax < 0 → 盒子在射线背后
否则 → 碰了！返回 tmin（命中距离）
```

**"夹板"比喻：** 想象你从侧面看射线和一面墙。墙有"前面"和"后面"两个面。射线穿过前面的时间是 t1，穿过后面的时间是 t2。三个轴（X/Y/Z）各有一组夹板。只有当射线**同时在三组夹板内**时，才算穿过了盒子。

##### 📋 SOP 5：`raycastWorld(origin, dir, boxes3D, maxDist)` —— 找最近的命中

```
对于所有 3D 碰撞盒：
  计算射线与该盒子的交点距离
  保留最近的那个

返回 { dist, point, box } 或 null
```

这个函数被两个地方使用：
1. **敌人 AI**：从敌人眼睛向玩家发射线，如果没有墙壁遮挡 → 看到玩家了
2. **玩家射击**：从相机中心向准星方向发射线，碰到什么就打什么

---

### 4.6 基建工程部（world.js）—— 3D 世界的建造者

#### 员工档案

| 属性 | 内容 |
|---|---|
| 姓名 | 老建（world.js） |
| 职位 | 首席建筑师 |
| 职责 | 构建整个 3D 场景：地面、墙壁、箱子、灯光、雾气 |
| 口头禅 | "没有我，你们连一面墙都看不到。" |

#### 老建的工作成果

老建在 `_build()` 中构建了整个世界，工作分三大块：

##### 第一块：灯光和氛围

```javascript
scene.background = new THREE.Color(0x6688aa);     // 天空色
scene.fog = new THREE.Fog(0x6688aa, 25, 55);       // 远处渐隐的雾

AmbientLight(0xffffff, 0.5)    // 环境光：均匀照亮所有东西（无方向）
DirectionalLight(0xffeedd, 1.0) // 方向光：从右上方照来的"太阳"，产生阴影
```

**环境光**像是阴天的天空——从四面八方均匀照来，没有阴影。
**方向光**像是太阳——有明确的方向，物体背光面暗，会产生阴影。

**雾（Fog）** 的作用是让远处的物体逐渐融入背景色，产生"空气透视"效果，同时隐藏地图的边缘。参数 `(颜色, 起始距离25, 结束距离55)` 表示：25 米内完全清晰，55 米外完全看不见。

##### 第二块：程序化纹理

老建不依赖任何图片文件。他用代码生成纹理：

```javascript
function makeTex(base, accent, tileSize = 64) {
  1. 创建 64×64 的 Canvas
  2. 填充底色
  3. 添加随机噪点（200 个半透明小方块）
  4. 画边框线
  5. 转换成 Three.js 纹理
}
```

这就像用代码"画"了一张墙纸。噪点让纹理看起来有粗糙感，避免了大面积纯色的"塑料感"。

##### 第三块：地图布局

地图定义为两个数组：

**墙壁定义**（`WALLS` 数组）：每面墙 = `[中心X, 中心Z, 宽度X, 宽度Z]`

```
外围4面墙（形成40×40的围墙）
中央建筑（4段墙，每段中间留门）
西北小房间（4面墙围成）
东南小房间（4面墙围成）
走廊墙壁
侧面障碍
```

**箱子定义**（`CRATE_DEFS` 数组）：`[x, z, 尺寸, 堆叠层数]`

散布在地图各处提供掩体。有些是单层，有些堆两层（`stack: 2`）。

##### 碰撞体的双重表示

每个墙壁和箱子在创建 Three.js 网格的同时，还会生成两种碰撞体数据：

| 碰撞体类型 | 格式 | 用途 |
|---|---|---|
| `colliders2D` | `{minX, minZ, maxX, maxZ}` | 玩家移动碰撞（俯视平面） |
| `colliders3D` | `{minX, minY, minZ, maxX, maxY, maxZ}` | 射线检测（射击、视线） |

为什么分两种？因为移动碰撞只需要 XZ 平面的投影（不关心高度），而射线检测需要完整的 3D 信息（子弹可能从上方飞过矮箱子）。

##### 敌人出生点

```javascript
this.enemySpawns = [
  { x: -16, z: -12 }, { x: 16, z: 12 },
  { x: -12, z:  10 }, { x: 12, z: -10 },
  ...
];
```

8 个固定出生点分布在地图各处。敌人被击杀后会在自己的出生点附近随机重生。

---

### 4.7 飞行员管理部（player.js）—— 第一人称控制器

#### 员工档案

| 属性 | 内容 |
|---|---|
| 姓名 | 小飞（player.js） |
| 职位 | 飞行员管理员 |
| 职责 | 控制 FPS 相机的旋转、移动、跳跃、受伤 |
| 口头禅 | "你的眼睛就是我的相机。" |

#### Player 的属性

| 属性 | 类型 | 含义 |
|---|---|---|
| `camera` | THREE.PerspectiveCamera | 就是"你的眼睛" |
| `yaw` | 弧度 | 水平旋转角度（左右转头） |
| `pitch` | 弧度 | 垂直旋转角度（上下看） |
| `x, y, z` | 数字 | 位置（y 是脚底高度，0=地面） |
| `vy` | 数字 | 垂直速度（用于跳跃和重力） |
| `onGround` | 布尔 | 是否在地面上 |
| `hp` | 数字 | 当前血量 |
| `alive` | 布尔 | 是否存活 |

#### 📋 SOP 6：`update(dt, inputState, mouse, colliders)` —— 每帧更新

**第一步：鼠标看向**

```javascript
this.yaw   -= mouse.dx * MOUSE_SENSITIVITY;   // 水平转向
this.pitch -= mouse.dy * MOUSE_SENSITIVITY;    // 垂直看向
this.pitch = clamp(this.pitch, -89°, +89°);   // 不能翻转过头
```

`yaw`（偏航角）控制左右转头，`pitch`（俯仰角）控制上下看。

**为什么 pitch 要限制在 ±89°？** 如果允许 pitch 达到 ±90°，相机会翻转（"万向节锁"问题），画面上下颠倒。CS 也有同样的限制。

**第二步：WASD 移动**

```javascript
const sinY = Math.sin(this.yaw);
const cosY = Math.cos(this.yaw);

if (前进) { moveX -= sinY; moveZ -= cosY; }
if (后退) { moveX += sinY; moveZ += cosY; }
if (左移) { moveX -= cosY; moveZ += sinY; }
if (右移) { moveX += cosY; moveZ -= sinY; }
```

这里的关键是：**移动方向取决于你面朝哪**。按 W 不是"向北走"，而是"向你面朝的方向走"。

`sin(yaw)` 和 `cos(yaw)` 把"面朝角度"转换成了 X 和 Z 方向的分量：

```
面朝北（yaw=0）：sin(0)=0, cos(0)=1 → 前进 = Z-1（向北）
面朝东（yaw=90°）：sin(90°)=1, cos(90°)=0 → 前进 = X-1（向东）
面朝任意角度：sin/cos 自动计算正确的 XZ 分量
```

**斜向移动归一化：** 如果同时按 W 和 D（前进+右移），速度向量的长度是 √2 ≈ 1.41 倍。不处理的话斜走比直走快 41%——这在 CS 里是个经典 bug。所以代码中做了归一化：

```javascript
const len = Math.sqrt(moveX² + moveZ²);
if (len > 0) { moveX /= len; moveZ /= len; }  // 归一化到单位长度
moveX *= speed * dtSec;  // 再乘以速度
moveZ *= speed * dtSec;
```

**第三步：碰撞解算**

```javascript
const resolved = moveAndSlide(this.x, this.z, this.x + moveX, this.z + moveZ, PLAYER_RADIUS, colliders);
this.x = resolved.x;
this.z = resolved.z;
```

交给安全监察部处理——尝试移到新位置，如果碰墙就滑墙。

**第四步：跳跃和重力**

```javascript
if (按了跳跃 && 在地面上) {
  vy = JUMP_FORCE;     // 给一个向上的初速度
  onGround = false;
}
vy -= GRAVITY * dtSec; // 重力不断减速（向下拉）
y += vy * dtSec;       // 应用垂直速度
if (y <= 0) {          // 落到地面
  y = 0;
  vy = 0;
  onGround = true;
}
```

这是最基础的**抛物线运动**模拟：
- 起跳时 `vy = 8`（向上）
- 每帧 `vy -= 22 * dt`（重力减速）
- 到达最高点时 `vy = 0`
- 然后 `vy` 变负（开始下落）
- 落回 `y = 0`（地面）

**第五步：同步相机**

```javascript
this.camera.position.set(this.x, this.y + PLAYER_HEIGHT, this.z);
this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
```

把相机放到玩家头部位置（脚底 y + 身高 1.7），设置旋转角度。

`'YXZ'` 是**欧拉角的旋转顺序**：先绕 Y 轴旋转（水平转头），再绕 X 轴（上下看）。顺序不同会导致完全不同的结果——FPS 游戏必须用 YXZ。

#### 📋 SOP 7：`getDirection()` —— 获取视线方向

```javascript
getDirection() {
  const dir = new THREE.Vector3(0, 0, -1);  // 默认"前方"
  dir.applyEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));
  return dir;  // 归一化的方向向量
}
```

从"正前方 (0,0,-1)"开始，应用当前的旋转角度，得到玩家实际面朝的方向。这个方向被用于射击时的射线起始方向。

---

### 4.8 军火部（weapon.js）—— 枪械系统

#### 员工档案

| 属性 | 内容 |
|---|---|
| 姓名 | 小枪（weapon.js） |
| 职位 | 军火总管 |
| 职责 | 管理枪的 3D 模型、弹药、射击冷却、后坐力、枪口闪光 |

#### 枪的 3D 模型

小枪用 5 个 `BoxGeometry` 拼成了一把简易步枪：

```
                    ┌───┐ ← sight（准星）
     ┌──────────────┤   ├──┐
     │   barrel     │body│  │ stock
     │  （枪管）    │本体│  │（枪托）
     └──────────────┤   ├──┘
                    └─┬─┘
                      │ magazine（弹匣）
                      └─┘
```

所有部件添加到一个 `THREE.Group` 中，Group 再添加为 Camera 的子对象：

```javascript
this.camera.add(this.group);
```

这意味着枪会**跟随相机移动和旋转**——你转头，枪跟着转。位置设为 `(0.22, -0.18, -0.35)`——稍微偏右、偏下、偏前，模拟"举枪"姿势。

#### 📋 SOP 8：`update(dt, wantFire, wantReload)` —— 每帧更新

```
1. 如果正在换弹：
   reloadTimer -= dt
   计时结束 → 填弹：ammo += min(需要的量, 库存量)，结束换弹

2. 如果玩家按了 R 且需要换弹 → 开始换弹

3. 射击冷却倒计时：fireTimer -= dt

4. 后坐力恢复：
   recoilOffset 逐帧减小 → 枪口慢慢回到原位
   group.rotation.x = -recoilOffset （枪上翘的角度）

5. 枪口闪光衰减：
   flashTimer 倒计时结束 → 关闭点光源，隐藏闪光精灵

6. 如果弹匣空了且玩家在按射击 → 自动开始换弹
```

#### 📋 SOP 9：`tryFire()` —— 尝试开枪

```
如果 正在换弹 或 冷却中 或 没弹了 → 返回 false

ammo--                              // 消耗 1 颗弹药
fireTimer = FIRE_RATE               // 重置射击冷却
recoilOffset = RECOIL_AMOUNT        // 枪口上翘（后坐力）
flashLight.intensity = 3            // 打开枪口闪光灯
flashSprite.opacity = 0.9           // 显示闪光精灵
flashTimer = 50                     // 50ms 后关闭闪光

返回 true
```

**后坐力的视觉实现：** 开枪瞬间，枪的 `rotation.x` 被设为 `-0.035`（上翘 2°），然后每帧以 `RECOIL_RECOVERY` 的速度恢复到 0。看起来就是"枪往上弹了一下然后回来"。

**枪口闪光：** 两个叠加效果——
- `PointLight`：一个点光源，开枪时亮 50ms，照亮枪口附近的几何体
- `Sprite`：一个始终面向相机的发光片，作为闪光本身的视觉

---

### 4.9 敌情司令部（enemy.js）—— 敌人 AI 与管理

#### 员工档案

| 属性 | 内容 |
|---|---|
| 姓名 | 老敌（enemy.js） |
| 职位 | 敌情司令官 |
| 职责 | 管理 8 个敌人的 AI 行为、3D 模型、血条、死亡和重生 |
| 口头禅 | "让敌人活起来，是我最难的工作。" |

这是整个项目中**最复杂的单个文件**——因为 AI 逻辑天然复杂。

#### 敌人的 3D 模型

每个敌人由 4 个 Box 组成一个简易人形：

```
      ┌───┐
      │头 │ headMesh（肤色 0xddaa88）
      └─┬─┘
    ┌───┴───┐
    │  身体 │ bodyMesh（棕色 0x994422）
    └───┬───┘
     ┌──┴──┐
     │左│右│ legs（深蓝 0x333355）
     │腿│腿│
     └──┴──┘
```

头部和身体有独立的 `mesh` 引用，用于射击时区分**爆头**和**身体命中**。每个 mesh 都标记了 `userData.isEnemy = true`，方便世界网格缓存时排除它们。

#### 血条

每个敌人头顶有一个浮动血条——两个薄片 `PlaneGeometry`：

- 灰色底（`hpBarBg`）：始终满宽 0.8 单位
- 绿色条（`hpBar`）：通过 `scale.x = hp / ENEMY_HP` 缩放

每帧通过 `lookAt(camera.position)` 让血条始终面向玩家（**Billboard 效果**）。

#### AI 状态机

```
   ┌──────────┐
   │  patrol   │ ←── 初始状态
   │  巡逻中   │
   └────┬──────┘
        │ 看到玩家 (canSee && distance < 35)
        ▼
   ┌──────────┐
   │  attack   │
   │  攻击中   │ ←→ 面向玩家、移动靠近、定时射击
   └────┬──────┘
        │ 3 秒看不到玩家
        ▼
   ┌──────────┐
   │  patrol   │ ←── 重新巡逻
   └──────────┘

   任何状态下被打死 → dead → respawnTimer 倒计时 → 重生回 patrol
```

#### 📋 SOP 10：`update(dt, playerPos, worldBoxes3D, colliders2D)` —— 每帧 AI 逻辑

**巡逻模式（patrol）：**

```
1. 有一个随机巡逻目标点（spawn 附近 3~7 米内的随机位置）
2. 向目标点缓慢移动（速度 = ENEMY_SPEED × 0.5）
3. 到达目标点（距离 < 0.5）→ 重新随机一个目标点
4. 每帧检查是否能看到玩家
```

**攻击模式（attack）：**

```
1. 转向玩家：
   angle = atan2(playerX - enemyX, playerZ - enemyZ)
   group.rotation.y = angle

2. 如果距离 > 8 米 → 向玩家移动（靠近但不贴脸）

3. 射击：
   fireTimer 倒计时到 0 → 开枪
   命中概率 = max(0.3, 1 - distance / SIGHT_RANGE)
   （近距离接近 100% 命中，远距离最低 30%）

4. 射击间隔随机波动：
   fireTimer = ENEMY_FIRE_RATE × (0.8 + random × 0.4)
   （800~1080ms 之间随机，防止所有敌人节奏同步）
```

**命中概率衰减**模拟了"距离越远越不准"的真实感。如果敌人永远 100% 命中，玩家在任何距离都被打，太不公平。

#### 📋 SOP 11：`_canSeePlayer(playerPos, worldBoxes3D)` —— 视线检测

```
1. 从敌人眼睛（y = 1.6）向玩家发射射线
2. 调用 physics.raycastWorld() 检查是否有墙壁在中间
3. 如果射线穿过墙壁才到达玩家 → 看不到
4. 如果射线直达玩家 → 看到了
```

这就是为什么地图上的墙壁不只是视觉装饰——它们真的能**挡住敌人的视线**。你可以躲在墙后面让敌人"丢失"你。

#### 📋 SOP 12：`takeDamage(amount)` / `_die()` / `_respawn()`

```
takeDamage(amount):
  hp -= amount
  闪白效果（bodyMesh.material.emissive = 白色，60ms 后恢复）
  如果 hp <= 0 → _die()

_die():
  alive = false
  隐藏模型（group.visible = false）
  启动重生计时器（4 秒）

_respawn():
  alive = true
  hp = 满血
  位置 = spawn 点附近随机偏移
  显示模型
  回到巡逻状态
```

**"闪白"效果**是 FPS 游戏中的经典受击反馈——通过设置材质的 `emissive`（自发光）为白色，让整个模型瞬间亮一下。60ms 后恢复。玩家一眼就能看出"打中了"。

#### EnemyManager —— 管理者

`EnemyManager` 是 8 个 `Enemy` 实例的总管。它提供：

| 方法 | 用途 |
|---|---|
| `update(dt, ...)` | 遍历所有敌人调用各自的 update，汇总对玩家的总伤害 |
| `buildTargetMap()` | 返回 `Map<meshId, {enemy, headshot}>`，供射击判定用 |
| `getTargetMeshes()` | 返回所有活着的敌人的 body + head meshes |
| `billboardBars(camera)` | 让所有血条面向相机 |

---

### 4.10 烟火特效部（effects.js）—— 粒子池系统

#### 员工档案

| 属性 | 内容 |
|---|---|
| 姓名 | 小炸（effects.js） |
| 职位 | 首席特效师 |
| 职责 | 管理 200 个粒子对象的池，提供弹孔、血液、爆炸效果 |
| 口头禅 | "没有特效的枪战像在扔石头。" |

#### 粒子池（Object Pool）—— 性能核心

射击游戏中，粒子频繁产生和消亡。如果每次都 `new Sprite()` 再 `scene.remove()`，会产生大量垃圾对象，触发 GC（垃圾回收），导致帧率不稳。

**粒子池**的思路：

```
游戏开始时：预创建 200 个 Sprite，全部 visible = false

需要新粒子时：
  从池中找一个 active === false 的 Sprite
  设置位置、速度、颜色、大小、寿命
  active = true, visible = true

粒子"死亡"时（寿命归零）：
  active = false, visible = false
  （回到池中等待下次使用，不销毁）
```

**结果：整个游戏运行过程中零内存分配（粒子部分）。** 这是游戏开发中最常用的优化技术之一。

#### 每个粒子的属性

```javascript
{
  sprite,     // THREE.Sprite 实例（预创建）
  vx, vy, vz, // 速度
  life,        // 剩余寿命（毫秒）
  maxLife,     // 初始寿命（用于计算透明度）
  active,      // 是否在使用中
}
```

#### 📋 SOP 13：粒子的每帧更新

```
对于池中每个 active 粒子：
  life -= dt
  如果 life <= 0 → 标记死亡，隐藏

  位置 += 速度 × dt
  vy -= 4 × dt         // 模拟重力（粒子会做抛物线运动）
  opacity = life / maxLife   // 越接近死亡越透明
  scale *= 0.98              // 逐渐缩小
```

#### 三种特效

| 效果 | 触发时机 | 粒子数 | 颜色 | 特点 |
|---|---|---|---|---|
| `spawnWallHit` | 子弹打中墙壁 | 5 | 金黄 | 火花溅射 + 弹孔贴花 |
| `spawnBlood` | 子弹打中敌人 | 8 | 红色 | 血液飞溅 |
| `spawnExplosion` | 敌人被击杀 | 20 | 红橙黄混合 | 向球面各方向飞散的大爆炸 |

**弹孔贴花（Decal）** 是一个特殊效果——一个 `0.08×0.08` 的小黑色平面，放在弹着点位置。最多保留 50 个弹孔，超出后移除最旧的。这让墙壁上留下"弹痕"。

**爆炸的球面分布：**

```javascript
const theta = Math.random() * Math.PI * 2;     // 水平角度（0~360°）
const phi = Math.random() * Math.PI;            // 垂直角度（0~180°）
vx = Math.sin(phi) * Math.cos(theta) * speed;
vy = Math.cos(phi) * speed;
vz = Math.sin(phi) * Math.sin(theta) * speed;
```

这是**球坐标到直角坐标的转换**——把随机的角度对 (θ, φ) 转成 (x, y, z) 速度。效果是粒子均匀向各个方向飞散。

---

### 4.11 核心业务部（game.js）—— 游戏主循环

#### 员工档案

| 属性 | 内容 |
|---|---|
| 姓名 | Game 先生（game.js） |
| 职位 | 核心业务经理 |
| 职责 | 创建 Three.js 渲染器、管理游戏状态、每帧协调所有部门、更新 HUD |
| 口头禅 | "更新！碰撞！渲染！下一帧！" |

这是全公司的**中枢神经**。

#### Game 先生的构造准备

```javascript
constructor(canvas):
  1. 创建 WebGLRenderer（抗锯齿、阴影、色彩空间）
  2. 创建 Scene 和 PerspectiveCamera
  3. 创建所有子系统：
     input → world → player → weapon → enemies → effects
  4. 缓存 DOM 元素引用（hpBar, ammo, killFeed 等）
  5. 监听 resize 事件
  6. 监听 document click → start()
```

**关键细节：`setPixelRatio(Math.min(devicePixelRatio, 2))`**

高 DPI 屏幕（如 4K 显示器）的 `devicePixelRatio` 可能是 2 或 3。如果不限制，Three.js 会渲染 4 倍或 9 倍的像素量，GPU 负担暴增。限制为 2 在视觉和性能之间取得平衡。

#### 📋 SOP 14：`start()` —— 开始/重新开始游戏

```
1. 请求 Pointer Lock（锁定鼠标）
2. 重置玩家（位置、血量、方向）
3. 重置武器（弹药满、无后坐力）
4. 击杀数归零
5. 隐藏开始/结束画面，显示 HUD
6. 销毁旧敌人，创建新的 EnemyManager
7. 缓存世界网格（遍历场景，收集所有非敌人的 Mesh）
8. 记录时间戳，启动 requestAnimationFrame 循环
```

**第 7 步很重要：** 射击时需要对场景中的网格做 Raycast。如果每帧都遍历整个场景树来收集网格，太浪费。所以在 `start()` 时缓存一次，之后直接用。

#### 📋 SOP 15：`_loop(now)` —— 主循环（每帧执行）

```
function _loop(now):
  dt = min(now - lastTime, 50)    // 时间增量，上限 50ms
  lastTime = now

  _update(dt)       // 更新所有逻辑
  _render()          // 渲染画面
  _updateHUD()       // 刷新界面元素

  requestAnimationFrame(_loop)    // 预约下一帧
```

**`dt` 上限为什么是 50ms？** 如果玩家切出标签页再切回来，`dt` 可能突然变成好几秒。不限制的话，所有物体会"瞬移"——子弹飞出银河系，敌人穿过地图。50ms（20fps）是可接受的最低帧率。

#### 📋 SOP 16：`_update(dt)` —— 十步更新流程

```
① 读取输入状态（getState + consumeMouse）
② 更新玩家（移动、跳跃、碰撞）
③ 更新武器（冷却、换弹、后坐力恢复）
④ 如果玩家在射击 → _processShot()
⑤ 更新所有敌人（AI、移动、射击）→ 汇总对玩家的伤害
⑥ 如果玩家受伤 → 扣血、闪屏、检查死亡
⑦ 更新粒子特效（移动、衰减、清理）
```

#### 📋 SOP 17：`_processShot()` —— 射击判定（核心中的核心！）

这是整个 FPS 最精华的 20 行代码：

```javascript
_processShot():
  1. 获取玩家位置和视线方向
  2. 创建 Raycaster（射线发射器）
  3. 合并 [敌人meshes + 世界meshes] 为一个目标数组
  4. ray.intersectObjects(allMeshes) → 获取最近的命中
  5. 查询命中的 mesh 是否属于某个敌人（通过 enemyMap）
  6. 如果是敌人：
     - 计算伤害（爆头 × 2.5）
     - 扣血
     - 生成血液粒子
     - 显示命中标记
     - 如果击杀：加分、爆炸粒子、击杀信息
  7. 如果是墙壁：
     - 在命中点生成火花 + 弹孔
```

**为什么用一次 Raycast 同时检测敌人和墙壁？** 因为需要正确处理"穿墙"问题。如果分开检测——先查敌人、再查墙壁——你可能打中了一个站在墙后面的敌人（射线穿过墙壁到达敌人）。合并后，`intersectObjects` 自动返回**最近的**命中，如果墙壁比敌人近，就是打中了墙。

**`enemyMap` 是什么？** 一个 `Map<meshId, {enemy, headshot}>`。因为 Raycast 返回的是被击中的 `Mesh` 对象，我们需要知道"这个 mesh 属于哪个敌人"。Map 以 mesh 的 id 为 key，快速查找。如果 key 存在就是打中敌人了；如果不存在就是打中墙壁。

---

### 4.12 总经理办公室（main.js）—— 一行代码的入口

```javascript
import { Game } from './game.js';
const canvas = document.getElementById('game-canvas');
const game = new Game(canvas);
game._resize();
game.renderer.render(game.scene, game.camera);
```

这是全公司最"清闲"的部门——只做两件事：
1. 创建 Game 实例（这会触发所有子系统的初始化）
2. 渲染一帧静态画面（在开始画面背后显示 3D 世界的预览）

所有复杂逻辑都封装在 `Game` 类内部。这就是**封装**的力量——外部只需要一行 `new Game(canvas)` 就启动了整个游戏。

---

## 5. 一局完整的工作流程

### 🕘 开门（页面加载）

```
1.  浏览器加载 index.html
2.  解析 importmap，知道 "three" 对应哪个 CDN URL
3.  加载 main.js，触发 import 链：
    main → game → player, weapon, world, enemy, effects, input
    各模块又 import → constants, physics, three
4.  Game 构造函数执行：
    a. 创建 WebGLRenderer（初始化 WebGL 上下文）
    b. 创建 Scene + Camera
    c. World 构建 3D 场景（~30 个墙壁 + ~13 个箱子 + 灯光）
    d. 创建 Player（相机定位到出生点）
    e. 创建 Weapon（枪模型附加到相机）
    f. 创建 8 个 Enemy（各自在出生点生成人形模型）
    g. 创建 EffectsManager（预创建 200 个粒子 Sprite）
    h. 缓存所有 DOM 元素引用
    i. 注册 document.click 监听
5.  main.js 渲染一帧静态画面
6.  玩家看到：标题画面 + 背景中的 3D 世界
```

### 🕐 开始游戏

```
7.  玩家点击屏幕
8.  document.click 触发 → game.start()
9.  canvas.requestPointerLock() → 鼠标消失，被锁定
10. player.reset() → 相机回到出生点 (0, 1.7, 15)，面朝北
11. weapon.reset() → 弹匣满 30/90
12. 销毁旧敌人，创建新的 8 个敌人
13. 遍历场景缓存世界网格（~50 个 Mesh）
14. 隐藏标题画面，显示 HUD
15. lastTime = now, requestAnimationFrame(loop)
```

### 🕐 正常战斗帧（每秒 60 次）

```
--- 第 N 帧（约 16ms 后）---

16. dt = 16ms
17. [输入] 读取：W 按住，鼠标向右移了 12px
18. [玩家] yaw 增加 12 × 0.002 = 0.024 弧度（约 1.4°）
    向前移动 6 × 0.016 = 0.096 单位
    碰撞检查 → 没碰墙 → 位置更新
    相机同步

19. [武器] fireTimer 倒计时，后坐力恢复 0.1

20. [敌人 #3] 正在巡逻，走向目标点
    每帧检测视线 → 距离 20 米，raycast 未碰墙 → 看到玩家！
    状态切换 patrol → attack
    转向玩家
    fireTimer 倒计时

21. [敌人 #5] 处于 attack 状态
    fireTimer 到 0 → 开枪
    命中概率 = 1 - 15/35 = 0.57 → random = 0.3 < 0.57 → 命中！
    返回 damage = 8

22. [玩家受伤] hp: 100 → 92
    显示红色闪屏
    未死亡，继续

23. [粒子] 上一帧的 5 个火花粒子继续飞散、变小、变透明
    2 个寿命到了 → active = false

24. [渲染]
    敌人血条 lookAt(camera)
    renderer.render(scene, camera)
    → GPU 计算所有几何体的透视投影、光照、阴影
    → 输出到 canvas

25. [HUD]
    血量条宽度 = 92%
    弹药 = 30/90
    击杀数 = 0

26. requestAnimationFrame → 下一帧
```

### 🕐 玩家开枪命中敌人

```
--- 某帧中 ---

27. 输入：鼠标左键按住 && fireTimer <= 0 && ammo > 0
28. weapon.tryFire() → true
    ammo: 30 → 29
    后坐力：枪上翘 0.035 弧度
    枪口闪光：点光源亮度 = 3，50ms 后关闭

29. _processShot():
    射线起点 = 玩家眼睛 (0, 1.7, 14.9)
    射线方向 = 相机朝向
    Raycast 检测 [16个敌人mesh + ~50个世界mesh]
    最近命中 = 敌人 #3 的 headMesh，距离 18.5 米

30. enemyMap 查询：headMesh → { enemy: #3, headshot: true }
    伤害 = 28 × 2.5 = 70

31. enemy#3.takeDamage(70):
    hp: 100 → 30
    身体闪白 60ms
    未死亡

32. effects.spawnBlood(命中点) → 8 个红色粒子飞溅
33. 显示命中标记 × 150ms
34. HUD 更新弹药：29/90
```

### 🕐 击杀敌人

```
35. 下一次命中敌人 #3（身体，伤害 28）
    hp: 30 → 2 → 还没死
36. 再下一次命中（身体，伤害 28）
    hp: 2 → -26 → 死了！

37. enemy#3._die():
    alive = false
    模型隐藏
    respawnTimer = 4000ms

38. kills: 0 → 1
39. effects.spawnExplosion(敌人位置) → 20 个红橙黄粒子四散
40. killFeed 添加 "Enemy eliminated" → 3 秒后自动淡出
41. HUD 更新：KILLS: 1

--- 4 秒后 ---
42. enemy#3._respawn():
    hp = 100, 位置 = spawn 点附近
    模型显示, 状态 = patrol
```

### 🕔 打烊（游戏结束）

```
43. 敌人多次命中玩家，hp 逐渐降低
44. hp: 8 → 0 → player.alive = false
45. game._gameOver():
    state = 'over'
    隐藏 HUD
    显示 "GAME OVER" + 最终击杀数
    退出 Pointer Lock（鼠标解锁）
46. gameLoop 停止（state !== 'playing'）

--- 玩家点击"重新开始" ---
47. document.click → state === 'over' → start()
48. 回到第 9 步
```

---

## 6. 核心难点深度拆解

### 难点 A：Pointer Lock 的用户交互限制

**问题：** `requestPointerLock()` 必须在用户交互（click/keydown）的同步回调中调用，否则浏览器拒绝。

**我们的方案：** 用 `document.addEventListener('click', ...)` 监听全局点击。为什么不是 `canvas.addEventListener`？因为开始画面（`#start-screen`，z-index: 20）覆盖在 canvas 上方，canvas 的 click 事件永远收不到。

**教训：** UI 层级会影响事件传播。如果你的点击"没反应"，第一个检查的就是"是不是有元素挡在上面"。

### 难点 B：3D 中"面朝哪走"的数学

**问题：** 按 W 应该"向前走"，但 3D 中"前"取决于你面朝的方向。

**解法：** 用 `sin(yaw)` 和 `cos(yaw)` 把"面朝角度"分解成 X 和 Z 方向的分量。

```
面朝方向 = yaw 角度
前进 = (-sin(yaw), -cos(yaw))   // 前方向量
右移 = (cos(yaw), -sin(yaw))    // 右方向量（前方向量旋转 90°）
```

这是 3D 游戏中最基础的**方向向量**运算。理解了这一点，就理解了 FPS 移动的核心。

### 难点 C：Hitscan 射击需要正确处理墙壁遮挡

**问题：** 如果只对敌人做 Raycast，可能"穿墙"打到墙后面的敌人。

**解法：** 合并敌人 meshes 和世界 meshes 为一个数组，做一次 Raycast。`intersectObjects` 自动按距离排序，返回最近的命中——如果墙壁更近，就是打中墙。

```
射线 → 敌人在 15 米处，墙壁在 10 米处
intersectObjects 返回 [墙壁@10m, 敌人@15m]
取第一个（最近）= 墙壁 → 打中墙，不是敌人
```

### 难点 D：粒子池的"借用"策略

**问题：** 如果池中所有 200 个粒子都在使用中，新效果怎么办？

**当前方案：** 直接跳过，不生成新粒子。在实际游戏中极少发生——因为粒子寿命只有 200~600ms，周转很快。

**更好的方案（进阶）：** 强制回收最老的粒子。但新手阶段不需要。

### 难点 E：敌人射击的"概率命中"而非"射线命中"

**问题：** 让敌人也做 Raycast 来射击玩家，计算量大且效果不好（因为敌人不是人类，Raycast 永远精准）。

**我们的简化方案：** 敌人射击不做真正的 Raycast，而是用**概率判定**：

```
命中概率 = max(0.3, 1 - distance / 35)
如果 random() < 命中概率 → 命中，扣 8 血
```

优点：
- 计算量几乎为零
- 可以精确控制难度（调概率公式）
- 距离感自然（远处更难打中你）

这是很多经典 FPS（包括早期 CS 的 BOT AI）使用的方法。

### 难点 F：Three.js 场景遍历的性能陷阱

**问题：** `scene.traverse()` 遍历场景树中所有对象，包括灯光、Group、Camera 等——在每帧射击判定中使用会很慢。

**解法：** 在 `start()` 时缓存一次世界网格列表（`this.worldMeshes`），之后直接引用。只有敌人 meshes 需要每帧更新（因为有的敌人死了/重生了）。

---

## 7. 四家公司横向对比

| 维度 | 贪吃蛇 | 三消 | 3D FPS |
|---|---|---|---|
| 文件数 | 6 | 9 | **12** |
| 渲染技术 | Canvas 2D | Canvas 2D | **WebGL (Three.js)** |
| 空间维度 | 2D | 2D | **3D** |
| 坐标系 | (x, y) 整数格子 | (row, col) 整数格子 | **(x, y, z) 浮点 + 欧拉角** |
| 数学需求 | 无 | 无 | **sin/cos/atan2、向量归一化、球坐标** |
| 外部依赖 | 无 | 无 | **Three.js (~600KB)** |
| 碰撞检测 | 点 vs 点 | 无 | **圆柱 vs AABB + 射线 vs AABB** |
| AI | 无 | 无 | **状态机 + 视线 Raycast** |
| 物理 | 无 | 无 | **重力 + 跳跃 + 碰撞滑墙** |
| 输入方式 | 离散按键 | 离散点击 | **持续按键 + 鼠标增量 + Pointer Lock** |
| 灯光/阴影 | 无 | 无 | **环境光 + 方向光 + 点光源 + 阴影贴图** |
| 纹理 | 无 | 无 | **程序化 Canvas 纹理** |
| 特效 | 无 | 插值动画 | **粒子池 + 弹孔贴花 + 闪光** |
| 浏览器 API | Canvas 2D | Canvas 2D | **WebGL + Pointer Lock + importmap** |
| 新核心概念 | 模块化 | 状态机、异步 | **3D 渲染、向量数学、射线追踪、对象池** |

---

## 8. 建议的学习路径

如果你想深入理解这个项目，建议按以下顺序阅读代码：

```
1. constants.js     ← 了解所有"旋钮"在哪
2. input.js          ← 最简单的模块，理解持续输入
3. physics.js        ← 理解 AABB 碰撞和射线检测
4. player.js         ← 理解 FPS 相机控制
5. weapon.js         ← 理解射击机制
6. world.js          ← 理解 Three.js 场景构建
7. effects.js        ← 理解粒子池
8. enemy.js          ← 理解 AI 行为（最复杂）
9. game.js           ← 理解主循环如何串联一切
10. main.js          ← 入口
```

如果你想**动手修改**来加深理解：

| 修改 | 难度 | 学到什么 |
|---|---|---|
| 改 `PLAYER_SPEED` 和 `GRAVITY` | 简单 | 参数调校的手感 |
| 改枪的颜色和形状 | 简单 | Three.js Material 和 Geometry |
| 加一种新敌人类型（更快、更小） | 中等 | 继承和多态 |
| 让敌人发射可见子弹（projectile） | 中等 | 实体生命周期管理 |
| 添加第二把武器（按 1/2 切换） | 中等 | 状态管理 |
| 添加音效 | 中等 | Web Audio API |
| 做一个小地图（minimap） | 中等 | 2D Canvas 叠加 |
| 让墙壁可以被子弹穿透（不同材质） | 中高 | 射线检测的进阶 |
| 网络多人对战 | 高 | WebSocket + 状态同步 |

---

## 9. 术语对照表

| 术语 | 公司比喻 | 通俗解释 |
|---|---|---|
| `WebGL` | 3D 渲染的硬件工厂 | 浏览器中调用 GPU 的底层 API |
| `Three.js` | 工厂的自动化控制系统 | 封装 WebGL 的高层 3D 库 |
| `Scene（场景）` | 3D 世界本身 | 所有物体、灯光的容器 |
| `Camera（相机）` | 你的眼睛 | 决定从什么位置、什么角度看世界 |
| `Renderer（渲染器）` | 画匠 | 将场景通过相机"画"到画布上 |
| `Mesh（网格）` | 一个实体 | 几何形状 + 材质 = 可见物体 |
| `Geometry（几何体）` | 形状（骨架） | 定义物体的三角形顶点 |
| `Material（材质）` | 皮肤（外观） | 颜色、纹理、光泽、透明度 |
| `Pointer Lock` | 无限转头的虚拟空间 | 锁定鼠标光标，只返回移动增量 |
| `Import Map` | 公司通讯录 | 告诉浏览器 `import 'xxx'` 对应哪个 URL |
| `Yaw / Pitch` | 左右转头 / 上下看 | FPS 相机的两个旋转角度 |
| `Euler Angle（欧拉角）` | 三个角度描述旋转 | (pitch, yaw, roll) 描述物体的朝向 |
| `Raycaster（射线发射器）` | 激光测距仪 | 从一点发出射线，检测碰到什么 |
| `Hitscan（命中扫描）` | 瞬间到达的子弹 | 射击即判定，无子弹飞行过程 |
| `AABB` | 轴对齐包围盒 | 用 6 个数（minXYZ, maxXYZ）描述的碰撞箱 |
| `Object Pool（对象池）` | 预招好的临时工 | 预创建对象复用，避免频繁 new/delete |
| `Billboard（公告板效果）` | 始终面向你的平面 | 血条等 2D 元素始终面向相机 |
| `Emissive（自发光）` | 自己会发光的材质 | 不受灯光影响的颜色，用于闪白效果 |
| `Shadow Map（阴影贴图）` | 灯光的"照片" | 从灯光视角渲染深度图，判断哪里有阴影 |
| `Fog（雾）` | 远处的空气朦胧 | 远处物体融入背景色，增加纵深感 |
| `dt (delta time)` | 心跳间隔 | 帧间时间差，保证运动速度和帧率无关 |
| `devicePixelRatio` | 屏幕精细度倍率 | 高 DPI 屏幕 > 1，限制可防性能问题 |
| `normalize（归一化）` | 只保留方向 | 向量除以自身长度，变为单位向量 |
| `clamp（夹紧）` | 限制范围 | 确保值在 min~max 之间 |

---

> **后记：从贪吃蛇到 3D FPS，你走了多远？**
>
> 四个项目，四次飞跃：
>
> | 项目 | 核心收获 |
> |---|---|
> | 贪吃蛇 | 模块化、游戏循环的概念 |
> | 三消 | 状态机、异步编程、数据与表现分离 |
> | 2D 射击（文档） | 实时帧循环、多实体管理、碰撞检测 |
> | **3D FPS** | **3D 渲染管线、向量数学、射线追踪、AI 行为、性能优化** |
>
> 你现在理解了一个 3D 射击游戏从"像素到画面"的完整路径：
> - 玩家按键 → 输入管理器记录
> - 每帧读取输入 → 更新相机位置和角度
> - 相机位置 + 世界几何 → Three.js 计算透视投影 → GPU 渲染像素
> - 射线从相机发出 → 穿过 3D 空间 → 和哪个盒子相交 → 判定命中
>
> 这些知识不只适用于游戏——3D 可视化、VR/AR、建筑渲染、科学仿真都用着相同的原理。
>
> 祝你枪法精准！🎯
