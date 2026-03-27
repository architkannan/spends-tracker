// ─────────────────────────────────────────────
//  Constants
// ─────────────────────────────────────────────
const CATEGORIES = [
  "Aishwarya's Swiggy",
  "Archit's Swiggy",
  "Pet Related",
  "Medical",
  "Archit's Groceries",
  "Archit's Online Learning",
  "Archit's Supplements",
  "Archit's Phone Bill",
  "Donations",
  "Misc. Purchases"
];

const CATEGORY_ICONS = {
  "Aishwarya's Swiggy":      "🍔",
  "Archit's Swiggy":         "🛵",
  "Pet Related":             "🐾",
  "Medical":                 "💊",
  "Archit's Groceries":      "🛒",
  "Archit's Online Learning":"📚",
  "Archit's Supplements":    "💪",
  "Archit's Phone Bill":     "📱",
  "Donations":               "🤝",
  "Misc. Purchases":         "🛍️"
};

const PAYMENT_MODES = ["Cash", "UPI", "Credit Card"];
const CARD_TYPES    = ["Rupay", "Mastercard"];
const MONTHS        = ["January","February","March","April","May","June",
                       "July","August","September","October","November","December"];

const STORAGE_KEY = "expense_tracker_data";

// ─────────────────────────────────────────────
//  Data layer
// ─────────────────────────────────────────────
function loadExpenses() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}

function saveExpenses(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function addExpense(entry) {
  const data = loadExpenses();
  data.push({ ...entry, id: crypto.randomUUID() });
  saveExpenses(data);
}

function deleteExpense(id) {
  saveExpenses(loadExpenses().filter(e => e.id !== id));
}

// ─────────────────────────────────────────────
//  Export / Import
// ─────────────────────────────────────────────
function exportData() {
  const data = loadExpenses();
  if (data.length === 0) { showToast('No data to export'); return; }
  const json     = JSON.stringify(data, null, 2);
  const blob     = new Blob([json], { type: 'application/json' });
  const url      = URL.createObjectURL(blob);
  const today    = new Date().toISOString().split('T')[0];
  const a        = document.createElement('a');
  a.href         = url;
  a.download     = `expenses-${today}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`Exported ${data.length} record${data.length === 1 ? '' : 's'}`);
}

function importData(file) {
  const reader = new FileReader();
  reader.onload = e => {
    let parsed;
    try { parsed = JSON.parse(e.target.result); }
    catch { showToast('Invalid file — could not parse JSON'); return; }

    if (!Array.isArray(parsed)) { showToast('Invalid format — expected an array'); return; }

    // Validate each record has required fields
    const required = ['id', 'date', 'amount', 'category', 'paymentMode'];
    const invalid  = parsed.filter(r => required.some(k => !(k in r)));
    if (invalid.length > 0) {
      showToast(`${invalid.length} invalid record(s) found — import aborted`);
      return;
    }

    const existing = loadExpenses();
    // Merge: skip records whose id already exists
    const existingIds = new Set(existing.map(r => r.id));
    const newRecords  = parsed.filter(r => !existingIds.has(r.id));
    const merged      = [...existing, ...newRecords];
    saveExpenses(merged);
    showToast(`Imported ${newRecords.length} new record(s) — ${parsed.length - newRecords.length} duplicate(s) skipped`);
    navigate('dashboard');
  };
  reader.readAsText(file);
}

// ─────────────────────────────────────────────
//  Routing
// ─────────────────────────────────────────────
const routes = { dashboard, addExpense: addExpensePage, transactions, analysis };

function navigate(page) {
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
  const content = document.getElementById('page-content');
  const fn = routes[page];
  if (fn) fn(content);
}

// ─────────────────────────────────────────────
//  Formatting helpers
// ─────────────────────────────────────────────
function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function paymentLabel(entry) {
  if (entry.paymentMode === 'Credit Card') return `CC · ${entry.cardType}`;
  return entry.paymentMode;
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

// ─────────────────────────────────────────────
//  Dashboard
// ─────────────────────────────────────────────
function dashboard(container) {
  const now   = new Date();
  const month = now.getMonth();
  const year  = now.getFullYear();

  const expenses = loadExpenses();
  const thisMonth = expenses.filter(e => {
    const d = new Date(e.date + 'T00:00:00');
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const total = thisMonth.reduce((s, e) => s + Number(e.amount), 0);
  const last3 = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);

  container.innerHTML = `
    <div class="page-header">
      <h1>Dashboard</h1>
      <p>${MONTHS[month]} ${year}</p>
    </div>

    <div class="card total-card">
      <div class="total-label">Total spent this month</div>
      <div class="total-amount">${formatINR(total)}</div>
    </div>

    <div class="section-title">Recent Expenses</div>
    <div class="card" style="padding: 6px 18px;">
      ${last3.length === 0
        ? `<div class="empty-state"><div class="empty-icon">📭</div>No expenses yet</div>`
        : last3.map(txnHTML).join('')}
    </div>

    <button class="fab" id="dash-add-btn">+ Add Expense</button>

    <div class="section-title mt16">Data</div>
    <div class="action-row">
      <button class="btn-outline" id="export-btn">⬇ Export JSON</button>
      <label class="btn-outline" id="import-label" style="cursor:pointer;">
        ⬆ Import JSON
        <input type="file" id="import-input" accept=".json" style="display:none;">
      </label>
    </div>
    <p class="text-muted" style="font-size:11px;line-height:1.6;margin-top:-6px;">
      Export saves a backup of all your data. Import merges records from a previously exported file — duplicates are skipped automatically.
    </p>
  `;

  document.getElementById('dash-add-btn').addEventListener('click', () => navigate('addExpense'));
  document.getElementById('export-btn').addEventListener('click', exportData);
  document.getElementById('import-input').addEventListener('change', e => {
    if (e.target.files[0]) importData(e.target.files[0]);
  });
}

function txnHTML(e, showDelete = false) {
  return `
    <div class="txn-item" data-id="${e.id}">
      <div class="txn-left">
        <div class="txn-icon">${CATEGORY_ICONS[e.category] || '💸'}</div>
        <div>
          <div class="txn-category">${e.category}</div>
          <div class="txn-meta">${formatDate(e.date)}${e.note ? ' · ' + e.note : ''}</div>
          <span class="txn-payment-badge">${paymentLabel(e)}</span>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <div class="txn-amount">${formatINR(e.amount)}</div>
        ${showDelete ? `<button class="txn-delete-btn" title="Delete" data-id="${e.id}">✕</button>` : ''}
      </div>
    </div>`;
}

// ─────────────────────────────────────────────
//  Add Expense Page
// ─────────────────────────────────────────────
function addExpensePage(container) {
  const today = new Date().toISOString().split('T')[0];

  container.innerHTML = `
    <div class="page-header">
      <h1>Add Expense</h1>
      <p>Log a new expense entry</p>
    </div>

    <div class="card">
      <div class="form-group">
        <label>Date</label>
        <input type="date" id="f-date" value="${today}">
      </div>

      <div class="form-group">
        <label>Amount (₹)</label>
        <input type="number" id="f-amount" placeholder="0" min="0" step="1">
      </div>

      <div class="form-group">
        <label>Category</label>
        <select id="f-category">
          <option value="">Select category…</option>
          ${CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
        </select>
      </div>

      <div class="form-group">
        <label>Note (optional)</label>
        <input type="text" id="f-note" placeholder="Short description…" maxlength="80">
      </div>

      <div class="form-group">
        <label>Payment Mode</label>
        <div class="payment-options">
          ${PAYMENT_MODES.map(m => `<div class="payment-option" data-mode="${m}">${m}</div>`).join('')}
        </div>

        <div class="card-type-row" id="card-type-row">
          <div style="font-size:12px;color:var(--muted);margin-bottom:6px;margin-top:10px;">Card Type</div>
          <div class="card-type-options">
            ${CARD_TYPES.map(c => `<div class="card-option" data-card="${c}">${c}</div>`).join('')}
          </div>
        </div>
      </div>

      <button class="fab" id="save-btn">Save Expense</button>
    </div>
  `;

  let selectedMode = null;
  let selectedCard = null;

  // Payment mode selection
  document.querySelectorAll('.payment-option').forEach(el => {
    el.addEventListener('click', () => {
      document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('active'));
      el.classList.add('active');
      selectedMode = el.dataset.mode;
      const cardRow = document.getElementById('card-type-row');
      if (selectedMode === 'Credit Card') {
        cardRow.classList.add('visible');
      } else {
        cardRow.classList.remove('visible');
        selectedCard = null;
        document.querySelectorAll('.card-option').forEach(o => o.classList.remove('active'));
      }
    });
  });

  // Card type selection
  document.querySelectorAll('.card-option').forEach(el => {
    el.addEventListener('click', () => {
      document.querySelectorAll('.card-option').forEach(o => o.classList.remove('active'));
      el.classList.add('active');
      selectedCard = el.dataset.card;
    });
  });

  // Save
  document.getElementById('save-btn').addEventListener('click', () => {
    const date     = document.getElementById('f-date').value;
    const amount   = document.getElementById('f-amount').value.trim();
    const category = document.getElementById('f-category').value;
    const note     = document.getElementById('f-note').value.trim();

    if (!date)     { showToast('Please select a date'); return; }
    if (!amount || Number(amount) <= 0) { showToast('Please enter a valid amount'); return; }
    if (!category) { showToast('Please select a category'); return; }
    if (!selectedMode) { showToast('Please select a payment mode'); return; }
    if (selectedMode === 'Credit Card' && !selectedCard) {
      showToast('Please select a card type (Rupay / Mastercard)'); return;
    }

    addExpense({ date, amount: Number(amount), category, note,
                 paymentMode: selectedMode, cardType: selectedCard });
    showToast('Expense saved!');
    navigate('dashboard');
  });
}

// ─────────────────────────────────────────────
//  Transactions Page
// ─────────────────────────────────────────────
function transactions(container) {
  const now = new Date();
  let selMonth = now.getMonth();
  let selYear  = now.getFullYear();
  let selCat   = '';

  function monthOptions() {
    // Build last 12 months
    const opts = [];
    for (let i = 0; i < 12; i++) {
      let m = now.getMonth() - i;
      let y = now.getFullYear();
      if (m < 0) { m += 12; y--; }
      const val = `${y}-${String(m).padStart(2,'0')}`;
      const lbl = `${MONTHS[m]} ${y}`;
      const sel = (m === selMonth && y === selYear) ? 'selected' : '';
      opts.push(`<option value="${val}" ${sel}>${lbl}</option>`);
    }
    return opts.join('');
  }

  function render() {
    let expenses = loadExpenses().filter(e => {
      const d = new Date(e.date + 'T00:00:00');
      return d.getMonth() === selMonth && d.getFullYear() === selYear;
    });
    if (selCat) expenses = expenses.filter(e => e.category === selCat);
    expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

    const total = expenses.reduce((s, e) => s + Number(e.amount), 0);

    container.innerHTML = `
      <div class="page-header">
        <h1>Transactions</h1>
        <p>${expenses.length} entr${expenses.length === 1 ? 'y' : 'ies'} · ${formatINR(total)}</p>
      </div>

      <div class="filter-row">
        <select id="f-month">${monthOptions()}</select>
        <select id="f-cat">
          <option value="">All categories</option>
          ${CATEGORIES.map(c => `<option value="${c}" ${c === selCat ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </div>

      <div class="card" style="padding: 6px 18px;" id="txn-list">
        ${expenses.length === 0
          ? `<div class="empty-state"><div class="empty-icon">📭</div>No expenses for this period</div>`
          : expenses.map(e => txnHTML(e, true)).join('')}
      </div>
    `;

    document.getElementById('f-month').addEventListener('change', e => {
      const [y, m] = e.target.value.split('-');
      selYear  = Number(y);
      selMonth = Number(m);
      render();
    });

    document.getElementById('f-cat').addEventListener('change', e => {
      selCat = e.target.value;
      render();
    });

    document.getElementById('txn-list').addEventListener('click', e => {
      const btn = e.target.closest('.txn-delete-btn');
      if (!btn) return;
      deleteExpense(btn.dataset.id);
      showToast('Expense deleted');
      render();
    });
  }

  render();
}

// ─────────────────────────────────────────────
//  Analysis Page
// ─────────────────────────────────────────────
function analysis(container) {
  const now = new Date();
  let selMonth = now.getMonth();
  let selYear  = now.getFullYear();
  let viewMode = 'monthly'; // 'monthly' | 'weekly'
  let selWeek  = 0; // 0 = all, 1-5 = week number in month

  function getWeeks(year, month) {
    // Build Mon-Sun weeks for the given month
    const weeks = [];
    const firstDay = new Date(year, month, 1);
    const lastDay  = new Date(year, month + 1, 0);

    let cur = new Date(firstDay);
    // Go back to Monday
    while (cur.getDay() !== 1) cur.setDate(cur.getDate() - 1);

    let wk = 1;
    while (cur <= lastDay) {
      const wkStart = new Date(cur);
      const wkEnd   = new Date(cur); wkEnd.setDate(wkEnd.getDate() + 6);
      weeks.push({ num: wk, start: new Date(wkStart), end: new Date(wkEnd) });
      cur.setDate(cur.getDate() + 7);
      wk++;
    }
    return weeks;
  }

  function filterExpenses(expenses, year, month) {
    return expenses.filter(e => {
      const d = new Date(e.date + 'T00:00:00');
      return d.getMonth() === month && d.getFullYear() === year;
    });
  }

  function groupByCategory(expenses) {
    const map = {};
    CATEGORIES.forEach(c => map[c] = 0);
    expenses.forEach(e => { if (map[e.category] !== undefined) map[e.category] += Number(e.amount); });
    return map;
  }

  function groupByPayment(expenses) {
    const map = { Cash: 0, UPI: 0, Rupay: 0, Mastercard: 0 };
    expenses.forEach(e => {
      if (e.paymentMode === 'Credit Card') map[e.cardType] = (map[e.cardType] || 0) + Number(e.amount);
      else map[e.paymentMode] = (map[e.paymentMode] || 0) + Number(e.amount);
    });
    return map;
  }

  function barsHTML(map, cls = '') {
    const entries = Object.entries(map).filter(([,v]) => v > 0).sort((a,b) => b[1]-a[1]);
    if (entries.length === 0) return '<div class="text-muted" style="padding:12px 0;">No data for this period.</div>';
    const max = entries[0][1];
    return entries.map(([label, val]) => `
      <div class="bar-row">
        <div class="bar-label" title="${label}">${label}</div>
        <div class="bar-track">
          <div class="bar-fill ${cls}" style="width:${(val/max*100).toFixed(1)}%"></div>
        </div>
        <div class="bar-value">${formatINR(val)}</div>
      </div>
    `).join('');
  }

  function momHTML() {
    const all  = loadExpenses();
    const cur  = groupByCategory(filterExpenses(all, selYear, selMonth));
    let prevM  = selMonth - 1, prevY = selYear;
    if (prevM < 0) { prevM = 11; prevY--; }
    const prev = groupByCategory(filterExpenses(all, prevY, prevM));

    const rows = CATEGORIES.map(cat => {
      const c = cur[cat] || 0, p = prev[cat] || 0;
      const diff = c - p;
      const pct  = p === 0 ? (c > 0 ? 100 : 0) : Math.round((diff / p) * 100);
      const cls  = diff > 0 ? 'up' : diff < 0 ? 'down' : 'zero';
      const sign = diff > 0 ? '+' : '';
      return `<tr>
        <td class="cat-cell">${cat}</td>
        <td>${c > 0 ? formatINR(c) : '—'}</td>
        <td>${p > 0 ? formatINR(p) : '—'}</td>
        <td class="${cls}">${c === 0 && p === 0 ? '—' : sign + formatINR(diff)}</td>
        <td class="${cls}">${c === 0 && p === 0 ? '—' : sign + pct + '%'}</td>
      </tr>`;
    }).join('');

    // Payment MoM
    const curP  = groupByPayment(filterExpenses(all, selYear, selMonth));
    let prevPM = selMonth - 1, prevPY = selYear;
    if (prevPM < 0) { prevPM = 11; prevPY--; }
    const prevP = groupByPayment(filterExpenses(all, prevPY, prevPM));

    const payRows = Object.keys(curP).map(mode => {
      const c = curP[mode] || 0, p = prevP[mode] || 0;
      const diff = c - p;
      const pct  = p === 0 ? (c > 0 ? 100 : 0) : Math.round((diff / p) * 100);
      const cls  = diff > 0 ? 'up' : diff < 0 ? 'down' : 'zero';
      const sign = diff > 0 ? '+' : '';
      return `<tr>
        <td class="cat-cell">${mode}</td>
        <td>${c > 0 ? formatINR(c) : '—'}</td>
        <td>${p > 0 ? formatINR(p) : '—'}</td>
        <td class="${cls}">${c === 0 && p === 0 ? '—' : sign + formatINR(diff)}</td>
        <td class="${cls}">${c === 0 && p === 0 ? '—' : sign + pct + '%'}</td>
      </tr>`;
    }).join('');

    const prevLabel = `${MONTHS[prevM].slice(0,3)} ${prevY}`;
    const curLabel  = `${MONTHS[selMonth].slice(0,3)} ${selYear}`;

    return `
      <table class="mom-table">
        <thead><tr>
          <th>Category</th>
          <th>${curLabel}</th>
          <th>${prevLabel}</th>
          <th>±₹</th>
          <th>±%</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="section-title mt16">Payment Mode Comparison</div>
      <table class="mom-table">
        <thead><tr>
          <th>Mode</th>
          <th>${curLabel}</th>
          <th>${prevLabel}</th>
          <th>±₹</th>
          <th>±%</th>
        </tr></thead>
        <tbody>${payRows}</tbody>
      </table>
    `;
  }

  function monthOptions() {
    const opts = [];
    for (let i = 0; i < 12; i++) {
      let m = now.getMonth() - i;
      let y = now.getFullYear();
      if (m < 0) { m += 12; y--; }
      const val = `${y}-${String(m).padStart(2,'0')}`;
      const lbl = `${MONTHS[m]} ${y}`;
      const sel = (m === selMonth && y === selYear) ? 'selected' : '';
      opts.push(`<option value="${val}" ${sel}>${lbl}</option>`);
    }
    return opts.join('');
  }

  function render() {
    const all      = loadExpenses();
    const monthly  = filterExpenses(all, selYear, selMonth);
    const weeks    = getWeeks(selYear, selMonth);

    let displayExpenses = monthly;
    if (viewMode === 'weekly' && selWeek > 0) {
      const wk = weeks[selWeek - 1];
      displayExpenses = monthly.filter(e => {
        const d = new Date(e.date + 'T00:00:00');
        return d >= wk.start && d <= wk.end;
      });
    }

    const catMap = groupByCategory(displayExpenses);
    const payMap = groupByPayment(displayExpenses);

    const weekBtns = viewMode === 'weekly' ? `
      <div class="week-selector">
        <button class="week-btn ${selWeek === 0 ? 'active' : ''}" data-week="0">All</button>
        ${weeks.map(w => {
          const s = w.start.toLocaleDateString('en-IN', {day:'numeric',month:'short'});
          const e = w.end.toLocaleDateString('en-IN',   {day:'numeric',month:'short'});
          return `<button class="week-btn ${selWeek === w.num ? 'active' : ''}" data-week="${w.num}">W${w.num}: ${s}–${e}</button>`;
        }).join('')}
      </div>` : '';

    container.innerHTML = `
      <div class="page-header">
        <h1>Analysis</h1>
        <p>Spending breakdown & trends</p>
      </div>

      <div class="month-picker">
        <button id="prev-month">‹</button>
        <select id="a-month">${monthOptions()}</select>
        <button id="next-month">›</button>
      </div>

      <div class="toggle-row">
        <button class="toggle-btn ${viewMode === 'monthly' ? 'active' : ''}" data-view="monthly">Monthly</button>
        <button class="toggle-btn ${viewMode === 'weekly'  ? 'active' : ''}" data-view="weekly">Weekly</button>
      </div>

      ${weekBtns}

      <div class="section-title">Category Spend</div>
      <div class="card">${barsHTML(catMap)}</div>

      <div class="section-title">Payment Mode Spend</div>
      <div class="card">${barsHTML(payMap, 'payment')}</div>

      <div class="section-title">Month-over-Month Comparison</div>
      <div class="card" style="overflow-x:auto;">${momHTML()}</div>
    `;

    // Month picker
    document.getElementById('a-month').addEventListener('change', e => {
      const [y, m] = e.target.value.split('-');
      selYear = Number(y); selMonth = Number(m); selWeek = 0; render();
    });
    document.getElementById('prev-month').addEventListener('click', () => {
      selMonth--; if (selMonth < 0) { selMonth = 11; selYear--; } selWeek = 0; render();
    });
    document.getElementById('next-month').addEventListener('click', () => {
      const n = new Date(); if (selYear > n.getFullYear() || (selYear === n.getFullYear() && selMonth >= n.getMonth())) return;
      selMonth++; if (selMonth > 11) { selMonth = 0; selYear++; } selWeek = 0; render();
    });

    // View toggle
    document.querySelectorAll('.toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => { viewMode = btn.dataset.view; selWeek = 0; render(); });
    });

    // Week buttons
    document.querySelectorAll('.week-btn').forEach(btn => {
      btn.addEventListener('click', () => { selWeek = Number(btn.dataset.week); render(); });
    });
  }

  render();
}

// ─────────────────────────────────────────────
//  Boot
// ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  navigate('dashboard');

  document.querySelectorAll('.nav-item').forEach(el => {
    el.addEventListener('click', () => navigate(el.dataset.page));
  });
});
