// Browser port of Amos-gym-trainer/gym-trainer/scripts/assess_level.py.
// Keep the cutoffs, rounding, and weight allocation in sync with that source.
export const tracks = {
  vitality: '均衡健康', strength: '力量主导', physique: '形体塑形',
  endurance: '心肺耐力', athletic: '功能与爆发',
};

export const dimensions = [
  '体成分与形态', '基础与相对力量', '心肺适能', '爆发力与功能',
  '动作质量与活动度', '习惯、连续性与恢复',
];

export const levelNames = ['唤醒', '基础', '中级', '进阶', '高阶', '卓越'];

const affinity = {
  vitality: [.15, .25, .25, .15, .10, .10],
  strength: [0, .70, 0, .10, .20, 0],
  physique: [.45, .35, 0, 0, .20, 0],
  endurance: [0, 0, .70, .10, 0, .20],
  athletic: [0, 0, .20, .55, .25, 0],
};

const ageBands = [
  [18, '13–17', .80, 0, [0, 0, 0, .08, .14, .10]],
  [30, '18–29', 1, 0, [0, 0, 0, 0, .14, .14]],
  [40, '30–39', 1, 1, [0, 0, 0, 0, .14, .14]],
  [50, '40–49', .95, 2, [0, 0, .06, .06, .12, .12]],
  [60, '50–59', .85, 3, [0, 0, .06, .06, .12, .12]],
  [70, '60–69', .75, 4, [0, 0, .06, .12, .10, .10]],
  [80, '70–79', .65, 5, [0, 0, .06, .12, .10, .10]],
  [Infinity, '80+', .55, 6, [0, 0, .06, .12, .10, .10]],
];

const friend = {
  male: [
    [38, 41.5, 46.5, 54.5, 60], [32.5, 35.5, 39.7, 50, 56],
    [28.5, 31.5, 35.3, 45.2, 51.5], [24, 26.2, 29.2, 38.3, 44.5],
    [19.8, 22, 24.6, 32, 37.5], [16, 18.2, 20.6, 26.5, 30],
    [14.2, 15.6, 17.6, 22, 25],
  ],
  female: [
    [28.5, 31.8, 36.6, 44.8, 50.5], [22.5, 24.8, 28.3, 37, 42],
    [20, 22.3, 25.7, 33, 38], [17.8, 19.8, 22.9, 28.4, 33],
    [15, 17, 19.6, 24.3, 28], [13.2, 14.8, 17.2, 21.5, 24.5],
    [11.2, 12.6, 15.4, 19.6, 22],
  ],
};

const lifts = {
  overhead_press: [.30, .45, .55, .65, .85],
  bench_press: [.50, .75, .95, 1.10, 1.35],
  squat: [.70, 1, 1.25, 1.40, 1.80],
  deadlift: [.85, 1.25, 1.45, 1.65, 2.05],
};

const clamp = (value, low = 1, high = 6) => Number.isFinite(value) ? Math.max(low, Math.min(high, value)) : low;
const sum = values => values.reduce((total, value) => total + value, 0);

function round(value, digits = 2) {
  // Detect exact binary midpoint values without losing precision by multiplying by 10 first.
  const binary = Math.abs(value) * 2 ** digits;
  if (binary % 1 === .5) {
    const decimal = binary * 5 ** digits;
    const lower = Math.floor(decimal);
    return Math.sign(value) * (lower + lower % 2) / 10 ** digits;
  }
  return Number(value.toFixed(digits));
}

const average = (values, fallback) => values.length ? round(sum(values) / values.length) : fallback;

function score(value, anchors) {
  if (!Number.isFinite(value) || value <= 0) return 1;
  if (value < anchors[0]) return clamp(1 + value / anchors[0], 1, 1.99);
  for (let i = 1; i < anchors.length; i++) {
    if (value <= anchors[i]) return round(i + 1 + (value - anchors[i - 1]) / (anchors[i] - anchors[i - 1]));
  }
  return 6;
}

export function bodyMeasures({ height, weight, waist, fat, sex }) {
  const female = sex === 'female';
  const whtr = waist && height > 0 ? round(waist / height, 3) : null;
  const reference = female ? 58 : 70;
  const hasFat = fat != null && fat >= 3 && fat <= 60;
  const leanMass = hasFat ? weight * (1 - fat / 100) : null;
  const effectiveWeight = hasFat ? leanMass / (female ? .78 : .85) : reference * (weight / reference) ** .60;
  return { whtr, leanMass, effectiveWeight: round(effectiveWeight) };
}

function bodyScore(age, female, whtr, fat) {
  if (age < 18) return whtr == null ? 3 : whtr < .50 ? 4.5 : 2.5;
  const values = [];
  if (whtr != null) {
    if (age >= 60) values.push(whtr >= .43 && whtr <= .51 ? 5 : whtr < .53 ? 3.5 : 2);
    else if (whtr >= .43 && whtr <= .49) values.push(5);
    else values.push(whtr < .50 ? 4.2 : whtr < .52 ? 3.2 : whtr < .56 ? 2.2 : 1.4);
  }
  if (fat != null) {
    const adjusted = fat - (female ? 7 : 0);
    const anchor = [[13, 5.5], [15.5, 5], [18.5, 4], [21.5, 3], [25, 2]].find(([limit]) => adjusted <= limit);
    values.push(anchor?.[1] ?? 1.4);
  }
  return average(values, 2.5);
}

function strengthScore(age, ageMultiplier, female, weight, metrics) {
  const liftScores = Object.entries(lifts).flatMap(([name, anchors]) => {
    if (metrics[name] == null) return [];
    const upper = name === 'overhead_press' || name === 'bench_press';
    const multiplier = female ? (upper ? .65 : .80) : 1;
    return [score(metrics[name] / weight, anchors.map(anchor => round(anchor * ageMultiplier * multiplier, 3)))];
  });
  if (liftScores.length) return average(liftScores);
  const functional = [];
  if (age >= 60 && metrics.grip_kg != null) {
    functional.push(score(metrics.grip_kg, [.9, 1, 1.2, 1.45, 1.75].map(n => n * (female ? 16 : 27))));
  }
  if (age >= 60 && metrics.chair_stand_5x_sec != null) {
    const sec = metrics.chair_stand_5x_sec;
    const band = [[18, 18, 1.2, 1], [15, 15, 2, 3.75], [12, 12, 3, 3], [9.5, 9.5, 4, 2.5], [7.5, 7.5, 5, 2]]
      .find(([limit]) => sec > limit);
    functional.push(sec > 18 ? 1.2 : band ? round(band[2] - (sec - band[1]) / band[3]) : 5.5);
  }
  return average(functional, metrics.d2_manual ?? 1.5);
}

function cardioScore(sex, friendBand, m) {
  if (m.d3_manual != null) return m.d3_manual;
  let vo2;
  if (m.cooper_12min_m != null) vo2 = round((m.cooper_12min_m - 504.9) / 44.73);
  else if (m.run_5km_min > 0) {
    const speed = 5000 / m.run_5km_min;
    vo2 = round(-4.6 + .182258 * speed + .000104 * speed ** 2);
  }
  if (vo2 != null) return score(vo2, friend[sex][friendBand]);
  return m.continuous_cardio_min == null ? 1.8 : clamp(1 + Math.min(m.continuous_cardio_min, 40) / 20, 1, 2.8);
}

function functionScore(female, m) {
  if (m.d4_manual != null) return m.d4_manual;
  const jump = female ? 140 : 170;
  return average([
    [m.pullups, female ? [.5, 1, 2, 3, 6] : [1, 2, 4, 7, 12]],
    [m.single_leg_balance_sec, [8, 15, 22, 30, 45]],
    [m.chair_stand_30s_reps, [8, 12, 16, 20, 25]],
    [m.standing_long_jump_cm, [.75, .90, 1, 1.15, 1.30].map(n => jump * n)],
  ].flatMap(([value, anchors]) => value == null ? [] : [score(value, anchors)]), 2);
}

function habitScore(m) {
  if (m.d6_manual != null) return m.d6_manual;
  const parts = [];
  if (m.weekly_sessions != null) parts.push(score(m.weekly_sessions, [1.5, 2, 3, 4, 5]));
  if (m.consistent_weeks != null) parts.push(score(m.consistent_weeks, [4, 8, 24, 52, 104]));
  if (m.sleep_hours != null) parts.push(m.sleep_hours < 6 ? 1.8 : m.sleep_hours < 7 ? 3.2 : 4.8);
  return average(parts, 2);
}

export function trackPlan(primary, minors, floor) {
  let secondary = minors.filter(track => Object.hasOwn(tracks, track) && track !== primary);
  const reset = secondary.length >= 3;
  if (reset) {
    primary = 'vitality';
    secondary = [];
  }
  const shares = [[.85, .15], [.65, .25, .10], [.55, .20, .15, .10]][secondary.length];
  const active = [primary, ...secondary];
  const budget = 1 - sum(floor);
  const weights = [...floor];
  for (const [index, track] of [...active, 'vitality'].entries()) {
    affinity[track].forEach((value, dim) => { weights[dim] += budget * shares[index] * value; });
  }
  if (!active.includes('physique') && weights[0] > .10) {
    const excess = weights[0] - .10;
    weights[0] = .10;
    weights[1] += excess / 2;
    weights[2] += excess / 2;
  }
  const total = sum(weights);
  const pairs = secondary.map(track => [primary, track].sort().join('/'));
  let strategy = '单一主轨集中资源，按训练阶段逐步增加任务。';
  if (pairs.some(pair => ['physique/strength', 'endurance/physique'].includes(pair))) {
    strategy = '目标冲突较高。按 4–6 周训练区间轮换优先级，辅修安排少量维持练习。';
  } else if (pairs.some(pair => ['endurance/strength', 'athletic/physique'].includes(pair))) {
    strategy = '目标存在一定竞争。将体能训练与高负荷力量课错开，优先选择干扰较小的有氧方式。';
  } else if (secondary.length) {
    strategy = '目标适合同周并进。先练爆发与协调，再安排力量、辅助练习和低冲击收尾。';
  }
  const budgetLabel = ['85% 主轨 / 15% 基础健康', '65% 主轨 / 25% 辅修 / 10% 基础',
    '55% 主轨 / 20% 辅修一 / 15% 辅修二 / 10% 基础'][secondary.length];
  return { reset, primary, active, weights: weights.map(value => round(value / total, 4)), strategy, budgetLabel };
}

function gatekeepers(weighted, scores, plan) {
  let candidate = 1;
  for (let level = 2; level <= 6; level++) {
    if (weighted >= level - .20) candidate = level;
  }
  let level = candidate;
  const blockers = [];
  const cap = (maximum, message) => {
    level = Math.min(level, maximum);
    blockers.push(message);
  };
  const [, , , , d5, d6] = scores;
  if (candidate >= 2 && d6 < 1.8) cap(1, 'D6 低于 1.8，暂留 L1。先把短时练习固定到每周日程中。');
  if (candidate >= 3 && d5 < 2.8) cap(2, 'D5 低于 2.8，暂锁 L2。先练稳动作轨迹与可控幅度。');
  if (candidate >= 3 && d6 < 2.8) cap(2, 'D6 低于 2.8，暂锁 L2。先稳住锻炼频次和恢复。');
  if (candidate >= 4 && d5 < 3.5) cap(3, '进入 L4 要求 D5 达到 3.5。先提高动作一致性。');
  const preferences = affinity[plan.primary];
  const main = preferences.indexOf(Math.max(...preferences));
  if (candidate >= 5 && plan.primary === 'vitality') {
    const low = scores.flatMap((value, i) => value < 3.8 && (i > 0 || plan.active.includes('physique')) ? ['D' + (i + 1)] : []);
    if (low.length) cap(4, '均衡健康 L5 要求核心维度均达 3.8。优先补足 ' + low.join('、') + '。');
  } else if (candidate >= 5 && scores[main] < 4.6) {
    cap(4, '主轨的 D' + (main + 1) + ' 低于 4.6。先提高该维度再进入 L5。');
  }
  if (candidate >= 6 && (scores[main] < 5.5 || d5 < 4.8)) {
    cap(5, 'L6 要求主轨主导维达到 5.5，且 D5 达到 4.8。');
  }
  return { level, candidate, blockers };
}

export function assess(profile) {
  const { age, sex, primary = 'vitality', secondary = [], metrics = {} } = profile;
  const fat = Number.isFinite(profile.fat) ? profile.fat : null;
  const m = Object.fromEntries(Object.entries(metrics).filter(([, value]) => Number.isFinite(value)));
  const [, ageLabel, multiplier, friendBand, floor] = ageBands.find(([limit]) => age < limit);
  const female = sex === 'female';
  const measures = bodyMeasures(profile);
  const plan = trackPlan(primary, secondary, floor);
  const scores = [
    bodyScore(age, female, measures.whtr, fat),
    strengthScore(age, multiplier, female, measures.effectiveWeight, m),
    cardioScore(sex, friendBand, m),
    functionScore(female, m),
    m.d5_movement_quality ?? 2.5,
    habitScore(m),
  ];
  const hasMetric = (...keys) => keys.some(key => m[key] != null);
  const assessed = [
    measures.whtr != null || (age >= 18 && fat != null),
    hasMetric(...Object.keys(lifts), 'd2_manual') || (age >= 60 && hasMetric('grip_kg', 'chair_stand_5x_sec')),
    hasMetric('d3_manual', 'cooper_12min_m', 'continuous_cardio_min') || m.run_5km_min > 0,
    hasMetric('d4_manual', 'pullups', 'single_leg_balance_sec', 'chair_stand_30s_reps', 'standing_long_jump_cm'),
    hasMetric('d5_movement_quality'),
    hasMetric('d6_manual', 'weekly_sessions', 'consistent_weeks', 'sleep_hours'),
  ];
  const dimsMeta = Object.fromEntries(assessed.map((value, i) => ['D' + (i + 1), { assessed: value }]));
  const assessedCount = assessed.filter(Boolean).length;
  const weighted = round(sum(scores.map((value, i) => value * plan.weights[i])));
  return { scores, weighted, plan, measures, ageLabel, dimsMeta, assessedCount, ...gatekeepers(weighted, scores, plan) };
}
