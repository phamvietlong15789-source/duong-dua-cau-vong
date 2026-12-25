// Hành trình Thung Lũng Khủng Long (bản 2.3): 9 chặng qua 3 vùng, chặng sau dài hơn, nhiều vật cản hơn.
// Mỗi chặng có 3 ngôi sao: về đích (luôn được) + nhiệm vụ 1 + nhiệm vụ 2. Về đích là mở chặng sau (bé không bao giờ bị kẹt).
// Chặng cuối: đua cùng Khủng Long Vua (bạn hiền, chạy cạnh đường, không đuổi bắt) — về trước bạn ấy là chinh phục cả thung lũng.
// Hai bé chơi: bé nào làm được nhiệm vụ cũng tính.

// hill: độ cao đồi của vùng (1 = như các màn đua thường) — càng về sau đồi càng cao, vùng núi lửa dốc nhất (bản 2.5)
export const ZONES = [
  { id: 'fern', name: 'Rừng Dương Xỉ', theme: 'dino', hill: 0.85 },
  { id: 'lake', name: 'Hồ Cổ Dài', theme: 'dinoLake', hill: 1 },
  { id: 'volcano', name: 'Núi Lửa', theme: 'dinoVolcano', hill: 1.25 },
];

// len: dài bao nhiêu mét · diff: độ dày vật cản & tốc độ bạn thú · mud: vũng bùn nhiều hay ít (0–4)
// goal / bonus: { kind: 'stars', n } nhặt đủ n sao · { kind: 'top', n } về trong n bạn đầu · { kind: 'clean', n } va vật cản
// không quá n lần · { kind: 'items', n } nhặt đủ n vật phẩm · { kind: 'king' } về đích trước Khủng Long Vua
export const STAGES = [
  { zone: 0, name: 'Bước Chân Đầu Tiên', len: 450, diff: 'easy', mud: 1, goal: { kind: 'stars', n: 10 }, bonus: { kind: 'top', n: 3 } },
  { zone: 0, name: 'Đường Mòn Dương Xỉ', len: 520, diff: 'easy', mud: 2, goal: { kind: 'top', n: 3 }, bonus: { kind: 'stars', n: 18 } },
  { zone: 0, name: 'Vũng Bùn Nhỏ', len: 580, diff: 'easy', mud: 4, goal: { kind: 'clean', n: 2 }, bonus: { kind: 'top', n: 1 } },
  { zone: 1, name: 'Bờ Hồ Lấp Lánh', len: 640, diff: 'normal', mud: 2, goal: { kind: 'stars', n: 20 }, bonus: { kind: 'top', n: 2 } },
  { zone: 1, name: 'Đàn Cổ Dài', len: 700, diff: 'normal', mud: 2, goal: { kind: 'items', n: 2 }, bonus: { kind: 'top', n: 1 } },
  { zone: 1, name: 'Cầu Đá Rêu', len: 760, diff: 'normal', mud: 3, goal: { kind: 'top', n: 2 }, bonus: { kind: 'clean', n: 1 } },
  { zone: 2, name: 'Chân Núi Lửa', len: 820, diff: 'normal', mud: 3, goal: { kind: 'clean', n: 2 }, bonus: { kind: 'stars', n: 28 } },
  { zone: 2, name: 'Đường Đá Nóng', len: 880, diff: 'normal', mud: 3, goal: { kind: 'top', n: 1 }, bonus: { kind: 'items', n: 3 } },
  { zone: 2, name: 'Khủng Long Vua', len: 950, diff: 'normal', mud: 2, king: true, goal: { kind: 'king' }, bonus: { kind: 'stars', n: 30 } },
];

export const STAGE_ITEMS = ['dino', 'shoe', 'shield', 'dino', 'magnet']; // vật phẩm trên đường hành trình (hay gặp khủng long con)

// Lời nhiệm vụ cho bé (ngắn, một câu)
export function goalText(g) {
  switch (g.kind) {
    case 'stars': return `Nhặt ${g.n} ngôi sao`;
    case 'top': return g.n === 1 ? 'Về nhất' : g.n === 2 ? 'Về nhất hoặc về nhì' : `Về trong ${g.n} bạn đầu tiên`;
    case 'clean': return g.n === 0 ? 'Không va vào vật cản nào' : `Va vật cản không quá ${g.n} lần`;
    case 'items': return `Nhặt ${g.n} vật phẩm`;
    case 'king': return 'Về đích trước Khủng Long Vua';
    default: return '';
  }
}

// Một bé có làm được nhiệm vụ không. me: { place, stars, bumps, items, beatKing }
export function goalMet(g, me) {
  switch (g.kind) {
    case 'stars': return me.stars >= g.n;
    case 'top': return me.place <= g.n;
    case 'clean': return me.bumps <= g.n;
    case 'items': return me.items >= g.n;
    case 'king': return !!me.beatKing;
    default: return false;
  }
}

// Chấm chặng: mỗi bé một bảng; hai bé thì bé nào làm được cũng tính. Trả về { stars 1–3, goal, bonus }
export function scoreStage(stage, kids) {
  const goal = kids.some((k) => goalMet(stage.goal, k));
  const bonus = kids.some((k) => goalMet(stage.bonus, k));
  return { stars: 1 + (goal ? 1 : 0) + (bonus ? 1 : 0), goal, bonus };
}

// Tiến độ lưu trên máy: sao tốt nhất của từng chặng, nhiệm vụ nào đã từng làm được
export function blankProgress() { return { v: 1, stars: STAGES.map(() => 0), goals: STAGES.map(() => [false, false]) }; }
export function cleanProgress(p) {
  const b = blankProgress();
  if (!p || typeof p !== 'object' || !Array.isArray(p.stars)) return b;
  STAGES.forEach((_, i) => {
    const s = Number(p.stars[i]);
    b.stars[i] = Number.isFinite(s) ? Math.max(0, Math.min(3, Math.round(s))) : 0;
    const g = Array.isArray(p.goals) && Array.isArray(p.goals[i]) ? p.goals[i] : [];
    b.goals[i] = [!!g[0], !!g[1]];
  });
  return b;
}
export const unlocked = (p, i) => i === 0 || p.stars[i - 1] > 0;
// chặng nên chơi tiếp: chặng đầu tiên chưa qua (đã qua hết thì chặng cuối)
export function nextStage(p) {
  const i = p.stars.findIndex((s) => s === 0);
  return i < 0 ? STAGES.length - 1 : i;
}
export function record(p, i, res) {
  const out = cleanProgress(p);
  out.stars[i] = Math.max(out.stars[i], res.stars);
  out.goals[i] = [out.goals[i][0] || res.goal, out.goals[i][1] || res.bonus];
  return out;
}
export const totalStars = (p) => p.stars.reduce((a, b) => a + b, 0);
export const conquered = (p) => p.goals[STAGES.length - 1][0]; // đã về trước Khủng Long Vua
