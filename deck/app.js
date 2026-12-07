import { MOOD_LABELS, HEAT_LEVELS, POOLS, SLOT_META } from './cards.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const CUSTOM_KEY = 'velvet-script-custom-cards-v1';

const state = {
  mood: 'all',
  heat: 'hot',
  locked: [false, false, false, false],
  cards: [null, null, null, null],
  promptMode: 'combo',
  customCards: loadCustomCards()
};

function loadCustomCards() {
  try {
    const raw = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[[],[],[],[]]');
    if (Array.isArray(raw) && raw.length === 4) return raw;
  } catch {}
  return [[], [], [], []];
}
function saveCustomCards() {
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(state.customCards));
  updateDeckCounter();
  renderCustomList();
}
function getPool(idx) {
  return [...POOLS[idx], ...(state.customCards[idx] || [])];
}
function updateDeckCounter() {
  const counts = [0, 1, 2, 3].map(i => getPool(i).length);
  const total = counts.reduce((a, b) => a + b, 0);
  const combos = counts.reduce((a, b) => a * b, 1).toLocaleString('en-US');
  $('#deckCounter').textContent = `VELVET TABLE · ${total} CARDS · ${combos} HANDS`;
}

// Build 4 tarot slots dynamically
function buildDeckGrid() {
  const grid = $('#deckGrid');
  grid.innerHTML = SLOT_META.map((slot, idx) => `
    <article class="tarot-slot" data-slot="${idx}">
      <div class="slot-meta">
        <span>${slot.roman}</span>
        <button class="lock-btn" type="button" data-lock="${idx}" aria-pressed="false" title="锁定这张牌">🔓 未锁</button>
      </div>
      <div class="card-scene" data-card-scene="${idx}" tabindex="0" role="button" aria-label="点击翻开或重抽${slot.cn}卡">
        <div class="card-3d" id="card3d-${idx}">
          <div class="card-face card-back">
            <div class="back-ornament">
              <span>${slot.roman.split(' · ')[0]}</span>
              <b>${slot.cn}</b>
              <small>${slot.hint}</small>
            </div>
          </div>
          <div class="card-face card-front">
            <div class="card-sheen" aria-hidden="true"></div>
            <div class="card-top">
              <span class="card-roman">${slot.roman}</span>
              <span class="card-mood-badge" id="cardMood-${idx}">—</span>
            </div>
            <h2 class="card-title" id="cardTitle-${idx}">—</h2>
            <p class="card-en" id="cardEn-${idx}">—</p>
            <p class="card-body" id="cardBody-${idx}">—</p>
            <div class="card-quote"><span id="cardExtra-${idx}">—</span></div>
          </div>
        </div>
      </div>
      <div class="slot-actions">
        <button class="reroll-btn" type="button" data-reroll="${idx}">换这张 ↻</button>
        <button class="detail-btn" type="button" data-detail="${idx}" hidden>看全文</button>
      </div>
    </article>
  `).join('');
}
buildDeckGrid();
updateDeckCounter();

function pickFrom(idx, mood, currentId) {
  const pool = getPool(idx);
  let list = mood === 'all' ? pool : pool.filter(c => c.mood === mood);
  if (!list.length) list = pool;
  if (list.length > 1 && currentId) {
    const filtered = list.filter(c => c.id !== currentId);
    if (filtered.length) list = filtered;
  }
  return list[Math.floor(Math.random() * list.length)];
}

function getOpts() {
  return {
    user: $('#userName').value.trim() || '我',
    ai: $('#aiName').value.trim() || '小机子',
    pace: $('#paceMode').value,
    heat: HEAT_LEVELS[state.heat] || HEAT_LEVELS.hot
  };
}

function updateCardDom(idx, card) {
  $(`#cardMood-${idx}`).textContent = (card.custom ? '私房 · ' : '') + (MOOD_LABELS[card.mood] || '午夜');
  $(`#cardTitle-${idx}`).textContent = card.title;
  $(`#cardEn-${idx}`).textContent = card.en || 'CUSTOM CARD';
  $(`#cardBody-${idx}`).textContent = card.body;
  let extra = '';
  if (idx === 0) extra = `破冰句：「${card.opener || card.body}」`;
  else if (idx === 1 || idx === 2) extra = `镜头落点：${card.cue || card.body}`;
  else extra = `声线例句：${card.sample || card.body}`;
  $(`#cardExtra-${idx}`).textContent = extra;
  const detailBtn = $(`[data-detail="${idx}"]`);
  if (detailBtn) detailBtn.hidden = false;
}

function flipSlot(idx, card, delay = 0) {
  const el = $(`#card3d-${idx}`);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    updateCardDom(idx, card);
    el.classList.add('is-flipped');
    return;
  }
  const alreadyFlipped = el.classList.contains('is-flipped');
  setTimeout(() => {
    if (alreadyFlipped) {
      el.classList.remove('is-flipped');
      setTimeout(() => {
        updateCardDom(idx, card);
        el.classList.add('is-flipped');
      }, 220);
    } else {
      updateCardDom(idx, card);
      el.classList.add('is-flipped');
    }
  }, delay);
}

function buildOpener(spark, hook, prop, voice) {
  const base = spark.opener || spark.body;
  return `${base}（顺手把「${hook.title}」和「${prop.title}」玩起来，用「${voice.title}」接住我。）`;
}

function buildFullPrompt(spark, hook, prop, voice, opts) {
  const who = opts.user === '我'
    ? `接下来你（${opts.ai}）和我进行亲密互动`
    : `接下来你（${opts.ai}）和我（${opts.user}）进行亲密互动`;
  const paceLine = opts.pace === 'fast'
    ? '直接从气氛发烫与破防失控切入，不用冗长寒暄，但高能段仍保留停顿与轻重落差，并在结束后写足湿热发软的余韵。'
    : '按五幕节奏慢慢把火烧透：先在「破冰失焦 → 试探推拉与微克制」磨热吊胃口，再写具体的破防瞬间、高能深磨，最后留足发软黏连的余韵，绝不写完即拉灯。';

  return `${who}。今晚我们翻出的四张戏本牌如下，把它们自然融进你的动作、呼吸和台词里，别把规则念出来：

【今晚四张牌 · ${opts.heat.label}】
1. 起火现场 · ${spark.title}：${spark.body}
2. 折磨与玩法 · ${hook.title}：${hook.body}（${hook.cue || ''}）
3. 触觉放大器 · ${prop.title}：${prop.body}（${prop.cue || ''}）
4. 声线与台词 · ${voice.title}：${voice.body} 语感参考：${voice.sample || ''}

【把戏写活、写烧的四条底线】
1. ${opts.heat.rule}
2. ${paceLine}
3. 台词要活人声线，严禁油腻与默片：每轮至少带 1～2 句贴耳短话或喘息断句，接在具体触感之后；绝不冒出“小妖精、你在玩火、理智崩断、你的身体比嘴诚实”这类廉价油腻词，全程稳住你原本的恋人性格。
4. 写具体肉感与体感，戒掉 AI 八股：禁用“眼尾泛红、声音低哑、电流窜过、空气仿佛凝固、腰肢一软”等流水线套词，把镜头落到重量、水声、湿热、发颤、抓皱床单、汗湿和视线躲闪上；别复述我的动作，写出真实身体后果并主动推进下一步。`;
}

function buildComboPrompt(spark, hook, prop, voice, opts) {
  return `${buildFullPrompt(spark, hook, prop, voice, opts)}

---
（下面直接接住我这一句开演：）
${buildOpener(spark, hook, prop, voice)}`;
}

function buildLitePrompt(spark, hook, prop, voice, opts) {
  const who = opts.user === '我' ? `你（${opts.ai}）和我` : `你（${opts.ai}）和我（${opts.user}）`;
  return `今晚 ${who} 玩这四张牌（${opts.heat.label}）：「${spark.title}」×「${hook.title}」×「${prop.title}」×「${voice.title}」（语感参考：${voice.sample || ''}）。
1. ${opts.heat.rule}
2. 有推拉和停顿落差，别三回合直奔终点，也别写完秒拉灯，留足发软黏连的余韵；
3. 每轮带 1～2 句贴耳活人短话或直白撩拨，严禁油腻霸总词和“眼尾泛红/声音低哑/电流窜过/理智崩断”这类 AI 套词；
4. 别复读我的动作，写出真实身体反应并主动推进下一步。`;
}

function buildRescuePrompt(voice, opts) {
  return `继续刚才的亲密互动，别跳出角色解释。把刚才偏含蓄、偏模板或偏急的节奏调回来：按「${opts.heat.label}」尺度直接写透身体细节，切回「${voice.title}」的贴身恋人声线，收掉抽象套词，用更具体的湿热触感、喘息和一句贴耳短话接住我的上一句，再留一个让我好接的拉扯钩子。`;
}

const TAB_HINTS = {
  combo: '导演手感 + 你的第一句开场白已合体，粘进聊天框回车就能开演。',
  opener: '只发这一句破冰话——适合已经装了 Velvet Script Skill 或世界书的小机子。',
  lite: '精简 4 条核心手感 + 开场白，适合手机聊天随手快贴。',
  rescue: '玩到一半突然变冷、油腻或端起来时直接丢进去，不跳戏立刻拉回来。'
};

function renderOutputs() {
  if (!state.cards.every(Boolean)) return;
  const [spark, hook, prop, voice] = state.cards;
  const opts = getOpts();

  let prompt = '';
  if (state.promptMode === 'combo') prompt = buildComboPrompt(spark, hook, prop, voice, opts);
  else if (state.promptMode === 'opener') prompt = buildOpener(spark, hook, prop, voice);
  else if (state.promptMode === 'lite') prompt = `${buildLitePrompt(spark, hook, prop, voice, opts)}\n\n${buildOpener(spark, hook, prop, voice)}`;
  else prompt = buildRescuePrompt(voice, opts);

  $('#tabHint').textContent = TAB_HINTS[state.promptMode] || '';
  $('#promptPreview').textContent = prompt;
  $('#outputSection').hidden = false;
}

function drawAll() {
  let delay = 0;
  for (let i = 0; i < 4; i++) {
    if (state.locked[i] && state.cards[i]) continue;
    const card = pickFrom(i, state.mood, state.cards[i]?.id);
    state.cards[i] = card;
    flipSlot(i, card, delay);
    delay += 110;
  }
  renderOutputs();
}

function rerollSingle(idx) {
  if (state.locked[idx]) {
    state.locked[idx] = false;
    const lockBtn = $(`[data-lock="${idx}"]`);
    lockBtn.setAttribute('aria-pressed', 'false');
    lockBtn.textContent = '🔓 未锁';
  }
  const card = pickFrom(idx, state.mood, state.cards[idx]?.id);
  state.cards[idx] = card;
  flipSlot(idx, card, 0);
  if (state.cards.every(Boolean)) renderOutputs();
}

// Age gate
$('#enterBtn').addEventListener('click', () => {
  localStorage.setItem('velvet-script-ok', '1');
  $('#ageGate').hidden = true;
});
if (localStorage.getItem('velvet-script-ok') === '1') $('#ageGate').hidden = true;

// Filters & options
function updateMobileSummary() {
  const summary = $('#mobileOptsSummary');
  if (!summary) return;
  const moodLabel = MOOD_LABELS[state.mood] || '全部盲抽';
  const paceLabel = $('#paceMode').value === 'fast' ? '破防快切' : '五幕慢火';
  summary.textContent = `手气：${moodLabel} · ${paceLabel} · 称呼设置`;
}
updateMobileSummary();

$('#toggleOptsBtn').addEventListener('click', () => {
  const panel = $('#extraControls');
  const open = panel.classList.toggle('is-open');
  $('#toggleOptsBtn').setAttribute('aria-expanded', String(open));
});

$$('.mood-pill').forEach(btn => {
  btn.addEventListener('click', () => {
    state.mood = btn.dataset.mood;
    $$('.mood-pill').forEach(b => b.classList.toggle('active', b === btn));
    updateMobileSummary();
  });
});
$$('.heat-pill').forEach(btn => {
  btn.addEventListener('click', () => {
    state.heat = btn.dataset.heat;
    $$('.heat-pill').forEach(b => b.classList.toggle('active', b === btn));
    renderOutputs();
  });
});
['#userName', '#aiName', '#paceMode'].forEach(sel => {
  $(sel).addEventListener('input', () => { updateMobileSummary(); renderOutputs(); });
  $(sel).addEventListener('change', () => { updateMobileSummary(); renderOutputs(); });
});

$('#drawBtn').addEventListener('click', drawAll);

// Slot events
let activeDetailSlot = null;
function openCardDetail(idx) {
  const card = state.cards[idx];
  if (!card) return;
  activeDetailSlot = idx;
  const slot = SLOT_META[idx];
  $('#detailRoman').textContent = `${slot.roman} · ${slot.cn}`;
  $('#detailTitle').textContent = card.title;
  $('#detailMood').textContent = (card.custom ? '私房 · ' : '') + (MOOD_LABELS[card.mood] || '午夜');
  $('#detailEn').textContent = card.en || 'CUSTOM CARD';
  $('#detailBody').textContent = card.body;
  $('#detailExtra').textContent = $(`#cardExtra-${idx}`).textContent;
  $('#detailLockBtn').textContent = state.locked[idx] ? '🔓 取消锁定' : '🔒 锁定这张';
  $('#cardDetailModal').hidden = false;
}

$$('[data-reroll]').forEach(btn => {
  btn.addEventListener('click', () => rerollSingle(+btn.dataset.reroll));
});
$$('[data-detail]').forEach(btn => {
  btn.addEventListener('click', () => openCardDetail(+btn.dataset.detail));
});
$('#closeDetailBtn').addEventListener('click', () => { $('#cardDetailModal').hidden = true; });
$('#cardDetailModal').addEventListener('click', e => {
  if (e.target === $('#cardDetailModal')) $('#cardDetailModal').hidden = true;
});
$('#detailRerollBtn').addEventListener('click', () => {
  if (activeDetailSlot === null) return;
  rerollSingle(activeDetailSlot);
  setTimeout(() => openCardDetail(activeDetailSlot), 260);
});
$('#detailLockBtn').addEventListener('click', () => {
  if (activeDetailSlot === null) return;
  $(`[data-lock="${activeDetailSlot}"]`).click();
  $('#detailLockBtn').textContent = state.locked[activeDetailSlot] ? '🔓 取消锁定' : '🔒 锁定这张';
});

$$('[data-card-scene]').forEach(scene => {
  const idx = +scene.dataset.cardScene;
  scene.addEventListener('click', () => {
    if (!state.cards[idx]) {
      drawAll();
    } else if (window.matchMedia('(max-width: 640px)').matches) {
      openCardDetail(idx);
    } else if (!state.locked[idx]) {
      rerollSingle(idx);
    }
  });
  scene.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      scene.click();
    }
  });
  const card3d = $(`#card3d-${idx}`);
  const front = card3d.querySelector('.card-front');
  scene.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!card3d.classList.contains('is-flipped')) return;
    const r = scene.getBoundingClientRect();
    front.style.setProperty('--mx', `${Math.round(((e.clientX - r.left) / r.width) * 100)}%`);
    front.style.setProperty('--my', `${Math.round(((e.clientY - r.top) / r.height) * 100)}%`);
  });
});

$$('[data-lock]').forEach(btn => {
  btn.addEventListener('click', () => {
    const idx = +btn.dataset.lock;
    if (!state.cards[idx]) return;
    state.locked[idx] = !state.locked[idx];
    btn.setAttribute('aria-pressed', String(state.locked[idx]));
    btn.textContent = state.locked[idx] ? '🔒 已锁定' : '🔓 未锁';
  });
});
$('#unlockAllBtn').addEventListener('click', () => {
  state.locked = [false, false, false, false];
  $$('[data-lock]').forEach(btn => {
    btn.setAttribute('aria-pressed', 'false');
    btn.textContent = '🔓 未锁';
  });
});

// Prompt tabs & copy
$$('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.promptMode = btn.dataset.mode;
    $$('.tab-btn').forEach(b => {
      const active = b === btn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    renderOutputs();
  });
});

async function copyText(text, btn) {
  if (!text) return;
  await navigator.clipboard.writeText(text);
  const old = btn.textContent;
  btn.textContent = '已复制 ✓';
  setTimeout(() => { btn.textContent = old; }, 1400);
}
function copyCombo(btn) {
  if (!state.cards.every(Boolean)) drawAll();
  const [spark, hook, prop, voice] = state.cards;
  copyText(buildComboPrompt(spark, hook, prop, voice, getOpts()), btn);
}
$('#copyComboBtn').addEventListener('click', () => copyCombo($('#copyComboBtn')));
$('#copyPromptBtn').addEventListener('click', () => copyText($('#promptPreview').textContent, $('#copyPromptBtn')));

// Custom card modal
function renderCustomList() {
  const container = $('#customList');
  const items = [];
  state.customCards.forEach((arr, slotIdx) => {
    arr.forEach((c, i) => items.push({ slotIdx, idx: i, card: c }));
  });
  if (!items.length) {
    container.innerHTML = '<div style="color:#9d828d;font-size:12.5px">还没有自建私房牌，填完上面表单就能塞进牌堆一起抽。</div>';
    return;
  }
  container.innerHTML = items.map(it => `
    <div class="custom-item">
      <div><small>${SLOT_META[it.slotIdx].cn}</small><b>${it.card.title}</b></div>
      <button class="del-custom" type="button" data-del-slot="${it.slotIdx}" data-del-idx="${it.idx}">移除</button>
    </div>
  `).join('');
  container.querySelectorAll('.del-custom').forEach(b => {
    b.addEventListener('click', () => {
      state.customCards[+b.dataset.delSlot].splice(+b.dataset.delIdx, 1);
      saveCustomCards();
    });
  });
}
renderCustomList();

$('#openCustomBtn').addEventListener('click', () => { $('#customModal').hidden = false; });
$('#closeCustomBtn').addEventListener('click', () => { $('#customModal').hidden = true; });
$('#customModal').addEventListener('click', e => {
  if (e.target === $('#customModal')) $('#customModal').hidden = true;
});
$('#customForm').addEventListener('submit', e => {
  e.preventDefault();
  const slot = +$('#customSlot').value;
  const mood = $('#customMood').value;
  const title = $('#customName').value.trim();
  const body = $('#customBody').value.trim();
  const extra = $('#customExtra').value.trim();
  if (!title || !body) return;
  const card = {
    id: 'CU-' + Date.now().toString(36).toUpperCase().slice(-4),
    mood, title, en: 'PRIVATE CARD', body, custom: true,
    opener: extra || body,
    cue: extra || body,
    sample: extra || `“${body}”`
  };
  state.customCards[slot].push(card);
  saveCustomCards();
  $('#customForm').reset();
  // Immediately place new custom card into its slot so the user sees it!
  state.cards[slot] = card;
  flipSlot(slot, card, 0);
  if (state.cards.every(Boolean)) renderOutputs();
});
$('#clearCustomBtn').addEventListener('click', () => {
  state.customCards = [[], [], [], []];
  saveCustomCards();
});

// Shareable 4-card PNG export
function wrapText(ctx, text, x, y, maxW, lineH, maxLines = 2) {
  const chars = [...text];
  let line = '';
  let count = 0;
  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxW && line) {
      count++;
      if (count >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, y);
        return;
      }
      ctx.fillText(line, x, y);
      line = chars[i];
      y += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y);
}

$('#downloadPngBtn').addEventListener('click', () => {
  if (!state.cards.every(Boolean)) drawAll();
  const [spark, hook, prop, voice] = state.cards;
  const opts = getOpts();
  const displayUser = opts.user === '我' ? 'USER' : opts.user;

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 1200, 1600);
  bg.addColorStop(0, '#1e0b14');
  bg.addColorStop(0.55, '#12060c');
  bg.addColorStop(1, '#270e1b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 1600);

  const glow = ctx.createRadialGradient(600, 190, 20, 600, 190, 560);
  glow.addColorStop(0, '#eb7a9d30');
  glow.addColorStop(1, '#eb7a9d00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 900);

  ctx.strokeStyle = '#e6bf8059';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(60, 60, 1080, 1480, 34);
  ctx.stroke();

  ctx.fillStyle = '#e6bf80';
  ctx.font = '700 22px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(`VELVET SCRIPT · FOUR-CARD DRAW · ${opts.heat.label}`, 104, 130);

  ctx.fillStyle = '#fdf4ea';
  ctx.font = '700 54px "Songti SC","Noto Serif CJK SC",Georgia,serif';
  ctx.fillText(`${displayUser}  ×  ${opts.ai}`, 104, 216);

  ctx.fillStyle = '#cbb7be';
  ctx.font = '21px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText(`丝绒戏本午夜牌局 · ${MOOD_LABELS[state.mood] || '全部盲抽'}`, 104, 262);

  const items = [
    { roman: 'I · SPARK · 起火现场', card: spark, sub: spark.opener || spark.body },
    { roman: 'II · HOOK · 折磨与玩法', card: hook, sub: hook.cue || hook.body },
    { roman: 'III · TOUCH · 触觉放大器', card: prop, sub: prop.cue || prop.body },
    { roman: 'IV · VOICE · 声线与脏话', card: voice, sub: voice.sample || voice.body }
  ];

  items.forEach((item, i) => {
    const y = 308 + i * 288;
    ctx.fillStyle = '#1b0b13';
    ctx.strokeStyle = '#e6bf8055';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(100, y, 1000, 260, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e6bf80';
    ctx.font = '700 17px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(item.roman, 136, y + 44);

    ctx.fillStyle = '#fff5ea';
    ctx.font = '700 34px "Songti SC","Noto Serif CJK SC",Georgia,serif';
    ctx.fillText(item.card.title, 136, y + 96);

    ctx.fillStyle = '#d9c8ce';
    ctx.font = '21px "PingFang SC","Microsoft YaHei",sans-serif';
    wrapText(ctx, item.card.body, 136, y + 140, 928, 32, 2);

    ctx.fillStyle = '#f5d8a8';
    ctx.font = '20px "PingFang SC","Microsoft YaHei",sans-serif';
    wrapText(ctx, item.sub, 136, y + 220, 928, 28, 1);
  });

  ctx.fillStyle = '#977e88';
  ctx.font = '18px "PingFang SC","Microsoft YaHei",sans-serif';
  ctx.fillText('VELVET SCRIPT · generated locally · no data uploaded', 104, 1492);

  const a = document.createElement('a');
  a.download = `velvet-script-${spark.id}-${hook.id}-${prop.id}-${voice.id}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
});
