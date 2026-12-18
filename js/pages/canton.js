import { $, $$, bootInnerPage } from '../common.js';

const WHATSAPP = '919898977266';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const FIELDS = [['Name', 'name'], ['Company', 'company'], ['Phone', 'phone'], ['City', 'city'], ['Email', 'email'],
  ['People', 'people'], ['Phase', 'phase'], ['Entry option', 'entry'], ['Products', 'products'], ['Budget', 'budget'], ['Message', 'message']];

function waText(form, cfg) {
  const f = new FormData(form);
  return `Hello Balar Overseas, I want to join the ${cfg.edition || 'Canton Fair'} delegation.\n\n`
    + FIELDS.map(([l, k]) => (f.get(k) ? `${l}: ${f.get(k)}\n` : '')).join('');
}

// simple line icons (24x24, stroke only) for the "Package includes" grid
const ICONS = {
  bed: '<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
  food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2 1-3 4-3 7v4h3"/>',
  bus: '<rect x="4" y="3" width="16" height="14" rx="2"/><path d="M4 11h16M7 21v-4M17 21v-4"/><circle cx="8" cy="14" r=".6"/><circle cx="16" cy="14" r=".6"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5L16 9.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  store: '<path d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M10 20v-5h4v5"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5a3 3 0 0 1 0 6M21 20c0-2.6-1.6-4.7-4-5.6"/>',
  box: '<path d="M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10"/>',
  chart: '<path d="M4 20h16M6 16l4-4 3 3 5-6M14 9h4v4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
};

function render(cfg) {
  $('#cfMeta').innerHTML = [cfg.edition, cfg.venue, cfg.departure].filter(Boolean).map((t) => `<span><b>${esc(t)}</b></span>`).join('');
  $('#cfWarn').textContent = cfg.datesNote || '';
  $('#cfDur').textContent = cfg.duration || '';
  if (cfg.price) $('#cfChip').textContent = `${cfg.price} · 7 Days / 6 Nights · takes 1 minute`;
  $('#cfPrice').textContent = cfg.price || '';
  $('#cfPriceNote').textContent = cfg.priceNote || '';
  $('#cfOpts').innerHTML = (cfg.options || []).map((o) => `<button type="button" class="cf-opt" data-v="${esc(o.name)}"><h4>${esc(o.name)}</h4><p>${esc(o.d)}</p><span class="cf-pick mono">Select this entry</span></button>`).join('');
  const BEN = ['users', 'box', 'chart', 'search', 'globe'];
  $('#cfBen').innerHTML = (cfg.benefits || []).map((t, i) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[BEN[i]] || ICONS.check}</svg><span>${esc(t)}</span></li>`).join('');
  $('#cfPhases').innerHTML = (cfg.phases || []).map((p) => `<article class="cf-phase">${p.image ? `<div class="cf-pimg"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" decoding="async" onerror="this.parentNode.remove()"></div>` : ''}<div class="cf-pbody"><h3>${esc(p.name)}</h3><span class="cf-date">${esc(p.dates)}</span><ul>${(p.themes || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div></article>`).join('');
  $('#cfPlanNote').textContent = cfg.planNote || '';
  $('#cfDays').innerHTML = (cfg.days || []).map((d) => `<li><b>${esc(d.t)}</b><span>${esc(d.d)}</span></li>`).join('');
  $('#cfInc').innerHTML = (cfg.included || []).map((x) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[x.i] || ICONS.check}</svg><span>${esc(x.t)}</span></li>`).join('');
  const not = (cfg.notIncluded || []).filter(Boolean);
  $('#cfNot').hidden = !not.length;
  $('#cfNot').innerHTML = not.length ? `<b>Not included:</b> ${not.map(esc).join(', ')}` : '';
  if (cfg.mapImage) { $('#cfMapImg').src = cfg.mapImage; $('#cfMap').hidden = false; }
}

function setupForm(cfg) {
  const form = $('#cfForm'), note = $('#cfNote'), send = $('#cfSend'), wa = $('#cfWa');
  const required = $$('[required]', form);
  // "Choose your entry" cards <-> the Entry option dropdown in the form
  const sel = form.elements.entry, cards = $$('.cf-opt');
  const mark = () => cards.forEach((c) => { const on = c.dataset.v === sel.value; c.classList.toggle('on', on); c.querySelector('.cf-pick').textContent = on ? 'Selected ✓' : 'Select this entry'; });
  cards.forEach((c) => c.addEventListener('click', () => {
    if (![...sel.options].some((o) => o.value === c.dataset.v || o.text === c.dataset.v)) return;
    sel.value = c.dataset.v; mark();
    $('#register').scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => form.elements.name.focus({ preventScroll: true }), 600);
  }));
  sel.addEventListener('change', mark);
  const say = (t, ok) => { note.textContent = t; note.style.color = ok ? '#1a9d55' : '#e23b3b'; };
  const valid = () => {
    let ok = true;
    required.forEach((el) => {
      const bad = el.type === 'checkbox' ? !el.checked : !el.value.trim();
      el.style.borderColor = bad ? '#e23b3b' : ''; if (bad) ok = false;
    });
    if (!ok) say('Please fill the fields marked * and tick the consent box.', false);
    return ok;
  };
  const openWa = () => window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waText(form, cfg))}`, '_blank', 'noopener');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!valid()) return;
    if (!cfg.sheetUrl) { say('Opening WhatsApp…', true); openWa(); return; }
    send.disabled = true; say('Sending…', true);
    const body = new URLSearchParams(new FormData(form));
    body.set('source', 'canton-fair page');
    try {
      await fetch(cfg.sheetUrl, { method: 'POST', mode: 'no-cors', body });
      form.reset(); say('Thank you! We received your registration and will call you within 24 hours.', true);
    } catch (err) {
      say('Could not send. Please use the WhatsApp button instead.', false);
    }
    send.disabled = false;
  });
  wa.addEventListener('click', (e) => { e.preventDefault(); if (valid()) { say('Opening WhatsApp…', true); openWa(); } });
}

bootInnerPage(async () => {
  let cfg = {};
  try { cfg = await (await fetch('data/canton.json', { cache: 'no-cache' })).json(); } catch (e) { cfg = {}; }
  render(cfg);
  setupForm(cfg);
});
