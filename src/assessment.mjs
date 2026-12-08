import { assess, bodyMeasures, dimensions, levelNames, trackPlan, tracks } from './assessment-engine.mjs';
import { copyToClipboard } from './site.mjs';

const get = id => document.getElementById(id);
const form = get('assessment-form');
const report = get('assessment-report');
const invalidNotice = get('assessment-invalid');
const baselineNotice = get('report-baseline');
const copyButton = get('assessment-copy');
const manualCopy = get('assessment-manual-copy');
const { age, sex, height, weight, waist, fat, primary } = form.elements;
const secondary = [...form.querySelectorAll('[name="secondary"]')];
const senior = get('senior-inputs');
const barbell = get('barbell-inputs');
const readings = [
  '先读第一部分「起步」，再看第二部分「阶段 L1：唤醒」和第四部分的 L1 训练方案。',
  '读第二部分「阶段 L2：基础」，再去第六部分核对基础动作。',
  '读第二部分「阶段 L3：中级」与第四部分「L3 中级训练方案：线性增重」。',
  '读第二部分「阶段 L4：进阶」和第四部分的进阶训练指引。',
  '读第二部分「阶段 L5：高阶」，再看第四部分的阶段过渡与多目标取舍。',
  '读第二部分「阶段 L6：卓越」与第四部分的专项训练指引。',
];
let hasResult = false;
let latestSummary = '';
let secondaryOrder = [];

const validNumber = field => field.validity.valid && Number.isFinite(field.valueAsNumber) ? field.valueAsNumber : null;

function readProfile() {
  return {
    age: validNumber(age), sex: sex.value, height: validNumber(height), weight: validNumber(weight),
    waist: validNumber(waist), fat: validNumber(fat), primary: primary.value,
    secondary: secondaryOrder,
  };
}

function toggleFields(group, visible) {
  group.hidden = !visible;
  for (const input of group.querySelectorAll('input')) input.disabled = !visible;
}

function syncForm() {
  for (const field of secondary) {
    if (field.value === primary.value) field.checked = false;
  }
  const checkedTracks = secondary.filter(field => field.checked).map(field => field.value);
  secondaryOrder = secondaryOrder.filter(track => checkedTracks.includes(track));
  secondaryOrder.push(...checkedTracks.filter(track => !secondaryOrder.includes(track)));
  const atTrackLimit = secondaryOrder.length >= 2;
  for (const field of secondary) {
    field.disabled = field.value === primary.value || (atTrackLimit && !field.checked);
  }
  const profile = readProfile();
  const under18 = profile.age != null && profile.age < 18;
  get('assessment-age-note').hidden = profile.age == null || profile.age >= 16;
  toggleFields(barbell, !under18);
  toggleFields(senior, profile.age >= 60);
  const measures = bodyMeasures(profile);
  const values = [];
  if (measures.whtr != null) values.push('WHtR 腰高比 ' + measures.whtr.toFixed(3));
  if (profile.weight != null && profile.sex) {
    if (measures.leanMass != null) values.push('去脂体重 ' + measures.leanMass.toFixed(2) + ' kg');
    values.push('有效体重 ' + measures.effectiveWeight.toFixed(2) + ' kg（' +
      (measures.leanMass == null ? '0.60 次方异速校正' : '去脂体重折算') + '）');
  }
  get('assessment-measures').textContent = values.join(' · ');
  get('assessment-body-note').textContent = values.join(' · ') || '自动使用上方腰围、身高与体脂记录。';
  const plan = trackPlan(profile.primary, profile.secondary, [0, 0, 0, 0, .14, .14]);
  const trackNote = plan.active.length > 1 ? '辅修顺序：' + plan.active.slice(1).map(track => tracks[track]).join(' → ') + '。' : '';
  const limitNote = atTrackLimit
    ? '已选满 2 条辅修上限；取消任一已选项后可改选其他轨道'
    : '最多可选择 2 条辅修轨道';
  get('assessment-track-note').textContent = limitNote + '\n' + trackNote + plan.budgetLabel + '。' + plan.strategy;
}

function clearCopy() {
  latestSummary = '';
  copyButton.disabled = true;
  manualCopy.value = '';
  manualCopy.hidden = true;
}

function updateReport() {
  clearCopy();
  const valid = form.checkValidity();
  invalidNotice.hidden = valid;
  report.hidden = !valid;
  if (!valid) return;
  const profile = readProfile();
  const m = {};
  const moves = [];
  for (const [key, value] of new FormData(form)) {
    if (!value || ['age', 'sex', 'height', 'weight', 'waist', 'fat', 'primary', 'secondary'].includes(key)) continue;
    if (key.startsWith('movement_')) moves.push(Number(value));
    else m[key] = Number(value);
  }
  if (moves.length) m.d5_movement_quality = moves.reduce((a, b) => a + b, 0) / moves.length;
  if ([m.weekly_sessions, m.consistent_weeks, m.sleep_hours].some(value => value != null)) delete m.d6_manual;

  const result = assess({ ...profile, metrics: m });
  const level = 'L' + result.level + ' ' + levelNames[result.level - 1];
  const weighted = result.weighted.toFixed(2);
  const chosenTracks = result.plan.active.map(track => tracks[track]).join(' / ');
  baselineNotice.hidden = result.assessedCount !== 0;
  get('report-level').textContent = level;
  get('report-score').textContent = weighted + ' / 6.00';
  get('report-context').textContent = result.ageLabel + ' 岁 · ' + chosenTracks;
  const lines = [];
  get('report-bars').replaceChildren(...dimensions.map((dimension, i) => {
    const key = 'D' + (i + 1);
    const label = key + ' ' + dimension +
      (result.dimsMeta[key].assessed ? '' : ' · 未评估（默认基准）');
    const score = result.scores[i].toFixed(2);
    const weight = (result.plan.weights[i] * 100).toFixed(2) + '%';
    lines.push(label + ' ' + score + '，权重 ' + weight);
    const row = document.createElement('div');
    row.className = 'assessment-bar';
    const name = document.createElement('span');
    name.textContent = label;
    const meter = document.createElement('meter');
    meter.min = 1;
    meter.max = 6;
    meter.value = result.scores[i];
    meter.setAttribute('aria-label', label);
    const data = document.createElement('span');
    data.textContent = score + ' / 6 · ' + weight;
    row.append(name, meter, data);
    return row;
  }));
  const blockers = result.blockers.length || result.assessedCount === 0
    ? result.blockers : ['当前分级符合各项晋级条件。'];
  const blockerList = get('report-blockers');
  blockerList.hidden = blockers.length === 0;
  get('report-blockers-title').hidden = blockerList.hidden;
  blockerList.replaceChildren(...blockers.map(message => {
    const li = document.createElement('li');
    li.textContent = message;
    return li;
  }));
  const reading = readings[result.level - 1];
  get('report-reading').textContent = reading;
  latestSummary = ['AK23 科学训练自测', level + ' · 综合加权分 ' + weighted + ' / 6.00', '目标轨道 ' + chosenTracks,
    ...(baselineNotice.hidden ? [] : [baselineNotice.textContent]), ...lines, ...blockers, reading].join('\n');
  copyButton.disabled = false;
}

function handleEdit() {
  syncForm();
  if (hasResult) updateReport();
}

form.addEventListener('input', handleEdit);
form.addEventListener('change', handleEdit);
syncForm();

form.addEventListener('submit', event => {
  event.preventDefault();
  hasResult = true;
  updateReport();
  if (!report.hidden) get('report-title').focus();
});
form.querySelector('[type="submit"]').disabled = false;

get('assessment-retry').addEventListener('click', () => {
  hasResult = false;
  report.hidden = true;
  clearCopy();
  sex.focus();
});

copyButton.addEventListener('click', async () => {
  const pending = latestSummary;
  if (!pending) return;
  const copied = await copyToClipboard(pending, '评估摘要', copyButton, '评估摘要（见报告下方）');
  if (pending !== latestSummary || copied !== false) return;
  manualCopy.value = pending;
  manualCopy.hidden = false;
  manualCopy.focus();
  manualCopy.select();
});
