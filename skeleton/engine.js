/**
 * OnHand Engine — domain-agnostic.
 * No domain-specific nouns live here; all wording comes from the app's domain.js.
 *
 * Exported API
 * ─────────────────────────────────────────────────────────────────────────────
 * createStore(appId, seedItems)         → store
 * scorePlans({ inventory, catalog, constraints })  → ranked results
 * renderApp(rootEl, domain)             → void (renders + wires up events)
 */

// ─── Store ─────────────────────────────────────────────────────────────────

/**
 * Create a persistent inventory store backed by localStorage.
 *
 * @param {string} appId        - unique key; namespaces localStorage entries
 * @param {Array}  seedItems    - items to populate on first run
 *                                shape: { id, name, tags: string[], qty: number, priority: boolean }
 * @returns {{ list, add, remove, togglePriority, reset }}
 */
export function createStore(appId, seedItems) {
  const INVENTORY_KEY = `onhand:${appId}:inventory`;

  function _load() {
    try {
      const raw = localStorage.getItem(INVENTORY_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function _save(items) {
    try {
      localStorage.setItem(INVENTORY_KEY, JSON.stringify(items));
    } catch {
      // storage unavailable — continue in-memory
    }
  }

  // Seed on first run
  let _items = _load();
  if (_items === null) {
    _items = seedItems.map((item) => ({
      id: item.id,
      name: item.name,
      tags: Array.isArray(item.tags) ? item.tags : [],
      qty: typeof item.qty === 'number' ? item.qty : 1,
      priority: Boolean(item.priority),
    }));
    _save(_items);
  }

  function list() {
    return _items.slice();
  }

  function add(item) {
    // Merge if same id; otherwise append
    const idx = _items.findIndex((i) => i.id === item.id);
    const normalised = {
      id: item.id,
      name: item.name,
      tags: Array.isArray(item.tags) ? item.tags : [],
      qty: typeof item.qty === 'number' ? item.qty : 1,
      priority: Boolean(item.priority),
    };
    if (idx >= 0) {
      _items[idx] = normalised;
    } else {
      _items.push(normalised);
    }
    _save(_items);
  }

  function remove(id) {
    _items = _items.filter((i) => i.id !== id);
    _save(_items);
  }

  function togglePriority(id) {
    const item = _items.find((i) => i.id === id);
    if (item) {
      item.priority = !item.priority;
      _save(_items);
    }
  }

  function reset() {
    _items = seedItems.map((item) => ({
      id: item.id,
      name: item.name,
      tags: Array.isArray(item.tags) ? item.tags : [],
      qty: typeof item.qty === 'number' ? item.qty : 1,
      priority: Boolean(item.priority),
    }));
    _save(_items);
  }

  return { list, add, remove, togglePriority, reset };
}

// ─── Scoring ───────────────────────────────────────────────────────────────

/**
 * Score and rank catalog entries against the current inventory + constraints.
 *
 * @param {{ inventory: Array, catalog: Array, constraints: Object }} opts
 *   inventory  - items from createStore().list()
 *   catalog    - domain catalog entries, each:
 *                { id, title, needs: string[], wants: string[],
 *                  fits: { [constraintKey]: allowedValues | [min,max] }, blurb }
 *   constraints - { [key]: value | value[] | number }
 *
 * @returns {Array} ranked results, each:
 *   { entry, score, coveredTags: string[], missingTags: string[], reasons: string[] }
 */
export function scorePlans({ inventory, catalog, constraints, priorityWord = 'priority' }) {
  // Build a tag → item map so we can check priority per tag
  const tagToItems = new Map();
  for (const item of inventory) {
    for (const tag of item.tags) {
      if (!tagToItems.has(tag)) tagToItems.set(tag, []);
      tagToItems.get(tag).push(item);
    }
  }

  const inventoryTags = new Set(tagToItems.keys());

  const results = [];

  for (const entry of catalog) {
    // ── Fits filter (hard exclude) ──────────────────────────────────────
    let excluded = false;
    for (const [key, allowed] of Object.entries(entry.fits ?? {})) {
      const userVal = constraints[key];
      if (userVal === undefined || userVal === null) continue;

      // Range constraint: allowed is [min, max], userVal is a number
      if (
        Array.isArray(allowed) &&
        allowed.length === 2 &&
        typeof allowed[0] === 'number' &&
        typeof allowed[1] === 'number'
      ) {
        const num = Number(userVal);
        if (num < allowed[0] || num > allowed[1]) {
          excluded = true;
          break;
        }
      } else if (Array.isArray(allowed)) {
        // Multi-value: user may pass a single value or an array
        const userArr = Array.isArray(userVal) ? userVal : [userVal];
        // At least one of the user's chosen values must be in the allowed list
        const hasMatch = userArr.some((v) => allowed.includes(v));
        if (!hasMatch) {
          excluded = true;
          break;
        }
      } else {
        // Single value
        const userArr = Array.isArray(userVal) ? userVal : [userVal];
        if (!userArr.includes(allowed)) {
          excluded = true;
          break;
        }
      }
    }
    if (excluded) continue;

    // ── Coverage scoring ────────────────────────────────────────────────
    const needs = entry.needs ?? [];
    const wants = entry.wants ?? [];

    const coveredNeeds = needs.filter((t) => inventoryTags.has(t));
    const coveredWants = wants.filter((t) => inventoryTags.has(t));
    const missingTags = needs.filter((t) => !inventoryTags.has(t));

    const coveredTags = [...new Set([...coveredNeeds, ...coveredWants])];

    // Priority bonus: covered tags whose items are priority-marked
    const priorityCovered = coveredTags.filter((tag) =>
      (tagToItems.get(tag) ?? []).some((i) => i.priority)
    );

    const score =
      3 * coveredNeeds.length +
      1 * coveredWants.length +
      2 * priorityCovered.length;

    // ── Reason strings ──────────────────────────────────────────────────
    const reasons = [];

    // One reason per priority item that actually contributes a covered tag
    const mentionedItems = new Set();
    for (const tag of priorityCovered) {
      for (const item of tagToItems.get(tag) ?? []) {
        if (item.priority && !mentionedItems.has(item.id)) {
          reasons.push(`uses ${item.name} first — marked ${priorityWord}`);
          mentionedItems.add(item.id);
        }
      }
    }

    // Summary reason
    if (coveredNeeds.length > 0 || coveredWants.length > 0) {
      reasons.push(
        `matches ${coveredTags.length} of ${needs.length + wants.length} key items`
      );
    }

    results.push({ entry, score, coveredTags, missingTags, reasons });
  }

  // Sort descending by score; tie-break: fewer missing first
  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.missingTags.length - b.missingTags.length;
  });

  return results;
}

// ─── Rendering ─────────────────────────────────────────────────────────────

/**
 * Render and wire the full app UI into rootEl.
 *
 * @param {HTMLElement} rootEl - container element, emptied and repopulated
 * @param {Object}      domain - full domain config from domain.js:
 *   {
 *     appId:       string,
 *     title:       string,
 *     tagline:     string,
 *     accent:      string   (CSS colour),
 *     bg:          string,
 *     card:        string,
 *     labels: {
 *       inventory:        string,  // e.g. "What I have"
 *       addPlaceholder:   string,  // placeholder text for add-item input
 *       priorityOn:       string,  // tooltip / aria for priority-on
 *       priorityOff:      string,
 *       planHeading:      string,  // e.g. "My plan"
 *       missingHeading:   string,  // label above missing-tags list
 *       shuffleButton:    string,  // e.g. "Show me another"
 *       resetButton:      string,  // e.g. "Reset inventory"
 *       noPlanMessage:    string,  // when no catalog entry passes filters
 *       runnersUpHeading: string,  // e.g. "Also consider"
 *     },
 *     constraints: Array,   // defineConstraints-style field descriptors
 *     catalog:     Array,   // catalog entries
 *     seedItems:   Array,   // initial inventory
 *   }
 */
export function renderApp(rootEl, domain) {
  // Apply CSS theme variables
  const style = rootEl.style;
  style.setProperty('--accent', domain.accent ?? '#4f7a4a');
  style.setProperty('--bg', domain.bg ?? '#f8f6f2');
  style.setProperty('--card', domain.card ?? '#ffffff');

  const store = createStore(domain.appId, domain.seedItems ?? []);

  // Track which ranked result is currently displayed (for shuffle)
  let shuffleIndex = 0;
  // Track current constraints
  let currentConstraints = _defaultConstraints(domain.constraints ?? []);

  // ── Build skeleton ──────────────────────────────────────────────────
  rootEl.innerHTML = '';
  rootEl.classList.add('onhand-app');

  // Header
  const header = _el('header', 'onhand-header');
  header.innerHTML = `<h1>${_esc(domain.title)}</h1><p class="onhand-tagline">${_esc(domain.tagline)}</p>`;
  rootEl.appendChild(header);

  // Main column
  const main = _el('main', 'onhand-main');
  rootEl.appendChild(main);

  // Inventory section
  const invSection = _el('section', 'onhand-section onhand-inventory');
  const invHeading = _el('h2');
  invHeading.textContent = domain.labels?.inventory ?? 'What I have';
  invSection.appendChild(invHeading);

  const chipList = _el('ul', 'onhand-chip-list');
  invSection.appendChild(chipList);

  const addRow = _el('div', 'onhand-add-row');
  const addInput = _el('input');
  addInput.type = 'text';
  addInput.placeholder = domain.labels?.addPlaceholder ?? 'Add item…';
  addInput.className = 'onhand-add-input';
  addInput.setAttribute('aria-label', domain.labels?.addPlaceholder ?? 'Add item');
  const addBtn = _el('button', 'onhand-btn onhand-btn--accent');
  addBtn.textContent = '+';
  addBtn.setAttribute('aria-label', 'Add');
  addRow.appendChild(addInput);
  addRow.appendChild(addBtn);
  invSection.appendChild(addRow);

  const resetBtn = _el('button', 'onhand-btn onhand-btn--ghost onhand-reset-btn');
  resetBtn.textContent = domain.labels?.resetButton ?? 'Reset';
  invSection.appendChild(resetBtn);

  main.appendChild(invSection);

  // Constraints section
  if (domain.constraints && domain.constraints.length > 0) {
    const conSection = _el('section', 'onhand-section onhand-constraints');
    const conHeading = _el('h2');
    conHeading.textContent = domain.labels?.constraintsHeading ?? 'My preferences';
    conSection.appendChild(conHeading);
    _buildConstraintForm(conSection, domain.constraints, currentConstraints, () => {
      shuffleIndex = 0;
      _renderPlans();
    });
    main.appendChild(conSection);
  }

  // Plan section
  const planSection = _el('section', 'onhand-section onhand-plans');
  const planHeading = _el('h2');
  planHeading.textContent = domain.labels?.planHeading ?? 'My plan';
  planSection.appendChild(planHeading);

  const topCard = _el('div', 'onhand-plan-card onhand-plan-card--top');
  planSection.appendChild(topCard);

  const runnersSection = _el('div', 'onhand-runners');
  planSection.appendChild(runnersSection);

  const shuffleBtn = _el('button', 'onhand-btn onhand-btn--accent onhand-shuffle-btn');
  shuffleBtn.textContent = domain.labels?.shuffleButton ?? 'Show me another';
  planSection.appendChild(shuffleBtn);

  main.appendChild(planSection);

  // ── Event wiring ────────────────────────────────────────────────────

  function _refresh() {
    _renderChips();
    shuffleIndex = 0;
    _renderPlans();
  }

  // Add item
  function _doAdd() {
    const name = addInput.value.trim();
    if (!name) return;
    const id = `custom-${Date.now()}`;
    store.add({ id, name, tags: [name.toLowerCase().replace(/\s+/g, '-')], qty: 1, priority: false });
    addInput.value = '';
    _refresh();
  }
  addBtn.addEventListener('click', _doAdd);
  addInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') _doAdd();
  });

  // Reset
  resetBtn.addEventListener('click', () => {
    store.reset();
    _refresh();
  });

  // Shuffle
  shuffleBtn.addEventListener('click', () => {
    const ranked = _getRanked();
    if (ranked.length > 1) {
      shuffleIndex = (shuffleIndex + 1) % ranked.length;
    }
    _renderPlans();
  });

  // ── Render helpers ──────────────────────────────────────────────────

  function _getRanked() {
    return scorePlans({
      inventory: store.list(),
      catalog: domain.catalog ?? [],
      constraints: currentConstraints,
      priorityWord: domain.labels?.priorityWord,
    });
  }

  function _renderChips() {
    chipList.innerHTML = '';
    for (const item of store.list()) {
      const li = _el('li', 'onhand-chip' + (item.priority ? ' onhand-chip--priority' : ''));
      li.setAttribute('data-id', item.id);

      const nameSpan = _el('span', 'onhand-chip-name');
      nameSpan.textContent = item.name;

      const priorityBtn = _el('button', 'onhand-chip-btn onhand-chip-priority');
      priorityBtn.textContent = item.priority ? '⭐' : '☆';
      priorityBtn.title = item.priority
        ? (domain.labels?.priorityOn ?? 'Use soon')
        : (domain.labels?.priorityOff ?? 'Mark use-soon');
      priorityBtn.setAttribute('aria-label',
        item.priority ? domain.labels?.priorityOn ?? 'Use soon' : domain.labels?.priorityOff ?? 'Mark use-soon');
      priorityBtn.addEventListener('click', () => {
        store.togglePriority(item.id);
        _refresh();
      });

      const removeBtn = _el('button', 'onhand-chip-btn onhand-chip-remove');
      removeBtn.textContent = '×';
      removeBtn.title = 'Remove';
      removeBtn.setAttribute('aria-label', `Remove ${item.name}`);
      removeBtn.addEventListener('click', () => {
        store.remove(item.id);
        _refresh();
      });

      li.appendChild(priorityBtn);
      li.appendChild(nameSpan);
      li.appendChild(removeBtn);
      chipList.appendChild(li);
    }
  }

  function _renderPlans() {
    const ranked = _getRanked();
    topCard.innerHTML = '';
    runnersSection.innerHTML = '';

    if (ranked.length === 0) {
      const msg = _el('p', 'onhand-no-plan');
      msg.textContent = domain.labels?.noPlanMessage ?? 'Nothing matches — try adjusting your preferences.';
      topCard.appendChild(msg);
      shuffleBtn.hidden = true;
      return;
    }

    shuffleBtn.hidden = ranked.length <= 1;

    // Clamp shuffleIndex
    if (shuffleIndex >= ranked.length) shuffleIndex = 0;

    // Top result (at shuffleIndex)
    _fillTopCard(topCard, ranked[shuffleIndex], domain);

    // Runner-ups: next 2 entries in ranked order (wrapping, skip current)
    const runnersUpHeading = domain.labels?.runnersUpHeading ?? 'Also consider';
    const runners = [];
    for (let i = 1; i <= 2; i++) {
      const idx = (shuffleIndex + i) % ranked.length;
      if (idx !== shuffleIndex) runners.push(ranked[idx]);
    }
    // De-duplicate if list is very short
    const seen = new Set([shuffleIndex]);
    const uniqueRunners = [];
    for (let i = 1; uniqueRunners.length < 2 && i < ranked.length; i++) {
      const idx = (shuffleIndex + i) % ranked.length;
      if (!seen.has(idx)) {
        seen.add(idx);
        uniqueRunners.push(ranked[idx]);
      }
    }

    if (uniqueRunners.length > 0) {
      const ruHeading = _el('h3', 'onhand-runners-heading');
      ruHeading.textContent = runnersUpHeading;
      runnersSection.appendChild(ruHeading);
      for (const result of uniqueRunners) {
        const mini = _el('div', 'onhand-plan-card onhand-plan-card--mini');
        _fillMiniCard(mini, result);
        runnersSection.appendChild(mini);
      }
    }
  }

  function _fillTopCard(card, result, domain) {
    const { entry, reasons, missingTags } = result;

    const title = _el('h3', 'onhand-plan-title');
    title.textContent = entry.title;
    card.appendChild(title);

    if (entry.blurb) {
      const blurb = _el('p', 'onhand-plan-blurb');
      blurb.textContent = entry.blurb;
      card.appendChild(blurb);
    }

    if (reasons.length > 0) {
      const reasonList = _el('ul', 'onhand-reasons');
      for (const r of reasons) {
        const li = _el('li');
        li.textContent = r;
        reasonList.appendChild(li);
      }
      card.appendChild(reasonList);
    }

    if (missingTags.length > 0) {
      const missingSection = _el('div', 'onhand-missing');
      const missingLabel = _el('h4', 'onhand-missing-heading');
      missingLabel.textContent = domain.labels?.missingHeading ?? 'You\'ll also need';
      missingSection.appendChild(missingLabel);
      const missingList = _el('ul', 'onhand-missing-list');
      for (const tag of missingTags) {
        const li = _el('li');
        li.textContent = tag;
        missingList.appendChild(li);
      }
      missingSection.appendChild(missingList);
      card.appendChild(missingSection);
    }
  }

  function _fillMiniCard(card, result) {
    const title = _el('span', 'onhand-plan-title');
    title.textContent = result.entry.title;
    card.appendChild(title);
    if (result.score > 0) {
      const score = _el('span', 'onhand-mini-score');
      score.textContent = `score: ${result.score}`;
      card.appendChild(score);
    }
  }

  // Initial render
  _renderChips();
  _renderPlans();
}

// ─── Internal utilities ─────────────────────────────────────────────────────

/** Create an element with optional classes. */
function _el(tag, classes) {
  const el = document.createElement(tag);
  if (classes) el.className = classes;
  return el;
}

/** Escape HTML to prevent injection from user-supplied strings. */
function _esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Build default constraint values from field descriptors. */
function _defaultConstraints(fields) {
  const defaults = {};
  for (const field of fields) {
    if (field.default !== undefined) {
      defaults[field.key] = field.default;
    } else if (field.type === 'multi') {
      defaults[field.key] = [];
    } else if (field.type === 'range') {
      defaults[field.key] = field.min ?? 0;
    } else {
      defaults[field.key] = field.options?.[0] ?? null;
    }
  }
  return defaults;
}

/**
 * Build and wire a constraint form into parentEl.
 * @param {HTMLElement} parentEl
 * @param {Array}       fields          - constraint field descriptors
 * @param {Object}      constraintState - mutable object updated in place
 * @param {Function}    onChange        - called after any value changes
 */
function _buildConstraintForm(parentEl, fields, constraintState, onChange) {
  const form = _el('form', 'onhand-constraint-form');
  form.addEventListener('submit', (e) => e.preventDefault());

  for (const field of fields) {
    const group = _el('div', 'onhand-field-group');
    const label = _el('label', 'onhand-field-label');
    label.textContent = field.label;
    label.setAttribute('for', `onhand-field-${field.key}`);
    group.appendChild(label);

    if (field.type === 'single') {
      const sel = _el('select', 'onhand-select');
      sel.id = `onhand-field-${field.key}`;
      for (const opt of field.options ?? []) {
        const o = _el('option');
        o.value = opt;
        o.textContent = opt;
        if (opt === constraintState[field.key]) o.selected = true;
        sel.appendChild(o);
      }
      sel.addEventListener('change', () => {
        constraintState[field.key] = sel.value;
        onChange();
      });
      group.appendChild(sel);
    } else if (field.type === 'multi') {
      const optWrap = _el('div', 'onhand-multi-opts');
      optWrap.id = `onhand-field-${field.key}`;
      optWrap.setAttribute('role', 'group');
      optWrap.setAttribute('aria-label', field.label);
      const currentMulti = constraintState[field.key] ?? [];
      for (const opt of field.options ?? []) {
        const id = `onhand-multi-${field.key}-${opt}`;
        const cb = _el('input');
        cb.type = 'checkbox';
        cb.id = id;
        cb.value = opt;
        cb.checked = currentMulti.includes(opt);
        cb.className = 'onhand-checkbox';
        cb.addEventListener('change', () => {
          const vals = Array.from(
            optWrap.querySelectorAll('input[type=checkbox]:checked')
          ).map((el) => el.value);
          constraintState[field.key] = vals;
          onChange();
        });
        const lbl = _el('label', 'onhand-checkbox-label');
        lbl.setAttribute('for', id);
        lbl.textContent = opt;
        optWrap.appendChild(cb);
        optWrap.appendChild(lbl);
      }
      group.appendChild(optWrap);
    } else if (field.type === 'range') {
      const rangeWrap = _el('div', 'onhand-range-wrap');
      const input = _el('input', 'onhand-range');
      input.type = 'range';
      input.id = `onhand-field-${field.key}`;
      input.min = String(field.min ?? 0);
      input.max = String(field.max ?? 100);
      input.value = String(constraintState[field.key] ?? field.min ?? 0);
      const display = _el('span', 'onhand-range-value');
      display.textContent = input.value;
      input.addEventListener('input', () => {
        display.textContent = input.value;
        constraintState[field.key] = Number(input.value);
        onChange();
      });
      rangeWrap.appendChild(input);
      rangeWrap.appendChild(display);
      group.appendChild(rangeWrap);
    }

    form.appendChild(group);
  }

  parentEl.appendChild(form);
}
