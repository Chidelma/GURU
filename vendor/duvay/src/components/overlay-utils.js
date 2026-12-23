/* DuVay shared overlay helpers: placement, activation, back button and focus
 * trap. <w-overlay> and every overlay surface use them. This file registers no
 * element, so the SDK runtime can export these functions on their own.
 */

const W_OVERLAY_OFF = ['false', '0', 'off', 'none'];

/** @typedef {HTMLElement & { open: boolean, close(reason: string): void, __wPopstate?: (() => void) | null, __wBackPushed?: boolean }} WOverlayHost */
/** @typedef {WOverlayHost & { show(): void, __wActivationTimer?: ReturnType<typeof setTimeout>, __wSuppressActivation?: boolean }} WActivatedHost */
/** @typedef {{ left: number, top: number, width: number, height: number }} WBox */

/* Vuetify-style boolean prop: a bare attribute is true, an explicit falsy
   string is false, and an absent attribute keeps the documented default. */
/**
 * @param {Element} host
 * @param {string} name
 * @param {boolean} [fallback]
 * @returns {boolean}
 */
export function wOverlayFlag(host, name, fallback = false) {
  const value = host.getAttribute(name);
  if (value == null) return fallback;
  return !W_OVERLAY_OFF.includes(String(value).trim().toLowerCase());
}

/* Numeric attribute (milliseconds or pixels) with a fallback. */
/**
 * @param {Element} host
 * @param {string} name
 * @param {number} [fallback]
 * @returns {number}
 */
export function wOverlayNumber(host, name, fallback = 0) {
  const value = Number.parseFloat(/** @type {string} */ (host.getAttribute(name)));
  return Number.isFinite(value) ? value : fallback;
}

/* A bare number is pixels; anything else is already a CSS length. */
/**
 * @param {unknown} value
 * @returns {string}
 */
export function wOverlayLength(value) {
  const raw = String(value ?? '').trim();
  return /^-?\d+(\.\d+)?$/.test(raw) ? raw + 'px' : raw;
}

/**
 * @param {string} selector
 * @returns {Element | null}
 */
function wQuerySafe(selector) {
  try {
    return document.querySelector(selector);
  } catch {
    return null;
  }
}

/* `target` accepts "parent", a pair of viewport coordinates, or a selector.
   "cursor" needs a live pointer position, so it resolves to no box. */
/**
 * @param {Element} host
 * @returns {WBox | null}
 */
export function wTargetBox(host) {
  const raw = String(host.getAttribute('target') || '').trim();
  if (!raw || raw === 'cursor') return null;
  const pair = raw.split(',').map((part) => Number.parseFloat(part));
  if (pair.length === 2 && pair.every((value) => Number.isFinite(value))) {
    return { left: pair[0], top: pair[1], width: 0, height: 0 };
  }
  const element = raw === 'parent' ? host.parentElement : wQuerySafe(raw);
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
}

/* `origin` names the anchor on the target that the content grows from. */
/** @type {Record<string, [number, number]>} */
const W_ORIGINS = {
  top: [0.5, 0],
  bottom: [0.5, 1],
  start: [0, 0.5],
  left: [0, 0.5],
  end: [1, 0.5],
  right: [1, 0.5],
  center: [0.5, 0.5],
  overlap: [0.5, 0.5],
  auto: [0.5, 1],
};

/**
 * @param {unknown} value
 * @returns {[number, number]}
 */
export function wOriginAnchor(value) {
  return W_ORIGINS[String(value || 'auto').trim().toLowerCase()] || W_ORIGINS.auto;
}

/* The same anchor expressed as a CSS `transform-origin`. */
/**
 * @param {unknown} value
 * @returns {string}
 */
export function wOriginPercent(value) {
  const [x, y] = wOriginAnchor(value);
  return `${x * 100}% ${y * 100}%`;
}

/* `offset` is "distance" or "distance, skid". */
/**
 * @param {unknown} value
 * @returns {[number, number]}
 */
export function wOffsetPair(value) {
  const parts = String(value ?? '').split(',').map((part) => Number.parseFloat(part));
  return [
    Number.isFinite(parts[0]) ? parts[0] : 0,
    Number.isFinite(parts[1]) ? parts[1] : 0,
  ];
}

/* Connected placement: pin the content to `target`, honouring origin, offset
   and viewport-margin. `stick-to-target` skips the viewport clamp so the
   content is allowed to travel off-screen with its target. */
/**
 * @param {Element} host
 * @returns {string[]}
 */
export function wConnectedStyles(host) {
  const box = wTargetBox(host);
  if (!box) return [];
  const [fractionX, fractionY] = wOriginAnchor(host.getAttribute('origin'));
  const [distance, skid] = wOffsetPair(host.getAttribute('offset'));
  const margin = wOverlayNumber(host, 'viewport-margin', 0);
  let x = box.left + box.width * fractionX + skid;
  let y = box.top + box.height * fractionY + distance;
  if (!host.hasAttribute('stick-to-target')) {
    x = Math.min(Math.max(x, margin), Math.max(margin, window.innerWidth - margin));
    y = Math.min(Math.max(y, margin), Math.max(margin, window.innerHeight - margin));
  }
  return [`left: ${x}px`, `top: ${y}px`, `transform-origin: ${wOriginPercent(host.getAttribute('origin'))}`];
}

/* `transition` — a named enter animation, or false/none to opt out. */
/**
 * @param {unknown} value
 * @param {string} prefix
 * @returns {string}
 */
export function wTransitionClass(value, prefix) {
  const raw = String(value ?? '').trim().toLowerCase();
  if (!raw) return '';
  if (W_OVERLAY_OFF.includes(raw)) return prefix + '--no-transition';
  return prefix + '--transition-' + raw.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/**
 * @param {KeyboardEvent} event
 * @returns {boolean}
 */
function wActivationKey(event) {
  if (event.key !== 'Enter' && event.key !== ' ') return false;
  event.preventDefault();
  return true;
}

/* Activator wiring shared by every overlay surface. `host` must expose
   show() and close(). Click activation is on by default, hover and focus
   are opt-in, and both honour open-delay / close-delay. */
/**
 * @param {WActivatedHost} host
 * @param {Element | null | undefined} activator
 */
export function wBindActivation(host, activator) {
  if (!activator) return;
  const openDelay = wOverlayNumber(host, 'open-delay', 0);
  const closeDelay = wOverlayNumber(host, 'close-delay', 0);
  const run = (/** @type {boolean} */ show, /** @type {number} */ delay) => {
    clearTimeout(host.__wActivationTimer);
    if (show === host.open || host.__wSuppressActivation) return;
    const act = () => (show ? host.show() : host.close('activator'));
    if (delay > 0) host.__wActivationTimer = setTimeout(act, delay);
    else act();
  };
  // Opening re-renders the activator, so the detached node must not close what
  // its replacement just opened, and moving into the surface is not leaving.
  const leave = (/** @type {Event & { relatedTarget?: EventTarget | null }} */ event) => {
    if (!activator.isConnected) return;
    if (event.relatedTarget instanceof Node && host.contains(event.relatedTarget)) return;
    run(false, closeDelay);
  };

  if (wOverlayFlag(host, 'open-on-click', true)) {
    activator.addEventListener('click', (event) => { event.stopPropagation(); run(true, 0); });
    activator.addEventListener('keydown', (event) => { if (wActivationKey(/** @type {KeyboardEvent} */ (event))) run(true, 0); });
  }
  if (wOverlayFlag(host, 'open-on-hover', false)) {
    activator.addEventListener('mouseenter', () => run(true, openDelay));
    activator.addEventListener('mouseleave', leave);
  }
  if (wOverlayFlag(host, 'open-on-focus', false)) {
    activator.addEventListener('focusin', () => run(true, openDelay));
    activator.addEventListener('focusout', leave);
  }
}

/* `close-on-back` — the browser back button dismisses the surface instead of
   navigating away. Opening pushes the history entry that back then pops. */
/**
 * @param {WOverlayHost} host
 */
export function wBindCloseOnBack(host) {
  if (host.__wPopstate || !host.hasAttribute('close-on-back')) return;
  host.__wPopstate = () => {
    if (host.open && host.hasAttribute('close-on-back')) host.close('back');
  };
  window.addEventListener('popstate', host.__wPopstate);
}

/**
 * @param {WOverlayHost} host
 */
export function wPushBackState(host) {
  if (!host.hasAttribute('close-on-back') || host.__wBackPushed) return;
  host.__wBackPushed = true;
  history.pushState({ wOverlay: true }, '');
}

/**
 * @param {Element & { __wPopstate?: (() => void) | null }} host
 */
export function wUnbindCloseOnBack(host) {
  if (!host.__wPopstate) return;
  window.removeEventListener('popstate', host.__wPopstate);
  host.__wPopstate = null;
}

/**
 * @param {Element | null | undefined} root
 * @returns {HTMLElement[]}
 */
export function wFocusable(root) {
  if (!root) return [];
  const selector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  return /** @type {HTMLElement[]} */ (Array.from(root.querySelectorAll(selector))).filter((element) => !element.hidden);
}

/* The control an `autofocus` attribute points at: the marked element itself,
   or the first control inside a marked component host (w-text-field). */
/**
 * @param {Element | null | undefined} root
 * @returns {HTMLElement | null}
 */
export function wAutofocusTarget(root) {
  const marked = root?.querySelector('[autofocus]');
  if (!marked) return null;
  return wFocusable(root).find((element) => marked.contains(element)) || null;
}

/* Keep Tab and Shift+Tab inside `root`. */
/**
 * @param {KeyboardEvent} event
 * @param {Element | null | undefined} root
 */
export function wTrapFocus(event, root) {
  if (event.key !== 'Tab') return;
  const items = wFocusable(root);
  if (items.length < 2) return;
  const first = items[0];
  const last = items[items.length - 1];
  const backward = event.shiftKey && document.activeElement === first;
  const forward = !event.shiftKey && document.activeElement === last;
  if (!backward && !forward) return;
  event.preventDefault();
  (backward ? last : first).focus();
}
