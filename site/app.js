'use strict';

const { projects: seeds, challenges, phases } = window.YAKUSHIIKE_DATA;
const sources = window.YAKUSHIIKE_SOURCES;
const projectSources = {
  'idolmaster-locatone': ['localEvents', 'idol'],
  'utagoe-locatone': ['utamille', 'tourism'],
  'redcliff-drone': ['droneRule', 'droneLaw', 'redcliff', 'odakyu', 'park'],
  'nishien-cosplay': ['localEvents', 'cosplay', 'west'],
  'zelvia-partnership': ['team', 'hike', 'tourism']
};
const attendance = [[2023, 1338634], [2024, 1390854], [2025, 1292985]];
const attendanceGoal = 2000000;
const categories = ['音声AR', 'ドローン', 'イベント', 'スポーツ', 'その他'];
const statuses = ['優先検討', '要調整', '構想', '実証中', '実施済み', '保留'];
const manualPriorities = { auto: '自動評価', high: '高', medium: '中', low: '低' };
const priorityLabels = { high: '優先度 高', medium: '優先度 中', low: '優先度 低' };
const categoryIcons = { '音声AR': ['headphones', 'audio'], 'ドローン': ['drone', 'drone'], 'イベント': ['camera', 'event'], 'スポーツ': ['ball', 'sport'], 'その他': ['park', 'audio'] };
const weightLabels = { effect: '期待効果', difficulty: '実施しやすさ', access: '交通・回遊への寄与', readiness: '準備の進み具合', budget: '予算上限との適合' };
const defaults = { ceiling: 300, weights: { effect: 35, difficulty: 20, access: 15, readiness: 15, budget: 15 } };
const contentFields = [
  ['summary', '企画概要'], ['target', '想定ターゲット'], ['story', '体験ストーリー'],
  ['partners', '必要な連携先'], ['impact', '期待効果'], ['kpi', 'KPI・計測方法'], ['concerns', '懸念点・概算の前提']
];
const bands = [ ['0', '100万円未満', 0, 100], ['1', '100〜299万円', 100, 300], ['2', '300〜999万円', 300, 1000], ['3', '1,000万円以上', 1000, Infinity] ];
const icons = {
  park: '<path d="M3 17c3-1.6 5-1.6 8 0s5 1.6 10 0M3 21c3-1.6 5-1.6 8 0s5 1.6 10 0M13 14v-2m0-9 4 5h-2l3 4H8l3-4H9l4-5Z"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  map: '<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="m15 5 4 4M4 20l1-5L16 4a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L9 19z"/>',
  list: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8m-8 6h8"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  wallet: '<path d="M4 6h14a2 2 0 0 1 2 2v10H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm16 4h-5v4h5M4 6l11-3 2 3"/>',
  group: '<circle cx="9" cy="8" r="3"/><path d="M3 19v-2c0-2 2-4 4-4h4c2 0 4 2 4 4v2M17 5a3 3 0 0 1 0 6m0 2c2 0 4 2 4 4v2"/>',
  headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="4" y="12" width="4" height="7" rx="2"/><rect x="16" y="12" width="4" height="7" rx="2"/>',
  drone: '<path d="m8 8 8 8m0-8-8 8"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><circle cx="12" cy="12" r="2"/>',
  camera: '<path d="M4 7h4l2-2h4l2 2h4v12H4z"/><circle cx="12" cy="13" r="3"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-1.5 4.5h-5L8 11zm0 0V3m4 8 4.6-1.6m-6.1 6.1 2.8 3.8M8 11 3.4 9.4m6.1 6.1-2.8 3.8"/>',
  settings: '<path d="M4 6h16M4 12h16M4 18h16"/><path stroke-width="3.5" d="M9 6h.01M15 12h.01M11 18h.01"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  print: '<path d="M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h1"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 5V4H4v12h1"/>'
};

const storageKey = 'yakushiike-planning-v1';
const view = document.querySelector('#view');
const overview = document.querySelector('#overview');
const hero = document.querySelector('#hero');
const dialog = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const importFile = document.querySelector('#import-file');
const number = new Intl.NumberFormat('ja-JP');
const routes = ['projects', 'compare', 'roadmap', 'context', 'proposal'];
const filters = { query: '', category: '', budget: '', sort: 'rank' };
let proposalScope = 'all';
let storageIssue = false;
let toastTimer;
let activeRoute;
let state = freshState();
try {
  const saved = localStorage.getItem(storageKey);
  if (saved) state = validateState(JSON.parse(saved));
} catch { storageIssue = true; }

function freshState() {
  return { version: 1, projects: seeds.map(project => ({ ...project, priority: 'auto' })), settings: { ceiling: defaults.ceiling, weights: { ...defaults.weights } } };
}

const esc = value => String(value ?? '').replace(/[&<>"']/g, key => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[key]);
const ic = name => `<span data-icon="${name}">${svg(name)}</span>`;
const svg = name => `<svg aria-hidden="true" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">${icons[name] ?? ''}</svg>`;
const count = value => number.format(value);
const yen = (min, max) => min === max ? `${count(min)}万円` : `${count(min)}〜${count(max)}万円`;
const budget = project => yen(project.budgetMin, project.budgetMax);
const statusPill = status => `<span class="pill status">${esc(status)}</span>`;
const priorityPill = entry => `<span class="pill ${entry.priority}">${priorityLabels[entry.priority]}</span>`;
const selected = (value, current) => String(value) === String(current) ? ' selected' : '';
const option = (value, label, current) => `<option value="${esc(value)}"${selected(value, current)}>${esc(label)}</option>`;
const action = (type, label, icon, classes = 'button') => `<button type="button" class="${classes}" data-action="${type}">${icon ? ic(icon) : ''}${label}</button>`;
const sourceLink = key => `<a href="${sources[key][1]}" target="_blank" rel="noopener noreferrer">${esc(sources[key][0])}</a>`;
const scopedLinks = keys => `<ul class="source-list">${keys.map(key => `<li>${sourceLink(key)}</li>`).join('')}</ul>`;

function validateState(data) {
  if (data?.version !== 1 || !Array.isArray(data.projects)) throw new Error('このサイトから書き出したJSONファイルを選んでください。');
  const validInt = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
  const ids = new Set();
  const projects = data.projects.map(row => {
    if (!row || typeof row.id !== 'string' || !row.id || ids.has(row.id) || !categories.includes(row.category) || !statuses.includes(row.status) || !validInt(row.phase, 1, 3)) throw new Error('施策データに不正な項目があります。');
    ids.add(row.id);
    const { id, category, status, phase, budgetMin, budgetMax } = row;
    if (!validInt(budgetMin, 0, 1000000) || !validInt(budgetMax, budgetMin, 1000000)) throw new Error('概算コストの範囲を確認してください。');
    const project = { id, category, status, phase, budgetMin, budgetMax, priority: Object.hasOwn(manualPriorities, row.priority) ? row.priority : 'auto' };
    for (const key of ['title', ...contentFields.map(([field]) => field)]) {
      if (typeof row[key] !== 'string' || !row[key].trim()) throw new Error('施策の必須項目が不足しています。');
      project[key] = row[key].trim();
    }
    for (const key of ['effect', 'difficulty', 'access', 'readiness']) {
      if (!validInt(row[key], 1, 5)) throw new Error('評価値は1〜5で入力してください。');
      project[key] = row[key];
    }
    return project;
  });
  const settings = data.settings;
  const weights = Object.fromEntries(Object.keys(weightLabels).map(key => [key, settings?.weights?.[key]]));
  if (!validInt(settings?.ceiling, 1, 1000000) || !Object.values(weights).every(value => validInt(value, 0, 100)) || !Object.values(weights).some(Boolean)) throw new Error('評価条件の形式を確認してください。');
  return { version: 1, projects, settings: { ceiling: settings.ceiling, weights } };
}

function save(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageIssue = false;
  } catch { storageIssue = true; }
  notify(storageIssue ? `${message} ブラウザに保存できないため、データを書き出してください。` : message);
  updateStorageLabel();
}

function updateStorageLabel() {
  document.querySelector('.site-footer p').textContent = storageIssue ? 'ブラウザ保存に問題があります。編集後はデータを書き出してください。' : '編集内容はこのブラウザに保存されます。';
}

function notify(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4500);
}

function evaluation(project) {
  const { ceiling, weights } = state.settings;
  const values = { effect: project.effect / 5, difficulty: (6 - project.difficulty) / 5, access: project.access / 5, readiness: project.readiness / 5, budget: Math.min(1, ceiling / Math.max(1, project.budgetMax)) };
  const keys = Object.keys(weights);
  const total = keys.reduce((sum, key) => sum + weights[key], 0);
  const score = Math.round(100 * keys.reduce((sum, key) => sum + weights[key] * values[key], 0) / total);
  const automatic = score >= 75 ? 'high' : score >= 55 ? 'medium' : 'low';
  return { project, score, priority: project.priority === 'auto' ? automatic : project.priority };
}

function ranked() {
  const levels = { high: 3, medium: 2, low: 1 };
  return state.projects.map(evaluation).sort((a, b) => levels[b.priority] - levels[a.priority] || b.score - a.score || a.project.title.localeCompare(b.project.title, 'ja')).map((entry, index) => ({ ...entry, rank: index + 1 }));
}

function filtered(inRankOrder = false) {
  const terms = filters.query.normalize('NFKC').toLocaleLowerCase('ja').trim().split(/\s+/).filter(Boolean);
  const band = bands.find(([value]) => value === filters.budget);
  const results = ranked().filter(({ project, priority }) => {
    if (filters.category && project.category !== filters.category) return false;
    if (band && (project.budgetMax < band[2] || project.budgetMin >= band[3])) return false;
    const haystack = [project.title, project.category, project.status, phases[project.phase - 1].title, `${priorityLabels[priority]} ${manualPriorities[project.priority]}`, `実施難易度 ${project.difficulty}`, budget(project), ...contentFields.map(([key]) => project[key])].join(' ').normalize('NFKC').toLocaleLowerCase('ja');
    return terms.every(term => haystack.includes(term));
  });
  if (inRankOrder || filters.sort === 'rank') return results;
  if (filters.sort === 'cost') return results.sort((a, b) => a.project.budgetMin - b.project.budgetMin || a.rank - b.rank);
  if (filters.sort === 'difficulty') return results.sort((a, b) => a.project.difficulty - b.project.difficulty || a.rank - b.rank);
  return results.sort((a, b) => b.project.effect - a.project.effect || a.rank - b.rank);
}

function pageHead(title, subtitle, actions = '', main = false) {
  const tag = main ? 'h2' : 'h1';
  return `<div class="section-head${main ? '' : ' page-top'}"><div><${tag} id="view-title" tabindex="-1">${title}</${tag}><p>${subtitle}</p></div>${actions ? `<div class="section-actions">${actions}</div>` : ''}</div>`;
}

function renderOverview() {
  const metrics = [
    ['list', '', '登録施策', count(state.projects.length), '件', `${new Set(state.projects.map(row => row.category)).size}カテゴリ`],
    ['target', 'amber', '優先度が高い施策', count(ranked().filter(row => row.priority === 'high').length), '件', '現在の評価条件に基づく'],
    ['wallet', '', '施策ごとの予算上限', count(state.settings.ceiling), '万円', '評価条件で変更可能'],
    ['group', 'blue', '四季彩の杜の年間延べ来園者', '129.3', '万人', '2025年度実績・前年比 −7.0％']
  ];
  overview.innerHTML = metrics.map(([icon, tone, label, value, unit, note]) => `<article class="metric"><span class="metric-icon ${tone}" data-icon="${icon}">${svg(icon)}</span><div><dl><dt>${label}</dt><dd><strong>${value}</strong><small>${unit}</small></dd></dl><p>${note}</p></div></article>`).join('');
}

function filterBar(compare = false) {
  return `<div class="filters${compare ? ' comparison-filters' : ''}" aria-label="絞り込み">
    <label class="search">${ic('search')}<input class="control" type="search" data-filter="query" aria-label="施策を検索" placeholder="施策名・内容・連携先・KPIで検索" value="${esc(filters.query)}"></label>
    <select class="control select" data-filter="category" aria-label="施策カテゴリ">${option('', 'すべてのカテゴリ', filters.category)}${categories.map(value => option(value, value, filters.category)).join('')}</select>
    <select class="control select" data-filter="budget" aria-label="予算帯">${option('', 'すべての予算帯', filters.budget)}${bands.map(([value, label]) => option(value, label, filters.budget)).join('')}</select>
    ${compare ? '' : `<select class="control select" data-filter="sort" aria-label="並び順">${[['rank','優先順位順'],['cost','概算の下限が低い順'],['difficulty','実施しやすい順'],['effect','期待効果が高い順']].map(([key, label]) => option(key, label, filters.sort)).join('')}</select>`}
  </div>`;
}

function resultLine(length) {
  return `<div class="result-line"><span role="status"><strong>${length}</strong> / ${state.projects.length} 件表示${filters.budget ? ' · 概算幅が選択した予算帯に重なる施策' : ''}</span>${filters.query || filters.category || filters.budget ? action('reset-filters', '絞り込みを解除', null, 'text-button') : ''}</div>`;
}

function card(entry) {
  const { project, rank, score } = entry;
  const [icon, tone] = categoryIcons[project.category];
  return `<article class="project-card">
    <div class="project-top"><span class="category-icon ${tone}" data-icon="${icon}">${svg(icon)}</span><span class="category-label">${esc(project.category)}</span>${priorityPill(entry)}</div>
    <h3>${esc(project.title)}</h3><p class="summary">${esc(project.summary)}</p>
    <dl class="project-meta"><div><dt>概算コスト</dt><dd>${budget(project)}</dd></div><div><dt>実施難易度</dt><dd>${project.difficulty} / 5</dd></div><div><dt>総合評価</dt><dd>${score} 点 · ${rank}位</dd></div></dl>
    <div class="project-bottom"><button class="text-button" data-action="details" data-id="${esc(project.id)}">企画詳細を見る</button><button class="edit-action" data-action="edit" data-id="${esc(project.id)}" aria-label="${esc(project.title)}を編集">${ic('edit')}</button></div>
  </article>`;
}

function renderList() {
  view.innerHTML = pageHead('施策一覧', '企画の詳細、概算コスト、検証するKPIを確認・編集できます。', action('settings', '評価条件', 'settings') + action('add', '施策を追加', 'plus', 'button primary'), true) + filterBar() + '<div id="results"></div>';
  renderResults();
}

function emptyResults() {
  return `<div class="empty">${state.projects.length ? '条件に一致する施策がありません。' : '登録された施策がありません。'}<br>${state.projects.length ? action('reset-filters', '絞り込みを解除', null) : action('add', '施策を追加', 'plus', 'button primary')}</div>`;
}

function renderResults() {
  const results = document.querySelector('#results');
  const comparison = activeRoute === 'compare';
  const entries = filtered(comparison);
  results.innerHTML = resultLine(entries.length) + (entries.length ? (comparison ? compareContents(entries) : `<div class="cards">${entries.map(card).join('')}</div>`) : emptyResults());
}

function comparisonTable(entries, interactive = true) {
  const titles = ['順位', '施策', '優先度', '評価点', '概算コスト', '期待効果', '難易度'];
  return `<div class="table-wrap" tabindex="0" aria-label="施策別の評価表"><table><thead><tr>${titles.map(title => `<th scope="col">${title}</th>`).join('')}</tr></thead><tbody>${entries.map(entry => {
    const { project, rank, score } = entry;
    return `<tr><td><span class="rank-number">${rank}</span></td><td>${interactive ? `<button class="text-button" data-action="details" data-id="${esc(project.id)}">${esc(project.title)}</button>` : esc(project.title)}</td><td>${priorityPill(entry)}</td><td>${score} / 100</td><td>${budget(project)}</td><td>${project.effect} / 5</td><td>${project.difficulty} / 5</td></tr>`;
  }).join('')}</tbody></table></div>`;
}

function compareContents(entries) {
  const matrix = [];
  for (let effect = 5; effect >= 1; effect--) {
    for (let difficulty = 1; difficulty <= 5; difficulty++) {
      const dots = entries.filter(({ project }) => project.effect === effect && project.difficulty === difficulty);
      const tone = effect >= 4 && difficulty <= 3 ? ' favorable' : difficulty >= 4 && effect <= 3 ? ' caution' : '';
      matrix.push(`<div class="matrix-cell${tone}">${dots.map(({ project, rank }) => `<button class="matrix-dot" data-action="details" data-id="${esc(project.id)}" title="${esc(project.title)}" aria-label="${esc(project.title)}、期待効果${effect}、難易度${difficulty}">${rank}</button>`).join('')}</div>`);
    }
  }
  return `<div class="compare-stack"><section class="panel"><h2 class="subhead">優先順位</h2><p class="help">優先度、同じ優先度では総合点の順です。順位は登録施策全体の順位です。</p>${comparisonTable(entries)}</section>
    <section class="panel matrix-panel"><div class="matrix-top"><h2 class="subhead">期待効果 × 実施難易度</h2></div><p class="help">左上ほど期待効果が高く、実施しやすい位置です。番号を選ぶと詳細を確認できます。</p>
    <div class="matrix-wrap"><span class="axis-y">期待効果</span><div class="axis-ticks y" aria-hidden="true">${[5,4,3,2,1].map(tick => `<span>${tick}</span>`).join('')}</div><div class="matrix">${matrix.join('')}</div><div class="axis-ticks" aria-hidden="true">${[1,2,3,4,5].map(tick => `<span>${tick}</span>`).join('')}</div><p class="axis-x">実施難易度</p></div>
    <div class="matrix-legend" aria-label="施策の凡例">${entries.map(({ project, rank }) => `<button data-action="details" data-id="${esc(project.id)}"><b>${rank}</b>${esc(project.title)}</button>`).join('')}</div></section></div>`;
}

function renderCompare() {
  const weighted = Object.entries(state.settings.weights).map(([key, value]) => `${weightLabels[key]} ${value}`).join(' ／ ');
  view.innerHTML = pageHead('施策の比較・優先順位', '期待効果、実施難易度、予算を見比べ、取り組む順番を検討します。', action('settings', '評価条件を変更', 'settings', 'button primary')) +
    `<p class="notice">施策ごとの予算上限 ${count(state.settings.ceiling)}万円　·　配点の比率 ${weighted}</p>` + filterBar(true) + '<div id="results"></div>';
  renderResults();
}

function phasePlans(entries) {
  return phases.map(phase => {
    const members = entries.filter(({ project }) => project.phase === phase.id);
    const minimum = members.reduce((sum, { project }) => sum + project.budgetMin, 0);
    const maximum = members.reduce((sum, { project }) => sum + project.budgetMax, 0);
    return { ...phase, members, estimate: members.length ? yen(minimum, maximum) : '未計上' };
  });
}

function renderRoadmap() {
  view.innerHTML = pageHead('段階導入プラン', '小さく試し、KPIと実施条件を確認してから対象と規模を広げます。') +
    `<div class="phase-grid">${phasePlans(ranked()).map(phase => `<article class="panel phase-card"><div class="phase-top"><p>第${phase.id}段階 · ${esc(phase.period)}</p><h2>${esc(phase.title)}</h2></div>
       <div class="phase-body"><p>${esc(phase.description)}</p><p class="gate"><strong>次の判断に必要な条件</strong>${esc(phase.gate)}</p>
       <ul>${phase.members.length ? phase.members.map(({ project }) => `<li><button class="text-button" data-action="details" data-id="${esc(project.id)}">${esc(project.title)}</button></li>`).join('') : '<li>割り当て施策なし</li>'}</ul>
       <p><strong>登録施策の概算合計</strong>　${phase.estimate}</p></div></article>`).join('')}</div>
    <p class="notice">開始時期からの月数は仮置きです。各施策の段階を編集するとこの計画も更新されます。概算合計は各施策の費用幅を単純に合算しています。</p>`;
}

const evidence = [
  '市の年間目標は四季彩の杜全体で200万人。2025年度実績は目標の64.6％です。',
  '市の施設案内では、町田駅から最寄りの「薬師池」停留所までバスで約30分です。市の計画にも繁忙期の渋滞や駅からの案内が課題として挙がっています。',
  '薬師池にはやくし茶屋と軽食売店があり、西園にはカフェと農産物直売所があります。市の調査では飲食・休憩機能の充実を望む声がありました。',
  '2022年度の市の調査では、単一施設のみの利用は約22％。薬師池公園内の地点別回遊は実証で測ります。',
  '施設間の運営連携やイベントには実績があります。市の計画は、西園から他施設への誘導と一体的な情報発信を課題に挙げています。'
];
const contextKeys = ['visitors', 'goal', 'context', 'park', 'west'];

function renderContext() {
  view.innerHTML = pageHead('現状と課題', '町田市の公表資料から現状を確認し、施策の実証で検証する項目を絞ります。') +
    `<div class="context-summary"><section class="panel"><h2 class="subhead">四季彩の杜全体の年間延べ来園者数</h2><p class="help">市の年間目標 ${count(attendanceGoal)}人</p><div class="year-list">${attendance.map(([year, value]) => `<div class="year-row"><span>${year}年度</span><div class="bar" aria-hidden="true"><span style="width:${value / attendanceGoal * 100}%"></span></div><strong>${count(value)}人</strong></div>`).join('')}</div><p class="source-inline">${sourceLink('visitors')} ／ ${sourceLink('goal')}</p></section>
    <section class="panel"><h2 class="subhead">実証で共通して測ること</h2><p>来園者数に加え、初来園、公共交通の利用、園内の完走、西園への到達、対象店舗の利用を確認します。</p><p class="gate"><strong>比較条件</strong>通常日の同季節・同曜日を基準とし、天候と他イベントの影響を記録します。来園の延べ集計とアンケート回答者数は区別します。</p></section></div>
    <div class="challenge-grid">${challenges.map((challenge, index) => `<article class="panel"><h3>${esc(challenge.title)}</h3><p>${esc(challenge.description)}</p><p style="margin-top:7px">${evidence[index]}</p><p class="gate"><strong>実証での確認</strong>${esc(challenge.measure)}</p></article>`).join('')}</div>
    <section class="panel sources"><h2 class="subhead">参照資料</h2>${scopedLinks(Object.keys(sources))}</section>`;
}

const assumptions = '概算コストと施策別KPIは検討用の仮置きです。見積、権利、会場、共催条件は個別に確認します。';

function readableFields(project) {
  return [...contentFields.slice(0, 4), ['budget', '概算コスト'], ...contentFields.slice(4, 5), ['ratings', '評価入力'], ...contentFields.slice(5)].map(([key, label]) => [label, key === 'budget' ? budget(project) : key === 'ratings' ? `期待効果 ${project.effect}／5、実施難易度 ${project.difficulty}／5、交通・回遊 ${project.access}／5、準備 ${project.readiness}／5` : project[key]]);
}

function fieldMarkup(fields) {
  return `<dl class="fields">${fields.map(([label, value]) => `<div class="field"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
}

function proposalEntries() {
  return proposalScope === 'filtered' ? filtered(true) : ranked();
}

function renderProposal() {
  const entries = proposalEntries();
  const refs = [...new Set([...contextKeys, ...entries.flatMap(({ project }) => projectSources[project.id] ?? [])])];
  view.innerHTML = pageHead('提案書出力', '現在の施策、優先順位、段階導入を出力用にまとめます。') +
    `<div class="proposal-controls"><label for="proposal-scope">掲載する施策</label><select class="control select" id="proposal-scope">${option('all', '登録施策すべて', proposalScope)}${option('filtered', '現在の絞り込み結果', proposalScope)}</select>${action('print', '印刷・PDF', 'print', 'button primary')}${action('copy', 'テキストをコピー', 'copy')}${action('markdown', 'Markdownを保存', 'download')}</div>
    <article class="proposal-document"><h2>薬師池公園 活用提案書</h2><p>指定管理者向け検討資料 · 掲載 ${entries.length}件</p><p class="notice">${assumptions}</p>
    <h3>現状と課題</h3><ul>${challenges.map((item, index) => `<li><strong>${esc(item.title)}</strong>　${esc(item.description)} ${evidence[index]}</li>`).join('')}</ul>
    <h3>施策の比較と優先順位</h3><p>施策ごとの予算上限 ${count(state.settings.ceiling)}万円　·　${Object.entries(state.settings.weights).map(([key, value]) => `${weightLabels[key]} ${value}`).join(' ／ ')}</p>${entries.length ? comparisonTable(entries, false) : '<p>掲載対象の施策はありません。</p>'}
    <h3>段階導入と実施判断</h3><ol>${phasePlans(entries).map(phase => `<li><strong>${esc(phase.title)}（${esc(phase.period)}）</strong><br>${esc(phase.description)}<br>判断条件　${esc(phase.gate)}<br>施策　${phase.members.map(({ project }) => esc(project.title)).join('、') || '割り当てなし'}<br>概算合計　${phase.estimate}</li>`).join('')}</ol>
    <h3>施策の詳細</h3>${entries.map(entry => `<section class="proposal-project"><h4>${entry.rank}位　${esc(entry.project.title)}</h4><p>${priorityPill(entry)}　${esc(entry.project.status)}　${entry.score}点</p>${fieldMarkup(readableFields(entry.project))}</section>`).join('') || '<p>掲載対象の施策はありません。</p>'}
    <h3>参照資料</h3>${scopedLinks(refs)}</article>`;
}

function exportText(markdown) {
  const entries = proposalEntries();
  const heading = (level, value) => markdown ? `${'#'.repeat(level)} ${value}` : value;
  const clean = value => markdown ? value.replace(/[\\`*_{}\[\]<>#|]/g, '\\$&') : value;
  const rows = [heading(1, '薬師池公園 活用提案書'), `指定管理者向け検討資料 · 掲載 ${entries.length}件`, assumptions, '', heading(2, '現状と課題')];
  challenges.forEach((item, index) => rows.push(`- ${item.title}　${item.description} ${evidence[index]}`, `  実証での確認　${item.measure}`));
  rows.push('', heading(2, '施策の比較と優先順位'), `施策ごとの予算上限 ${count(state.settings.ceiling)}万円`, Object.entries(state.settings.weights).map(([key, value]) => `${weightLabels[key]} ${value}`).join(' ／ '));
  entries.forEach(entry => rows.push(`- ${entry.rank}位　${clean(entry.project.title)}　${priorityLabels[entry.priority]}　${entry.score}点　${budget(entry.project)}　難易度 ${entry.project.difficulty}／5`));
  if (!entries.length) rows.push('掲載対象の施策はありません。');
  rows.push('', heading(2, '段階導入と実施判断'));
  phasePlans(entries).forEach(phase => rows.push(`- ${phase.title}（${phase.period}）`, `  ${phase.description}`, `  判断条件　${phase.gate}`, `  施策　${phase.members.map(({ project }) => clean(project.title)).join('、') || '割り当てなし'}`, `  概算合計　${phase.estimate}`));
  rows.push('', heading(2, '施策の詳細'));
  entries.forEach(entry => {
    rows.push('', heading(3, clean(entry.project.title)), `${priorityLabels[entry.priority]}　${entry.project.status}　${entry.score}点`);
    readableFields(entry.project).forEach(([label, value]) => rows.push(`- ${label}　${clean(value).replace(/\r?\n/g, '\n  ')}`));
  });
  rows.push('', heading(2, '参照資料'));
  const refs = [...new Set([...contextKeys, ...entries.flatMap(({ project }) => projectSources[project.id] ?? [])])];
  refs.forEach(key => rows.push(markdown ? `- [${sources[key][0]}](${sources[key][1]})` : `- ${sources[key][0]}　${sources[key][1]}`));
  return rows.join('\n') + '\n';
}

const views = { projects: renderList, compare: renderCompare, roadmap: renderRoadmap, context: renderContext, proposal: renderProposal };

function render() {
  const isHome = activeRoute === 'projects';
  hero.hidden = !isHome;
  overview.hidden = !isHome;
  if (isHome) renderOverview();
  document.querySelectorAll('[data-route]').forEach(link => {
    if (link.dataset.route === activeRoute) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  views[activeRoute]();
}

function syncRoute(focus = false) {
  const route = location.hash.slice(1);
  if (!routes.includes(route) && activeRoute && route) return;
  const nextRoute = routes.includes(route) ? route : 'projects';
  if (nextRoute === activeRoute) return;
  activeRoute = nextRoute;
  if (dialog.open) dialog.close();
  render();
  if (focus) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.querySelector(activeRoute === 'projects' ? '#main' : '#view-title').focus({ preventScroll: true });
  }
}

const closeButton = `<button class="button icon-only" type="button" data-action="close" aria-label="閉じる">${ic('close')}</button>`;
const cancelButton = action('close', 'キャンセル', null);
let pendingImport;

function openDialog(title, body, footer, mode = '') {
  const header = `<header class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2>${closeButton}</header>`;
  const inner = `${header}<div class="dialog-body">${body}</div><footer class="dialog-foot">${footer}</footer>`;
  dialog.innerHTML = mode ? `<form data-form="${mode}">${inner}</form>` : inner;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  (dialog.querySelector('[autofocus]') ?? dialog.querySelector('.dialog-head button'))?.focus({ preventScroll: true });
}

function detail(id) {
  const entry = ranked().find(row => row.project.id === id);
  if (!entry) return;
  const { project, rank, score } = entry;
  const keys = projectSources[id] ?? [];
  const body = `<div class="dialog-pills">${statusPill(project.status)}${priorityPill(entry)}<span class="pill">${rank}位 · ${score}点</span><span class="pill">${esc(project.category)}</span><span class="pill">第${project.phase}段階</span>${project.priority !== 'auto' ? '<span class="pill">優先度を手動指定</span>' : ''}</div>
    ${fieldMarkup(readableFields(project))}<p class="notice">${assumptions}</p>${keys.length ? `<h3 class="subhead">参照資料</h3>${scopedLinks(keys)}` : ''}`;
  openDialog(project.title, body, `<button class="button" data-action="close">閉じる</button><button class="button primary" data-action="edit" data-id="${esc(id)}">${ic('edit')}施策を編集</button>`);
}

function inputField(label, name, value, config = '') {
  return `<label>${label}<input class="control" required name="${name}" value="${esc(value)}" ${config}></label>`;
}

function selectField(label, name, value, options) {
  return `<label>${label}<select class="control select" name="${name}">${options.map(([key, title]) => option(key, title, value)).join('')}</select></label>`;
}

function edit(id) {
  const project = state.projects.find(row => row.id === id);
  if (id && !project) return;
  const data = project ?? { title: '', category: '音声AR', status: '構想', phase: 1, priority: 'auto', budgetMin: '', budgetMax: '', effect: 3, difficulty: 3, access: 3, readiness: 3 };
  const ratings = (left, right) => [[1, `1 ／ ${left}`], [2, '2'], [3, '3'], [4, '4'], [5, `5 ／ ${right}`]];
  const selectList = list => list.map(item => [item, item]);
  const body = `<p class="help">金額は万円単位です。評価入力と優先度は比較・段階導入・提案書に反映されます。</p><div class="form-grid">
    <input type="hidden" name="id" value="${esc(id)}">
    <label class="span-2">施策名<input class="control" name="title" autofocus required maxlength="110" value="${esc(data.title)}"></label>
    ${selectField('カテゴリ', 'category', data.category, selectList(categories))}
    ${selectField('状態', 'status', data.status, selectList(statuses))}
    ${selectField('導入段階', 'phase', data.phase, phases.map(phase => [phase.id, `第${phase.id}段階 · ${phase.title}`]))}
    ${selectField('優先度', 'priority', data.priority, Object.entries(manualPriorities))}
    ${inputField('概算コストの下限（万円）', 'budgetMin', data.budgetMin, 'type="number" min="0" max="1000000" step="1"')}
    ${inputField('概算コストの上限（万円）', 'budgetMax', data.budgetMax, 'type="number" min="0" max="1000000" step="1"')}
    ${contentFields.map(([key, label]) => `<label class="${['summary','story','kpi','concerns'].includes(key) ? 'span-2' : ''}">${label}<textarea class="control" name="${key}" required maxlength="4000">${esc(data[key])}</textarea></label>`).join('')}
    <p class="span-2 field-heading">比較に使う評価</p>
    ${selectField('期待効果', 'effect', data.effect, ratings('小さい', '大きい'))}
    ${selectField('実施難易度', 'difficulty', data.difficulty, ratings('実施しやすい', '難しい'))}
    ${selectField('交通・回遊への寄与', 'access', data.access, ratings('小さい', '大きい'))}
    ${selectField('準備の進み具合', 'readiness', data.readiness, ratings('構想段階', '実施準備済み'))}
    </div><p class="form-error" role="alert"></p>`;
  const remove = project ? `<button class="button danger" type="button" data-action="confirm-delete" data-id="${esc(id)}">削除</button>` : '';
  openDialog(project ? '施策を編集' : '施策を追加', body, `${remove}${cancelButton}<button class="button primary" type="submit">保存する</button>`, 'project');
}

function settings() {
  const current = state.settings;
  const body = `<p class="help">予算の上限と評価の配点比率を変えると、全施策の総合点を再計算します。配点の合計に合わせて100点に換算します。</p><div class="form-grid settings-form">
  ${inputField('施策ごとの予算上限（万円）', 'ceiling', current.ceiling, 'type="number" min="1" max="1000000" step="1" autofocus')}
  <p class="span-2 field-heading">評価の配点比率</p>
  ${Object.entries(weightLabels).map(([key, label]) => inputField(label, key, current.weights[key], 'type="number" min="0" max="100" step="1"')).join('')}
  </div><p class="notice">期待効果、交通・回遊、準備は入力値÷5。実施しやすさは（6−難易度）÷5。予算は上限÷概算額の上限（最大1）。各配点比率を掛けた値を合算し、100点に換算します。自動優先度は75点以上が高、55〜74点が中、54点以下が低です。手動指定がある施策は指定した優先度で並びます。</p><p class="form-error" role="alert"></p>`;
  openDialog('評価条件', body, `${action('default-settings', '初期値を入力', null)}${cancelButton}<button class="button primary" type="submit">適用する</button>`, 'settings');
}

function confirmDelete(id) {
  const project = state.projects.find(row => row.id === id);
  if (!project) return;
  openDialog('施策を削除しますか？', `<p>「${esc(project.title)}」をこのブラウザの施策台帳から削除します。</p>`, `<button class="button" data-action="edit" data-id="${esc(id)}">編集に戻る</button><button class="button danger" data-action="delete" data-id="${esc(id)}">削除する</button>`);
}

function submitForm(event) {
  const form = event.target;
  if (!form.dataset.form) return;
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  try {
    if (form.dataset.form === 'project') {
      const isNew = !data.id;
      data.id ||= `project-${crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
      for (const key of ['phase', 'budgetMin', 'budgetMax', 'effect', 'difficulty', 'access', 'readiness']) data[key] = Number(data[key]);
      const rows = isNew ? [...state.projects, data] : state.projects.map(row => row.id === data.id ? data : row);
      state = validateState({ ...state, projects: rows });
      save(isNew ? '施策を追加しました。' : '施策を更新しました。');
    } else {
      const weights = Object.fromEntries(Object.keys(weightLabels).map(key => [key, Number(data[key])]));
      if (!Object.values(weights).some(Boolean)) throw new Error('評価の配点を1項目以上入力してください。');
      state = validateState({ ...state, settings: { ceiling: Number(data.ceiling), weights } });
      save('評価条件を変更し、優先順位を再計算しました。');
    }
    dialog.close();
    render();
    document.querySelector('#view-title').focus({ preventScroll: true });
  } catch (error) {
    form.querySelector('.form-error').textContent = error.message;
  }
}

function download(content, filename, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

async function copyProposal() {
  const content = exportText(false);
  try {
    await navigator.clipboard.writeText(content);
    notify('提案書のテキストをコピーしました。');
  } catch {
    openDialog('提案書のテキスト', '<p class="help">選択済みのテキストをコピーできます。</p><textarea class="control" rows="12" aria-label="提案書のテキスト" readonly></textarea>', action('close', '閉じる', null));
    const area = dialog.querySelector('textarea');
    area.value = content;
    area.focus();
    area.select();
  }
}

async function inspectImport() {
  const file = importFile.files[0];
  importFile.value = '';
  if (!file) return;
  try {
    pendingImport = validateState(JSON.parse(await file.text()));
    openDialog('データを読み込みますか？', `<p>ファイル内の${pendingImport.projects.length}件の施策と評価条件で、このブラウザの現在のデータを置き換えます。</p>`, `${cancelButton}${action('apply-import', '置き換えて読み込む', null, 'button primary')}`);
  } catch (error) {
    notify(error instanceof SyntaxError ? 'JSONファイルを読み取れませんでした。' : error.message);
  }
}

const handlers = {
  add: () => edit(''), edit, details: detail, settings, 'confirm-delete': confirmDelete,
  'reset-filters': () => {
    Object.assign(filters, { query: '', category: '', budget: '' });
    render();
    view.querySelector('[data-filter="query"]').focus();
  },
  'default-settings': () => {
    const form = dialog.querySelector('form');
    Object.entries({ ceiling: defaults.ceiling, ...defaults.weights }).forEach(([key, value]) => { form.elements.namedItem(key).value = value; });
    form.querySelector('.form-error').textContent = '';
  },
  close: () => dialog.close(),
  delete: id => {
    state = { ...state, projects: state.projects.filter(project => project.id !== id) };
    save('施策を削除しました。');
    dialog.close();
    render();
    document.querySelector('#view-title').focus({ preventScroll: true });
  },
  print: () => window.print(), copy: copyProposal,
  markdown: () => download(exportText(true), '薬師池公園-活用提案書.md', 'text/markdown;charset=utf-8'),
  backup: () => download(JSON.stringify(state, null, 2), '薬師池公園-施策データ.json', 'application/json'),
  import: () => importFile.click(),
  'apply-import': () => {
    if (!pendingImport) return;
    state = pendingImport;
    pendingImport = undefined;
    Object.assign(filters, { query: '', category: '', budget: '' });
    save('施策と評価条件を読み込みました。');
    dialog.close();
    render();
  }
};

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (button) handlers[button.dataset.action]?.(button.dataset.id);
});
document.addEventListener('submit', submitForm);
view.addEventListener('input', event => {
  if (event.target.dataset.filter !== 'query') return;
  filters.query = event.target.value;
  renderResults();
});
view.addEventListener('change', event => {
  const { filter } = event.target.dataset;
  if (filter && filter !== 'query') {
    filters[filter] = event.target.value;
    renderResults();
  } else if (event.target.id === 'proposal-scope') {
    proposalScope = event.target.value;
    renderProposal();
    document.querySelector('#proposal-scope').focus({ preventScroll: true });
  }
});
importFile.addEventListener('change', inspectImport);
window.addEventListener('hashchange', () => syncRoute(true));
window.addEventListener('storage', event => {
  if (event.key !== storageKey || dialog.open) return;
  try {
    state = event.newValue ? validateState(JSON.parse(event.newValue)) : freshState();
    render();
  } catch {
    notify('別のタブの変更を読み込めませんでした。');
  }
});

document.querySelectorAll('[data-icon]').forEach(element => { element.innerHTML = svg(element.dataset.icon); });
updateStorageLabel();
syncRoute();
