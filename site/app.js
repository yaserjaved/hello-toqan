const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Canal houses: [picture, its height]
const HEIGHTS = { h1: 592, h2: 672, h3: 552, h4: 632, h5: 532, h6: 662, h7: 582, h8: 622, h9: 562 };
const ORDER = ['h9', 'h6', 'h3', 'h8', 'h5', 'h2', 'h7', 'h1', 'h4', 'h9', 'h5', 'h3', 'h6', 'h2', 'h8', 'h7', 'h1', 'h4', 'h9', 'h6', 'h3', 'h2'];
for (const row of $$('[data-row]')) {
  const night = row.dataset.row === 'night';
  row.innerHTML = ORDER.map((h, i) => `<span class="house" style="--h:${HEIGHTS[h]};--i:${Math.abs(i - 10)};--d:${(i * 7) % 11};--r:${i % 2 ? 5 : -5}deg"><img src="img/${h}.webp" alt="" ${night ? 'loading="lazy"' : ''}><img class="lit" ${night ? `src="img/${h}-n.webp" loading="lazy"` : `data-src="img/${h}-n.webp"`} alt=""></span>`).join('');
}

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

// Click the sun and the town goes to bed
const hero = $('.hero'), sky = $('#sky');
$('.stars').innerHTML = [[5, 25], [17, 48], [22, 24], [79, 23], [84, 44], [94, 27], [38, 62], [63, 61]].map(([x, y], i) => `<img src="img/star.webp" alt="" style="left:${x}%;top:${y}%;--i:${i}">`).join('');
sky.onclick = () => {
  $$('.lit[data-src]', hero).forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
  const n = hero.classList.toggle('dark'); document.body.classList.toggle('dark-nav', n); sky.classList.add('used');
  sky.setAttribute('aria-pressed', n); sky.setAttribute('aria-label', n ? 'Switch the scene to day' : 'Switch the scene to night');
};
// Houses hop when you touch them. The scene shifts a little with the pointer.
$$('.house').forEach(h => h.onpointerenter = () => { if (still || h.hop) return; h.hop = h.animate([{ translate: '0 0' }, { translate: '0 -14px', rotate: '-1.5deg' }, { translate: '0 0', rotate: '1deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 520, easing: 'ease-out' }); h.hop.onfinish = () => h.hop = null; });
if (!still && matchMedia('(hover:hover)').matches) hero.onpointermove = e => hero.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3));

// The menu: a boat sails along it as you read, and a paper slip marks where you are
const nav = $('#nav'), slip = $('.slip'), links = $$('.wide a'), spots = links.map(a => $(a.hash)); let due = false, here = null;
function mark(a) { slip.classList.toggle('on', !!a); if (a) { slip.style.width = a.offsetWidth + 'px'; slip.style.transform = `translateX(${a.offsetLeft}px)`; } }
function travel() {
  due = false; const max = document.documentElement.scrollHeight - innerHeight;
  nav.style.setProperty('--p', Math.min(1, scrollY / max)); nav.classList.toggle('on', scrollY > 30);
  let now = -1; spots.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) now = i; });
  if ($('#hello').getBoundingClientRect().top < innerHeight * .4) now = -1;
  if (links[now] !== here) { here?.removeAttribute('aria-current'); here = links[now]; here?.setAttribute('aria-current', 'true'); mark(here); }
}
addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(travel); } }, { passive: true });
addEventListener('resize', () => { travel(); mark(here); }); travel(); document.fonts?.ready.then(() => mark(here));
links.forEach(a => { a.onpointerenter = () => mark(a); }); $('.wide').onpointerleave = () => mark(here);
const menu = $('.menu'); $('.burger').onclick = () => menu.showModal();
menu.onclick = e => { if (e.target === menu || e.target.closest('a, .shut')) menu.close(); };

const copyFrom = async b => { const el = $('#' + b.dataset.copy), was = b.textContent; try { await navigator.clipboard.writeText(el.textContent); b.textContent = 'Copied'; setTimeout(() => b.textContent = was, 1600); } catch { getSelection().selectAllChildren(el); } };
$$('[data-copy]').forEach(b => b.onclick = () => copyFrom(b));
const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));

const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('.strips details, .cv, .night .town, .after-strips').forEach(e => seen.observe(e));

function confetti(at) {
  if (still) return; const colors = ['#e8472f', '#f3b233', '#4f9360', '#f3b3c3', '#fffdf8', '#2459c9'];
  for (let i = 0; i < 46; i++) { const p = document.createElement('i'); p.className = 'bit'; p.style.background = colors[i % 6]; at.append(p);
    const x = (Math.random() - .5) * 420, y = -80 - Math.random() * 230;
    p.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${x * .8}px,${y}px) rotate(${x}deg)`, offset: .35, easing: 'ease-in' }, { transform: `translate(${x}px,260px) rotate(${x * 4}deg)`, opacity: .9 }], { duration: 1900 + Math.random() * 900, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => p.remove(); }
}

// The three locks. Every result was seen on 22 December 2026 without an API key.
const LOCKS = [
  { title: 'The one-line switch gives a 404.',
    why: 'toqan.ai/router says to change one line and shows this baseURL. That isn’t the API address, and it’s probably the first thing people paste.',
    before: 'baseURL: "https://router.toqan.ai/v1"\nPOST /v1/chat/completions\n\n<b>404 Not Found</b>',
    fix: 'Show the address from your own migration guide, plus the model name format, right there on the page.',
    label: 'The address in the docs',
    after: 'POST router.toqan.ai/eu/v3/router/chat/completions\nmodel: "openai/gpt-4.1-mini"\n\n<i>401</i>  It’s there, and asks for a key.' },
  { title: 'Scripts get the docs in Portuguese.',
    why: 'A browser says which language it wants. Scripts and coding agents usually don’t, so they land on the Portuguese docs.',
    before: 'GET https://router.toqan.ai/docs\n\n<b>308</b>  to /docs/pt-BR/toqan/regions',
    fix: 'Portuguese first may be on purpose, for Brazil. I’d still send English when nobody asks, and link both at the top of llms.txt.',
    label: 'When I ask for English',
    after: 'GET https://router.toqan.ai/docs\nAccept-Language: en\n\n<i>302</i>  to /docs/toqan/regions' },
  { title: 'The tracing package isn’t on PyPI.',
    why: 'The Google ADK guide installs it first, and the tracing part of the OpenAI Agents guide needs it too. It isn’t on public PyPI, so both stop there.',
    before: 'pip install "toqan-ai-sdk[google-adk]"\n\nGET https://pypi.org/pypi/toqan-ai-sdk/json\n<b>404 Not Found</b>',
    fix: 'Publish it. Until then, lead with OpenInference. Your OpenAI Agents guide already shows that setup, and it installs today.',
    label: 'What installs today',
    after: 'pip install openinference-instrumentation-openai-agents\n\n<i>200</i>  It’s on PyPI.' },
];
const X = [120, 414, 704, 985], open = [false, false, false]; let at = 0;
const tabs = $$('.locks button'), gates = $$('.gate'), stage = $('#stage'), openBtn = $('#open');

function boatStop() { const i = open.indexOf(false); return i < 0 ? 3 : i; }
function sail() {
  const x = X[boatStop()], z = parseFloat(getComputedStyle(stage).getPropertyValue('--z')) || 1, W = stage.clientWidth, full = 1260 * z;
  const cam = full <= W ? (W - full) / 2 : Math.max(W - full, Math.min(0, W * (W < 500 ? .3 : .42) - (x + 66) * z));
  stage.style.setProperty('--x', x + 'px'); stage.style.setProperty('--cam', cam + 'px');
}
function show(i) {
  at = i; const l = LOCKS[i], done = open[i];
  tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; t.classList.toggle('done', open[n]); });
  $('#panel').setAttribute('aria-labelledby', 't' + i);
  $('#panel h3').textContent = l.title; $('.why').textContent = l.why; $('.before').innerHTML = l.before;
  $('.p-fix').textContent = done ? l.fix : ''; $('#panel').classList.toggle('done', done); $('.after-box').classList.toggle('wait', !done);
  $('.after-box .term-label').textContent = done ? l.label : 'Open lock ' + (i + 1) + ' to see what I’d change'; $('.after').innerHTML = l.after;
  const next = open.indexOf(false);
  $('.world').setAttribute('aria-label', `A paper boat on a canal. ${open.filter(Boolean).length} of 3 locks are open.`);
  openBtn.firstChild.textContent = !done ? 'Open lock ' + (i + 1) : next < 0 ? 'Start again' : 'Open lock ' + (next + 1);
  const spot = !done ? i : next; openBtn.style.left = (spot < 0 ? 1040 : [331, 621, 911][spot]) + 'px'; openBtn.classList.toggle('calm', next < 0);
  $$('.sign').forEach((g, n) => { g.classList.toggle('open', open[n]); g.classList.toggle('now', n === i && !done); });
}
function splash(i) {
  if (still) return;
  for (let k = 0; k < 16; k++) { const d = document.createElement('i'); d.className = 'drop'; d.style.left = [331, 621, 911][i] + 'px'; $('.world').append(d);
    const x = (Math.random() - .5) * 150, y = 40 + Math.random() * 90;
    d.animate([{ transform: 'translate(0,0) scale(.5)' }, { transform: `translate(${x * .7}px,${-y}px) scale(1)`, offset: .45, easing: 'ease-in' }, { transform: `translate(${x}px,46px) scale(.7)` }], { duration: 800 + Math.random() * 400, delay: Math.random() * 240, easing: 'ease-out', fill: 'backwards' }).onfinish = () => d.remove(); }
}
// The button sits on the canal itself, so the page never has to move to show you the boat.
openBtn.onclick = () => {
  if (open[at] && open.includes(false)) at = open.indexOf(false); // one click per lock
  if (!open[at]) {
    const from = boatStop(); open[at] = true; gates[at].classList.add('up'); splash(at); sail(); show(at);
    if (!still && boatStop() !== from) $('.s-boat').animate([{ rotate: '0deg' }, { rotate: '-5deg', offset: .2 }, { rotate: '3deg', offset: .55 }, { rotate: '-2deg', offset: .85 }, { rotate: '0deg' }], { duration: 2300, delay: 700, easing: 'ease-in-out' });
    if (!open.includes(false)) setTimeout(() => confetti($('.port')), still ? 0 : 2500);
  }
  else { open.fill(false); gates.forEach(g => g.classList.remove('up')); sail(); show(0); }
};
gates.forEach((g, i) => g.onclick = () => { show(i); if (!open[i]) openBtn.click(); });
function tablist(list, pick) {
  list.forEach((t, i) => {
    t.onclick = () => pick(i);
    t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + list.length) % list.length; pick(n); list[n].focus(); } };
  });
}
tablist(tabs, show);
show(0); sail(); addEventListener('resize', sail);

// One question through an agent loop
const STEPS = [
  ['Your code asks', 'You send the question, plus the tools the model may ask for. The descriptions matter, because that’s how it chooses.', '{\n  "question": "Is anything missing from\n               today’s delivery?",\n  "tools": [{\n    "name": "compare_delivery",\n    "description": "Compare the invoice\n      with what was counted",\n    "input_schema": {\n      "type": "object",\n      "properties": {\n        "day": { "type": "string" }\n      }\n    }\n  }]\n}'],
  ['The model asks for a tool', 'It can’t see your delivery, so it doesn’t answer yet. It replies with the tool it wants and what to put in.', '{\n  "id": "call_1",\n  "tool": "compare_delivery",\n  "input": { "day": "today" }\n}'],
  ['Your code decides', 'The model never runs anything itself. Your code reads the request and decides whether to run it. Permissions belong here, and so does a sandbox if the tool runs code.', 'if tool in allowed:\n    result = run(tool, input)\nelse:\n    result = "not allowed"'],
  ['The tool does the work', 'It’s a normal function. It gives back plain data. Your code sends that to the model with the same call id, so it knows which request was answered.', '{\n  "id": "call_1",\n  "invoiced": 6,\n  "counted": 5\n}'],
  ['The model answers', 'Now it knows enough. If it needed more, it would ask for another tool and go round again. No tool request means it’s done. Your code also limits the rounds, so it can’t loop forever.', '"One bottle is missing. You were\n billed for 6 and received 5."'],
];
let s = 0; const loop = $('.loop');
function step(n) {
  s = n; const [t, p, c] = STEPS[s]; loop.dataset.at = s; $$('figure', loop).forEach(f => f.classList.toggle('now', +f.dataset.c === [0, 1, 0, 2, 1][s])); $('#a-title').textContent = t; $('#a-text').textContent = p; $('#a-code').textContent = c;
  $('#a-count').textContent = `${s + 1} of ${STEPS.length}`; $('#a-back').disabled = s === 0; $('#a-next').textContent = s === STEPS.length - 1 ? 'Start again' : 'Next step';
}
$('#a-next').onclick = () => step((s + 1) % STEPS.length); $('#a-back').onclick = () => step(s - 1); step(0);

// Countess in paper
const MISSING = 3, box = $('#bottles'), out = $('#count-out'), btn = $('#count'); let n = 0;
box.innerHTML = Array.from({ length: 6 }, (_, i) => i === MISSING ? '<div class="b miss"><span>?</span><div class="gap"></div></div>' : `<div class="b"><span>${++n}</span><img src="img/bottle.webp" alt=""></div>`).join('');
btn.onclick = async () => {
  const all = $$('.b', box); all.forEach(b => b.classList.remove('on')); btn.disabled = true; out.textContent = 'Counting…';
  for (const b of [...all.filter(b => !b.matches('.miss')), all[MISSING]]) { await new Promise(r => setTimeout(r, still ? 0 : 260)); b.classList.add('on'); }
  out.textContent = 'Invoiced 6, counted 5. One is missing.'; btn.disabled = false; btn.textContent = 'Count again';
};

// Mark the CV for whatever they're looking for
const BEST = {
  ai: 'In short: I built Countess and the MCP server on this page, and I use AI tools every day.',
  ship: 'In short: apps you can open and try, and client work since 2021.',
  dev: 'In short: Git and Docker every day, a backend running in a container, and AWS.',
  teach: 'In short: I give talks, run workshops and write quickstarts. A UvA course will use my thesis app.',
  people: 'In short: I host events, and I started a student council for 750+ students.',
  team: 'In short: weekly sprints with founders, developers, interns and clients.',
};
const chips = $$('.chips button'), cv = $('.cv'), marked = $('.marked');
$$('[data-t]', cv).forEach(e => { const m = document.createElement('mark'); m.append(...e.childNodes); e.append(m); });
cv.classList.add('short'); $('.more-cv').onclick = () => { cv.classList.remove('short'); $('.cv h4').focus?.(); };
chips.forEach(c => c.onclick = () => {
  const on = c.getAttribute('aria-pressed') !== 'true', f = on ? c.dataset.f : null; let n = 0;
  press(chips, on ? c : null); if (on) cv.classList.remove('short'); marked.classList.toggle('on', on); cv.classList.toggle('marking', on);
  $$('[data-t]', cv).forEach(e => { const hit = on && e.dataset.t.split(' ').includes(f); e.classList.toggle('hit', hit); if (hit) e.style.setProperty('--n', n++); });
  marked.textContent = on ? BEST[f] + ' ' : '';
  if (on) { const b = document.createElement('button'); b.className = 'plain'; b.textContent = `Show me all ${n}`; b.onclick = () => $('.hit', cv).scrollIntoView({ block: 'center' }); marked.append(b); }
});

$$('.card').forEach(c => { const [f, k] = c.children; const set = o => { c.setAttribute('aria-expanded', o); f.setAttribute('aria-hidden', o); k.setAttribute('aria-hidden', !o); }; set(false); c.onclick = () => set(c.getAttribute('aria-expanded') !== 'true'); });

const QUICK = {
  curl: `curl https://router.toqan.ai/eu/v3/router/chat/completions \\
  -H "Authorization: Bearer $TOQAN_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "openai/gpt-4.1-mini",
    "messages": [{ "role": "user", "content": "Hello" }]
  }'`,
  py: `# pip install openai
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://router.toqan.ai/eu/v3/router",
    api_key=os.environ["TOQAN_API_KEY"],
)
answer = client.chat.completions.create(
    model="openai/gpt-4.1-mini",
    messages=[{"role": "user", "content": "Hello"}],
)
print(answer.choices[0].message.content)`,
  ts: `// npm install openai
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://router.toqan.ai/eu/v3/router",
  apiKey: process.env.TOQAN_API_KEY,
});
const answer = await client.chat.completions.create({
  model: "openai/gpt-4.1-mini",
  messages: [{ role: "user", content: "Hello" }],
});
console.log(answer.choices[0].message.content);`,
};
const langs = $$('[data-l]', $('.quick')); const lang = b => { press(langs, b); $('#q-code').textContent = QUICK[b.dataset.l]; };
langs.forEach(b => b.onclick = () => lang(b)); lang(langs[0]);

const lessonTabs = $$('.lessons button');
tablist(lessonTabs, i => lessonTabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; $('#lesson' + n).hidden = n !== i; }));

// A small MCP client. It asks the real server in mcp/ what it offers and builds the buttons and form from that.
const PV = '2025-11-25', hop = $('.hop'), status = $('.m-status'), offers = $('.offers'), form = $('.m-form'), answer = $('.m-answer');
let rpc = 0, live = null, trips = 0, item = null;
const pretty = o => JSON.stringify(o, null, 2).replace(/\\n/g, '\n');
async function post(msg) {
  const res = await fetch('mcp/', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...(msg.method !== 'initialize' && { 'MCP-Protocol-Version': PV }) }, body: JSON.stringify(msg) });
  if (res.status === 202) return null;
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}
async function ask(method, params) {
  const m = { jsonrpc: '2.0', id: ++rpc, method, ...(params && { params }) }, t = performance.now();
  const reply = await post(m); trips++;
  if (reply.error) throw new Error(reply.error.message);
  return { m, reply, ms: Math.round(performance.now() - t) };
}
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const KINDS = {
  tools: { title: 'Tools', about: 'Things the model can do', call: (i, a) => ['tools/call', { name: i.name, arguments: a }], button: 'Call the tool' },
  resources: { title: 'Resources', about: 'Things it can read', call: i => ['resources/read', { uri: i.uri }], button: 'Read it' },
  prompts: { title: 'Prompts', about: 'Ready-made requests', call: (i, a) => ['prompts/get', { name: i.name, arguments: a }], button: 'Get the prompt' },
};
const TRY = { question: ['Has he worked with Docker?', 'Does he know MCP?', 'Can he run a workshop?', 'Which languages does he speak?'], focus: ['teaching developers', 'MCP servers'] };
async function connect() {
  status.textContent = 'Connecting'; offers.replaceChildren();
  try {
    const hi = await ask('initialize', { protocolVersion: PV, capabilities: {}, clientInfo: { name: 'hello-toqan', version: '2.0.0' } });
    await post({ jsonrpc: '2.0', method: 'notifications/initialized' });
    const lists = await Promise.all(Object.keys(KINDS).map(k => ask(k + '/list')));
    status.textContent = `Connected to ${hi.reply.result.serverInfo.name} in ${hi.ms} ms`;
    Object.entries(KINDS).forEach(([k, kind], i) => {
      const g = el('div'); g.append(el('h3', kind.title), el('p', kind.about));
      lists[i].reply.result[k].forEach(it => { const b = el('button', it.title || it.name); b.setAttribute('aria-pressed', false); b.onclick = () => pick(k, it, b); g.append(b); });
      offers.append(g);
    });
    form.hidden = false; $('button', offers).click(); await run();
  } catch { live = null; status.textContent = 'The server didn’t answer. '; const b = el('button', 'Try again', 'plain'); b.onclick = () => live = connect(); status.append(b); form.hidden = true; }
}
function pick(k, it, b) {
  item = { k, it }; press($$('button', offers), b); $('h3', form).textContent = it.title || it.name; $('.m-about').textContent = it.description; $('.cut', form).textContent = KINDS[k].button;
  const props = it.inputSchema?.properties || Object.fromEntries((it.arguments || []).map(a => [a.name, a]));
  $('.m-fields').replaceChildren(...Object.entries(props).map(([name, p]) => {
    const l = el('label', p.description || name), f = el(p.enum ? 'select' : 'input'); f.name = name;
    if (p.enum) p.enum.forEach(v => f.append(el('option', v))); else { f.maxLength = p.maxLength || 200; f.value = TRY[name]?.[0] || ''; f.required = !!it.inputSchema?.required?.includes(name); f.autocomplete = 'off'; }
    l.append(f); const box = el('div'); box.append(l);
    if (!p.enum && TRY[name]) { const s = el('div', '', 'tries'); TRY[name].slice(1).forEach(q => { const t = el('button', q); t.type = 'button'; t.onclick = () => { f.value = q; form.requestSubmit(); }; s.append(t); }); box.append(s); }
    return box;
  }));
}
let turn = 0;
async function run() {
  const mine = ++turn, { k, it } = item, [method, params] = KINDS[k].call(it, Object.fromEntries(new FormData(form)));
  hop.classList.remove('back'); hop.classList.add('go');
  try {
    const [r] = await Promise.all([ask(method, params), new Promise(d => setTimeout(d, still ? 0 : 650))]);
    if (mine !== turn) return;
    const x = r.reply.result; $('#m-out').textContent = pretty(r.m); $('#m-in').textContent = pretty(r.reply);
    hop.classList.replace('go', 'back'); status.textContent = `Answered in ${r.ms} ms. ${trips} round trips so far.`;
    const hits = x.structuredContent?.matches;
    if (hits?.length) { const ul = el('ul'); hits.forEach((h, i) => { const li = el('li'); li.style.setProperty('--n', i); if (h.where) li.append(el('strong', h.where)); li.append(h.text); ul.append(li); }); answer.replaceChildren(ul); }
    else answer.replaceChildren(el('p', x.content?.[0].text || x.contents?.[0].text || x.messages?.[0].content.text, 'long'));
    $('.wire').scrollTop = 0;
  } catch (e) { if (mine === turn) { hop.classList.remove('go'); answer.replaceChildren(el('p', 'That didn’t work: ' + e.message)); } }
}
form.onsubmit = async e => { e.preventDefault(); await run(); if (innerWidth <= 900) $('.wire').scrollIntoView({ block: 'nearest', behavior: still ? 'instant' : 'smooth' }); }; form.hidden = true;
const views = $$('[data-v]'); views.forEach(b => b.onclick = () => { press(views, b); answer.hidden = b.dataset.v !== 'answer'; $('.m-raw').hidden = b.dataset.v !== 'raw'; });
$('#l1').addEventListener('click', () => live ||= connect());

// A toy router: a few plain rules, in order
const REQS = [['Translate this menu item', {}], ['Plan our database migration', { hard: true }], ['What’s our refund policy? (asked again)', { seen: true }], ['Summarise this invoice (the first model is down)', { hard: true, down: true }]];
function route({ seen, hard, down }) {
  if (seen) return ['cache', 'Same question, and the policy hasn’t changed, so the saved answer is still right.'];
  if (down) return ['backup', 'The first choice didn’t answer, so the router tries another and logs that it did.'];
  if (hard) return ['strong', 'Many steps, and mistakes are expensive. This is worth the better model.'];
  return ['small', 'Short and simple. A small model gets it right for a fraction of the price.'];
}
const reqs = $('.reqs'), lanes = $('.lanes');
reqs.innerHTML = REQS.map(([t], i) => `<button aria-pressed="false" data-i="${i}">${t}</button>`).join('');
function sendReq(i) {
  const [lane, why] = route(REQS[i][1]), all = $$('li[data-l]', lanes); $$('button', reqs).forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  lanes.style.setProperty('--lane', all.findIndex(l => l.dataset.l === lane)); all.forEach(l => l.classList.toggle('on', l.dataset.l === lane));
  $('.r-why').innerHTML = `<strong>${all.find(l => l.dataset.l === lane).textContent}.</strong> ${why}`;
}
reqs.onclick = e => { const b = e.target.closest('button'); if (b) sendReq(+b.dataset.i); }; sendReq(0);

// The ending, a small game: every tap hauls the rope, the current tugs back a little, and Yaser lands in the gap on the quay
{
  const near = $('#near'), mine = $('.mine'), mini = $('.mini'), rope = $('.rope path'), pull = $('#pull'), again = $('#again'), hd = $('#near-h'), line = $('#near-p'), mates = $$('.mate', near);
  const SAY = ['That’s me in the boat. Tap to pull me in.', 'I already live in Amsterdam, so this won’t take long.', 'And I can start right away. Keep pulling!'];
  let p = 0, v = 0, home = false, running = false, said = 0, last = 0, tapped = 0, began = 0, hover = false, m;
  const box = e => { const a = near.getBoundingClientRect(), b = e.getBoundingClientRect(); return { l: b.left - a.left, t: b.top - a.top, w: b.width, h: b.height }; };
  function measure() { // read the layout once, not on every frame
    const q = box($('.quay')), w = mine.offsetWidth, b = q.l - w * .9;
    m = { w, a: Math.min(near.clientWidth * .03, b - w * .28), b, base: near.clientHeight - parseFloat(getComputedStyle(mine).bottom), h: mine.offsetHeight, x2: q.l + 12, y2: q.t + q.h * .16 };
  }
  function draw() {
    const x = m.a + (m.b - m.a) * p, s = .5 + .5 * p, blur = Math.round((1 - p) * 9) / 2;
    mine.style.transform = `translate3d(${x.toFixed(2)}px,0,0) scale(${s.toFixed(4)})`; mine.style.filter = blur && !home ? `blur(${blur}px)` : 'none';
    const x1 = x + m.w * (.5 + .43 * s), y1 = m.base - m.h * .46 * s, sag = (m.x2 - x1) * .16 * Math.max(0, 1 - v * 3);
    rope.setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${((x1 + m.x2) / 2).toFixed(1)} ${((y1 + m.y2) / 2 + sag + 4).toFixed(1)} ${m.x2} ${m.y2}`);
    pull.style.setProperty('--f', (p * 100).toFixed(1) + '%');
    const n = Math.min(2, Math.floor(p * 3)); if (!home && n > said) { said = n; line.textContent = SAY[n]; }
  }
  function tick(now) {
    if (!running) return;
    const dt = Math.max(0, Math.min(.04, (now - last) / 1000)); last = now;
    const floor = said / 3; // what you've won, you keep
    v *= Math.exp(-3.4 * dt); p += v * dt;
    if (hover && !tapped && p < .28) p += (.285 - p) * 1.8 * dt; // a mouse nearby already draws the boat in a little
    else if (tapped && now - tapped > 900 && p > floor) p = Math.max(floor, p - .05 * dt);
    draw();
    if (p >= .985) return arrive();
    if (v < .002 && (tapped ? p <= floor + .0005 : !hover || p >= .28)) { v = 0; running = false; return; }
    requestAnimationFrame(tick);
  }
  const wake = () => { if (!running && !home) { running = true; last = performance.now(); requestAnimationFrame(tick); } };
  function haul() {
    if (home) return;
    const now = performance.now(); if (tapped && now - tapped < 60) return; // one touch, one pull
    if (!began) { began = now; pull.textContent = 'Pull!'; }
    tapped = now;
    if (still) { p = Math.min(1, p + .25); draw(); if (p >= .985) arrive(); return; }
    v = Math.min(.75, v + .42); wake();
    mates.forEach((e, i) => e.animate([{ transform: 'none' }, { transform: 'rotate(7deg) translateX(3px)', offset: .3 }, { transform: 'none' }], { duration: 320, delay: i * 25, easing: 'ease-out' }));
    pull.animate([{ scale: 1 }, { scale: .95, offset: .3 }, { scale: 1 }], { duration: 180 });
  }
  const place = () => { mini.style.transform = ''; const g = box($('.spot')), k = box(mini), dx = g.l + g.w / 2 - k.l - k.w / 2, dy = g.t + g.h - k.t - k.h; mini.style.transform = `translate(${dx}px,${dy}px)`; return [dx, dy, k.h]; };
  function arrive() {
    const secs = ((performance.now() - began) / 1000).toFixed(1);
    running = false; home = true; p = 1; v = 0; draw(); near.classList.add('home'); pull.textContent = 'Got me!'; pull.setAttribute('aria-disabled', 'true');
    const [dx, dy, h] = place(); mini.style.clipPath = 'none';
    if (!still) mini.animate([{ transform: 'none', clipPath: 'inset(-20% -20% 42% -20%)' }, { transform: `translate(${dx * .5}px,${dy - h * .9}px) rotate(14deg)`, clipPath: 'inset(-20%)', offset: .5, easing: 'ease-in' }, { transform: `translate(${dx}px,${dy}px)`, clipPath: 'inset(-20%)' }], { duration: 850, easing: 'ease-out' });
    setTimeout(() => { near.classList.add('cheer'); hd.textContent = 'Look at that, I fit.'; line.textContent = `It only took you ${secs} seconds. Shall we make it real?`; confetti($('.spot')); }, still ? 0 : 760);
    setTimeout(() => { again.hidden = false; }, 3200); // late and off to the side, so quick thumbs can't hit it
  }
  again.onclick = e => {
    e.stopPropagation(); again.hidden = true; home = false; p = v = said = tapped = began = 0; near.classList.remove('home', 'cheer'); mini.style.transform = mini.style.clipPath = '';
    hd.textContent = 'I’m closer than you think.'; line.textContent = SAY[0]; pull.textContent = 'Pull me closer'; pull.removeAttribute('aria-disabled'); pull.focus({ preventScroll: true }); draw();
  };
  near.addEventListener('click', haul); // a scroll never counts as a click
  pull.addEventListener('keydown', e => { if (e.repeat) e.preventDefault(); }); // holding Enter isn't pulling
  near.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = true; wake(); } });
  near.addEventListener('pointerleave', () => hover = false);
  addEventListener('resize', () => { measure(); draw(); if (home) place(); });
  measure(); draw(); addEventListener('load', () => { measure(); draw(); });
}
