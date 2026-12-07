/* CET138 ePortfolio - Kapil Dev Pudasaini
   Helpers first, then each demo. The code panels on the page are generated from
   the real functions and markup below, so what you read is what is running. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Code panels with copy buttons ---------- */
function dedent(text) {
  const lines = text.replace(/\t/g, '  ').split('\n');
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const indent = Math.min(...lines.filter(l => l.trim()).map(l => l.match(/^ */)[0].length));
  return lines.map(l => l.slice(indent)).join('\n');
}

function buildCodePanels() {
  $$('.codebox').forEach(box => {
    let code, lang;
    if (box.dataset.from) {
      code = dedent($(box.dataset.from).innerHTML.replace(/ class="live"/, ''));
      lang = 'html';
    } else {
      code = box.dataset.fn.split(' ').map(n => dedent(window[n].toString())).join('\n\n');
      lang = 'javascript';
    }
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'View code';
    const bar = document.createElement('div');
    bar.className = 'bar';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm btn-outline-ink';
    btn.textContent = 'Copy code';
    const pre = document.createElement('pre');
    const el = document.createElement('code');
    el.className = 'language-' + lang;
    el.textContent = code;
    pre.append(el);
    bar.append(btn);
    details.append(summary, bar, pre);
    box.append(details);
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(code); btn.textContent = 'Copied'; }
      catch { btn.textContent = 'Press Ctrl+C'; }
      setTimeout(() => (btn.textContent = 'Copy code'), 1500);
    });
  });
  if (window.hljs) $$('pre code').forEach(c => { if (c.id) return; hljs.highlightElement(c); });
}

/* ---------- Theme toggle (saved in localStorage) ---------- */
function applyTheme(t) {
  document.documentElement.setAttribute('data-bs-theme', t);
  $('#themeToggle i').className = t === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
}
function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch {}
  applyTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('#themeToggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.bsTheme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch {}
  });
}

/* ---------- Full stack: simulated request ---------- */
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function fakeApi(code) {                      // stands in for the back end
  const database = { CET138: { code: 'CET138', title: 'Full Stack Development', credits: 20 } };
  return new Promise((resolve, reject) => setTimeout(() => {
    const row = database[code];
    row ? resolve({ status: 200, body: row }) : reject({ status: 404, body: { error: 'Module not found' } });
  }, 600));
}

async function runRequest() {
  const code = $('#fsModule').value;
  const log = $('#fsLog');
  log.innerHTML = '';
  const say = (n, text) => {
    $$('.node').forEach(el => el.classList.toggle('on', +el.dataset.n === n));
    const li = document.createElement('li');
    li.textContent = text;
    log.append(li);
  };
  say(0, `User chooses ${code} and clicks the button.`); await sleep(700);
  say(1, `Frontend (JavaScript) sends: GET /api/modules/${code}`); await sleep(700);
  say(2, 'Backend receives the request and queries the database.'); await sleep(700);
  say(3, 'Database looks for a matching record.'); await sleep(500);
  try {
    const res = await fakeApi(code);
    say(2, `Backend replies: ${res.status} ${JSON.stringify(res.body)}`); await sleep(700);
    say(1, `Frontend renders: "${res.body.title}" (${res.body.credits} credits).`);
  } catch (err) {
    say(1, `Frontend shows an error message: ${err.status} ${err.body.error}.`);
  }
}

/* ---------- CSS playground ---------- */
function updatePlayground() {
  const v = id => $('#' + id).value;
  const box = $('#pgBox');
  box.style.padding = v('pgPad') + 'px';
  box.style.borderRadius = v('pgRad') + 'px';
  box.style.borderWidth = v('pgBor') + 'px';
  box.style.fontSize = v('pgFont') + 'px';
  box.style.borderColor = v('pgCol');
  ['Pad', 'Rad', 'Bor', 'Font'].forEach(k => ($('#pg' + k + 'V').textContent = v('pg' + k)));
  $('#pgCode').textContent =
`.box {
  padding: ${v('pgPad')}px;
  border: ${v('pgBor')}px solid ${v('pgCol')};
  border-radius: ${v('pgRad')}px;
  font-size: ${v('pgFont')}px;
}`;
}

function updateFlexGrid(mode) {
  const box = $('#fgBox');
  const jc = $('#fgJustify').value;
  box.className = 'fgbox mt-2 ' + mode;
  box.style.justifyContent = mode === 'flex' ? jc : '';
  $('#fgCode').textContent = mode === 'flex'
    ? `.container {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 0.5rem;\n  justify-content: ${jc};\n}`
    : `.container {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 0.5rem;\n}`;
  $('#fgJustify').disabled = mode === 'grid';
  $$('#fgDemo [data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
}

/* ---------- Bootstrap demos ---------- */
function updateBreakpoint() {
  const w = window.innerWidth;
  const name = w >= 1400 ? 'xxl' : w >= 1200 ? 'xl' : w >= 992 ? 'lg' : w >= 768 ? 'md' : w >= 576 ? 'sm' : 'xs';
  $('#bpName').textContent = `${name} (${w}px wide)`;
}

/* ---------- JavaScript section demos ---------- */
function setColour(hex) {
  const box = document.querySelector('#colBox');
  box.style.background = hex;
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;   // perceived brightness
  box.style.color = brightness > 140 ? '#000' : '#fff';
  box.textContent = `Background ${hex}`;
}

const topicsJson = `[
  {"name":"HTML","area":"front"},{"name":"CSS","area":"front"},
  {"name":"JavaScript","area":"front"},{"name":"Node.js","area":"back"},
  {"name":"REST APIs","area":"back"},{"name":"SQL databases","area":"back"}]`;

function renderTopics(area) {
  const topics = JSON.parse(topicsJson);
  const list = document.querySelector('#dynList');
  list.innerHTML = '';
  topics.filter(t => area === 'all' || t.area === area).forEach(t => {
    const li = document.createElement('li');
    li.textContent = `${t.name} (${t.area === 'front' ? 'front end' : 'back end'})`;
    list.append(li);
  });
}

async function loadTask() {
  const out = document.querySelector('#fetchOut');
  out.textContent = 'Loading...';
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/todos/1');
    if (!response.ok) throw new Error('Server responded ' + response.status);
    const data = await response.json();
    out.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    out.textContent = 'Could not load data: ' + error.message;
  }
}

/* ---------- Projects ---------- */
let calc = { a: null, op: null, cur: '' };
function operate(a, op, b) {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '×') return a * b;
  return b === 0 ? NaN : a / b;
}
function calcPress(key) {
  if (/[\d.]/.test(key)) calc.cur += key;
  else if (key === 'C') calc = { a: null, op: null, cur: '' };
  else {
    if (calc.cur !== '') {
      calc.a = calc.op ? operate(calc.a, calc.op, parseFloat(calc.cur)) : parseFloat(calc.cur);
      calc.cur = '';
    }
    calc.op = key === '=' ? null : key;
  }
  const shown = calc.cur !== '' ? calc.cur
    : calc.a === null ? '0'
    : Number.isNaN(calc.a) ? 'Error' : String(+calc.a.toFixed(8));
  document.querySelector('#calcOut').textContent = shown;
}

let todos = [];
try { todos = JSON.parse(localStorage.getItem('todos')) || []; } catch {}
function renderTodos() {
  const list = document.querySelector('#todoList');
  list.innerHTML = '';
  todos.forEach((t, i) => {
    const li = document.createElement('li');
    li.className = 'list-group-item d-flex align-items-center gap-2' + (t.done ? ' done' : '');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = t.done;
    box.className = 'form-check-input';
    box.setAttribute('aria-label', 'Complete ' + t.text);
    box.onchange = () => { t.done = box.checked; renderTodos(); };
    const label = document.createElement('span');
    label.className = 'flex-grow-1';
    label.textContent = t.text;
    const del = document.createElement('button');
    del.className = 'btn btn-sm btn-outline-secondary';
    del.textContent = 'Delete';
    del.setAttribute('aria-label', 'Delete ' + t.text);
    del.onclick = () => { todos.splice(i, 1); renderTodos(); };
    li.append(box, label, del);
    list.append(li);
  });
  try { localStorage.setItem('todos', JSON.stringify(todos)); } catch {}
}

let count = 0;
function changeCount(direction) {
  const step = parseInt(document.querySelector('#cStep').value, 10) || 1;
  count = direction === 0 ? 0 : count + direction * step;
  const out = document.querySelector('#cVal');
  out.textContent = count;
  out.classList.toggle('neg', count < 0);
}

function validateForm(form) {
  const rules = {
    vName: v => v.trim().length >= 2,
    vMail: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    vPass: v => v.length >= 8 && /\d/.test(v)
  };
  let allValid = true;
  for (const [id, isValid] of Object.entries(rules)) {
    const input = form.querySelector('#' + id);
    const ok = isValid(input.value);
    input.classList.toggle('is-valid', ok);
    input.classList.toggle('is-invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    allValid = allValid && ok;
  }
  return allValid;
}

/* ---------- Start-up: each page only wires up the demos it contains ---------- */
function on(sel, evt, fn) { const el = $(sel); if (el) el.addEventListener(evt, fn); }

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  buildCodePanels();

  on('#fsSend', 'click', runRequest);

  if ($('#pgDemo')) {
    $$('#pgDemo input').forEach(i => i.addEventListener('input', updatePlayground));
    updatePlayground();
    $$('#fgDemo [data-mode]').forEach(b => b.addEventListener('click', () => updateFlexGrid(b.dataset.mode)));
    on('#fgJustify', 'change', () => updateFlexGrid('flex'));
    updateFlexGrid('flex');
  }

  if ($('#bpName')) { updateBreakpoint(); addEventListener('resize', updateBreakpoint); }
  on('#bsAlertBtn', 'click', () => {
    $('#alertHost').innerHTML = '<div class="alert alert-success alert-dismissible fade show" role="alert">Saved successfully.<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>';
  });

  if ($('#colBox')) {
    $$('.swatch').forEach(b => b.addEventListener('click', () => setColour(b.dataset.c)));
    on('#colPick', 'input', e => setColour(e.target.value));
    setColour('#3d5f66');
  }
  if ($('#dynList')) { on('#dynFilter', 'change', e => renderTopics(e.target.value)); renderTopics('all'); }
  on('#fetchBtn', 'click', loadTask);

  if ($('#calcKeys')) {
    $('#calcKeys').innerHTML = ['7','8','9','÷','4','5','6','×','1','2','3','-','0','.','C','+','=']
      .map(k => `<button type="button" data-k="${k}"${k === '=' ? ' style="grid-column:span 4"' : ''}>${k}</button>`).join('');
    on('#calcKeys', 'click', e => { if (e.target.dataset.k) calcPress(e.target.dataset.k); });
  }

  if ($('#todoForm')) {
    on('#todoForm', 'submit', e => {
      e.preventDefault();
      const input = $('#todoIn');
      if (input.value.trim()) { todos.push({ text: input.value.trim(), done: false }); input.value = ''; renderTodos(); }
    });
    renderTodos();
  }

  on('#cInc', 'click', () => changeCount(1));
  on('#cDec', 'click', () => changeCount(-1));
  on('#cReset', 'click', () => changeCount(0));

  on('#valForm', 'submit', e => {
    e.preventDefault();
    $('#valMsg').textContent = validateForm(e.target) ? 'All fields are valid.' : 'Please fix the highlighted fields.';
  });
  on('#valForm', 'input', e => { if (e.target.classList.contains('is-invalid')) validateForm(e.currentTarget); });

  on('.demo-form', 'submit', e => {
    e.preventDefault();
    $('#formOut').textContent = 'Submitted: ' + JSON.stringify(Object.fromEntries(new FormData(e.target)));
  });

  const toTop = $('#toTop');
  addEventListener('scroll', () => (toTop.hidden = scrollY < 600));
  toTop.addEventListener('click', () => scrollTo({ top: 0 }));

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .08 });
    $$('.demo').forEach(el => { el.classList.add('reveal'); io.observe(el); });
  }
});
