export type Circle = { x: number; y: number; r: number };

/** 가운데에서 바깥으로 감겨 나가는 벌집 자리 */
function honeycomb(n: number, w: number, h: number) {
  const out = [{ x: 0, y: 0 }];
  const dirs = [[-0.5, 1], [-1, 0], [-0.5, -1], [0.5, -1], [1, 0], [0.5, 1]];
  for (let ring = 1; out.length < n; ring++) {
    let [x, y] = [ring, 0];
    for (const [dx, dy] of dirs) {
      for (let i = 0; i < ring && out.length < n; i++) {
        out.push({ x: x * w, y: y * h });
        x += dx;
        y += dy;
      }
    }
  }
  return out.slice(0, n);
}

/**
 * 원들을 서로 겹치지 않게 가운데로 모은다. 하나가 커지면 옆 원이 밀려난다.
 * 늘 같은 자리에서 계산을 시작하므로 크기가 같으면 결과도 같다.
 */
export function pack(radii: number[], gap = 8): Circle[] {
  const circles = honeycomb(radii.length, 100, 88).map((p, i) => ({ ...p, r: radii[i] }));
  for (let step = 0; step < 160; step++) {
    // 앞의 60번은 모으면서, 나머지는 겹침만 푼다
    if (step < 60) for (const a of circles) { a.x *= 0.994; a.y *= 0.994; }
    for (let i = 0; i < circles.length; i++) {
      for (let j = i + 1; j < circles.length; j++) {
        const [a, b] = [circles[i], circles[j]];
        const [dx, dy] = [b.x - a.x, b.y - a.y];
        const dist = Math.hypot(dx, dy) || 0.01;
        const push = (a.r + b.r + gap - dist) / 2;
        if (push <= 0) continue;
        a.x -= (dx / dist) * push;
        a.y -= (dy / dist) * push;
        b.x += (dx / dist) * push;
        b.y += (dy / dist) * push;
      }
    }
  }
  return circles;
}
