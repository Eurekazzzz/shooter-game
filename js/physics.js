/**
 * Lightweight 2D collision (XZ plane) for FPS movement.
 * Colliders are { minX, minZ, maxX, maxZ } axis-aligned boxes.
 */

export function testCircleAABB(cx, cz, radius, box) {
  const closestX = Math.max(box.minX, Math.min(cx, box.maxX));
  const closestZ = Math.max(box.minZ, Math.min(cz, box.maxZ));
  const dx = cx - closestX;
  const dz = cz - closestZ;
  return dx * dx + dz * dz < radius * radius;
}

/** Try to move from (ox,oz) to (nx,nz). Returns resolved {x,z}. */
export function moveAndSlide(ox, oz, nx, nz, radius, colliders) {
  let rx = nx, rz = nz;

  // resolve X first, then Z  (gives wall-sliding for free)
  const canX = !colliders.some(b => testCircleAABB(nx, oz, radius, b));
  const canZ = !colliders.some(b => testCircleAABB(canX ? nx : ox, nz, radius, b));

  if (!canX) rx = ox;
  if (!canZ) rz = oz;
  return { x: rx, z: rz };
}

/** Ray vs AABB (full 3D). Returns distance or null. */
export function rayAABB(origin, dir, box) {
  let tmin = -Infinity, tmax = Infinity;
  const axes = [
    [origin.x, dir.x, box.minX, box.maxX],
    [origin.y, dir.y, box.minY, box.maxY],
    [origin.z, dir.z, box.minZ, box.maxZ],
  ];
  for (const [o, d, mn, mx] of axes) {
    if (Math.abs(d) < 1e-8) {
      if (o < mn || o > mx) return null;
    } else {
      let t1 = (mn - o) / d, t2 = (mx - o) / d;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
  }
  return tmin >= 0 ? tmin : (tmax >= 0 ? tmax : null);
}

/** Cast ray against list of 3D boxes. Returns { dist, point, box } or null. */
export function raycastWorld(origin, dir, boxes3D, maxDist) {
  let best = maxDist;
  let hit = null;
  for (const b of boxes3D) {
    const t = rayAABB(origin, dir, b);
    if (t !== null && t < best) {
      best = t;
      hit = {
        dist: t,
        point: { x: origin.x + dir.x * t, y: origin.y + dir.y * t, z: origin.z + dir.z * t },
        box: b,
      };
    }
  }
  return hit;
}
