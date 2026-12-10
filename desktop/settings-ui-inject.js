(function (initPayload) {
  'use strict';
  const G = typeof globalThis !== 'undefined' ? globalThis : window;
  if (!G || typeof document === 'undefined') return;

  const SEC_ID = 'ag-tb-settings-sec';
  const STYLE_ID = 'ag-tb-settings-css';
  const OPEN_STORE_KEY = 'ag-taskbar:settings-open';
  const APPEARANCE_TITLES = new Set([
    'Appearance', '外观', '外觀', '外観', '외관', '모양',
    'Apariencia', 'Apparence', 'Darstellung', 'Erscheinungsbild', 'Görünüm'
  ]);

  const CSS_TEXT = `
#${SEC_ID} { margin-top: 8px; }
#${SEC_ID} .ag-tb-card {
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, var(--foreground, #888) 12%, transparent);
  background: color-mix(in srgb, var(--card, var(--background, #18181b)) 82%, transparent);
  overflow: hidden;
}
#${SEC_ID} .ag-tb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 11px 14px;
  border: 0;
  background: transparent;
  color: var(--foreground, inherit);
  cursor: pointer;
  text-align: left;
  font-family: inherit;
}
#${SEC_ID} .ag-tb-head:hover {
  background: color-mix(in srgb, var(--foreground, #888) 4%, transparent);
}
#${SEC_ID} .ag-tb-head-left {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}
#${SEC_ID} .ag-tb-logo {
  width: 20px;
  height: 20px;
  border-radius: 5px;
  background: #4d8a5a;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
#${SEC_ID} .ag-tb-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--foreground, inherit);
  white-space: nowrap;
}
#${SEC_ID} .ag-tb-ver {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  color: var(--muted-foreground, #888);
  background: color-mix(in srgb, var(--foreground, #888) 8%, transparent);
  border: 1px solid color-mix(in srgb, var(--foreground, #888) 12%, transparent);
}
#${SEC_ID} .ag-tb-head-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  min-width: 0;
}
#${SEC_ID} .ag-tb-summary {
  font-size: 11.5px;
  color: var(--muted-foreground, #888);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 240px;
}
#${SEC_ID} .ag-tb-chev {
  font-size: 12px;
  color: var(--muted-foreground, #888);
  transition: transform 0.16s ease;
  flex-shrink: 0;
}
#${SEC_ID}[data-open="1"] .ag-tb-chev { transform: rotate(180deg); }
#${SEC_ID} .ag-tb-body {
  display: none;
  padding: 4px 14px 14px;
  border-top: 1px solid color-mix(in srgb, var(--foreground, #888) 10%, transparent);
  flex-direction: column;
  gap: 12px;
}
#${SEC_ID}[data-open="1"] .ag-tb-body { display: flex; }
#${SEC_ID} .ag-tb-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
#${SEC_ID} .ag-tb-group-title {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--muted-foreground, #888);
  padding: 6px 2px 2px;
}
#${SEC_ID} .ag-tb-group-box {
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--foreground, #888) 10%, transparent);
  background: color-mix(in srgb, var(--background, #000) 24%, transparent);
  overflow: hidden;
}
#${SEC_ID} .ag-tb-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 14px;
  padding: 9px 12px;
  border-bottom: 1px solid color-mix(in srgb, var(--foreground, #888) 8%, transparent);
}
#${SEC_ID} .ag-tb-row:last-child { border-bottom: 0; }
#${SEC_ID} .ag-tb-row-label {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 120px;
  flex: 1 1 140px;
}
#${SEC_ID} .ag-tb-row-t {
  font-size: 13px;
  font-weight: 500;
  color: var(--foreground, inherit);
}
#${SEC_ID} .ag-tb-row-d {
  font-size: 11.5px;
  color: var(--muted-foreground, #888);
}
#${SEC_ID} .ag-tb-ctrl {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  max-width: 100%;
}
#${SEC_ID} .ag-tb-seg {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  gap: 2px;
  border-radius: 8px;
  border: 1px solid color-mix(in srgb, var(--foreground, #888) 14%, transparent);
  background: color-mix(in srgb, var(--foreground, #888) 5%, transparent);
}
#${SEC_ID} .ag-tb-seg-btn {
  height: 24px;
  padding: 0 10px;
  border-radius: 6px;
  border: 0;
  background: transparent;
  color: var(--muted-foreground, #888);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  transition: background-color 0.14s ease, color 0.14s ease;
}
#${SEC_ID} .ag-tb-seg-btn:hover { color: var(--foreground, inherit); }
#${SEC_ID} .ag-tb-seg-btn[data-active="1"] {
  background: var(--secondary, color-mix(in srgb, var(--foreground, #888) 16%, transparent));
  color: var(--foreground, inherit);
  font-weight: 600;
}
#${SEC_ID} .ag-tb-range {
  width: 130px;
  accent-color: var(--primary, #2f75c3);
  cursor: pointer;
}
#${SEC_ID} .ag-tb-val {
  min-width: 52px;
  text-align: right;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--muted-foreground, #888);
}
#${SEC_ID} .ag-tb-color-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
#${SEC_ID} input[type="color"].ag-tb-color {
  width: 26px;
  height: 24px;
  padding: 0;
  border: 1px solid color-mix(in srgb, var(--foreground, #888) 20%, transparent);
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
}
#${SEC_ID} .ag-tb-hex {
  font-size: 11.5px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: var(--muted-foreground, #888);
  min-width: 58px;
}
#${SEC_ID} .ag-tb-mini-btn {
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid color-mix(in srgb, var(--foreground, #888) 16%, transparent);
  background: color-mix(in srgb, var(--foreground, #888) 6%, transparent);
  color: var(--foreground, inherit);
  font-size: 11.5px;
  cursor: pointer;
  font-family: inherit;
}
#${SEC_ID} .ag-tb-mini-btn:hover {
  background: color-mix(in srgb, var(--foreground, #888) 12%, transparent);
}
#${SEC_ID} .ag-tb-switch {
  position: relative;
  width: 36px;
  height: 20px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--foreground, #888) 18%, transparent);
  background: color-mix(in srgb, var(--foreground, #888) 16%, transparent);
  cursor: pointer;
  padding: 0;
  transition: background-color 0.16s ease;
}
#${SEC_ID} .ag-tb-switch[aria-checked="true"] {
  background: var(--primary, #2f75c3);
  border-color: var(--primary, #2f75c3);
}
#${SEC_ID} .ag-tb-switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.16s ease;
}
#${SEC_ID} .ag-tb-switch[aria-checked="true"] .ag-tb-switch-thumb {
  transform: translateX(16px);
}
#${SEC_ID} .ag-tb-badges-grid {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
#${SEC_ID} .ag-tb-badge-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  color: var(--muted-foreground, #888);
}
#${SEC_ID} .ag-tb-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 2px;
}
#${SEC_ID} .ag-tb-hint {
  font-size: 11.5px;
  color: var(--muted-foreground, #888);
}
`;

  function ensureStyle() {
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      el.textContent = CSS_TEXT;
      (document.head || document.documentElement).appendChild(el);
    }
  }

  function findAppearancePanel() {
    const h2List = Array.from(document.querySelectorAll('[role="dialog"] h2'));
    const anchorEl =
      h2List.find((h2) => h2.getAttribute('data-prism-anchor') === 'appearance') ||
      document.querySelector('[role="dialog"] [data-prism-anchor="appearance"]');
    if (anchorEl) {
      const p = anchorEl.closest('div.p-6') || anchorEl.parentElement?.parentElement;
      if (p) return p;
    }
    for (const h2 of h2List) {
      if (APPEARANCE_TITLES.has((h2.textContent || '').trim())) {
        const p = h2.closest('div.p-6') || h2.parentElement?.parentElement;
        if (p) return p;
      }
    }
    return null;
  }

  function formatSummary(s) {
    const alignMap = { left: '居左', center: '居中', right: '居右' };
    const themeMap = { auto: '跟随系统', light: '浅色', dark: '深色' };
    return `${alignMap[s.align] || '居中'} · ${s.titleFontSize || 12.5}px · ${themeMap[s.themeMode] || '跟随系统'}`;
  }

  const state = {
    version: (initPayload && initPayload.version) || '1.1.0',
    settings: Object.assign({}, (initPayload && initPayload.settings) || {}),
    debounceTimer: null,
    observer: null,
    rafPending: false
  };

  function sendBridge(msg) {
    try {
      if (typeof G.__agTaskbarSettingsBridge === 'function') {
        G.__agTaskbarSettingsBridge(JSON.stringify(msg));
      }
    } catch {}
  }

  function emitPatch(patch, immediate = false) {
    Object.assign(state.settings, patch);
    syncMountedDom();
    if (state.debounceTimer) {
      clearTimeout(state.debounceTimer);
      state.debounceTimer = null;
    }
    if (immediate) {
      sendBridge({ type: 'update', patch });
    } else {
      state.debounceTimer = setTimeout(() => {
        state.debounceTimer = null;
        sendBridge({ type: 'update', patch });
      }, 60);
    }
  }

  function makeEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function makeRow(title, desc, buildCtrl) {
    const row = makeEl('div', 'ag-tb-row');
    const left = makeEl('div', 'ag-tb-row-label');
    left.appendChild(makeEl('div', 'ag-tb-row-t', title));
    if (desc) left.appendChild(makeEl('div', 'ag-tb-row-d', desc));
    const ctrl = makeEl('div', 'ag-tb-ctrl');
    buildCtrl(ctrl);
    row.appendChild(left);
    row.appendChild(ctrl);
    return row;
  }

  function makeSegRow(title, desc, key, options) {
    return makeRow(title, desc, (ctrl) => {
      const seg = makeEl('div', 'ag-tb-seg');
      seg.setAttribute('data-tb-seg', key);
      for (const opt of options) {
        const btn = makeEl('button', 'ag-tb-seg-btn', opt.label);
        btn.type = 'button';
        btn.setAttribute('data-val', String(opt.value));
        btn.addEventListener('click', () => {
          emitPatch({ [key]: opt.value }, true);
        });
        seg.appendChild(btn);
      }
      ctrl.appendChild(seg);
    });
  }

  function makeRangeRow(title, desc, key, min, max, step, unit, formatVal) {
    return makeRow(title, desc, (ctrl) => {
      const input = makeEl('input', 'ag-tb-range');
      input.type = 'range';
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.setAttribute('data-tb-range', key);

      const readout = makeEl('span', 'ag-tb-val');
      readout.setAttribute('data-tb-val', key);

      input.addEventListener('input', () => {
        const num = Number(input.value);
        readout.textContent = formatVal ? formatVal(num) : `${num}${unit}`;
        emitPatch({ [key]: num }, false);
      });
      input.addEventListener('change', () => {
        const num = Number(input.value);
        emitPatch({ [key]: num }, true);
      });

      ctrl.appendChild(input);
      ctrl.appendChild(readout);
    });
  }

  function makeColorRow(title, desc, key, defaultHex) {
    return makeRow(title, desc, (ctrl) => {
      const wrap = makeEl('div', 'ag-tb-color-wrap');
      const picker = makeEl('input', 'ag-tb-color');
      picker.type = 'color';
      picker.setAttribute('data-tb-color', key);

      const hex = makeEl('span', 'ag-tb-hex', '跟随主题');
      hex.setAttribute('data-tb-hex', key);

      const clearBtn = makeEl('button', 'ag-tb-mini-btn', '默认');
      clearBtn.type = 'button';
      clearBtn.setAttribute('data-tb-clear', key);

      picker.addEventListener('input', () => {
        hex.textContent = picker.value.toUpperCase();
        clearBtn.style.display = '';
        emitPatch({ [key]: picker.value }, false);
      });
      picker.addEventListener('change', () => {
        emitPatch({ [key]: picker.value }, true);
      });
      clearBtn.addEventListener('click', () => {
        emitPatch({ [key]: '' }, true);
      });

      wrap.appendChild(picker);
      wrap.appendChild(hex);
      wrap.appendChild(clearBtn);
      ctrl.appendChild(wrap);
      picker.setAttribute('data-default-hex', defaultHex);
    });
  }

  function makeSwitchRow(title, desc, key) {
    return makeRow(title, desc, (ctrl) => {
      const sw = makeEl('button', 'ag-tb-switch');
      sw.type = 'button';
      sw.setAttribute('role', 'switch');
      sw.setAttribute('data-tb-switch', key);
      sw.appendChild(makeEl('span', 'ag-tb-switch-thumb'));
      sw.addEventListener('click', () => {
        const next = !(state.settings[key] !== false);
        emitPatch({ [key]: next }, true);
      });
      ctrl.appendChild(sw);
    });
  }

  function buildSection() {
    const sec = makeEl('div', 'space-y-2');
    sec.id = SEC_ID;
    for (const [k, v] of [
      ['data-ag-no-i18n', ''],
      ['translate', 'no'],
      ['data-no-translate', 'true'],
      ['data-ag-localization-skip', 'true'],
      ['data-agy-no-translate', 'true'],
      ['data-antigravity-zh-skip', '1']
    ]) {
      sec.setAttribute(k, v);
    }

    let isOpen = false;
    try {
      isOpen = localStorage.getItem(OPEN_STORE_KEY) === '1';
    } catch {}
    sec.setAttribute('data-open', isOpen ? '1' : '0');

    const card = makeEl('div', 'ag-tb-card');

    const head = makeEl('button', 'ag-tb-head');
    head.type = 'button';
    const left = makeEl('div', 'ag-tb-head-left');
    left.appendChild(makeEl('span', 'ag-tb-logo', 'A'));
    left.appendChild(makeEl('span', 'ag-tb-title', 'Antigravity Taskbar Status'));
    const ver = makeEl('span', 'ag-tb-ver', `v${state.version}`);
    ver.setAttribute('data-tb-ver', '1');
    left.appendChild(ver);

    const right = makeEl('div', 'ag-tb-head-right');
    const summary = makeEl('span', 'ag-tb-summary', formatSummary(state.settings));
    summary.setAttribute('data-tb-summary', '1');
    right.appendChild(summary);
    right.appendChild(makeEl('span', 'ag-tb-chev', '▾'));

    head.appendChild(left);
    head.appendChild(right);
    head.addEventListener('click', () => {
      const next = sec.getAttribute('data-open') !== '1';
      sec.setAttribute('data-open', next ? '1' : '0');
      try {
        localStorage.setItem(OPEN_STORE_KEY, next ? '1' : '0');
      } catch {}
    });

    const body = makeEl('div', 'ag-tb-body');

    // Group 1: Position & Size
    const g1 = makeEl('div', 'ag-tb-group');
    g1.appendChild(makeEl('div', 'ag-tb-group-title', '位置与尺寸'));
    const b1 = makeEl('div', 'ag-tb-group-box');
    b1.appendChild(makeSegRow('任务栏位置', '状态栏在任务栏中的水平停靠位置', 'align', [
      { label: '居左', value: 'left' },
      { label: '居中', value: 'center' },
      { label: '居右', value: 'right' }
    ]));
    b1.appendChild(makeSegRow('文本对齐', '状态栏内部文字的对齐方式', 'textAlign', [
      { label: '左对齐', value: 'left' },
      { label: '居中', value: 'center' },
      { label: '右对齐', value: 'right' }
    ]));
    b1.appendChild(makeRangeRow('水平偏移', '向左右微调像素位置', 'offsetX', -500, 500, 5, ' px'));
    b1.appendChild(makeRangeRow('垂直偏移', '向上下微调像素位置', 'offsetY', -20, 20, 1, ' px'));
    b1.appendChild(makeRangeRow('状态栏宽度', '调节状态栏显示区域宽度', 'width', 240, 1000, 10, ' px'));
    g1.appendChild(b1);

    // Group 2: Typography
    const g2 = makeEl('div', 'ag-tb-group');
    g2.appendChild(makeEl('div', 'ag-tb-group-title', '字体与排版'));
    const b2 = makeEl('div', 'ag-tb-group-box');
    b2.appendChild(makeRangeRow('标题字号', '第一行主标题字体大小', 'titleFontSize', 10, 22, 0.5, ' px'));
    b2.appendChild(makeRangeRow('详情字号', '第二行副标题字体大小', 'detailFontSize', 9, 18, 0.5, ' px'));
    b2.appendChild(makeSegRow('标题字重', '主标题文字粗细', 'fontWeight', [
      { label: '常规', value: 400 },
      { label: '中等', value: 500 },
      { label: '半粗', value: 600 },
      { label: '粗体', value: 700 }
    ]));
    b2.appendChild(makeSwitchRow('显示详情行', '关闭后仅单行显示主状态标题', 'showDetail'));
    g2.appendChild(b2);

    // Group 3: Colors & Theme
    const g3 = makeEl('div', 'ag-tb-group');
    g3.appendChild(makeEl('div', 'ag-tb-group-title', '颜色与主题'));
    const b3 = makeEl('div', 'ag-tb-group-box');
    b3.appendChild(makeSegRow('主题模式', '选择跟随 Windows 任务栏或固定明暗', 'themeMode', [
      { label: '跟随系统', value: 'auto' },
      { label: '浅色', value: 'light' },
      { label: '深色', value: 'dark' }
    ]));
    b3.appendChild(makeColorRow('标题颜色', '自定义主标题文本颜色（留空跟随主题）', 'titleColor', '#f5f5f8'));
    b3.appendChild(makeColorRow('详情颜色', '自定义副标题文本颜色（留空跟随主题）', 'detailColor', '#afafb9'));
    b3.appendChild(makeRow('状态灯颜色', '自定义各运行状态指示灯颜色', (ctrl) => {
      const grid = makeEl('div', 'ag-tb-badges-grid');
      const items = [
        ['运行', 'badgeColorWorking', '#0284c7'],
        ['就绪', 'badgeColorCompleted', '#16a34a'],
        ['等待', 'badgeColorWaiting', '#ea580c'],
        ['异常', 'badgeColorError', '#dc2626']
      ];
      for (const [label, key, def] of items) {
        const item = makeEl('label', 'ag-tb-badge-item');
        const inp = makeEl('input', 'ag-tb-color');
        inp.type = 'color';
        inp.setAttribute('data-tb-badge-color', key);
        inp.setAttribute('data-default-hex', def);
        inp.addEventListener('input', () => emitPatch({ [key]: inp.value }, false));
        inp.addEventListener('change', () => emitPatch({ [key]: inp.value }, true));
        item.appendChild(inp);
        item.appendChild(document.createTextNode(label));
        grid.appendChild(item);
      }
      ctrl.appendChild(grid);
    }));
    b3.appendChild(makeRangeRow('整体不透明度', '调节任务栏状态文字整体透明度', 'opacity', 0.2, 1, 0.05, '%', (v) => `${Math.round(v * 100)}%`));
    g3.appendChild(b3);

    // Footer
    const footer = makeEl('div', 'ag-tb-footer');
    footer.appendChild(makeEl('span', 'ag-tb-hint', '修改实时生效并自动保存至 settings.json'));
    const resetBtn = makeEl('button', 'ag-tb-mini-btn', '恢复默认');
    resetBtn.type = 'button';
    resetBtn.addEventListener('click', () => {
      sendBridge({ type: 'reset' });
    });
    footer.appendChild(resetBtn);

    body.appendChild(g1);
    body.appendChild(g2);
    body.appendChild(g3);
    body.appendChild(footer);

    card.appendChild(head);
    card.appendChild(body);
    sec.appendChild(card);
    return sec;
  }

  function syncMountedDom() {
    const sec = document.getElementById(SEC_ID);
    if (!sec) return;
    const s = state.settings;

    const verEl = sec.querySelector('[data-tb-ver="1"]');
    if (verEl) verEl.textContent = `v${state.version}`;
    const sumEl = sec.querySelector('[data-tb-summary="1"]');
    if (sumEl) sumEl.textContent = formatSummary(s);

    sec.querySelectorAll('[data-tb-seg]').forEach((seg) => {
      const key = seg.getAttribute('data-tb-seg');
      const cur = String(s[key]);
      seg.querySelectorAll('.ag-tb-seg-btn').forEach((btn) => {
        btn.setAttribute('data-active', btn.getAttribute('data-val') === cur ? '1' : '0');
      });
    });

    sec.querySelectorAll('[data-tb-range]').forEach((inp) => {
      const key = inp.getAttribute('data-tb-range');
      const val = s[key];
      if (val !== undefined && document.activeElement !== inp) {
        inp.value = String(val);
      }
      const readout = sec.querySelector(`[data-tb-val="${key}"]`);
      if (readout && val !== undefined) {
        readout.textContent = key === 'opacity' ? `${Math.round(Number(val) * 100)}%` : `${val} px`;
      }
    });

    sec.querySelectorAll('[data-tb-color]').forEach((inp) => {
      const key = inp.getAttribute('data-tb-color');
      const val = s[key] || '';
      const def = inp.getAttribute('data-default-hex') || '#ffffff';
      if (document.activeElement !== inp) {
        inp.value = /^#[0-9a-fA-F]{6}$/.test(val) ? val : def;
      }
      const hex = sec.querySelector(`[data-tb-hex="${key}"]`);
      if (hex) hex.textContent = val ? val.toUpperCase() : '跟随主题';
      const clr = sec.querySelector(`[data-tb-clear="${key}"]`);
      if (clr) clr.style.display = val ? '' : 'none';
    });

    sec.querySelectorAll('[data-tb-badge-color]').forEach((inp) => {
      const key = inp.getAttribute('data-tb-badge-color');
      const val = s[key] || inp.getAttribute('data-default-hex') || '#16a34a';
      if (document.activeElement !== inp && /^#[0-9a-fA-F]{6}$/.test(val)) {
        inp.value = val;
      }
    });

    sec.querySelectorAll('[data-tb-switch]').forEach((sw) => {
      const key = sw.getAttribute('data-tb-switch');
      sw.setAttribute('aria-checked', s[key] !== false ? 'true' : 'false');
    });
  }

  function ensureMounted() {
    const panel = findAppearancePanel();
    if (!panel) return;
    ensureStyle();
    let sec = document.getElementById(SEC_ID);
    if (!sec || !panel.contains(sec)) {
      if (sec) sec.remove();
      sec = buildSection();
      const sections = Array.from(panel.querySelectorAll('div.space-y-2')).filter(
        (el) => el.id !== SEC_ID && !el.parentElement?.closest('div.space-y-2')
      );
      const anchor = sections[sections.length - 1];
      if (anchor && anchor.parentElement) {
        anchor.parentElement.insertBefore(sec, anchor.nextSibling);
      } else {
        panel.appendChild(sec);
      }
    }
    syncMountedDom();
  }

  function scheduleEnsure() {
    if (state.rafPending) return;
    state.rafPending = true;
    requestAnimationFrame(() => {
      state.rafPending = false;
      ensureMounted();
    });
  }

  G.__agTaskbarSettingsSync = function (nextSettings, nextVersion) {
    if (nextSettings && typeof nextSettings === 'object') {
      state.settings = Object.assign({}, nextSettings);
    }
    if (typeof nextVersion === 'string' && nextVersion) {
      state.version = nextVersion;
    }
    syncMountedDom();
  };

  if (G.__agTaskbarSettingsCtl && G.__agTaskbarSettingsCtl.active) {
    G.__agTaskbarSettingsSync(state.settings, state.version);
    ensureMounted();
    return;
  }

  const observer = new MutationObserver(() => {
    scheduleEnsure();
  });
  observer.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true
  });

  state.observer = observer;
  G.__agTaskbarSettingsCtl = {
    active: true,
    destroy: () => {
      try { observer.disconnect(); } catch {}
      try { document.getElementById(SEC_ID)?.remove(); } catch {}
      try { document.getElementById(STYLE_ID)?.remove(); } catch {}
      G.__agTaskbarSettingsCtl = null;
    }
  };

  ensureMounted();
})
