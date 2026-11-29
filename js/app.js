/* ==================================================================
   Pipeline CRM — application logic
   No framework, no build step. State lives in one object, is persisted
   to localStorage, and every view is a pure render of that state.
   ================================================================== */

'use strict';

const STORE_KEY = 'pipeline-crm-v1';

/* ------------------------------------------------------------- state */

let state = {
  companies: [], contacts: [], deals: [], activities: [],
  view: 'board',
  search: '',
  owner: 'all',
  sort: { key: 'value', dir: 'desc' },
  openDealId: null
};

function load() {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Only trust the shape we expect; anything else falls back to seed.
      if (parsed && Array.isArray(parsed.deals) && parsed.deals.length) {
        state.companies  = parsed.companies  || SEED_COMPANIES;
        state.contacts   = parsed.contacts   || SEED_CONTACTS;
        state.deals      = parsed.deals;
        state.activities = parsed.activities || [];
        return;
      }
    }
  } catch (err) {
    console.warn('Saved data could not be read, falling back to seed data.', err);
  }
  reseed();
}

function reseed() {
  state.companies  = structuredClone(SEED_COMPANIES);
  state.contacts   = structuredClone(SEED_CONTACTS);
  state.deals      = structuredClone(SEED_DEALS);
  state.activities = structuredClone(SEED_ACTIVITIES);
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      companies: state.companies, contacts: state.contacts,
      deals: state.deals, activities: state.activities
    }));
  } catch (err) {
    console.warn('Could not save to localStorage.', err);
  }
}

/* ----------------------------------------------------------- helpers */

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

const moneyShort = (n) => {
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(n >= 1e7 ? 0 : 2).replace(/\.00$/, '') + 'M';
  if (n >= 1e3) return '$' + Math.round(n / 1e3) + 'k';
  return '$' + Math.round(n);
};

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const initials = (name) => name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

function daysFromToday(iso) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const then = new Date(iso + 'T00:00:00');
  return Math.round((then - today) / 86400000);
}

function relativeDate(iso) {
  const d = daysFromToday(iso);
  if (d === 0)  return 'today';
  if (d === 1)  return 'tomorrow';
  if (d === -1) return 'yesterday';
  if (d < 0)    return Math.abs(d) + 'd overdue';
  if (d < 30)   return 'in ' + d + 'd';
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

/** A closed deal has no "overdue" state: show the date it actually closed.
    Only open deals get a relative, pressure-carrying label. */
function closeLabel(d) {
  if (d.stage === 'won' || d.stage === 'lost') {
    return new Date(d.closeDate + 'T00:00:00')
      .toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' });
  }
  return relativeDate(d.closeDate);
}

const companyById = (id) => state.companies.find((c) => c.id === id);
const contactById = (id) => state.contacts.find((p) => p.id === id);
const dealById    = (id) => state.deals.find((d) => d.id === id);
const stageById   = (id) => STAGES.find((s) => s.id === id);

const isOpen = (d) => d.stage !== 'won' && d.stage !== 'lost';

/** Deals after the search box and the owner filter, used by every view. */
function visibleDeals() {
  const q = state.search.trim().toLowerCase();
  return state.deals.filter((d) => {
    if (state.owner !== 'all' && d.owner !== state.owner) return false;
    if (!q) return true;
    const co = companyById(d.companyId);
    const ct = contactById(d.contactId);
    return [d.title, co && co.name, co && co.industry, ct && ct.name, d.owner]
      .filter(Boolean).join(' ').toLowerCase().includes(q);
  });
}

function nextActivity(dealId) {
  return state.activities
    .filter((a) => a.dealId === dealId && !a.done)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
}

function newId(prefix, list) {
  let n = list.length + 1;
  while (list.some((x) => x.id === prefix + String(n).padStart(2, '0'))) n++;
  return prefix + String(n).padStart(2, '0');
}

/* ------------------------------------------------------------ render */

function render() {
  $$('.nav-item').forEach((b) => b.classList.toggle('is-active', b.dataset.view === state.view));
  $$('.view').forEach((v) => v.classList.toggle('is-active', v.id === 'view-' + state.view));
  renderNavCounts();
  if (state.view === 'board')     renderBoard();
  if (state.view === 'deals')     renderDealsTable();
  if (state.view === 'companies') renderCompanies();
  if (state.view === 'contacts')  renderContacts();
  if (state.view === 'insights')  renderInsights();
}

function renderNavCounts() {
  $('#count-board').textContent     = state.deals.filter(isOpen).length;
  $('#count-deals').textContent     = state.deals.length;
  $('#count-companies').textContent = state.companies.length;
  $('#count-contacts').textContent  = state.contacts.length;
}

/* -------- board ---------------------------------------------------- */

function renderBoard() {
  const deals = visibleDeals();
  const open  = deals.filter(isOpen);
  const total = open.reduce((s, d) => s + d.value, 0);

  $('#board-summary').innerHTML =
    '<strong>' + money(total) + '</strong> in open pipeline across <strong>' +
    open.length + '</strong> deal' + (open.length === 1 ? '' : 's');

  const largest = Math.max(1, ...STAGES.map((s) =>
    deals.filter((d) => d.stage === s.id).reduce((sum, d) => sum + d.value, 0)));

  $('#board').innerHTML = STAGES.map((stage) => {
    const inStage = deals.filter((d) => d.stage === stage.id)
      .sort((a, b) => b.value - a.value);
    const sum = inStage.reduce((s, d) => s + d.value, 0);
    const pct = Math.round((sum / largest) * 100);

    const cards = inStage.length
      ? inStage.map(dealCard).join('')
      : '<p class="due" style="padding:6px 4px">No deals here.</p>';

    return (
      '<section class="col" data-stage="' + stage.id + '">' +
        '<header class="col-head">' +
          '<div class="col-title">' +
            '<span class="col-tick"></span>' +
            '<h3 class="col-name">' + stage.name + '</h3>' +
            '<span class="col-count">' + inStage.length + '</span>' +
          '</div>' +
          '<div class="col-value">' + money(sum) + '</div>' +
          '<div class="col-bar"><div class="col-bar-fill" style="width:' + pct + '%"></div></div>' +
        '</header>' +
        '<div class="col-body" data-drop="' + stage.id + '">' + cards + '</div>' +
      '</section>'
    );
  }).join('');
}

function dealCard(d) {
  const co  = companyById(d.companyId);
  const act = nextActivity(d.id);
  let due = '';
  if (act) {
    const days = daysFromToday(act.date);
    const cls = days < 0 ? ' is-overdue' : days <= 3 ? ' is-soon' : '';
    due = '<span class="due' + cls + '">' + escapeHtml(relativeDate(act.date)) + '</span>';
  }
  return (
    '<article class="card" draggable="true" data-deal="' + d.id + '" tabindex="0">' +
      '<div class="card-top">' +
        '<span class="card-company">' + escapeHtml(co ? co.name : 'Unknown') + '</span>' +
        '<span class="deal-value">' + money(d.value) + '</span>' +
      '</div>' +
      '<p class="card-title">' + escapeHtml(d.title) + '</p>' +
      '<div class="card-foot">' +
        '<span class="owner"><span class="avatar">' + initials(d.owner) + '</span>' + escapeHtml(d.owner) + '</span>' +
        due +
      '</div>' +
    '</article>'
  );
}

/* -------- deals table ---------------------------------------------- */

function sortDeals(list) {
  const { key, dir } = state.sort;
  const mul = dir === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    let av, bv;
    if (key === 'company') { av = (companyById(a.companyId) || {}).name || ''; bv = (companyById(b.companyId) || {}).name || ''; }
    else if (key === 'stage') { av = STAGES.findIndex((s) => s.id === a.stage); bv = STAGES.findIndex((s) => s.id === b.stage); }
    else { av = a[key]; bv = b[key]; }
    if (typeof av === 'string') return av.localeCompare(bv) * mul;
    return (av - bv) * mul;
  });
}

function stageChip(stageId) {
  const s = stageById(stageId);
  return '<span class="chip" data-stage="' + stageId + '"><span class="chip-dot"></span>' + s.name + '</span>';
}

function renderDealsTable() {
  const deals = sortDeals(visibleDeals());
  $('#deals-summary').innerHTML = '<strong>' + deals.length + '</strong> of ' + state.deals.length + ' deals shown';

  if (!deals.length) { $('#deals-body').innerHTML = emptyRow(6, 'No deals match this search.'); return; }

  $('#deals-body').innerHTML = deals.map((d) => {
    const co = companyById(d.companyId), ct = contactById(d.contactId);
    return (
      '<tr class="clickable" data-deal="' + d.id + '">' +
        '<td class="cell-strong">' + escapeHtml(co ? co.name : '—') + '</td>' +
        '<td class="cell-muted">' + escapeHtml(d.title) + '</td>' +
        '<td>' + stageChip(d.stage) + '</td>' +
        '<td class="cell-muted">' + escapeHtml(ct ? ct.name : '—') + '</td>' +
        '<td class="cell-muted">' + escapeHtml(d.owner) + '</td>' +
        '<td class="num">' + escapeHtml(closeLabel(d)) + '</td>' +
        '<td class="num cell-strong">' + money(d.value) + '</td>' +
      '</tr>'
    );
  }).join('');

  $$('#view-deals thead th.sortable').forEach((th) => {
    const caret = th.dataset.key === state.sort.key ? (state.sort.dir === 'asc' ? '▲' : '▼') : '';
    th.querySelector('.caret').textContent = caret;
  });
}

const emptyRow = (cols, msg) =>
  '<tr><td colspan="' + cols + '"><div class="empty"><p class="empty-title">Nothing to show</p><p>' + msg + '</p></div></td></tr>';

/* -------- companies & contacts -------------------------------------- */

function renderCompanies() {
  const q = state.search.trim().toLowerCase();
  const rows = state.companies
    .filter((c) => !q || (c.name + ' ' + c.industry + ' ' + c.country).toLowerCase().includes(q))
    .map((c) => {
      const deals = state.deals.filter((d) => d.companyId === c.id);
      const open  = deals.filter(isOpen);
      const value = open.reduce((s, d) => s + d.value, 0);
      const won   = deals.filter((d) => d.stage === 'won').reduce((s, d) => s + d.value, 0);
      return { c, openCount: open.length, value, won,
               people: state.contacts.filter((p) => p.companyId === c.id).length };
    })
    .sort((a, b) => b.value - a.value);

  $('#companies-summary').innerHTML = '<strong>' + rows.length + '</strong> companies';
  if (!rows.length) { $('#companies-body').innerHTML = emptyRow(6, 'No companies match this search.'); return; }

  $('#companies-body').innerHTML = rows.map(({ c, openCount, value, won, people }) =>
    '<tr>' +
      '<td class="cell-strong">' + escapeHtml(c.name) + '</td>' +
      '<td class="cell-muted">' + escapeHtml(c.industry) + '</td>' +
      '<td class="cell-muted">' + escapeHtml(c.country) + '</td>' +
      '<td class="num cell-muted">' + c.employees.toLocaleString('en-US') + '</td>' +
      '<td class="num cell-muted">' + people + '</td>' +
      '<td class="num cell-muted">' + openCount + '</td>' +
      '<td class="num cell-strong">' + money(value) + '</td>' +
      '<td class="num cell-muted">' + (won ? money(won) : '—') + '</td>' +
    '</tr>').join('');
}

function renderContacts() {
  const q = state.search.trim().toLowerCase();
  const rows = state.contacts.filter((p) => {
    const co = companyById(p.companyId);
    return !q || (p.name + ' ' + p.role + ' ' + (co ? co.name : '')).toLowerCase().includes(q);
  });

  $('#contacts-summary').innerHTML = '<strong>' + rows.length + '</strong> contacts';
  if (!rows.length) { $('#contacts-body').innerHTML = emptyRow(5, 'No contacts match this search.'); return; }

  $('#contacts-body').innerHTML = rows.map((p) => {
    const co = companyById(p.companyId);
    const dealCount = state.deals.filter((d) => d.contactId === p.id).length;
    return '<tr>' +
      '<td class="cell-strong">' + escapeHtml(p.name) + '</td>' +
      '<td class="cell-muted">' + escapeHtml(p.role) + '</td>' +
      '<td>' + escapeHtml(co ? co.name : '—') + '</td>' +
      '<td class="cell-muted">' + escapeHtml(p.email) + '</td>' +
      '<td class="cell-muted">' + escapeHtml(p.phone) + '</td>' +
      '<td class="num cell-muted">' + dealCount + '</td>' +
    '</tr>';
  }).join('');
}

/* -------- insights --------------------------------------------------- */

function renderInsights() {
  const deals  = visibleDeals();
  const open   = deals.filter(isOpen);
  const won    = deals.filter((d) => d.stage === 'won');
  const lost   = deals.filter((d) => d.stage === 'lost');
  const closed = won.length + lost.length;

  const openValue = open.reduce((s, d) => s + d.value, 0);
  const wonValue  = won.reduce((s, d) => s + d.value, 0);
  const winRate   = closed ? Math.round((won.length / closed) * 100) : 0;
  const avgDeal   = won.length ? wonValue / won.length : 0;

  $('#metrics').innerHTML = [
    metric('Open pipeline', moneyShort(openValue), open.length + ' active deals'),
    metric('Closed won', moneyShort(wonValue), won.length + ' deals signed'),
    metric('Win rate', winRate + '%', won.length + ' won of ' + closed + ' closed'),
    metric('Average won deal', moneyShort(avgDeal), 'across closed-won deals')
  ].join('');

  // Value by stage
  const byStage = STAGES.map((s) => ({
    stage: s,
    value: deals.filter((d) => d.stage === s.id).reduce((sum, d) => sum + d.value, 0)
  }));
  const maxStage = Math.max(1, ...byStage.map((r) => r.value));
  $('#chart-stage').innerHTML = byStage.map(({ stage, value }) =>
    '<div class="bar-row">' +
      '<span class="bar-label">' + stage.name + '</span>' +
      '<div class="bar-track"><div class="bar-fill" data-stage="' + stage.id + '" style="width:' +
        Math.round((value / maxStage) * 100) + '%"></div></div>' +
      '<span class="bar-value">' + moneyShort(value) + '</span>' +
    '</div>').join('');

  // Value by owner
  const byOwner = OWNERS.map((o) => ({
    owner: o,
    value: deals.filter((d) => d.owner === o && isOpen(d)).reduce((s, d) => s + d.value, 0)
  })).sort((a, b) => b.value - a.value);
  const maxOwner = Math.max(1, ...byOwner.map((r) => r.value));
  $('#chart-owner').innerHTML = byOwner.map(({ owner, value }) =>
    '<div class="bar-row">' +
      '<span class="bar-label">' + escapeHtml(owner) + '</span>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' +
        Math.round((value / maxOwner) * 100) + '%"></div></div>' +
      '<span class="bar-value">' + moneyShort(value) + '</span>' +
    '</div>').join('');

  renderAttention(open);

  // Funnel: how many deals have reached each stage or beyond
  const order = ['lead', 'qualified', 'demo', 'proposal', 'won'];
  const reached = order.map((id, i) =>
    deals.filter((d) => {
      const pos = order.indexOf(d.stage);
      return pos >= i && d.stage !== 'lost';
    }).length);
  const top = Math.max(1, reached[0]);

  $('#chart-funnel').innerHTML = order.map((id, i) => {
    const count = reached[i];
    const width = Math.max(3, Math.round((count / top) * 100));
    const drop = i > 0 && reached[i - 1]
      ? Math.round((count / reached[i - 1]) * 100) : null;
    return '<div class="funnel-row">' +
        '<span class="bar-label">' + stageById(id).name + '</span>' +
        '<div class="funnel-bar" style="width:' + width + '%">' + count + '</div>' +
      '</div>' +
      (drop !== null ? '<div class="funnel-drop">' + drop + '% carried through</div>' : '');
  }).join('');
}

/** Open deals that are slipping: an overdue task, or a close date in the past.
    This is the first thing a sales lead actually wants from a dashboard. */
function renderAttention(open) {
  const rows = open.map((d) => {
    const act = nextActivity(d.id);
    const actLate = act ? daysFromToday(act.date) : null;
    const closeLate = daysFromToday(d.closeDate);
    let why = null, hard = false;
    if (closeLate < 0) { why = 'Close date passed ' + Math.abs(closeLate) + 'd ago'; hard = true; }
    else if (actLate !== null && actLate < 0) { why = act.note + ' — ' + Math.abs(actLate) + 'd overdue'; hard = true; }
    else if (!act) { why = 'No follow-up scheduled'; }
    else if (actLate <= 2) { why = act.note + ' — due ' + relativeDate(act.date); }
    return why ? { d, why, hard } : null;
  }).filter(Boolean).sort((a, b) => b.hard - a.hard || b.d.value - a.d.value).slice(0, 7);

  const el = $('#chart-attention');
  if (!rows.length) { el.innerHTML = '<p class="cell-muted">Nothing slipping. Every open deal has a follow-up booked.</p>'; return; }

  el.innerHTML = rows.map(({ d, why, hard }) => {
    const co = companyById(d.companyId);
    return '<div class="attn-row clickable" data-deal="' + d.id + '">' +
      '<div><div class="attn-name">' + escapeHtml(co ? co.name : '—') + '</div>' +
      '<div class="attn-why' + (hard ? '' : ' is-soft') + '">' + escapeHtml(why) + '</div></div>' +
      '<span class="attn-value">' + money(d.value) + '</span></div>';
  }).join('');
}

const metric = (label, value, note) =>
  '<div class="metric"><div class="metric-label">' + label + '</div>' +
  '<div class="metric-value">' + value + '</div>' +
  '<div class="metric-note">' + note + '</div></div>';

/* ------------------------------------------------------------ drawer */

function openDeal(id) {
  const d = dealById(id);
  if (!d) return;
  state.openDealId = id;
  const co = companyById(d.companyId), ct = contactById(d.contactId);

  $('#drawer-company').textContent = co ? co.name : '—';
  $('#drawer-title').textContent   = d.title;
  $('#drawer-value').textContent   = money(d.value);

  $('#drawer-fields').innerHTML =
    field('Stage', '<select class="select" id="f-stage">' + STAGES.map((s) =>
      '<option value="' + s.id + '"' + (s.id === d.stage ? ' selected' : '') + '>' + s.name + '</option>').join('') + '</select>') +
    field('Value', '<input class="input" id="f-value" type="number" min="0" step="500" value="' + d.value + '">') +
    field('Owner', '<select class="select" id="f-owner">' + OWNERS.map((o) =>
      '<option' + (o === d.owner ? ' selected' : '') + '>' + o + '</option>').join('') + '</select>') +
    field('Close date', '<input class="input" id="f-close" type="date" value="' + d.closeDate + '">') +
    field('Contact', '<span class="field-value">' + escapeHtml(ct ? ct.name + ' · ' + ct.role : '—') + '</span>') +
    field('Email', '<span class="field-value cell-muted">' + escapeHtml(ct ? ct.email : '—') + '</span>') +
    field('Industry', '<span class="field-value cell-muted">' + escapeHtml(co ? co.industry : '—') + '</span>');

  $('#stage-criterion').textContent = stageById(d.stage).criterion;
  renderActivities(id);

  $('#scrim').classList.add('is-open');
  $('#drawer').classList.add('is-open');
  $('#drawer').setAttribute('aria-hidden', 'false');
  $('#f-stage').focus();
}

const field = (label, control) =>
  '<span class="field-label">' + label + '</span><span>' + control + '</span>';

function renderActivities(dealId) {
  const list = state.activities.filter((a) => a.dealId === dealId)
    .sort((a, b) => a.done - b.done || a.date.localeCompare(b.date));

  $('#activity-count').textContent = list.length + (list.length === 1 ? ' entry' : ' entries');

  $('#activity-list').innerHTML = list.length ? list.map((a) => {
    const overdue = !a.done && daysFromToday(a.date) < 0;
    return '<div class="act' + (a.done ? ' is-done' : '') + '" data-act="' + a.id + '">' +
      '<input class="act-check" type="checkbox"' + (a.done ? ' checked' : '') +
        ' aria-label="Mark activity done">' +
      '<div><p class="act-note">' + escapeHtml(a.note) + '</p>' +
        '<div class="act-meta"><span class="act-type">' + a.type + '</span>' +
        '<span class="act-date' + (overdue ? ' is-overdue' : '') + '">' + relativeDate(a.date) + '</span></div></div>' +
      '<button class="btn-quiet act-del" aria-label="Delete activity">&times;</button>' +
    '</div>';
  }).join('') : '<p class="cell-muted">No activity logged yet.</p>';
}

function closeDrawer() {
  state.openDealId = null;
  $('#drawer').classList.remove('is-open');
  $('#drawer').setAttribute('aria-hidden', 'true');
  $('#scrim').classList.remove('is-open');
}

/* ------------------------------------------------------------- modal */

function openNewDeal() {
  $('#nd-company').innerHTML = [...state.companies]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((c) => '<option value="' + c.id + '">' + escapeHtml(c.name) + '</option>').join('');
  $('#nd-owner').innerHTML = OWNERS.map((o) => '<option>' + o + '</option>').join('');
  $('#nd-stage').innerHTML = STAGES.map((s) => '<option value="' + s.id + '">' + s.name + '</option>').join('');
  syncModalContacts();
  $('#nd-title').value = '';
  $('#nd-value').value = '';
  const d = new Date(); d.setDate(d.getDate() + 30);
  $('#nd-close').value = d.toISOString().slice(0, 10);
  $('#nd-error').textContent = '';
  $('#scrim').classList.add('is-open');
  $('#modal').classList.add('is-open');
  $('#modal').setAttribute('aria-hidden', 'false');
  $('#nd-title').focus();
}

function syncModalContacts() {
  const companyId = $('#nd-company').value;
  const people = state.contacts.filter((p) => p.companyId === companyId);
  $('#nd-contact').innerHTML = people.length
    ? people.map((p) => '<option value="' + p.id + '">' + escapeHtml(p.name) + '</option>').join('')
    : '<option value="">No contacts yet</option>';
}

function closeModal() {
  $('#modal').classList.remove('is-open');
  $('#modal').setAttribute('aria-hidden', 'true');
  if (!state.openDealId) $('#scrim').classList.remove('is-open');
}

function createDeal() {
  const title = $('#nd-title').value.trim();
  const value = Number($('#nd-value').value);

  if (!title) { $('#nd-error').textContent = 'Give the deal a title so your team can find it.'; $('#nd-title').focus(); return; }
  if (!Number.isFinite(value) || value <= 0) { $('#nd-error').textContent = 'Enter a deal value above zero.'; $('#nd-value').focus(); return; }

  const deal = {
    id: newId('d', state.deals),
    companyId: $('#nd-company').value,
    contactId: $('#nd-contact').value || null,
    title, value,
    stage: $('#nd-stage').value,
    owner: $('#nd-owner').value,
    closeDate: $('#nd-close').value,
    createdAt: new Date().toISOString().slice(0, 10)
  };
  state.deals.push(deal);
  save(); closeModal(); render();
  toast('Deal created');
}

/* ------------------------------------------------------------- toast */

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('is-open');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-open'), 2200);
}

/* ------------------------------------------------------------ events */

function wire() {
  // Navigation
  $$('.nav-item').forEach((btn) => btn.addEventListener('click', () => {
    state.view = btn.dataset.view; render();
  }));

  // Search and filter
  $('#search').addEventListener('input', (e) => { state.search = e.target.value; render(); });
  $('#owner-filter').addEventListener('change', (e) => { state.owner = e.target.value; render(); });

  // New deal
  $('#btn-new-deal').addEventListener('click', openNewDeal);
  $('#nd-company').addEventListener('change', syncModalContacts);
  $('#nd-save').addEventListener('click', createDeal);
  $('#nd-cancel').addEventListener('click', closeModal);

  // Reset demo data
  $('#btn-reset').addEventListener('click', () => {
    reseed(); save(); closeDrawer(); render(); toast('Demo data restored');
  });

  // Open a deal from board or table
  document.addEventListener('click', (e) => {
    const card = e.target.closest('[data-deal]');
    if (card && !e.target.closest('.act')) openDeal(card.dataset.deal);
  });

  // Keyboard: Enter opens a focused card
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal(); closeDrawer(); }
    if (e.key === '/' && document.activeElement !== $('#search')) { e.preventDefault(); $('#search').focus(); }
    if (e.key === 'Enter') {
      const card = document.activeElement.closest && document.activeElement.closest('.card');
      if (card) openDeal(card.dataset.deal);
    }
  });

  // Drawer
  $('#scrim').addEventListener('click', () => { closeModal(); closeDrawer(); });
  $('#drawer-close').addEventListener('click', closeDrawer);

  $('#drawer-fields').addEventListener('change', (e) => {
    const d = dealById(state.openDealId);
    if (!d) return;
    if (e.target.id === 'f-stage') { d.stage = e.target.value; $('#stage-criterion').textContent = stageById(d.stage).criterion; }
    if (e.target.id === 'f-value') { const v = Number(e.target.value); if (v > 0) { d.value = v; $('#drawer-value').textContent = money(v); } }
    if (e.target.id === 'f-owner') d.owner = e.target.value;
    if (e.target.id === 'f-close') d.closeDate = e.target.value;
    save(); render();
  });

  $('#btn-delete-deal').addEventListener('click', () => {
    const d = dealById(state.openDealId);
    if (!d) return;
    state.deals = state.deals.filter((x) => x.id !== d.id);
    state.activities = state.activities.filter((a) => a.dealId !== d.id);
    save(); closeDrawer(); render(); toast('Deal deleted');
  });

  // Activities
  $('#activity-list').addEventListener('change', (e) => {
    if (!e.target.classList.contains('act-check')) return;
    const a = state.activities.find((x) => x.id === e.target.closest('.act').dataset.act);
    if (a) { a.done = e.target.checked; save(); renderActivities(state.openDealId); render(); }
  });

  $('#activity-list').addEventListener('click', (e) => {
    if (!e.target.classList.contains('act-del')) return;
    const id = e.target.closest('.act').dataset.act;
    state.activities = state.activities.filter((x) => x.id !== id);
    save(); renderActivities(state.openDealId); render();
  });

  $('#act-add-btn').addEventListener('click', addActivity);
  $('#act-note').addEventListener('keydown', (e) => { if (e.key === 'Enter') addActivity(); });

  // Table sorting
  $$('#view-deals thead th.sortable').forEach((th) => th.addEventListener('click', () => {
    const key = th.dataset.key;
    state.sort = state.sort.key === key
      ? { key, dir: state.sort.dir === 'asc' ? 'desc' : 'asc' }
      : { key, dir: key === 'value' ? 'desc' : 'asc' };
    render();
  }));

  wireDragAndDrop();
}

function addActivity() {
  const note = $('#act-note').value.trim();
  if (!note || !state.openDealId) return;
  state.activities.push({
    id: newId('a', state.activities),
    dealId: state.openDealId,
    type: $('#act-type').value,
    note,
    date: new Date().toISOString().slice(0, 10),
    done: false
  });
  $('#act-note').value = '';
  save(); renderActivities(state.openDealId); render();
}

/* Drag and drop between stage columns. Delegated, so it survives
   every re-render without rebinding per card. */
function wireDragAndDrop() {
  let draggedId = null;

  document.addEventListener('dragstart', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    draggedId = card.dataset.deal;
    card.classList.add('is-dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', draggedId);
  });

  document.addEventListener('dragend', (e) => {
    const card = e.target.closest('.card');
    if (card) card.classList.remove('is-dragging');
    $$('.col-body').forEach((c) => c.classList.remove('is-over'));
    draggedId = null;
  });

  document.addEventListener('dragover', (e) => {
    const zone = e.target.closest('[data-drop]');
    if (!zone) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    $$('.col-body').forEach((c) => c.classList.toggle('is-over', c === zone));
  });

  document.addEventListener('drop', (e) => {
    const zone = e.target.closest('[data-drop]');
    if (!zone) return;
    e.preventDefault();
    const id = draggedId || e.dataTransfer.getData('text/plain');
    const deal = dealById(id);
    if (!deal) return;
    const target = zone.dataset.drop;
    if (deal.stage === target) { $$('.col-body').forEach((c) => c.classList.remove('is-over')); return; }
    deal.stage = target;
    save(); render();
    toast(deal.title + ' moved to ' + stageById(target).name);
  });
}

/* --------------------------------------------------------------- go */

function init() {
  load();
  $('#owner-filter').innerHTML = '<option value="all">All owners</option>' +
    OWNERS.map((o) => '<option>' + o + '</option>').join('');
  wire();
  render();
}

document.addEventListener('DOMContentLoaded', init);
