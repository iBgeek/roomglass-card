const ICON_PRESETS = [
  { value: 'bulb', label: 'Bulb' },
  { value: 'lamp', label: 'Lamp' },
  { value: 'ceiling', label: 'Ceiling Light' },
  { value: 'fan', label: 'Fan (Spinning)' },
  { value: 'spot', label: 'Spotlight' },
  { value: 'pkg', label: 'Package / Alert' },
  { value: 'siren', label: 'Siren' },
  { value: 'lock', label: 'Lock' },
  { value: 'power', label: 'Power' },
  { value: 'climate', label: 'Climate / A/C' },
  { value: 'curtain', label: 'Curtain / Blind' },
  { value: 'tv', label: 'TV / Media' },
  { value: 'speaker', label: 'Speaker' },
  { value: 'outlet', label: 'Outlet / Plug' },
  { value: 'custom', label: 'Custom MDI Icon' },
];

const DOOR_STATES = {
  open: {
    cls: 'fd-red',
    pillCls: 'red',
    label: 'Door: Open & Unlocked',
    suffix: 'OPEN',
    path: 'M12,3C10.89,3 10,3.89 10,5H3V19H2V21H22V19H21V5C21,3.89 20.11,3 19,3H12M12,5H19V19H12V5M5,11H7V13H5V11Z',
  },
  unlocked: {
    cls: 'fd-yellow',
    pillCls: 'yellow',
    label: 'Door: Closed & Unlocked',
    suffix: 'UNLOCKED',
    path: 'M16,11H18V13H16V11M12,3H19C20.11,3 21,3.89 21,5V19H22V21H2V19H10V5C10,3.89 10.89,3 12,3M12,5V19H19V5H12Z',
  },
  locked: {
    cls: 'fd-green',
    pillCls: 'ok',
    label: 'Door: Closed & Locked',
    suffix: 'LOCKED',
    path: 'M16 11H18V13H16V11M12 3H19A2 2 0 0 1 21 5V19H22V21H2V19H10V5A2 2 0 0 1 12 3M12 5V19H19V5M6.2 5H2.8V4.5A1.7 1.7 0 0 1 6.2 4.5M7 5V4.5A2.5 2.5 0 0 0 2 4.5V5A1 1 0 0 0 1 6V10A1 1 0 0 0 2 11H7A1 1 0 0 0 8 10V6A1 1 0 0 0 7 5',
  },
  unknown: {
    cls: '',
    pillCls: '',
    label: 'Door: —',
    suffix: '—',
    path: 'M16 11H18V13H16V11M12 3H19A2 2 0 0 1 21 5V19H22V21H2V19H10V5A2 2 0 0 1 12 3M12 5V19H19V5M6.2 5H2.8V4.5A1.7 1.7 0 0 1 6.2 4.5M7 5V4.5A2.5 2.5 0 0 0 2 4.5V5A1 1 0 0 0 1 6V10A1 1 0 0 0 2 11H7A1 1 0 0 0 8 10V6A1 1 0 0 0 7 5',
  },
};

const DEMO_ROOMS = [
  {
    name: 'Example Room A',
    tile_size: 'tall',
    demoTemp: '68°F',
    demoDoor: 'locked',
    chips: [{ label: 'Door', mode: 'door_lock', demoState: 'locked' }],
    controls: [
      { label: 'Example Light', icon: 'bulb', demoState: 'off' },
      { label: 'Accent Light', icon: 'spot', demoState: 'off' },
      { label: 'Example Lock', icon: 'lock', confirm_mode: 'double_tap', demoState: 'locked', isLock: true },
    ],
  },
  {
    name: 'Example Room B',
    tile_size: 'tall',
    demoOcc: true,
    demoTemp: '72°F',
    chips: [
      { label: 'Strip Light', mode: 'toggle', demoState: 'off' },
      { label: 'Cooling', mode: 'toggle', demoState: 'off' },
    ],
    controls: [
      { label: 'Example Lamp', icon: 'lamp', demoState: 'on' },
      { label: 'Main Light', icon: 'ceiling', demoState: 'off' },
      { label: 'Example Fan', icon: 'fan', demoState: 'off' },
    ],
  },
  {
    name: 'Example Room C',
    tile_size: 'tall',
    demoTemp: '71°F',
    chips: [],
    controls: [
      { label: 'Pendant', icon: 'bulb', demoState: 'off' },
    ],
  },
  {
    name: 'Example Room D',
    tile_size: 'tall',
    demoTemp: '70°F',
    chips: [{ label: 'Window', mode: 'status', demoState: 'Closed' }],
    controls: [
      { label: 'Reading Light', icon: 'ceiling', demoState: 'off' },
      { label: 'Air Circulator', icon: 'fan', demoState: 'off' },
    ],
  },
];

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clamp(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeChip(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const mode = ['toggle', 'status', 'door_lock', 'curtain', 'more_info'].includes(raw.mode)
    ? raw.mode
    : (raw.toggle ? 'toggle' : 'status');
  const tapAction = ['toggle', 'more_info', 'none'].includes(raw.tap_action)
    ? raw.tap_action
    : (mode === 'toggle' ? 'toggle' : 'more_info');
  return {
    label: String(raw.label || '').trim(),
    entity: String(raw.entity || '').trim(),
    mode,
    tap_action: tapAction,
    action_entity: String(raw.action_entity || '').trim(),
    icon: String(raw.icon || '').trim(),
    icon_only: Boolean(raw.icon_only),
    lock_entity: String(raw.lock_entity || '').trim(),
    on_color: String(raw.on_color || '').trim(),
    alert_color: String(raw.alert_color || '').trim(),
  };
}

function normalizeControl(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const confirmMode = ['none', 'double_tap', 'dialog'].includes(raw.confirm_mode)
    ? raw.confirm_mode
    : (raw.confirm ? 'double_tap' : 'none');
  const tapAction = ['toggle', 'more_info', 'navigate'].includes(raw.tap_action) ? raw.tap_action : 'toggle';
  const holdAction = ['more_info', 'toggle', 'none'].includes(raw.hold_action) ? raw.hold_action : 'more_info';
  return {
    label: String(raw.label || '').trim(),
    entity: String(raw.entity || '').trim(),
    icon: String(raw.icon || 'bulb').trim(),
    custom_icon: String(raw.custom_icon || '').trim(),
    confirm_mode: confirmMode,
    show_brightness: Boolean(raw.show_brightness),
    tap_action: tapAction,
    tap_path: String(raw.tap_path || '').trim(),
    hold_action: holdAction,
  };
}

function normalizeRoom(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const tileSize = raw.tile_size === 'stacked' ? 'stacked' : 'tall';
  const chips = Array.isArray(raw.chips) ? raw.chips.map(normalizeChip).filter(Boolean) : [];
  const controls = Array.isArray(raw.controls) ? raw.controls.map(normalizeControl).filter(Boolean) : [];
  const weight = Number(raw.column_weight);
  return {
    name: String(raw.name || 'Room').trim() || 'Room',
    tile_size: tileSize,
    column_weight: Number.isFinite(weight) && weight > 0 ? clamp(weight, 0.4, 3, null) : null,
    icon: String(raw.icon || '').trim(),
    accent_color: String(raw.accent_color || '').trim(),
    occupancy_entity: String(raw.occupancy_entity || '').trim(),
    temperature_entity: String(raw.temperature_entity || '').trim(),
    humidity_entity: String(raw.humidity_entity || '').trim(),
    chips,
    controls,
  };
}

function normalizeConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const density = ['compact', 'standard', 'comfortable'].includes(src.density) ? src.density : 'standard';
  const layoutMode = ['mixed', 'grid', 'stack'].includes(src.layout_mode) ? src.layout_mode : 'mixed';
  const colsRaw = src.columns;
  const columns = colsRaw === 'auto' || colsRaw === undefined || colsRaw === null || colsRaw === ''
    ? 'auto'
    : clamp(colsRaw, 1, 4, 'auto');
  const rooms = Array.isArray(src.rooms) ? src.rooms.map(normalizeRoom).filter(Boolean) : [];
  const maxWidthRaw = src.max_width;
  const maxWidth = maxWidthRaw !== undefined && maxWidthRaw !== null && maxWidthRaw !== '' && Number.isFinite(Number(maxWidthRaw))
    ? clamp(maxWidthRaw, 260, 3200, null)
    : null;

  const out = {
    type: src.type || 'custom:roomglass-card',
    title: src.title !== undefined ? String(src.title) : 'Zones & Room Controls',
    subtitle: src.subtitle !== undefined ? String(src.subtitle) : '',
    density,
    layout_mode: layoutMode,
    columns,
    compact_rows: Boolean(src.compact_rows),
    show_header: src.show_header !== false,
    show_summary_pills: src.show_summary_pills !== false,
    show_occupancy_pill: src.show_occupancy_pill !== false,
    show_lights_pill: src.show_lights_pill !== false,
    show_door_pill: src.show_door_pill !== false,
    door_summary_entity: String(src.door_summary_entity || '').trim(),
    door_summary_lock_entity: String(src.door_summary_lock_entity || '').trim(),
    door_summary_label: String(src.door_summary_label || 'ENTRY DOOR').trim() || 'DOOR',
    show_all_lights_off: Boolean(src.show_all_lights_off),
    show_background: src.show_background !== false,
    show_borders: src.show_borders !== false,
    show_telemetry: src.show_telemetry !== false,
    show_icons: src.show_icons !== false,
    max_width: maxWidth,
    font_scale: clamp(src.font_scale !== undefined ? src.font_scale : 1, 0.8, 1.3, 1),
    rooms,
  };
  Object.keys(src).forEach((key) => {
    if (!(key in out)) out[key] = src[key];
  });
  return out;
}

function curtainSvg(isOpen) {
  if (isOpen) {
    return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#38bdf8" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-label="Curtains Open">' +
      '<line x1="2" y1="4" x2="22" y2="4"/>' +
      '<path d="M4 4c0 6 1.5 11 3.5 16H4V4z" fill="rgba(56,189,248,0.28)"/>' +
      '<path d="M20 4c0 6-1.5 11-3.5 16H20V4z" fill="rgba(56,189,248,0.28)"/>' +
      '<rect x="8.5" y="7" width="7" height="10" rx="1" stroke="#7dd3fc" stroke-dasharray="2 2"/>' +
    '</svg>';
  }
  return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#94a3b8" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-label="Curtains Closed">' +
    '<line x1="2" y1="4" x2="22" y2="4"/>' +
    '<rect x="4" y="4" width="7.5" height="16" rx="1" fill="rgba(148,163,184,0.26)"/>' +
    '<rect x="12.5" y="4" width="7.5" height="16" rx="1" fill="rgba(148,163,184,0.26)"/>' +
    '<line x1="7.5" y1="5" x2="7.5" y2="19"/>' +
    '<line x1="16.5" y1="5" x2="16.5" y2="19"/>' +
  '</svg>';
}

function controlIconSvg(kind, active, customIcon) {
  if (kind === 'custom' && customIcon) {
    return '<ha-icon icon="' + escapeHtml(customIcon) + '" class="c-mdi"></ha-icon>';
  }
  switch (kind) {
    case 'fan':
      return '<svg class="fanic ' + (active ? 'spin' : '') + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z"/></svg>';
    case 'lock':
      return active
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>';
    case 'siren':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 18h12M8 18v-5a4 4 0 0 1 8 0v5M12 3v3M4.5 7.5l2 1.5M19.5 7.5l-2 1.5"/></svg>';
    case 'pkg':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2l8 4.5v11L12 22l-8-4.5v-11L12 2zM12 12l8-4.5M12 12v10M12 12L4 7.5"/></svg>';
    case 'spot':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 4h10l-2 6H9L7 4zM9 14l-3 6M15 14l3 6M12 14v6"/></svg>';
    case 'lamp':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 4h8l2 7H6l2-7zM12 11v9M9 20h6"/></svg>';
    case 'ceiling':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v4M5 13a7 7 0 0 1 14 0H5zM9 16a3 3 0 0 0 6 0"/></svg>';
    case 'power':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v9M6.8 6.8a8 8 0 1 0 10.4 0"/></svg>';
    case 'climate':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/></svg>';
    case 'curtain':
      return curtainSvg(active);
    case 'tv':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/></svg>';
    case 'speaker':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="14" r="3.5"/><circle cx="12" cy="7" r="1.2" fill="currentColor"/></svg>';
    case 'outlet':
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9v3M15 9v3M12 15v2"/></svg>';
    default:
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11.2V16h6v-1.8A6 6 0 0 0 12 3z"/></svg>';
  }
}

function resolveDoorLockState(hass, doorEntity, lockEntity) {
  const getSt = (id) => (hass && hass.states && id && hass.states[id] ? hass.states[id] : null);
  const doorSt = getSt(doorEntity);
  const lockSt = getSt(lockEntity);

  if (doorSt && doorSt.state !== 'unavailable' && doorSt.state !== 'unknown') {
    const low = String(doorSt.state).toLowerCase();
    const domain = doorEntity.split('.')[0];
    if (domain === 'binary_sensor') {
      if (low === 'on' || low === 'open') return DOOR_STATES.open;
    } else {
      if (low.includes('open')) return DOOR_STATES.open;
      if (low.includes('unlocked')) return DOOR_STATES.unlocked;
      if (low.includes('locked')) return DOOR_STATES.locked;
    }
  }

  if (lockSt && lockSt.state !== 'unavailable' && lockSt.state !== 'unknown') {
    const low = String(lockSt.state).toLowerCase();
    if (low === 'locked') return DOOR_STATES.locked;
    if (low === 'unlocked' || low === 'jammed' || low === 'unlocking') return DOOR_STATES.unlocked;
  }

  if (doorSt && doorSt.state === 'off') return DOOR_STATES.locked;
  return DOOR_STATES.unknown;
}

function isEntityLightLike(ctrl) {
  if (!ctrl || !ctrl.entity) return false;
  const domain = ctrl.entity.split('.')[0];
  if (domain === 'light') return true;
  if (domain === 'switch' && ['bulb', 'lamp', 'ceiling', 'spot'].includes(ctrl.icon)) return true;
  return false;
}

function isEntityOn(st) {
  if (!st || st.state === 'unavailable' || st.state === 'unknown') return false;
  const low = String(st.state).toLowerCase();
  return low === 'on' || low === 'open' || low === 'heating' || low === 'cooling' || low === 'playing';
}

function buildMixedColumns(rooms) {
  const cols = [];
  let pendingStack = null;
  rooms.forEach((room) => {
    if (room.tile_size === 'stacked') {
      if (pendingStack && pendingStack.rooms.length < 2) {
        pendingStack.rooms.push(room);
        pendingStack = null;
      } else {
        pendingStack = { stacked: true, rooms: [room] };
        cols.push(pendingStack);
      }
    } else {
      pendingStack = null;
      cols.push({ stacked: false, rooms: [room] });
    }
  });
  return cols;
}

function columnWeight(col) {
  const explicit = col.rooms.find((r) => r.column_weight);
  if (explicit) return explicit.column_weight;
  if (!col.stacked) {
    const count = col.rooms[0].controls.length;
    return count >= 4 ? 1.1 : 0.96;
  }
  const maxCtrls = Math.max(...col.rooms.map((r) => r.controls.length), 1);
  if (maxCtrls <= 1) return 0.76;
  if (maxCtrls === 2) return 0.94;
  if (maxCtrls === 3) return 1.18;
  return 1.38;
}

let lightMoreInfoPromise = null;
let cancelLightMoreInfo = null;
const lightPreloadCards = new Set();
function preloadLightMoreInfo() {
  if (customElements.get('more-info-light')) return Promise.resolve();
  if (lightMoreInfoPromise) return lightMoreInfoPromise;
  if (typeof window.loadCardHelpers !== 'function') return Promise.resolve();
  lightMoreInfoPromise = new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      lightMoreInfoPromise = null;
      cancelLightMoreInfo = null;
      lightPreloadCards.clear();
      resolve();
    };
    const timer = setTimeout(finish, 15000);
    cancelLightMoreInfo = finish;
    customElements.whenDefined('more-info-light').then(finish);
    Promise.resolve()
      .then(() => window.loadCardHelpers())
      .then((helpers) => {
        if (!helpers || typeof helpers.importMoreInfoControl !== 'function') {
          finish();
          return;
        }
        helpers.importMoreInfoControl('light');
      })
      .catch(finish);
  });
  return lightMoreInfoPromise;
}

class RoomglassCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement('roomglass-card-editor');
  }

  static getStubConfig() {
    return {
      title: 'Zones & Room Controls',
      density: 'standard',
      layout_mode: 'mixed',
      rooms: [],
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = normalizeConfig({});
    this._hass = null;
    this._rendered = false;
    this._lastSig = '';
    this._armedId = null;
    this._armTimer = null;
    this._dialogControl = null;
    this._holdTimer = null;
    this._holdFired = false;
  }

  connectedCallback() {
    if (this._config.rooms.some((r) => r.controls.some((ct) => ct.entity && ct.entity.startsWith('light.')))) {
      this._preloadLight();
    }
  }

  _preloadLight() {
    const promise = preloadLightMoreInfo();
    if (lightMoreInfoPromise) lightPreloadCards.add(this);
    return promise;
  }

  disconnectedCallback() {
    if (this._armTimer) {
      clearTimeout(this._armTimer);
      this._armTimer = null;
    }
    if (this._holdTimer) {
      clearTimeout(this._holdTimer);
      this._holdTimer = null;
    }
    lightPreloadCards.delete(this);
    if (!lightPreloadCards.size && cancelLightMoreInfo) cancelLightMoreInfo();
  }

  setConfig(config) {
    this._config = normalizeConfig(config);
    this._lastSig = '';
    if (!this._rendered) {
      this._renderShell();
    }
    this._update();
  }

  getCardSize() {
    const n = this._config.rooms.length || 4;
    if (this._config.layout_mode === 'stack') return Math.max(3, Math.ceil(n * 0.9));
    return 4;
  }

  getGridOptions() {
    return { columns: 'full', rows: 'auto', min_columns: 6 };
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._rendered) this._renderShell();
    const sig = this._computeSig();
    if (sig === this._lastSig) return;
    this._lastSig = sig;
    this._update();
  }

  _isDemoMode() {
    return this._config.rooms.length === 0;
  }

  _collectEntityIds() {
    const ids = new Set();
    const c = this._config;
    if (c.door_summary_entity) ids.add(c.door_summary_entity);
    if (c.door_summary_lock_entity) ids.add(c.door_summary_lock_entity);
    c.rooms.forEach((r) => {
      if (r.occupancy_entity) ids.add(r.occupancy_entity);
      if (r.temperature_entity) ids.add(r.temperature_entity);
      if (r.humidity_entity) ids.add(r.humidity_entity);
      r.chips.forEach((ch) => {
        if (ch.entity) ids.add(ch.entity);
        if (ch.lock_entity) ids.add(ch.lock_entity);
        if (ch.action_entity) ids.add(ch.action_entity);
      });
      r.controls.forEach((ctrl) => {
        if (ctrl.entity) ids.add(ctrl.entity);
      });
    });
    return Array.from(ids);
  }

  _computeSig() {
    if (this._isDemoMode()) return 'demo|' + JSON.stringify(this._config);
    const states = this._hass && this._hass.states ? this._hass.states : {};
    const ids = this._collectEntityIds();
    const parts = [this._armedId || '', this._dialogControl ? this._dialogControl.entity : ''];
    for (let i = 0; i < ids.length; i++) {
      const st = states[ids[i]];
      if (!st) {
        parts.push('?');
      } else {
        const b = st.attributes && st.attributes.brightness !== undefined ? st.attributes.brightness : '';
        parts.push(st.state + '@' + b);
      }
    }
    return parts.join('|');
  }

  _st(entityId) {
    return this._hass && this._hass.states && entityId && this._hass.states[entityId]
      ? this._hass.states[entityId]
      : null;
  }

  _moreInfo(entityId) {
    if (!entityId) return;
    this.dispatchEvent(new CustomEvent('hass-more-info', {
      bubbles: true,
      composed: true,
      detail: { entityId },
    }));
  }

  _navigate(path) {
    if (!path) return;
    window.history.pushState(null, '', path);
    this.dispatchEvent(new CustomEvent('location-changed', { bubbles: true, composed: true }));
  }

  _openConfirmDialog(ctrl) {
    const modal = this.shadowRoot.getElementById('rg-modal');
    if (!modal) return;
    this._dialogControl = ctrl;
    const st = this._st(ctrl.entity);
    const domain = ctrl.entity.split('.')[0];
    const titleEl = this.shadowRoot.getElementById('rg-modal-title');
    const textEl = this.shadowRoot.getElementById('rg-modal-text');
    const icoEl = this.shadowRoot.getElementById('rg-modal-ico');
    if (titleEl) titleEl.textContent = ctrl.label || ctrl.entity;
    if (icoEl) icoEl.innerHTML = controlIconSvg(ctrl.icon, false, ctrl.custom_icon);
    if (textEl) {
      if (domain === 'lock') {
        textEl.textContent = st && st.state === 'locked' ? 'Unlock this lock?' : 'Lock this lock?';
      } else if (st && st.state === 'on') {
        textEl.textContent = 'Turn off ' + (ctrl.label || 'device') + '?';
      } else {
        textEl.textContent = 'Are you sure you want to activate ' + (ctrl.label || 'this control') + '?';
      }
    }
    modal.hidden = false;
  }

  _closeConfirmDialog() {
    const modal = this.shadowRoot.getElementById('rg-modal');
    if (modal) modal.hidden = true;
    this._dialogControl = null;
  }

  _callToggle(entityId) {
    if (!this._hass || !entityId) return;
    const domain = entityId.split('.')[0];
    const st = this._st(entityId);
    try {
      if (domain === 'lock') {
        const svc = st && st.state === 'locked' ? 'unlock' : 'lock';
        this._hass.callService('lock', svc, { entity_id: entityId });
      } else if (domain === 'siren') {
        const svc = st && st.state === 'on' ? 'turn_off' : 'turn_on';
        this._hass.callService('siren', svc, { entity_id: entityId });
      } else if (domain === 'cover') {
        this._hass.callService('cover', 'toggle', { entity_id: entityId });
      } else if (domain === 'climate') {
        this._moreInfo(entityId);
        return;
      } else if (domain === 'script' || domain === 'scene') {
        this._hass.callService(domain, 'turn_on', { entity_id: entityId });
      } else if (domain === 'button' || domain === 'input_button') {
        this._hass.callService(domain, 'press', { entity_id: entityId });
      } else {
        this._hass.callService(domain, 'toggle', { entity_id: entityId });
      }
    } catch (_) {}
    this._lastSig = '';
    this._update();
  }

  _handleControlTap(ctrl) {
    if (!ctrl || !ctrl.entity) return;
    if (ctrl.tap_action === 'more_info') {
      this._moreInfo(ctrl.entity);
      return;
    }
    if (ctrl.tap_action === 'navigate' && ctrl.tap_path) {
      this._navigate(ctrl.tap_path);
      return;
    }
    if (ctrl.confirm_mode === 'dialog') {
      this._openConfirmDialog(ctrl);
      return;
    }
    if (ctrl.confirm_mode === 'double_tap' && this._armedId !== ctrl.entity) {
      this._armedId = ctrl.entity;
      if (this._armTimer) clearTimeout(this._armTimer);
      this._armTimer = setTimeout(() => {
        this._armedId = null;
        this._lastSig = '';
        this._update();
      }, 3200);
      this._lastSig = '';
      this._update();
      return;
    }
    this._armedId = null;
    if (this._armTimer) {
      clearTimeout(this._armTimer);
      this._armTimer = null;
    }
    this._callToggle(ctrl.entity);
  }

  _handleControlHold(ctrl) {
    if (!ctrl || !ctrl.entity) return;
    if (ctrl.hold_action === 'none') return;
    if (ctrl.hold_action === 'toggle') {
      this._callToggle(ctrl.entity);
      return;
    }
    if (ctrl.entity.startsWith('light.') && !customElements.get('more-info-light')) {
      this._preloadLight().then(() => {
        if (this.isConnected) this._moreInfo(ctrl.entity);
      });
      return;
    }
    this._moreInfo(ctrl.entity);
  }

  _turnAllLightsOff() {
    if (!this._hass) return;
    const seen = new Set();
    this._config.rooms.forEach((r) => {
      r.controls.forEach((ctrl) => {
        if (!isEntityLightLike(ctrl) || seen.has(ctrl.entity)) return;
        const st = this._st(ctrl.entity);
        if (st && st.state === 'on') {
          seen.add(ctrl.entity);
          const domain = ctrl.entity.split('.')[0];
          try {
            this._hass.callService(domain, 'turn_off', { entity_id: ctrl.entity });
          } catch (_) {}
        }
      });
      r.chips.forEach((ch) => {
        if (!ch.entity || ch.mode !== 'toggle' || seen.has(ch.entity)) return;
        const domain = ch.entity.split('.')[0];
        if (domain !== 'light') return;
        const st = this._st(ch.entity);
        if (st && st.state === 'on') {
          seen.add(ch.entity);
          try {
            this._hass.callService('light', 'turn_off', { entity_id: ch.entity });
          } catch (_) {}
        }
      });
    });
  }

  _renderShell() {
    this._rendered = true;
    this.shadowRoot.innerHTML =
      '<style>' +
        '*, *::before, *::after { box-sizing: border-box; }' +
        'svg { display: block; pointer-events: none; }' +
        ':host {' +
          'display: block;' +
          'container-type: inline-size;' +
          'container-name: rg-card;' +
          'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;' +
          'color: #f1f5f9;' +
          '--rg-scale: 1;' +
        '}' +
        '.panel {' +
          'container-type: inline-size;' +
          'container-name: rg-card;' +
          'background: linear-gradient(160deg, #0f192d, #0a1222);' +
          'border: 1px solid rgba(148, 163, 184, 0.16);' +
          'border-radius: 16px;' +
          'box-shadow: 0 8px 26px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.04);' +
          'padding: 10px 12px 12px;' +
          'margin: 0 auto;' +
          'width: 100%;' +
        '}' +
        '.panel.no-bg { background: transparent; box-shadow: none; padding: 2px; }' +
        '.panel.no-border { border-color: transparent; }' +
        '.panel.d-compact { padding: 8px 9px 9px; }' +
        '.panel.d-comfortable { padding: 14px 16px 16px; }' +

        '.roomsHead {' +
          'display: flex; align-items: center; justify-content: space-between;' +
          'gap: 10px; margin: 0 2px 9px; flex-wrap: wrap;' +
        '}' +
        '.panel.d-compact .roomsHead { margin-bottom: 6px; gap: 6px; }' +
        '.ptitle {' +
          'display: flex; align-items: center; gap: 9px; flex-wrap: wrap;' +
          'font-size: calc(15px * var(--rg-scale)); font-weight: 800; letter-spacing: 0.11em;' +
          'text-transform: uppercase; color: #e2e8f0;' +
        '}' +
        '.panel.d-compact .ptitle { font-size: calc(13px * var(--rg-scale)); gap: 7px; }' +
        '.panel.d-comfortable .ptitle { font-size: calc(16.5px * var(--rg-scale)); }' +
        '.ptitle .bar {' +
          'width: 4px; height: 18px; border-radius: 3px; background: #38bdf8;' +
          'box-shadow: 0 0 10px rgba(56, 189, 248, 0.8); flex: 0 0 auto;' +
        '}' +
        '.panel.d-compact .ptitle .bar { height: 14px; width: 3px; }' +
        '.ptitle .sub {' +
          'font-size: calc(13px * var(--rg-scale)); font-weight: 600; letter-spacing: 0.02em;' +
          'text-transform: none; color: #94a3b8;' +
        '}' +
        '.panel.d-compact .ptitle .sub { font-size: calc(11.5px * var(--rg-scale)); }' +
        '.headPills { display: flex; gap: 7px; flex-wrap: wrap; align-items: center; }' +
        '.pill {' +
          'display: inline-flex; align-items: center; gap: 6px; padding: 4px 11px;' +
          'border-radius: 999px; font-size: calc(12.5px * var(--rg-scale)); font-weight: 700;' +
          'letter-spacing: 0.03em; background: rgba(30, 41, 59, 0.72);' +
          'border: 1px solid rgba(148, 163, 184, 0.2); color: #e2e8f0;' +
          'white-space: nowrap; font-variant-numeric: tabular-nums;' +
        '}' +
        '.panel.d-compact .pill { padding: 3px 8px; font-size: calc(11px * var(--rg-scale)); gap: 5px; }' +
        '.pill .dot { width: 8px; height: 8px; border-radius: 50%; background: #64748b; flex: 0 0 auto; }' +
        '.panel.d-compact .pill .dot { width: 6px; height: 6px; }' +
        '.pill.ok { background: rgba(16, 185, 129, 0.16); border-color: rgba(16, 185, 129, 0.5); color: #d1fae5; }' +
        '.pill.ok .dot { background: #10b981; box-shadow: 0 0 8px rgba(16, 185, 129, 0.85); }' +
        '.pill.cyan { background: rgba(56, 189, 248, 0.15); border-color: rgba(56, 189, 248, 0.5); color: #e0f2fe; }' +
        '.pill.cyan .dot { background: #38bdf8; box-shadow: 0 0 8px rgba(56, 189, 248, 0.85); }' +
        '.pill.yellow { background: rgba(250, 204, 21, 0.18); border-color: rgba(250, 204, 21, 0.65); color: #fef08a; }' +
        '.pill.yellow .dot { background: #facc15; box-shadow: 0 0 8px rgba(250, 204, 21, 0.9); }' +
        '.pill.red { background: rgba(244, 63, 94, 0.22); border-color: rgba(244, 63, 94, 0.68); color: #ffe4e6; }' +
        '.pill.red .dot { background: #f43f5e; box-shadow: 0 0 8px rgba(244, 63, 94, 0.95); }' +
        '.pill-btn { cursor: pointer; font-family: inherit; transition: background 0.15s ease, border-color 0.15s ease; }' +
        '.pill-btn:hover { background: rgba(56, 189, 248, 0.24); border-color: rgba(56, 189, 248, 0.7); color: #ffffff; }' +

        '.rgrid { display: grid; gap: 8px; align-items: stretch; }' +
        '.panel.d-compact .rgrid { gap: 6px; }' +
        '.panel.d-comfortable .rgrid { gap: 11px; }' +
        '.rgrid.mode-grid-auto { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }' +
        '.rgrid.mode-grid-1 { grid-template-columns: minmax(0, 1fr); }' +
        '.rgrid.mode-grid-2 { grid-template-columns: repeat(var(--rg-cols, 2), minmax(0, 1fr)); }' +
        '.rgrid.mode-grid-3 { grid-template-columns: repeat(var(--rg-cols, 3), minmax(0, 1fr)); }' +
        '.rgrid.mode-grid-4 { grid-template-columns: repeat(var(--rg-cols, 4), minmax(0, 1fr)); }' +
        '.rgrid.mode-stack { grid-template-columns: minmax(0, 1fr); gap: 6px; }' +
        '.stack { display: grid; grid-template-rows: 1fr 1fr; gap: 8px; min-width: 0; }' +
        '.stack.single { grid-template-rows: 1fr; }' +
        '.panel.d-compact .stack { gap: 6px; }' +

        '@container rg-card (max-width: 1179px) {' +
          '.rgrid.mode-mixed { grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)) !important; }' +
          '.roomsHead { align-items: flex-start; }' +
        '}' +
        '@container rg-card (max-width: 719px) {' +
          '.rgrid.mode-mixed { grid-template-columns: minmax(0, 1fr) !important; }' +
          '.roomsHead { flex-direction: column; align-items: stretch; }' +
          '.headPills { width: 100%; }' +
        '}' +
        '@container rg-card (max-width: 1039px) {' +
          '.rgrid.mode-grid-4 { grid-template-columns: repeat(3, minmax(0, 1fr)); }' +
        '}' +
        '@container rg-card (max-width: 679px) {' +
          '.rgrid.mode-grid-3, .rgrid.mode-grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }' +
        '}' +
        '@container rg-card (max-width: 519px) {' +
          '.rgrid.mode-grid-2 { grid-template-columns: minmax(0, 1fr); }' +
        '}' +
        '@container rg-card (max-width: 439px) {' +
          '.rgrid.mode-grid-2, .rgrid.mode-grid-3, .rgrid.mode-grid-4 { grid-template-columns: minmax(0, 1fr); }' +
        '}' +
        '@container rg-card (max-width: 560px) {' +
          '.rgrid.is-demo .rn { font-size: 13.5px; }' +
          '.rgrid.is-demo .c { font-size: 11.5px; padding: 5px 5px; gap: 4px; }' +
          '.rgrid.is-demo .c svg { width: 14px; height: 14px; }' +
          '.rgrid.is-demo .chip { font-size: 11px; padding: 2px 7px; }' +
          '.rgrid.is-demo .telem { font-size: 12px; padding: 2px 7px; }' +
        '}' +

        '.room {' +
          'background: linear-gradient(160deg, rgba(17, 27, 48, 0.95), rgba(9, 15, 28, 0.97));' +
          'border: 1px solid rgba(148, 163, 184, 0.16);' +
          'border-radius: 14px; padding: 10px 10px;' +
          'display: flex; flex-direction: column; gap: 8px; min-width: 0;' +
          'transition: border-color 0.2s ease, box-shadow 0.2s ease;' +
        '}' +
        '.panel.no-border .room { border-color: rgba(148, 163, 184, 0.06); }' +
        '.panel.d-compact .room { padding: 7px 8px; gap: 5px; border-radius: 11px; }' +
        '.panel.d-comfortable .room { padding: 13px 14px; gap: 10px; border-radius: 16px; }' +
        '.room.occ {' +
          'border-color: rgba(56, 189, 248, 0.45);' +
          'box-shadow: 0 0 22px rgba(56, 189, 248, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.04);' +
        '}' +
        '.stack .room { padding: 8px 10px; gap: 6px; justify-content: center; }' +
        '.panel.d-compact .stack .room { padding: 6px 8px; gap: 5px; }' +

        '.rtop { display: flex; align-items: center; justify-content: space-between; gap: 6px; min-width: 0; }' +
        '.rname { display: flex; align-items: center; gap: 7px; min-width: 0; }' +
        '.room-ico { --mdc-icon-size: 16px; color: #7dd3fc; flex: 0 0 auto; }' +
        '.odot { width: 10px; height: 10px; border-radius: 50%; background: #334155; flex: 0 0 auto; transition: all 0.2s; }' +
        '.panel.d-compact .odot { width: 8px; height: 8px; }' +
        '.odot.on { background: #38bdf8; box-shadow: 0 0 10px rgba(56, 189, 248, 0.95); }' +
        '.rn { font-size: calc(16px * var(--rg-scale)); font-weight: 800; color: #f8fafc; white-space: normal; overflow: visible; overflow-wrap: anywhere; line-height: 1.2; }' +
        '.stack .rn { font-size: calc(15.5px * var(--rg-scale)); }' +
        '.panel.d-compact .rn { font-size: calc(13.5px * var(--rg-scale)); }' +
        '.panel.d-comfortable .rn { font-size: calc(17.5px * var(--rg-scale)); }' +
        '.rright { display: flex; align-items: center; gap: 5px; flex: 0 0 auto; }' +

        '.telem {' +
          'font-size: calc(15px * var(--rg-scale)); font-weight: 800; color: #e2e8f0;' +
          'background: rgba(30, 41, 59, 0.8); border: 1px solid rgba(148, 163, 184, 0.2);' +
          'padding: 3px 9px; border-radius: 999px; font-variant-numeric: tabular-nums;' +
          'cursor: pointer; white-space: nowrap;' +
        '}' +
        '.telem:hover { border-color: rgba(56, 189, 248, 0.5); color: #ffffff; }' +
        '.telem.hum { font-size: calc(12.5px * var(--rg-scale)); color: #bae6fd; padding: 3px 8px; }' +
        '.stack .telem { font-size: calc(14px * var(--rg-scale)); padding: 2px 8px; }' +
        '.panel.d-compact .telem { font-size: calc(12px * var(--rg-scale)); padding: 2px 7px; }' +

        '.chips { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }' +
        '.stack .chips { flex-wrap: wrap; }' +
        '.chip {' +
          'display: inline-flex; align-items: center; gap: 6px;' +
          'font-size: calc(13px * var(--rg-scale)); font-weight: 700; padding: 3px 10px;' +
          'border-radius: 999px; background: rgba(30, 41, 59, 0.7);' +
          'border: 1px solid rgba(148, 163, 184, 0.18); color: #cbd5e1;' +
          'white-space: nowrap; cursor: pointer; user-select: none;' +
          'transition: border-color 0.15s ease, color 0.15s ease;' +
        '}' +
        '.chip:hover { border-color: rgba(148, 163, 184, 0.42); color: #f8fafc; }' +
        '.stack .chip, .panel.d-compact .chip { font-size: calc(11.5px * var(--rg-scale)); padding: 2px 8px; }' +
        '.chip.icon-only { padding: 3px 8px; }' +
        '.chip.active { background: rgba(16, 185, 129, 0.18); border-color: rgba(16, 185, 129, 0.55); color: #a7f3d0; }' +
        '.chip.warn { background: rgba(245, 158, 11, 0.18); border-color: rgba(245, 158, 11, 0.55); color: #fde68a; }' +
        '.chip.fdchip { font-size: calc(13.5px * var(--rg-scale)); padding: 4px 11px 4px 8px; font-weight: 800; }' +
        '.panel.d-compact .chip.fdchip { font-size: calc(12px * var(--rg-scale)); padding: 2px 8px; }' +
        '.chip.fdchip svg { width: 18px; height: 18px; flex: 0 0 auto; }' +
        '.chip.fd-red { background: rgba(244, 63, 94, 0.22); border-color: rgba(244, 63, 94, 0.7); color: #fda4af; }' +
        '.chip.fd-yellow { background: rgba(250, 204, 21, 0.18); border-color: rgba(250, 204, 21, 0.7); color: #fde047; }' +
        '.chip.fd-green { background: rgba(16, 185, 129, 0.2); border-color: rgba(16, 185, 129, 0.7); color: #6ee7b7; }' +

        '.ctrls { display: grid; gap: 7px; grid-template-columns: repeat(2, minmax(0, 1fr)); }' +
        '.ctrls.n-1 { grid-template-columns: minmax(0, 1fr); }' +
        '.ctrls.odd-span .c-wrap:last-child { grid-column: 1 / -1; }' +
        '.stack .ctrls { display: flex; flex-wrap: wrap; gap: 6px; }' +
        '.stack .ctrls .c-wrap { flex: 1 1 auto; min-width: max-content; }' +
        '.stack .c { white-space: nowrap; }' +
        '.stack .c span { white-space: nowrap; overflow-wrap: normal; }' +
        '.panel.d-compact .ctrls { gap: 5px; }' +
        '.panel.d-comfortable .ctrls { gap: 9px; }' +

        '.c-wrap { display: flex; flex-direction: column; gap: 4px; min-width: 0; }' +
        '.c {' +
          'display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%;' +
          'padding: 7px 7px; border-radius: 11px; font-family: inherit;' +
          'font-size: calc(14px * var(--rg-scale)); font-weight: 700;' +
          'background: rgba(30, 41, 59, 0.72); border: 1px solid rgba(148, 163, 184, 0.18);' +
          'color: #dbe4ef; white-space: normal; overflow: visible;' +
          'line-height: 1.2; cursor: pointer; user-select: none; transition: all 0.15s ease;' +
        '}' +
        '.c span { overflow: visible; overflow-wrap: anywhere; white-space: normal; }' +
        '.c:hover { background: rgba(51, 65, 85, 0.85); border-color: rgba(148, 163, 184, 0.36); color: #ffffff; }' +
        '.stack .c { padding: 7px 6px; font-size: calc(13.5px * var(--rg-scale)); gap: 5px; }' +
        '.panel.d-compact .c { padding: 5px 6px; font-size: calc(12px * var(--rg-scale)); border-radius: 9px; gap: 4px; }' +
        '.panel.d-comfortable .c { padding: 10px 10px; font-size: calc(15px * var(--rg-scale)); border-radius: 12px; }' +
        '.c svg { width: 18px; height: 18px; flex: 0 0 auto; color: #94a3b8; }' +
        '.panel.d-compact .c svg { width: 15px; height: 15px; }' +
        '.c .c-mdi { --mdc-icon-size: 18px; color: #94a3b8; flex: 0 0 auto; display: inline-flex; }' +
        '.c .fanic { width: 19px; height: 19px; transform-origin: center; }' +
        '.c.on {' +
          'background: linear-gradient(135deg, #38bdf8, #0ea5e9);' +
          'border-color: rgba(125, 211, 252, 0.75); color: #06121f;' +
          'box-shadow: 0 4px 16px rgba(56, 189, 248, 0.38);' +
        '}' +
        '.c.on svg, .c.on .c-mdi { color: #06121f; }' +
        '.c.locked { background: rgba(16, 185, 129, 0.18); border-color: rgba(16, 185, 129, 0.55); color: #a7f3d0; }' +
        '.c.locked svg, .c.locked .c-mdi { color: #6ee7b7; }' +
        '.c.unlocked { background: rgba(244, 63, 94, 0.2); border-color: rgba(244, 63, 94, 0.58); color: #ffe4e6; }' +
        '.c.unlocked svg, .c.unlocked .c-mdi { color: #fda4af; }' +
        '.c.siren { border-color: rgba(244, 63, 94, 0.35); }' +
        '.c.armed { background: rgba(245, 158, 11, 0.25); border-color: #f59e0b; color: #fef3c7; }' +
        '.c.armed svg, .c.armed .c-mdi { color: #fde68a; }' +
        '.spin { animation: rgFanSpin 1.4s linear infinite; }' +
        '@keyframes rgFanSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }' +

        '.bright-bar { display: flex; align-items: center; gap: 6px; padding: 0 2px; }' +
        '.bright-bar input[type="range"] {' +
          'flex: 1; height: 4px; accent-color: #38bdf8; cursor: pointer; margin: 0;' +
        '}' +
        '.bright-pct { font-size: 10.5px; font-weight: 700; color: #94a3b8; min-width: 28px; text-align: right; font-variant-numeric: tabular-nums; }' +

        '.room.row-mode {' +
          'flex-direction: row; align-items: center; justify-content: space-between;' +
          'padding: 8px 11px; gap: 10px; flex-wrap: nowrap;' +
        '}' +
        '.panel.d-compact .room.row-mode { padding: 6px 9px; gap: 8px; }' +
        '.room.row-mode .row-left { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1 1 auto; }' +
        '.room.row-mode .row-right { display: flex; align-items: center; gap: 6px; flex: 0 0 auto; flex-wrap: wrap; justify-content: flex-end; }' +
        '.room.row-mode .row-ctrls { display: flex; align-items: center; gap: 5px; }' +
        '.room.row-mode .row-pill {' +
          'display: inline-flex; align-items: center; justify-content: center; gap: 5px;' +
          'padding: 5px 9px; border-radius: 999px; font-family: inherit;' +
          'font-size: calc(12px * var(--rg-scale)); font-weight: 700;' +
          'background: rgba(30, 41, 59, 0.78); border: 1px solid rgba(148, 163, 184, 0.22);' +
          'color: #dbe4ef; cursor: pointer; user-select: none; transition: all 0.15s ease;' +
        '}' +
        '.room.row-mode .row-pill.icon-only { width: 32px; height: 32px; padding: 0; border-radius: 50%; }' +
        '.room.row-mode .row-pill svg { width: 15px; height: 15px; color: #94a3b8; }' +
        '.room.row-mode .row-pill.on { background: linear-gradient(135deg, #38bdf8, #0ea5e9); border-color: rgba(125, 211, 252, 0.8); color: #06121f; box-shadow: 0 0 12px rgba(56, 189, 248, 0.35); }' +
        '.room.row-mode .row-pill.on svg { color: #06121f; }' +
        '.room.row-mode .row-pill.locked { background: rgba(16, 185, 129, 0.2); border-color: rgba(16, 185, 129, 0.6); color: #6ee7b7; }' +
        '.room.row-mode .row-pill.locked svg { color: #6ee7b7; }' +
        '.room.row-mode .row-pill.unlocked { background: rgba(244, 63, 94, 0.22); border-color: rgba(244, 63, 94, 0.6); color: #fda4af; }' +
        '.room.row-mode .row-pill.unlocked svg { color: #fda4af; }' +
        '.room.row-mode .row-pill.armed { background: rgba(245, 158, 11, 0.25); border-color: #f59e0b; color: #fef3c7; }' +

        '.rg-modal {' +
          'position: fixed; inset: 0; z-index: 9999;' +
          'background: rgba(4, 8, 15, 0.78); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);' +
          'display: flex; align-items: center; justify-content: center;' +
        '}' +
        '.rg-modal[hidden] { display: none; }' +
        '.rg-dialog {' +
          'min-width: 320px; max-width: 92vw;' +
          'background: linear-gradient(160deg, rgba(17, 24, 39, 0.98), rgba(9, 13, 20, 0.99));' +
          'border: 1px solid rgba(148, 163, 184, 0.28); border-radius: 18px;' +
          'box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(244, 63, 94, 0.18);' +
          'padding: 24px 26px 22px; text-align: center; color: #f8fafc;' +
        '}' +
        '.rg-ico {' +
          'width: 56px; height: 56px; margin: 0 auto 12px; border-radius: 50%;' +
          'display: flex; align-items: center; justify-content: center;' +
          'background: rgba(244, 63, 94, 0.16); border: 1px solid rgba(244, 63, 94, 0.5); color: #fb7185;' +
        '}' +
        '.rg-ico svg { width: 30px; height: 30px; }' +
        '.rg-title { font-size: 19px; font-weight: 800; letter-spacing: -0.01em; }' +
        '.rg-text { font-size: 16px; font-weight: 600; color: #e2e8f0; margin-top: 6px; }' +
        '.rg-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 20px; }' +
        '.rg-btn {' +
          'font-family: inherit; font-size: 16px; font-weight: 800; padding: 12px 10px;' +
          'border-radius: 12px; cursor: pointer; user-select: none; border: 1px solid transparent;' +
        '}' +
        '.rg-yes { background: linear-gradient(135deg, #fb7185, #e11d48); border-color: rgba(254, 205, 211, 0.5); color: #ffffff; }' +
        '.rg-yes:hover { filter: brightness(1.08); }' +
        '.rg-no { background: rgba(30, 41, 59, 0.9); border-color: rgba(148, 163, 184, 0.32); color: #e2e8f0; }' +
        '.rg-no:hover { background: rgba(51, 65, 85, 0.95); color: #ffffff; }' +
      '</style>' +
      '<div class="panel" id="panel">' +
        '<div class="roomsHead" id="head">' +
          '<div class="ptitle" id="ptitle"></div>' +
          '<div class="headPills" id="head-pills"></div>' +
        '</div>' +
        '<div class="rgrid" id="grid"></div>' +
      '</div>' +
      '<div class="rg-modal" id="rg-modal" hidden>' +
        '<div class="rg-dialog">' +
          '<div class="rg-ico" id="rg-modal-ico"></div>' +
          '<div class="rg-title" id="rg-modal-title">Confirm Action</div>' +
          '<div class="rg-text" id="rg-modal-text">Are you sure?</div>' +
          '<div class="rg-actions">' +
            '<button type="button" class="rg-btn rg-no" id="rg-no">No</button>' +
            '<button type="button" class="rg-btn rg-yes" id="rg-yes">Yes</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    const $ = (id) => this.shadowRoot.getElementById(id);
    $('rg-no').addEventListener('click', () => this._closeConfirmDialog());
    $('rg-modal').addEventListener('click', (e) => {
      if (e.target === $('rg-modal')) this._closeConfirmDialog();
    });
    $('rg-yes').addEventListener('click', () => {
      const ctrl = this._dialogControl;
      this._closeConfirmDialog();
      if (ctrl && ctrl.entity) this._callToggle(ctrl.entity);
    });
  }

  _formatTemp(entityId) {
    const st = this._st(entityId);
    if (!st || st.state === 'unavailable' || st.state === 'unknown') return '—';
    const num = Number(st.state);
    if (!Number.isFinite(num)) return escapeHtml(st.state);
    const unit = (st.attributes && st.attributes.unit_of_measurement) || '°';
    return Math.round(num) + unit;
  }

  _formatHumidity(entityId) {
    const st = this._st(entityId);
    if (!st || st.state === 'unavailable' || st.state === 'unknown') return null;
    const num = Number(st.state);
    if (!Number.isFinite(num)) return null;
    const unit = (st.attributes && st.attributes.unit_of_measurement) || '%';
    return Math.round(num) + unit;
  }

  _renderChip(ch, demo) {
    if (demo) {
      if (ch.mode === 'door_lock') {
        const fd = DOOR_STATES[ch.demoState] || DOOR_STATES.locked;
        return '<span class="chip fdchip ' + fd.cls + '"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="' + fd.path + '"/></svg><span>' + escapeHtml(fd.label) + '</span></span>';
      }
      return '<span class="chip">' + escapeHtml(ch.label) + ': ' + escapeHtml(ch.demoState || 'off') + '</span>';
    }
    if (ch.mode === 'door_lock') {
      const fd = resolveDoorLockState(this._hass, ch.entity, ch.lock_entity);
      const label = ch.label && ch.label.toLowerCase() !== 'door' ? ch.label + ': ' + fd.label.replace(/^Door:\s*/i, '') : fd.label;
      const doorInfo = ch.entity || ch.lock_entity;
      const doorTarget = ch.action_entity || ch.lock_entity || ch.entity;
      const doorAction = ch.tap_action || 'more_info';
      const doorIcon = ch.icon
        ? '<ha-icon icon="' + escapeHtml(ch.icon) + '" style="--mdc-icon-size:16px"></ha-icon>'
        : '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="' + fd.path + '"/></svg>';
      const doorOnly = ch.icon_only && ch.icon;
      return '<span class="chip fdchip ' + fd.cls + (doorOnly ? ' icon-only' : '') + '" data-chip-entity="' + escapeHtml(doorInfo) + '" data-chip-target="' + escapeHtml(doorTarget) + '" data-chip-action="' + escapeHtml(doorAction) + '" title="' + escapeHtml(label) + '">' +
        doorIcon + (doorOnly ? '' : '<span>' + escapeHtml(label) + '</span>') + '</span>';
    }
    const actionTarget = ch.action_entity || ch.entity;
    const tapAction = ch.tap_action || (ch.mode === 'toggle' ? 'toggle' : 'more_info');
    if (ch.mode === 'curtain') {
      const st = this._st(ch.entity) || this._st(actionTarget);
      const low = st ? String(st.state || '').toLowerCase() : '';
      const isOpen = low.includes('open');
      const iconHtml = ch.icon ? '<ha-icon icon="' + escapeHtml(ch.icon) + '" style="--mdc-icon-size:16px;color:' + (isOpen ? '#38bdf8' : '#94a3b8') + '"></ha-icon>' : curtainSvg(isOpen);
      return '<span class="chip icon-only' + (isOpen ? ' active' : '') + '" data-chip-entity="' + escapeHtml(ch.entity) + '" data-chip-target="' + escapeHtml(actionTarget) + '" data-chip-action="' + escapeHtml(tapAction) + '" title="' + escapeHtml((ch.label || 'Cover') + ': ' + (st ? st.state : 'unknown')) + '">' + iconHtml + '</span>';
    }
    const st = this._st(ch.entity);
    const rawVal = st && st.state !== 'unavailable' && st.state !== 'unknown' ? st.state : '—';
    const domain = ch.entity ? ch.entity.split('.')[0] : '';
    const devClass = st && st.attributes ? st.attributes.device_class : '';
    const isContact = domain === 'binary_sensor' && (['door', 'window', 'opening', 'garage_door'].includes(devClass) || ch.entity.includes('open_close'));
    const disp = isContact ? (rawVal === 'on' ? 'Open' : rawVal === 'off' ? 'Closed' : '—') : rawVal;
    const isAct = rawVal === 'on' || rawVal === 'open';
    const cls = isContact ? (rawVal === 'on' ? 'warn' : '') : (isAct ? 'active' : '');
    const customStyle = isAct && ch.on_color
      ? ' style="border-color:' + escapeHtml(ch.on_color) + ';color:' + escapeHtml(ch.on_color) + '"'
      : (cls === 'warn' && ch.alert_color ? ' style="border-color:' + escapeHtml(ch.alert_color) + ';color:' + escapeHtml(ch.alert_color) + '"' : '');
    const iconHtml = ch.icon ? '<ha-icon icon="' + escapeHtml(ch.icon) + '" style="--mdc-icon-size:15px"></ha-icon>' : '';
    const text = ch.label ? ch.label + ': ' + disp : disp;
    if (ch.icon_only && ch.icon) {
      return '<span class="chip icon-only ' + cls + '"' + customStyle + ' data-chip-entity="' + escapeHtml(ch.entity) + '" data-chip-target="' + escapeHtml(actionTarget) + '" data-chip-action="' + escapeHtml(tapAction) + '" title="' + escapeHtml(text) + '">' + iconHtml + '</span>';
    }
    return '<span class="chip ' + cls + '"' + customStyle + ' data-chip-entity="' + escapeHtml(ch.entity) + '" data-chip-target="' + escapeHtml(actionTarget) + '" data-chip-action="' + escapeHtml(tapAction) + '">' + iconHtml + escapeHtml(text) + '</span>';
  }

  _renderControl(ctrl, rIdx, cIdx, demo, rowMode) {
    const showIcons = this._config.show_icons;
    let cls = '';
    let activeIcon = false;
    let label = ctrl.label || (ctrl.entity ? ctrl.entity.split('.')[1] : 'Control');
    let brightnessPct = null;

    if (demo) {
      if (ctrl.isLock) {
        const locked = ctrl.demoState === 'locked';
        cls = locked ? 'locked' : 'unlocked';
        activeIcon = locked;
        label = locked ? 'Locked' : 'Unlocked';
      } else if (ctrl.demoState === 'on') {
        cls = 'on';
        activeIcon = true;
      }
    } else {
      const st = this._st(ctrl.entity);
      const val = st ? st.state : null;
      const domain = ctrl.entity ? ctrl.entity.split('.')[0] : '';
      const isArmed = this._armedId && this._armedId === ctrl.entity;
      if (isArmed) {
        cls = 'armed';
        label = rowMode ? 'Tap again' : 'Tap again: ' + label;
      } else if (domain === 'lock') {
        const locked = val === 'locked';
        cls = locked ? 'locked' : (val === 'unlocked' ? 'unlocked' : '');
        activeIcon = locked;
        label = locked ? 'Locked' : (val === 'unlocked' ? 'Unlocked' : label);
      } else if (isEntityOn(st)) {
        cls = 'on';
        activeIcon = true;
      }
      if (ctrl.show_brightness && domain === 'light' && st && st.state === 'on') {
        const b = st.attributes && st.attributes.brightness;
        brightnessPct = Number.isFinite(Number(b)) ? Math.round((Number(b) / 255) * 100) : 100;
      }
    }
    if (ctrl.icon === 'siren') cls += ' siren';

    const iconHtml = showIcons ? controlIconSvg(ctrl.icon, activeIcon, ctrl.custom_icon) : '';
    if (rowMode) {
      const compactIconsOnly = this._config.compact_rows && showIcons;
      return '<button type="button" class="row-pill ' + cls + (compactIconsOnly ? ' icon-only' : '') + '" data-ridx="' + rIdx + '" data-cidx="' + cIdx + '" title="' + escapeHtml(label) + '">' +
        iconHtml + (compactIconsOnly ? '' : '<span>' + escapeHtml(label) + '</span>') +
      '</button>';
    }

    const sliderHtml = brightnessPct !== null
      ? '<div class="bright-bar"><input type="range" min="1" max="100" value="' + brightnessPct + '" data-bright-entity="' + escapeHtml(ctrl.entity) + '" /><span class="bright-pct">' + brightnessPct + '%</span></div>'
      : '';

    return '<div class="c-wrap">' +
      '<button type="button" class="c ' + cls + '" data-ridx="' + rIdx + '" data-cidx="' + cIdx + '">' +
        iconHtml + '<span>' + escapeHtml(label) + '</span>' +
      '</button>' +
      sliderHtml +
    '</div>';
  }

  _renderRoom(room, rIdx, stacked, demo) {
    const c = this._config;
    const isOcc = demo ? Boolean(room.demoOcc) : Boolean(room.occupancy_entity && isEntityOn(this._st(room.occupancy_entity)));
    const tempText = demo ? room.demoTemp : (room.temperature_entity ? this._formatTemp(room.temperature_entity) : null);
    const humText = !demo && room.humidity_entity ? this._formatHumidity(room.humidity_entity) : null;
    const accentStyle = room.accent_color ? ' style="border-left:3px solid ' + escapeHtml(room.accent_color) + '"' : '';
    const roomIcoHtml = room.icon && c.show_icons ? '<ha-icon icon="' + escapeHtml(room.icon) + '" class="room-ico"></ha-icon>' : '';

    if (c.layout_mode === 'stack') {
      const ctrlsHtml = room.controls.map((ctrl, cIdx) => this._renderControl(ctrl, rIdx, cIdx, demo, true)).join('');
      const chipsHtml = c.compact_rows ? '' : room.chips.map((ch) => this._renderChip(ch, demo)).join('');
      return '<div class="room row-mode ' + (isOcc ? 'occ' : '') + '"' + accentStyle + '>' +
        '<div class="row-left">' +
          '<span class="odot ' + (isOcc ? 'on' : '') + '"></span>' +
          roomIcoHtml +
          '<span class="rn">' + escapeHtml(room.name) + '</span>' +
          (chipsHtml ? '<div class="chips">' + chipsHtml + '</div>' : '') +
        '</div>' +
        '<div class="row-right">' +
          (c.show_telemetry && humText ? '<span class="telem hum" data-more="' + escapeHtml(room.humidity_entity) + '">' + escapeHtml(humText) + '</span>' : '') +
          (c.show_telemetry && tempText ? '<span class="telem" data-more="' + escapeHtml(room.temperature_entity || '') + '">' + escapeHtml(tempText) + '</span>' : '') +
          '<div class="row-ctrls">' + ctrlsHtml + '</div>' +
        '</div>' +
      '</div>';
    }

    const chipsHtml = room.chips.map((ch) => this._renderChip(ch, demo)).join('');
    const ctrlsHtml = room.controls.map((ctrl, cIdx) => this._renderControl(ctrl, rIdx, cIdx, demo, false)).join('');
    const nCtrls = room.controls.length;
    const ctrlCls = nCtrls <= 1 ? 'n-1' : (!stacked && nCtrls >= 3 && nCtrls % 2 === 1 ? 'odd-span' : '');

    return '<div class="room ' + (isOcc ? 'occ' : '') + '"' + accentStyle + '>' +
      '<div class="rtop">' +
        '<div class="rname">' +
          '<span class="odot ' + (isOcc ? 'on' : '') + '"></span>' +
          roomIcoHtml +
          '<span class="rn">' + escapeHtml(room.name) + '</span>' +
        '</div>' +
        '<div class="rright">' +
          (stacked && chipsHtml ? '<div class="chips">' + chipsHtml + '</div>' : '') +
          (c.show_telemetry && humText ? '<span class="telem hum" data-more="' + escapeHtml(room.humidity_entity) + '">' + escapeHtml(humText) + '</span>' : '') +
          (c.show_telemetry && tempText ? '<span class="telem" data-more="' + escapeHtml(room.temperature_entity || '') + '">' + escapeHtml(tempText) + '</span>' : '') +
        '</div>' +
      '</div>' +
      (!stacked && chipsHtml ? '<div class="chips">' + chipsHtml + '</div>' : '') +
      '<div class="ctrls ' + ctrlCls + '">' + ctrlsHtml + '</div>' +
    '</div>';
  }

  _buildHeaderPills(rooms, demo) {
    const c = this._config;
    if (!c.show_summary_pills) return '';
    const pills = [];

    if (c.show_occupancy_pill) {
      const occNames = demo
        ? rooms.filter((r) => r.demoOcc).map((r) => r.name.toUpperCase())
        : rooms.filter((r) => r.occupancy_entity && isEntityOn(this._st(r.occupancy_entity))).map((r) => r.name.toUpperCase());
      const hasAnyOcc = demo || rooms.some((r) => r.occupancy_entity);
      if (hasAnyOcc) {
        pills.push(
          occNames.length
            ? '<span class="pill cyan"><span class="dot"></span>OCCUPIED: ' + escapeHtml(occNames.join(' · ')) + '</span>'
            : '<span class="pill"><span class="dot"></span>ALL VACANT</span>'
        );
      }
    }

    if (c.show_lights_pill) {
      const onLights = [];
      const seen = new Set();
      rooms.forEach((r) => {
        r.controls.forEach((ctrl) => {
          if (demo) {
            if (ctrl.demoState === 'on' && !ctrl.isLock) onLights.push(ctrl.label.toUpperCase());
          } else if (isEntityLightLike(ctrl) && !seen.has(ctrl.entity)) {
            seen.add(ctrl.entity);
            if (isEntityOn(this._st(ctrl.entity))) onLights.push((ctrl.label || r.name).toUpperCase());
          }
        });
        if (!demo) {
          r.chips.forEach((ch) => {
            if (ch.entity && ch.mode === 'toggle' && ch.entity.startsWith('light.') && !seen.has(ch.entity)) {
              seen.add(ch.entity);
              if (isEntityOn(this._st(ch.entity))) onLights.push((ch.label || r.name).toUpperCase());
            }
          });
        }
      });
      if (onLights.length === 0) {
        pills.push('<span class="pill"><span class="dot"></span>ALL LIGHTS OFF</span>');
      } else if (onLights.length === 1) {
        pills.push('<span class="pill cyan"><span class="dot"></span>' + escapeHtml(onLights[0]) + ' ON</span>');
      } else {
        pills.push('<span class="pill cyan"><span class="dot"></span>' + onLights.length + ' LIGHTS ON</span>');
      }
      if (!demo && c.show_all_lights_off && onLights.length > 0) {
        pills.push('<button type="button" class="pill pill-btn" id="all-lights-off">All Off</button>');
      }
    }

    if (c.show_door_pill) {
      if (demo) {
        pills.push('<span class="pill ok"><span class="dot"></span>ENTRY DOOR LOCKED</span>');
      } else if (c.door_summary_entity || c.door_summary_lock_entity) {
        const fd = resolveDoorLockState(this._hass, c.door_summary_entity, c.door_summary_lock_entity);
        pills.push('<span class="pill ' + fd.pillCls + '" data-more="' + escapeHtml(c.door_summary_entity || c.door_summary_lock_entity) + '"><span class="dot"></span>' + escapeHtml(c.door_summary_label + ' ' + fd.suffix) + '</span>');
      }
    }

    return pills.join('');
  }

  _update() {
    if (!this._rendered) return;
    const c = this._config;
    const demo = this._isDemoMode();
    const rooms = demo ? DEMO_ROOMS : c.rooms;

    this.style.setProperty('--rg-scale', String(c.font_scale || 1));

    const panel = this.shadowRoot.getElementById('panel');
    const head = this.shadowRoot.getElementById('head');
    const ptitle = this.shadowRoot.getElementById('ptitle');
    const hp = this.shadowRoot.getElementById('head-pills');
    const grid = this.shadowRoot.getElementById('grid');

    panel.className = 'panel d-' + c.density + (c.show_background ? '' : ' no-bg') + (c.show_borders ? '' : ' no-border');
    panel.style.maxWidth = c.max_width ? c.max_width + 'px' : '';

    head.style.display = c.show_header ? '' : 'none';
    if (c.show_header) {
      const hasConfirm = rooms.some((r) => r.controls.some((ctrl) => ctrl.confirm_mode && ctrl.confirm_mode !== 'none'));
      const autoSub = rooms.length + (rooms.length === 1 ? ' room' : ' rooms') + ' · tap to toggle' + (hasConfirm ? ' · Safety confirm active' : '');
      const subText = c.subtitle !== '' ? c.subtitle : autoSub;
      ptitle.innerHTML = '<span class="bar"></span><span>' + escapeHtml(c.title || 'Zones & Room Controls') + '</span>' +
        (subText ? '<span class="sub">' + escapeHtml(subText) + '</span>' : '');
      hp.innerHTML = this._buildHeaderPills(rooms, demo);
      const allOffBtn = this.shadowRoot.getElementById('all-lights-off');
      if (allOffBtn) allOffBtn.addEventListener('click', () => this._turnAllLightsOff());
      hp.querySelectorAll('[data-more]').forEach((el) => {
        el.style.cursor = 'pointer';
        el.addEventListener('click', () => this._moreInfo(el.getAttribute('data-more')));
      });
    }

    if (c.layout_mode === 'stack') {
      grid.className = 'rgrid mode-stack';
      grid.style.gridTemplateColumns = '';
      grid.innerHTML = rooms.map((r, i) => this._renderRoom(r, i, false, demo)).join('');
    } else if (c.layout_mode === 'grid') {
      grid.className = 'rgrid mode-grid-' + c.columns;
      grid.style.gridTemplateColumns = '';
      if (c.columns === 'auto') grid.style.removeProperty('--rg-cols');
      else grid.style.setProperty('--rg-cols', String(c.columns));
      grid.innerHTML = rooms.map((r, i) => this._renderRoom(r, i, false, demo)).join('');
    } else {
      const cols = buildMixedColumns(rooms);
      grid.className = 'rgrid mode-mixed' + (demo ? ' is-demo' : '');
      grid.style.gridTemplateColumns = cols.map((col) => columnWeight(col) + 'fr').join(' ');
      let idx = 0;
      grid.innerHTML = cols.map((col) => {
        if (col.stacked) {
          const inner = col.rooms.map((r) => this._renderRoom(r, idx++, true, demo)).join('');
          return '<div class="stack' + (col.rooms.length === 1 ? ' single' : '') + '">' + inner + '</div>';
        }
        return this._renderRoom(col.rooms[0], idx++, false, demo);
      }).join('');
    }

    if (demo) return;

    grid.querySelectorAll('[data-more]').forEach((el) => {
      const id = el.getAttribute('data-more');
      if (id) el.addEventListener('click', () => this._moreInfo(id));
    });

    grid.querySelectorAll('[data-chip-entity]').forEach((el) => {
      el.addEventListener('click', () => {
        const action = el.getAttribute('data-chip-action') || 'more_info';
        if (action === 'none') return;
        const target = el.getAttribute('data-chip-target') || el.getAttribute('data-chip-entity');
        const infoId = el.getAttribute('data-chip-entity') || target;
        if (action === 'toggle') this._callToggle(target);
        else this._moreInfo(infoId);
      });
    });

    const hasLightCtrl = c.rooms.some((r) => r.controls.some((ct) => ct.entity && ct.entity.startsWith('light.')));
    if (hasLightCtrl) this._preloadLight();

    grid.querySelectorAll('button[data-ridx][data-cidx]').forEach((btn) => {
      const rIdx = Number(btn.dataset.ridx);
      const cIdx = Number(btn.dataset.cidx);
      const ctrl = c.rooms[rIdx] && c.rooms[rIdx].controls[cIdx];
      if (!ctrl) return;

      let activePointerId = null;
      let startX = 0;
      let startY = 0;
      const cancelHold = () => {
        if (this._holdTimer) {
          clearTimeout(this._holdTimer);
          this._holdTimer = null;
        }
        activePointerId = null;
      };
      const startHold = (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        this._holdFired = false;
        cancelHold();
        if (ctrl.hold_action === 'none') return;
        if (ctrl.entity && ctrl.entity.startsWith('light.')) this._preloadLight();
        activePointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        this._holdTimer = setTimeout(() => {
          this._holdTimer = null;
          activePointerId = null;
          this._holdFired = true;
          this._handleControlHold(ctrl);
        }, 500);
      };
      const moveHold = (e) => {
        if (activePointerId !== e.pointerId || !this._holdTimer) return;
        if (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10) cancelHold();
      };

      btn.addEventListener('pointerdown', startHold);
      btn.addEventListener('pointermove', moveHold);
      btn.addEventListener('pointerup', (e) => { if (activePointerId === e.pointerId) cancelHold(); });
      btn.addEventListener('pointerleave', (e) => { if (activePointerId === e.pointerId) cancelHold(); });
      btn.addEventListener('pointercancel', cancelHold);
      if (ctrl.hold_action !== 'none') {
        btn.addEventListener('contextmenu', (e) => e.preventDefault());
        btn.addEventListener('selectstart', (e) => e.preventDefault());
      }
      btn.addEventListener('click', () => {
        if (this._holdFired) {
          this._holdFired = false;
          return;
        }
        this._handleControlTap(ctrl);
      });
    });

    grid.querySelectorAll('input[data-bright-entity]').forEach((rng) => {
      rng.addEventListener('input', () => {
        const pctEl = rng.parentElement && rng.parentElement.querySelector('.bright-pct');
        if (pctEl) pctEl.textContent = rng.value + '%';
      });
      rng.addEventListener('change', () => {
        const id = rng.getAttribute('data-bright-entity');
        const pct = Number(rng.value);
        if (this._hass && id && Number.isFinite(pct)) {
          try {
            this._hass.callService('light', 'turn_on', { entity_id: id, brightness_pct: pct });
          } catch (_) {}
        }
      });
    });
  }
}

class RoomglassCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = normalizeConfig({});
    this._hass = null;
    this._rendered = false;
    this._openRooms = new Set([0]);
    this._detectStatus = '';
  }

  setConfig(config) {
    this._config = normalizeConfig(config);
    if (!this._rendered) this._render();
    this._syncAll();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._rendered) this._syncHaForms();
  }

  _emit(nextConfig) {
    this._config = normalizeConfig(nextConfig);
    this.dispatchEvent(new CustomEvent('config-changed', {
      detail: { config: this._config },
      bubbles: true,
      composed: true,
    }));
  }

  _updateTop(patch) {
    this._emit({ ...this._config, ...patch });
    this._syncVisibility();
  }

  _updateRooms(nextRooms, rerenderList = true) {
    this._emit({ ...this._config, rooms: nextRooms });
    if (rerenderList) this._renderRoomsList();
  }

  async _autoDetectFromAreas() {
    if (!this._hass || !this._hass.callWS) return;
    this._detectStatus = 'Scanning areas...';
    this._updateDetectStatus();
    try {
      const [areas, entReg, devReg] = await Promise.all([
        this._hass.callWS({ type: 'config/area_registry/list' }).catch(() => []),
        this._hass.callWS({ type: 'config/entity_registry/list' }).catch(() => []),
        this._hass.callWS({ type: 'config/device_registry/list' }).catch(() => []),
      ]);
      const devArea = new Map();
      (Array.isArray(devReg) ? devReg : []).forEach((d) => {
        if (d && d.id && d.area_id) devArea.set(d.id, d.area_id);
      });
      const byArea = new Map();
      (Array.isArray(entReg) ? entReg : []).forEach((e) => {
        if (!e || e.disabled_by || e.hidden_by) return;
        const areaId = e.area_id || (e.device_id ? devArea.get(e.device_id) : null);
        if (!areaId) return;
        if (!this._hass.states || !this._hass.states[e.entity_id]) return;
        if (!byArea.has(areaId)) byArea.set(areaId, []);
        byArea.get(areaId).push(e.entity_id);
      });

      const detected = [];
      (Array.isArray(areas) ? areas : []).forEach((area) => {
        const ids = byArea.get(area.area_id) || [];
        if (!ids.length) return;
        let tempId = '';
        let humId = '';
        let occId = '';
        const chips = [];
        const controls = [];

        ids.forEach((id) => {
          const st = this._hass.states[id];
          if (!st) return;
          const domain = id.split('.')[0];
          const dc = (st.attributes && st.attributes.device_class) || '';
          const friendly = (st.attributes && st.attributes.friendly_name) || id.split('.')[1];
          const shortLbl = friendly.replace(new RegExp('^' + area.name.replace(/[.*+?^$()|[\]\\]/g, '\\$&') + '\s*', 'i'), '').trim() || friendly;

          if (domain === 'sensor' && dc === 'temperature' && !tempId) {
            tempId = id;
          } else if (domain === 'sensor' && dc === 'humidity' && !humId) {
            humId = id;
          } else if (domain === 'binary_sensor' && (dc === 'occupancy' || dc === 'presence' || dc === 'motion') && !occId) {
            occId = id;
          } else if (domain === 'binary_sensor' && (dc === 'door' || dc === 'window' || dc === 'opening') && chips.length < 2) {
            chips.push({ label: shortLbl, entity: id, mode: 'status', lock_entity: '' });
          } else if (domain === 'light' && controls.length < 5) {
            const icon = /lamp/i.test(shortLbl) ? 'lamp' : (/ceiling|overhead/i.test(shortLbl) ? 'ceiling' : 'bulb');
            controls.push({ label: shortLbl, entity: id, icon, confirm_mode: 'none' });
          } else if (domain === 'fan' && controls.length < 5) {
            controls.push({ label: shortLbl, entity: id, icon: 'fan', confirm_mode: 'none' });
          } else if (domain === 'lock' && controls.length < 5) {
            controls.push({ label: shortLbl, entity: id, icon: 'lock', confirm_mode: 'double_tap' });
          } else if (domain === 'siren' && controls.length < 5) {
            controls.push({ label: shortLbl, entity: id, icon: 'siren', confirm_mode: 'dialog' });
          } else if (domain === 'switch' && /light|fan|lamp/i.test(shortLbl) && controls.length < 5) {
            const icon = /fan/i.test(shortLbl) ? 'fan' : 'bulb';
            controls.push({ label: shortLbl, entity: id, icon, confirm_mode: 'none' });
          }
        });

        if (controls.length > 0 || tempId || occId) {
          detected.push({
            name: area.name,
            tile_size: controls.length >= 4 ? 'tall' : 'stacked',
            occupancy_entity: occId,
            temperature_entity: tempId,
            humidity_entity: humId,
            chips,
            controls,
          });
        }
      });

      if (detected.length > 0) {
        this._openRooms = new Set([0]);
        this._detectStatus = 'Detected ' + detected.length + ' room' + (detected.length === 1 ? '' : 's') + ' from HA Areas.';
        this._updateRooms(detected, true);
      } else {
        this._detectStatus = 'No areas with matching entities found.';
      }
    } catch (_) {
      this._detectStatus = 'Could not read HA Area Registry.';
    }
    this._updateDetectStatus();
  }

  _updateDetectStatus() {
    const el = this.shadowRoot && this.shadowRoot.getElementById('detect-status');
    if (el) el.textContent = this._detectStatus;
  }

  _toggleRow(key, label) {
    return '<label class="toggle-row">' +
      '<span class="toggle-lbl">' + escapeHtml(label) + '</span>' +
      '<input type="checkbox" class="toggle-chk" data-key="' + key + '" />' +
      '<span class="switch-ui"></span>' +
    '</label>';
  }

  _makeHaForm(schema, data, onChanged) {
    const form = document.createElement('ha-form');
    form.schema = schema;
    form.data = data || {};
    form.computeLabel = (s) => s.label || s.name;
    if (this._hass) form.hass = this._hass;
    form.addEventListener('value-changed', (ev) => {
      ev.stopPropagation();
      onChanged(ev.detail.value || {});
    });
    return form;
  }

  _render() {
    this._rendered = true;
    this.shadowRoot.innerHTML =
      '<style>' +
        '*, *::before, *::after { box-sizing: border-box; }' +
        ':host { display: block; font-family: var(--paper-font-body1_-_font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif); color: var(--primary-text-color, #e2e8f0); }' +
        '.wrap { display: flex; flex-direction: column; gap: 12px; padding: 4px 0 8px; }' +
        'details.sec { border: 1px solid var(--divider-color, rgba(148, 163, 184, 0.24)); border-radius: 12px; background: var(--card-background-color, rgba(15, 23, 42, 0.35)); overflow: hidden; }' +
        'details.sec > summary { list-style: none; cursor: pointer; padding: 12px 14px; font-size: 14px; font-weight: 700; display: flex; align-items: center; justify-content: space-between; user-select: none; background: rgba(148, 163, 184, 0.06); }' +
        'details.sec > summary::-webkit-details-marker { display: none; }' +
        'details.sec > summary::after { content: "▾"; font-size: 13px; color: var(--secondary-text-color, #94a3b8); transition: transform 0.15s ease; }' +
        'details.sec:not([open]) > summary::after { transform: rotate(-90deg); }' +
        '.sec-body { padding: 14px; display: flex; flex-direction: column; gap: 12px; border-top: 1px solid var(--divider-color, rgba(148, 163, 184, 0.16)); }' +
        '.grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }' +
        '.grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }' +
        '@media (max-width: 520px) { .grid2, .grid3 { grid-template-columns: 1fr; } }' +
        '.fld { display: flex; flex-direction: column; gap: 5px; min-width: 0; }' +
        '.fld label { font-size: 12px; font-weight: 600; color: var(--secondary-text-color, #94a3b8); }' +
        '.fld input[type="text"], .fld input[type="number"], .fld select {' +
          'width: 100%; padding: 8px 10px; border-radius: 9px;' +
          'border: 1px solid var(--divider-color, rgba(148, 163, 184, 0.3));' +
          'background: var(--secondary-background-color, rgba(15, 23, 42, 0.55));' +
          'color: var(--primary-text-color, #f1f5f9); font-size: 13px; font-family: inherit; outline: none;' +
        '}' +
        '.fld input:focus, .fld select:focus { border-color: var(--primary-color, #38bdf8); }' +
        '.toggle-list { display: flex; flex-direction: column; gap: 8px; }' +
        '.toggle-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; cursor: pointer; padding: 4px 0; user-select: none; }' +
        '.toggle-lbl { font-size: 13px; font-weight: 500; }' +
        '.toggle-chk { position: absolute; opacity: 0; width: 0; height: 0; }' +
        '.switch-ui { position: relative; width: 38px; height: 22px; border-radius: 999px; background: rgba(148, 163, 184, 0.35); transition: background 0.18s ease; flex: 0 0 auto; }' +
        '.switch-ui::after { content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: #ffffff; transition: transform 0.18s ease; }' +
        '.toggle-chk:checked + .switch-ui { background: var(--primary-color, #38bdf8); }' +
        '.toggle-chk:checked + .switch-ui::after { transform: translateX(16px); }' +
        '.bar-actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }' +
        '.btn { padding: 8px 12px; border-radius: 9px; font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer; border: 1px solid rgba(56, 189, 248, 0.45); background: rgba(56, 189, 248, 0.15); color: #e0f2fe; }' +
        '.btn:hover { background: rgba(56, 189, 248, 0.28); }' +
        '.rg-ed-btn-primary { background: var(--primary-color, #0284c7); color: #ffffff; border: 1px solid var(--primary-color, #0284c7); font-weight: 600; }' +
        '.rg-ed-btn-primary:hover { background: var(--primary-color, #0284c7); color: #ffffff; filter: brightness(1.08); }' +
        '.btn-sec { border-color: rgba(148, 163, 184, 0.35); background: rgba(30, 41, 59, 0.7); color: #e2e8f0; }' +
        '.btn-sec:hover { background: rgba(51, 65, 85, 0.85); }' +
        '.btn-sm { padding: 4px 8px; font-size: 12px; border-radius: 7px; border: 1px solid rgba(148, 163, 184, 0.3); background: rgba(30, 41, 59, 0.7); color: #e2e8f0; cursor: pointer; font-family: inherit; font-weight: 700; }' +
        '.btn-sm:hover:not(:disabled) { border-color: #38bdf8; color: #ffffff; }' +
        '.btn-sm:disabled { opacity: 0.35; cursor: default; }' +
        '.btn-del { border-color: #be123c; color: #ffffff; background: #be123c; }' +
        '.btn-del:hover { background: #9f1239; color: #ffffff; }' +
        '.status-note { font-size: 12px; color: var(--primary-color, #0369a1); font-weight: 600; }' +
        '.room-card { border: 1px solid rgba(148, 163, 184, 0.22); border-radius: 11px; background: rgba(15, 23, 42, 0.45); overflow: hidden; }' +
        '.room-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 11px; background: rgba(30, 41, 59, 0.55); cursor: pointer; user-select: none; }' +
        '.room-head-title { font-size: 13.5px; font-weight: 700; display: flex; align-items: center; gap: 8px; min-width: 0; }' +
        '.room-badge { font-size: 11px; font-weight: 600; color: #94a3b8; background: rgba(15, 23, 42, 0.65); padding: 2px 7px; border-radius: 999px; }' +
        '.room-btns { display: flex; gap: 4px; flex: 0 0 auto; }' +
        '.room-body { padding: 11px; display: flex; flex-direction: column; gap: 11px; border-top: 1px solid rgba(148, 163, 184, 0.15); }' +
        '.sub-box { border: 1px solid rgba(148, 163, 184, 0.18); border-radius: 9px; padding: 9px; display: flex; flex-direction: column; gap: 8px; background: rgba(9, 15, 28, 0.4); }' +
        '.sub-head { display: flex; align-items: center; justify-content: space-between; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #94a3b8; }' +
        '.item-card { border: 1px solid rgba(148, 163, 184, 0.18); border-radius: 8px; padding: 8px; display: flex; flex-direction: column; gap: 8px; background: rgba(17, 27, 48, 0.5); }' +
        '.item-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 12px; font-weight: 700; color: #cbd5e1; }' +
        'ha-form { display: block; width: 100%; }' +
      '</style>' +
      '<div class="wrap">' +
        '<details class="sec" open>' +
          '<summary>General &amp; Layout</summary>' +
          '<div class="sec-body">' +
            '<div class="grid2">' +
              '<div class="fld"><label>Title</label><input type="text" data-text="title" placeholder="Zones & Room Controls" /></div>' +
              '<div class="fld"><label>Subtitle (blank = auto)</label><input type="text" data-text="subtitle" placeholder="Auto-generated from rooms" /></div>' +
            '</div>' +
            '<div class="grid3">' +
              '<div class="fld"><label>Card Size / Density</label><select data-select="density">' +
                '<option value="compact">Compact</option>' +
                '<option value="standard">Standard</option>' +
                '<option value="comfortable">Comfortable</option>' +
              '</select></div>' +
              '<div class="fld"><label>Layout &amp; Stacking</label><select data-select="layout_mode">' +
                '<option value="mixed">Mixed Columns</option>' +
                '<option value="grid">Equal Grid</option>' +
                '<option value="stack">Vertical Stack</option>' +
              '</select></div>' +
              '<div class="fld" id="cols-wrap"><label>Grid Columns</label><select data-select="columns">' +
                '<option value="auto">Auto-Fit</option>' +
                '<option value="1">1 Column</option>' +
                '<option value="2">2 Columns</option>' +
                '<option value="3">3 Columns</option>' +
                '<option value="4">4 Columns</option>' +
              '</select></div>' +
            '</div>' +
            '<div id="compact-rows-wrap">' + this._toggleRow('compact_rows', 'Icon-Only Pill Controls in Stack Mode') + '</div>' +
            '<div class="toggle-list">' +
              this._toggleRow('show_header', 'Show Header Bar') +
              this._toggleRow('show_summary_pills', 'Show Summary Pills') +
              this._toggleRow('show_occupancy_pill', 'Show Occupancy Pill') +
              this._toggleRow('show_lights_pill', 'Show Lights-On Pill') +
              this._toggleRow('show_all_lights_off', 'Show All Lights Off Quick Button') +
              this._toggleRow('show_door_pill', 'Show Door / Lock Summary Pill') +
            '</div>' +
            '<div class="fld" id="door-label-wrap"><label>Door Summary Label</label><input type="text" data-text="door_summary_label" placeholder="ENTRY DOOR" /></div>' +
            '<div id="door-form-wrap"></div>' +
          '</div>' +
        '</details>' +

        '<details class="sec" open>' +
          '<summary>Rooms &amp; Zones</summary>' +
          '<div class="sec-body">' +
            '<div class="bar-actions">' +
              '<button type="button" class="btn rg-ed-btn-primary" id="btn-add-room">+ Add Room</button>' +
              '<button type="button" class="btn btn-sec" id="btn-detect">Auto-Detect from Areas</button>' +
            '</div>' +
            '<div class="status-note" id="detect-status"></div>' +
            '<div id="rooms-list" style="display:flex;flex-direction:column;gap:9px;"></div>' +
          '</div>' +
        '</details>' +

        '<details class="sec">' +
          '<summary>Appearance &amp; Visibility</summary>' +
          '<div class="sec-body">' +
            '<div class="toggle-list">' +
              this._toggleRow('show_telemetry', 'Show Temperature & Humidity Pills') +
              this._toggleRow('show_icons', 'Show Control Icons') +
              this._toggleRow('show_background', 'Show Card Background') +
              this._toggleRow('show_borders', 'Show Card & Tile Borders') +
            '</div>' +
            '<div class="grid2">' +
              '<div class="fld"><label>Max Width (px, blank = full)</label><input type="number" min="260" max="3200" step="10" data-num="max_width" placeholder="Full width" /></div>' +
              '<div class="fld"><label>Font Scale (0.8 - 1.3)</label><input type="number" min="0.8" max="1.3" step="0.05" data-num="font_scale" /></div>' +
            '</div>' +
          '</div>' +
        '</details>' +
      '</div>';

    const root = this.shadowRoot;
    root.querySelectorAll('input[data-text]').forEach((inp) => {
      inp.addEventListener('input', () => this._updateTop({ [inp.dataset.text]: inp.value }));
    });
    root.querySelectorAll('input[data-num]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const key = inp.dataset.num;
        const val = inp.value === '' ? null : Number(inp.value);
        this._updateTop({ [key]: val });
      });
    });
    root.querySelectorAll('select[data-select]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const key = sel.dataset.select;
        const raw = sel.value;
        this._updateTop({ [key]: key === 'columns' && raw !== 'auto' ? Number(raw) : raw });
      });
    });
    root.querySelectorAll('input.toggle-chk').forEach((chk) => {
      chk.addEventListener('change', () => this._updateTop({ [chk.dataset.key]: chk.checked }));
    });

    const doorWrap = root.getElementById('door-form-wrap');
    this._doorForm = this._makeHaForm(
      [
        { name: 'door_summary_entity', label: 'Door / Status Summary Entity', selector: { entity: { domain: ['binary_sensor', 'sensor', 'input_select'] } } },
        { name: 'door_summary_lock_entity', label: 'Companion Lock Entity (Optional)', selector: { entity: { domain: ['lock'] } } },
      ],
      {},
      (val) => this._updateTop({
        door_summary_entity: val.door_summary_entity || '',
        door_summary_lock_entity: val.door_summary_lock_entity || '',
      })
    );
    doorWrap.appendChild(this._doorForm);

    root.getElementById('btn-add-room').addEventListener('click', () => {
      const next = this._config.rooms.slice();
      next.push(normalizeRoom({ name: 'Room ' + (next.length + 1), tile_size: 'stacked', controls: [] }));
      this._openRooms.add(next.length - 1);
      this._updateRooms(next, true);
    });
    root.getElementById('btn-detect').addEventListener('click', () => this._autoDetectFromAreas());
  }

  _syncVisibility() {
    const root = this.shadowRoot;
    const c = this._config;
    const colsWrap = root.getElementById('cols-wrap');
    if (colsWrap) colsWrap.style.display = c.layout_mode === 'grid' ? '' : 'none';
    const compactWrap = root.getElementById('compact-rows-wrap');
    if (compactWrap) compactWrap.style.display = c.layout_mode === 'stack' ? '' : 'none';
    const showDoor = c.show_header && c.show_summary_pills && c.show_door_pill;
    const dl = root.getElementById('door-label-wrap');
    const df = root.getElementById('door-form-wrap');
    if (dl) dl.style.display = showDoor ? '' : 'none';
    if (df) df.style.display = showDoor ? '' : 'none';
  }

  _syncHaForms() {
    if (this._doorForm && this._hass) this._doorForm.hass = this._hass;
    this.shadowRoot.querySelectorAll('ha-form').forEach((f) => {
      if (this._hass) f.hass = this._hass;
    });
  }

  _syncAll() {
    const root = this.shadowRoot;
    const c = this._config;
    root.querySelectorAll('input[data-text]').forEach((inp) => {
      if (root.activeElement !== inp) inp.value = c[inp.dataset.text] || '';
    });
    root.querySelectorAll('input[data-num]').forEach((inp) => {
      if (root.activeElement !== inp) inp.value = c[inp.dataset.num] !== null && c[inp.dataset.num] !== undefined ? String(c[inp.dataset.num]) : '';
    });
    root.querySelectorAll('select[data-select]').forEach((sel) => {
      sel.value = String(c[sel.dataset.select] ?? '');
    });
    root.querySelectorAll('input.toggle-chk').forEach((chk) => {
      chk.checked = Boolean(c[chk.dataset.key]);
    });
    if (this._doorForm) {
      this._doorForm.data = {
        door_summary_entity: c.door_summary_entity || undefined,
        door_summary_lock_entity: c.door_summary_lock_entity || undefined,
      };
      if (this._hass) this._doorForm.hass = this._hass;
    }
    this._syncVisibility();
    this._renderRoomsList();
  }

  _renderRoomsList() {
    const list = this.shadowRoot && this.shadowRoot.getElementById('rooms-list');
    if (!list) return;
    list.innerHTML = '';
    const rooms = this._config.rooms;
    if (rooms.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'font-size:12.5px;color:#94a3b8;padding:6px 2px;';
      empty.textContent = 'No rooms configured yet (showing generic demo preview). Click "+ Add Room" or "Auto-Detect from Areas".';
      list.appendChild(empty);
      return;
    }

    rooms.forEach((room, rIdx) => {
      const card = document.createElement('div');
      card.className = 'room-card';
      const isOpen = this._openRooms.has(rIdx);

      const head = document.createElement('div');
      head.className = 'room-head';
      head.innerHTML =
        '<div class="room-head-title">' +
          '<span>' + (isOpen ? '▾' : '▸') + '</span>' +
          '<span>' + escapeHtml(room.name) + '</span>' +
          '<span class="room-badge">' + room.controls.length + ' ctrl · ' + room.chips.length + ' chip</span>' +
        '</div>' +
        '<div class="room-btns">' +
          '<button type="button" class="btn-sm" data-act="up"' + (rIdx === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button type="button" class="btn-sm" data-act="down"' + (rIdx === rooms.length - 1 ? ' disabled' : '') + '>↓</button>' +
          '<button type="button" class="btn-sm btn-del" data-act="del">✕</button>' +
        '</div>';

      head.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-act]');
        if (btn) {
          e.stopPropagation();
          const act = btn.dataset.act;
          const next = rooms.slice();
          if (act === 'del') {
            next.splice(rIdx, 1);
            this._openRooms.delete(rIdx);
          } else if (act === 'up' && rIdx > 0) {
            [next[rIdx - 1], next[rIdx]] = [next[rIdx], next[rIdx - 1]];
            this._openRooms.clear();
            this._openRooms.add(rIdx - 1);
          } else if (act === 'down' && rIdx < next.length - 1) {
            [next[rIdx + 1], next[rIdx]] = [next[rIdx], next[rIdx + 1]];
            this._openRooms.clear();
            this._openRooms.add(rIdx + 1);
          }
          this._updateRooms(next, true);
          return;
        }
        if (this._openRooms.has(rIdx)) this._openRooms.delete(rIdx);
        else this._openRooms.add(rIdx);
        this._renderRoomsList();
      });

      card.appendChild(head);

      if (isOpen) {
        const body = document.createElement('div');
        body.className = 'room-body';

        const mutateRoom = (patch, rerender = false) => {
          const next = this._config.rooms.slice();
          next[rIdx] = { ...next[rIdx], ...patch };
          this._updateRooms(next, rerender);
        };

        const row1 = document.createElement('div');
        row1.className = 'grid2';
        row1.innerHTML =
          '<div class="fld"><label>Room Name</label><input type="text" class="r-name" value="' + escapeHtml(room.name) + '" /></div>' +
          '<div class="fld"><label>Tile Style (Mixed Mode)</label><select class="r-tile">' +
            '<option value="tall"' + (room.tile_size === 'tall' ? ' selected' : '') + '>Full Height Column</option>' +
            '<option value="stacked"' + (room.tile_size === 'stacked' ? ' selected' : '') + '>Stacked Pair</option>' +
          '</select></div>';
        row1.querySelector('.r-name').addEventListener('input', (e) => mutateRoom({ name: e.target.value }, false));
        row1.querySelector('.r-tile').addEventListener('change', (e) => mutateRoom({ tile_size: e.target.value }, false));
        body.appendChild(row1);

        const row2 = document.createElement('div');
        row2.className = 'grid2';
        row2.innerHTML =
          '<div class="fld"><label>Optional Room Icon (mdi:...)</label><input type="text" class="r-ico" value="' + escapeHtml(room.icon) + '" placeholder="e.g. mdi:sofa" /></div>' +
          '<div class="fld"><label>Optional Accent Color</label><input type="text" class="r-acc" value="' + escapeHtml(room.accent_color) + '" placeholder="e.g. #38bdf8" /></div>';
        row2.querySelector('.r-ico').addEventListener('input', (e) => mutateRoom({ icon: e.target.value }, false));
        row2.querySelector('.r-acc').addEventListener('input', (e) => mutateRoom({ accent_color: e.target.value }, false));
        body.appendChild(row2);

        const telemetryForm = this._makeHaForm(
          [
            { name: 'occupancy_entity', label: 'Occupancy Sensor', selector: { entity: { domain: ['binary_sensor', 'input_boolean', 'sensor'] } } },
            { name: 'temperature_entity', label: 'Temperature Sensor', selector: { entity: { domain: ['sensor'] } } },
            { name: 'humidity_entity', label: 'Humidity Sensor (Optional)', selector: { entity: { domain: ['sensor'] } } },
          ],
          {
            occupancy_entity: room.occupancy_entity || undefined,
            temperature_entity: room.temperature_entity || undefined,
            humidity_entity: room.humidity_entity || undefined,
          },
          (val) => mutateRoom({
            occupancy_entity: val.occupancy_entity || '',
            temperature_entity: val.temperature_entity || '',
            humidity_entity: val.humidity_entity || '',
          }, false)
        );
        body.appendChild(telemetryForm);

        const chipsBox = document.createElement('div');
        chipsBox.className = 'sub-box';
        const chipsHead = document.createElement('div');
        chipsHead.className = 'sub-head';
        chipsHead.innerHTML = '<span>Status &amp; Toggle Chips (' + room.chips.length + ')</span><button type="button" class="btn-sm">+ Add Chip</button>';
        chipsHead.querySelector('button').addEventListener('click', () => {
          const nextChips = room.chips.slice();
          nextChips.push(normalizeChip({ label: 'Chip', entity: '', mode: 'status' }));
          mutateRoom({ chips: nextChips }, true);
        });
        chipsBox.appendChild(chipsHead);

        room.chips.forEach((ch, chIdx) => {
          const item = document.createElement('div');
          item.className = 'item-card';
          const mutateChip = (patch, rerender = false) => {
            const nextChips = this._config.rooms[rIdx].chips.slice();
            nextChips[chIdx] = { ...nextChips[chIdx], ...patch };
            mutateRoom({ chips: nextChips }, rerender);
          };

          const top = document.createElement('div');
          top.className = 'item-top';
          top.innerHTML = '<span>Chip #' + (chIdx + 1) + '</span><button type="button" class="btn-sm btn-del">Remove</button>';
          top.querySelector('button').addEventListener('click', () => {
            const nextChips = room.chips.slice();
            nextChips.splice(chIdx, 1);
            mutateRoom({ chips: nextChips }, true);
          });
          item.appendChild(top);

          const cGrid = document.createElement('div');
          cGrid.className = 'grid2';
          cGrid.innerHTML =
            '<div class="fld"><label>Label</label><input type="text" class="ch-lbl" value="' + escapeHtml(ch.label) + '" /></div>' +
            '<div class="fld"><label>Mode</label><select class="ch-mode">' +
              '<option value="status"' + (ch.mode === 'status' ? ' selected' : '') + '>Status Pill</option>' +
              '<option value="toggle"' + (ch.mode === 'toggle' ? ' selected' : '') + '>Toggle Pill</option>' +
              '<option value="door_lock"' + (ch.mode === 'door_lock' ? ' selected' : '') + '>Door &amp; Lock (3-State)</option>' +
              '<option value="curtain"' + (ch.mode === 'curtain' ? ' selected' : '') + '>Curtain Icon</option>' +
              '<option value="more_info"' + (ch.mode === 'more_info' ? ' selected' : '') + '>More Info</option>' +
            '</select></div>';
          cGrid.querySelector('.ch-lbl').addEventListener('input', (e) => mutateChip({ label: e.target.value }, false));
          cGrid.querySelector('.ch-mode').addEventListener('change', (e) => mutateChip({ mode: e.target.value }, true));
          item.appendChild(cGrid);

          const chActGrid = document.createElement('div');
          chActGrid.className = 'grid2';
          chActGrid.innerHTML =
            '<div class="fld"><label>Tap Action</label><select class="ch-tap">' +
              '<option value="more_info"' + (ch.tap_action === 'more_info' ? ' selected' : '') + '>More Info</option>' +
              '<option value="toggle"' + (ch.tap_action === 'toggle' ? ' selected' : '') + '>Toggle Entity</option>' +
              '<option value="none"' + (ch.tap_action === 'none' ? ' selected' : '') + '>None</option>' +
            '</select></div>' +
            '<div class="fld"><label>Optional MDI Icon</label><input type="text" class="ch-ico" value="' + escapeHtml(ch.icon) + '" placeholder="e.g. mdi:curtains" /></div>';
          chActGrid.querySelector('.ch-tap').addEventListener('change', (e) => mutateChip({ tap_action: e.target.value }, true));
          chActGrid.querySelector('.ch-ico').addEventListener('input', (e) => mutateChip({ icon: e.target.value.trim() }, false));
          item.appendChild(chActGrid);

          if (ch.mode !== 'curtain') {
            const ioRow = document.createElement('label');
            ioRow.className = 'toggle-row';
            ioRow.innerHTML = '<span>Icon-only chip (requires MDI icon)</span><input type="checkbox" class="ch-io"' + (ch.icon_only ? ' checked' : '') + ' />';
            ioRow.querySelector('.ch-io').addEventListener('change', (e) => mutateChip({ icon_only: e.target.checked }, false));
            item.appendChild(ioRow);
          }

          const chSchema = [{ name: 'entity', label: 'Display / Status Entity', selector: { entity: {} } }];
          if (ch.mode === 'door_lock') {
            chSchema.push({ name: 'lock_entity', label: 'Companion Lock Entity', selector: { entity: { domain: ['lock'] } } });
          }
          if (ch.tap_action === 'toggle') {
            chSchema.push({ name: 'action_entity', label: 'Optional Action Entity (blank = same entity)', selector: { entity: {} } });
          }
          item.appendChild(this._makeHaForm(
            chSchema,
            { entity: ch.entity || undefined, lock_entity: ch.lock_entity || undefined, action_entity: ch.action_entity || undefined },
            (val) => mutateChip({ entity: val.entity || '', lock_entity: val.lock_entity || '', action_entity: val.action_entity || '' }, false)
          ));
          chipsBox.appendChild(item);
        });
        body.appendChild(chipsBox);

        const ctrlsBox = document.createElement('div');
        ctrlsBox.className = 'sub-box';
        const ctrlsHead = document.createElement('div');
        ctrlsHead.className = 'sub-head';
        ctrlsHead.innerHTML = '<span>Controls (' + room.controls.length + ')</span><button type="button" class="btn-sm">+ Add Control</button>';
        ctrlsHead.querySelector('button').addEventListener('click', () => {
          const nextCtrls = room.controls.slice();
          nextCtrls.push(normalizeControl({ label: 'Light', entity: '', icon: 'bulb', confirm_mode: 'none' }));
          mutateRoom({ controls: nextCtrls }, true);
        });
        ctrlsBox.appendChild(ctrlsHead);

        room.controls.forEach((ctrl, cIdx) => {
          const item = document.createElement('div');
          item.className = 'item-card';
          const mutateCtrl = (patch, rerender = false) => {
            const nextCtrls = this._config.rooms[rIdx].controls.slice();
            nextCtrls[cIdx] = { ...nextCtrls[cIdx], ...patch };
            mutateRoom({ controls: nextCtrls }, rerender);
          };

          const top = document.createElement('div');
          top.className = 'item-top';
          top.innerHTML =
            '<span>Control #' + (cIdx + 1) + ': ' + escapeHtml(ctrl.label || 'Untitled') + '</span>' +
            '<div class="room-btns">' +
              '<button type="button" class="btn-sm" data-m="-1"' + (cIdx === 0 ? ' disabled' : '') + '>↑</button>' +
              '<button type="button" class="btn-sm" data-m="1"' + (cIdx === room.controls.length - 1 ? ' disabled' : '') + '>↓</button>' +
              '<button type="button" class="btn-sm btn-del" data-m="del">✕</button>' +
            '</div>';
          top.querySelectorAll('button[data-m]').forEach((b) => {
            b.addEventListener('click', () => {
              const nextCtrls = room.controls.slice();
              const m = b.dataset.m;
              if (m === 'del') {
                nextCtrls.splice(cIdx, 1);
              } else {
                const j = cIdx + Number(m);
                if (j >= 0 && j < nextCtrls.length) {
                  [nextCtrls[j], nextCtrls[cIdx]] = [nextCtrls[cIdx], nextCtrls[j]];
                }
              }
              mutateRoom({ controls: nextCtrls }, true);
            });
          });
          item.appendChild(top);

          item.appendChild(this._makeHaForm(
            [{ name: 'entity', label: 'Control Entity', selector: { entity: {} } }],
            { entity: ctrl.entity || undefined },
            (val) => mutateCtrl({ entity: val.entity || '' }, false)
          ));

          const iconOpts = ICON_PRESETS.map((p) =>
            '<option value="' + p.value + '"' + (ctrl.icon === p.value ? ' selected' : '') + '>' + escapeHtml(p.label) + '</option>'
          ).join('');
          const fGrid = document.createElement('div');
          fGrid.className = 'grid3';
          fGrid.innerHTML =
            '<div class="fld"><label>Label</label><input type="text" class="ct-lbl" value="' + escapeHtml(ctrl.label) + '" /></div>' +
            '<div class="fld"><label>Icon</label><select class="ct-ico">' + iconOpts + '</select></div>' +
            '<div class="fld"><label>Safety Confirm</label><select class="ct-cfm">' +
              '<option value="none"' + (ctrl.confirm_mode === 'none' ? ' selected' : '') + '>None</option>' +
              '<option value="double_tap"' + (ctrl.confirm_mode === 'double_tap' ? ' selected' : '') + '>Double-Tap (3.2s)</option>' +
              '<option value="dialog"' + (ctrl.confirm_mode === 'dialog' ? ' selected' : '') + '>Confirm Dialog</option>' +
            '</select></div>';
          fGrid.querySelector('.ct-lbl').addEventListener('input', (e) => mutateCtrl({ label: e.target.value }, false));
          fGrid.querySelector('.ct-ico').addEventListener('change', (e) => mutateCtrl({ icon: e.target.value }, true));
          fGrid.querySelector('.ct-cfm').addEventListener('change', (e) => mutateCtrl({ confirm_mode: e.target.value }, false));
          item.appendChild(fGrid);

          if (ctrl.icon === 'custom') {
            const cust = document.createElement('div');
            cust.className = 'fld';
            cust.innerHTML = '<label>Custom MDI Icon</label><input type="text" class="ct-cust" value="' + escapeHtml(ctrl.custom_icon) + '" placeholder="mdi:lightbulb" />';
            cust.querySelector('.ct-cust').addEventListener('input', (e) => mutateCtrl({ custom_icon: e.target.value }, false));
            item.appendChild(cust);
          }

          const aGrid = document.createElement('div');
          aGrid.className = 'grid2';
          aGrid.innerHTML =
            '<div class="fld"><label>Tap Action</label><select class="ct-tap">' +
              '<option value="toggle"' + (ctrl.tap_action === 'toggle' ? ' selected' : '') + '>Toggle</option>' +
              '<option value="more_info"' + (ctrl.tap_action === 'more_info' ? ' selected' : '') + '>More Info</option>' +
              '<option value="navigate"' + (ctrl.tap_action === 'navigate' ? ' selected' : '') + '>Navigate</option>' +
            '</select></div>' +
            '<div class="fld"><label>Hold Action</label><select class="ct-hold">' +
              '<option value="more_info"' + (ctrl.hold_action === 'more_info' ? ' selected' : '') + '>More Info</option>' +
              '<option value="toggle"' + (ctrl.hold_action === 'toggle' ? ' selected' : '') + '>Toggle</option>' +
              '<option value="none"' + (ctrl.hold_action === 'none' ? ' selected' : '') + '>None</option>' +
            '</select></div>';
          aGrid.querySelector('.ct-tap').addEventListener('change', (e) => mutateCtrl({ tap_action: e.target.value }, false));
          aGrid.querySelector('.ct-hold').addEventListener('change', (e) => mutateCtrl({ hold_action: e.target.value }, false));
          item.appendChild(aGrid);

          const bRow = document.createElement('label');
          bRow.className = 'toggle-row';
          bRow.innerHTML =
            '<span class="toggle-lbl">Show Brightness Slider (for Dimmable Lights)</span>' +
            '<input type="checkbox" class="toggle-chk"' + (ctrl.show_brightness ? ' checked' : '') + ' />' +
            '<span class="switch-ui"></span>';
          bRow.querySelector('input').addEventListener('change', (e) => mutateCtrl({ show_brightness: e.target.checked }, false));
          item.appendChild(bRow);

          ctrlsBox.appendChild(item);
        });
        body.appendChild(ctrlsBox);

        card.appendChild(body);
      }

      list.appendChild(card);
    });
  }
}

if (!customElements.get('roomglass-card')) {
  customElements.define('roomglass-card', RoomglassCard);
}
if (!customElements.get('roomglass-card-editor')) {
  customElements.define('roomglass-card-editor', RoomglassCardEditor);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === 'roomglass-card')) {
  window.customCards.push({
    type: 'roomglass-card',
    name: 'Roomglass Card',
    description: 'Dark-glass zones and room controls card with flexible stacking, card sizes, telemetry pills, and full visual editor',
    preview: true,
    documentationURL: 'https://github.com/iBgeek/roomglass-card',
  });
}
