import { actionButtonGroup, actionGroup, actionLink, sectionHeading } from '../components/studio-v133.mjs';
import { dimensions, tracks } from '../assessment-engine.mjs';

function number(name, label, min, max, { step = 'any', required = false } = {}) {
  return `<label class="assessment-field">${label}
    <input class="numeric" type="number" name="${name}" min="${min}" max="${max}" step="${step}"${required ? ' required' : ''}>
  </label>`;
}

function rating(name, label, descriptions = ['尚未建立', '刚起步', '已有基础', '稳定熟练', '高阶', '长期专精']) {
  return `<label class="assessment-field select-field">${label}
    <span class="select-wrap">
      <select name="${name}">
        <option value="">暂不评估</option>
        ${descriptions.map((text, i) => `<option value="${i + 1}">${text}</option>`).join('')}
      </select>
    </span>
  </label>`;
}

function dimension(index, fields, instructions = '') {
  return `<fieldset class="card dimension-card" data-component="FormGroup">
    <legend>D${index + 1} ${dimensions[index]}</legend>
    ${instructions ? `<p class="muted">${instructions}</p>` : ''}
    <div class="assessment-fields">${fields}</div>
  </fieldset>`;
}

const movement = ['尚不能完成', '需要辅助', '可控制地完成', '全幅度稳定', '负重下稳定', '不同负荷下均稳定'];

export function assessmentPage() {
  return `<div class="shell page-stack assessment-stack">
    <section class="content-card assessment-intro" data-full-row>
      <p class="eyebrow">AK23 科学训练</p>
      <h1>L1–L6 科学训练自测</h1>
      <p class="lead">从六个维度了解自己的训练起点，再决定下一步练什么。</p>
      <p>纯浏览器本地计算，不上传或保存任何个人身体数据。可使用已有记录，选填项可留空。</p>
      ${actionButtonGroup([{ href: './amosgym.html#science', label: '返回科学训练指南' }], '返回科学训练指南')}
    </section>
    <form id="assessment-form" autocomplete="off">
      <section class="content-card assessment-step" data-full-row>
        <h2>第 1 步 · 基本信息与目标轨道</h2>
        <div class="assessment-fields profile-fields">
          <label class="assessment-field select-field">性别
            <span class="select-wrap">
              <select name="sex" required>
                <option value="">请选择</option><option value="male">男</option><option value="female">女</option>
              </select>
            </span>
          </label>
          ${number('age', '年龄（岁）', 13, 120, { step: 1, required: true })}
          ${number('height', '身高（cm）', 50, 260, { required: true })}
          ${number('weight', '体重（kg）', 15, 500, { required: true })}
          ${number('waist', '腰围（cm，选填）', 20, 350)}
          ${number('fat', '体脂率（%，选填）', 3, 60)}
        </div>
        <p class="numeric muted" id="assessment-measures" aria-live="polite"></p>
        <p id="assessment-age-note" hidden>未满 16 周岁仅作科普自测，入馆须满 16 周岁。</p>
        <fieldset class="track-fields">
          <legend>选择 1 条主修和最多 2 条辅修</legend>
          <label class="assessment-field select-field track-primary">主修轨道
            <span class="select-wrap">
              <select name="primary">
                ${Object.entries(tracks).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}
              </select>
            </span>
          </label>
          <p class="muted">按优先顺序勾选辅修。</p>
          <div class="track-options">
            ${Object.entries(tracks).map(([key, label]) => `<label><input type="checkbox" name="secondary" value="${key}"> ${label}</label>`).join('')}
          </div>
          <p id="assessment-track-note" class="numeric muted" aria-live="polite"></p>
        </fieldset>
      </section>

      <section aria-labelledby="dimensions-title">
        ${sectionHeading('第 2 步 · 六维实测或自评', 'dimensions-title', {
          subtitle: '优先填写已有记录。没有数据时可选快速自评，留空会使用算法的参考分。',
        })}
        <div class="card-grid two-column" data-grid="assessment-dimensions">
          ${dimension(0, '<p id="assessment-body-note">自动使用上方腰围、身高与体脂记录。</p>', '形体塑形未列入主辅修时，D1 权重不超过 10%，且体成分不会单独卡级。')}
          ${dimension(1, `
            <div class="assessment-fields" id="barbell-inputs">
              ${number('squat', '深蹲 5RM（kg）', 0, 700)}
              ${number('bench_press', '卧推 5RM（kg）', 0, 500)}
              ${number('overhead_press', '推举 5RM（kg）', 0, 350)}
              ${number('deadlift', '硬拉 5RM（kg）', 0, 700)}
            </div>
            <div class="assessment-fields" id="senior-inputs" hidden>
              ${number('grip_kg', '握力（kg）', 0, 150)}
              ${number('chair_stand_5x_sec', '5 次坐站（秒）', .1, 300)}
            </div>
            ${rating('d2_manual', '没有实测时自评力量经验', ['刚开始活动', '可做基础自重动作', '规律练习基本负重动作', '能稳定按计划加负荷', '力量训练经验丰富', '长期专项力量训练'])}
          `, '相对力量按有效体重、性别和年龄校正。60 岁起可使用握力或 5 次坐站。')}
          ${dimension(2, `
            ${number('run_5km_min', '5 公里用时（分钟）', 10, 180)}
            ${number('cooper_12min_m', '12 分钟跑距离（米）', 0, 5000)}
            ${number('continuous_cardio_min', '持续有氧（分钟）', 0, 600)}
            ${rating('d3_manual', '快速自评心肺')}
          `, '实测估算使用 FRIEND 年龄与性别常模。填写自评时采用自评分，两种跑步记录同时填写时优先用 12 分钟跑。')}
          ${dimension(3, `
            ${number('pullups', '严格引体向上（次）', 0, 200, { step: 1 })}
            ${number('single_leg_balance_sec', '单腿平衡（秒）', 0, 600)}
            ${number('chair_stand_30s_reps', '30 秒坐站（次）', 0, 60, { step: 1 })}
            ${number('standing_long_jump_cm', '立定跳远（cm）', 0, 400)}
            ${rating('d4_manual', '快速自评功能与爆发')}
          `, '填写自评时采用自评分。')}
          ${dimension(4, `
            ${rating('movement_squat', '全幅度深蹲', movement)}
            ${rating('movement_hinge', '髋铰链', movement)}
            ${rating('movement_press', '推举过头', movement)}
            ${rating('movement_spine', '脊柱控制', movement)}
          `, '按实际能稳定完成的程度选择，已填项目平均为动作质量输入。')}
          ${dimension(5, `
            ${number('weekly_sessions', '每周锻炼（天）', 0, 7, { step: 1 })}
            ${number('consistent_weeks', '已持续（周）', 0, 5200, { step: 1 })}
            ${number('sleep_hours', '平均睡眠（小时）', 0, 24)}
            ${rating('d6_manual', '无记录时自评锻炼连续性')}
          `, '有记录时按实测计算，平均睡眠低于 6 小时会拉低恢复得分。')}
        </div>
      </section>

      <section class="content-card assessment-step" data-full-row>
        <h2>第 3 步 · 生成评估报告</h2>
        ${actionGroup('<button class="action live primary" type="submit" data-primary disabled><span class="label">生成评估报告</span></button>', '生成评估报告')}
        <p id="assessment-invalid" role="status" hidden>请检查输入。修正后将自动更新评估报告。</p>
        <noscript><p>开启浏览器 JavaScript 后即可在本地计算。</p></noscript>
      </section>
    </form>
    <section class="content-card assessment-step numeric" id="assessment-report" aria-labelledby="report-title" data-full-row hidden>
      <h2 id="report-title" tabindex="-1">评估报告</h2>
      <p id="report-baseline" hidden><strong>6 维均未填写实测或自评，当前仅为起始基线估算。请补充训练或运动记录后复测。</strong></p>
      <div class="assessment-result"><strong id="report-level"></strong><p>综合加权分 <strong id="report-score"></strong></p></div>
      <p id="report-context" class="muted"></p>
      <div id="report-bars"></div>
      <h3 id="report-blockers-title">分级短板与下一步</h3>
      <ul id="report-blockers"></ul>
      <h3>推荐阅读《小白健身指南》（封面印制为初版书名《小白训练指南》）</h3>
      <p id="report-reading"></p>
      <p>打开「AK23运动馆」微信小程序或 iOS App，成为会员后免费解锁完整指南，并可查看自己的训练记录。</p>
      ${actionGroup(`
        <button type="button" class="action live secondary" id="assessment-retry"><span class="label">重新测算</span></button>
        <button type="button" class="action live primary" id="assessment-copy" data-primary disabled><span class="label">复制评估摘要</span></button>
        ${actionLink({ href: './amosgym.html#access', label: '查看小程序与 App' })}
      `, '评估报告操作')}
      <textarea id="assessment-manual-copy" class="numeric" aria-label="评估摘要，可手动复制" readonly hidden></textarea>
    </section>
  </div>`;
}
