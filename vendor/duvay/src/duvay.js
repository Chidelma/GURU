/* DuVay — Minimal JS behaviors (~5 KB target)
 *
 * Zero dependencies. Behaviors are wired through w-* attributes.
 * Motion hooks live in a separate duvay-motion.js add-on.
 * No build step required — import this file directly or inline it.
 */

(function () {
  'use strict';

  /* ── Theme ────────────────────────────────────────────────────────────── */

  /**
   * @typedef {Window & typeof globalThis & {
   *   WToast: (message: string, duration?: number) => void,
   *   WTheme: {get: () => string, set: (theme: string) => void, cycle: () => string},
   *   WStyle: {get: () => string, set: (style: string) => string},
   *   WMotion: {
   *     setExpand: (panel: Element, open: boolean) => void,
   *     leave: (element: Element, name: string, options: {hide: boolean}) => Promise<unknown>
   *   }
   * }} DuvayWindow
   */

  const THEME_KEY = 'w-theme';
  const THEME_ATTR = 'w-theme';

  function getStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (_) {
      return null;
    }
  }

  /** @param {string} theme */
  function setStoredTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) { /* storage full or unavailable */ }
  }

  /** @param {string} theme */
  function applyTheme(theme) {
    document.documentElement.setAttribute(THEME_ATTR, theme);
  }

  /** @param {string} current */
  function cycleTheme(current) {
    const next = current === 'light' ? 'dark'
      : current === 'dark' ? 'auto'
      : 'light';
    applyTheme(next);
    setStoredTheme(next);
    return next;
  }

  // Initialize theme from storage or default to light
  const initialTheme = getStoredTheme() || 'light';
  applyTheme(initialTheme);

  /* ── Platform skin ────────────────────────────────────────────────────── */

  /* `w-os` selects an OS skin and is orthogonal to `w-theme`. Detection only
   * fills in a default: an explicit attribute authored on <html> always wins,
   * matching how Ionic's mode works. The skins live in separate entrypoints
   * (duvay-ios.css …) — this only sets the attribute, so it is inert when no
   * skin stylesheet is loaded.
   *
   * Detection emits the operating-system names (ios | android | macos |
   * windows | linux). The vendors' design-language names — material, fluent,
   * adwaita — remain fully supported aliases: every skin rule matches both, so
   * authoring either value works. Only auto-detection picks a side, and it
   * picks the one developers read faster. */

  const OS_ATTR = 'w-os';

  function detectOs() {
    const data = /** @type {Navigator & {userAgentData?: {platform?: string, mobile?: boolean}}} */ (navigator).userAgentData;
    const platform = (data && data.platform) || '';
    const ua = navigator.userAgent || '';
    const touch = (data && data.mobile) || navigator.maxTouchPoints > 1;

    if (/iPhone|iPad|iPod/.test(ua) || (platform === 'macOS' && touch)) return 'ios';
    if (/Android/i.test(platform || ua)) return 'android';
    if (/Win/i.test(platform) || /Windows/.test(ua)) return 'windows';
    if (/macOS|Mac/i.test(platform) || /Mac OS X/.test(ua)) return 'macos';
    if (/Linux|CrOS/i.test(platform) || /Linux|X11|CrOS/.test(ua)) return 'linux';
    return null;
  }

  /* `w-density` rescales control geometry and is orthogonal to both of the
   * above. Skins cannot change control size — that is what keeps the five of
   * them one product — so a pointer-first platform asks for density instead.
   * macOS is the only default: its controls really are denser than the touch
   * platforms'. An explicit attribute always wins, here as everywhere. */
  const DENSITY_ATTR = 'w-density';

  if (!document.documentElement.hasAttribute(OS_ATTR)) {
    const os = detectOs();
    if (os) document.documentElement.setAttribute(OS_ATTR, os);
    if (os === 'macos' && !document.documentElement.hasAttribute(DENSITY_ATTR)) {
      document.documentElement.setAttribute(DENSITY_ATTR, 'compact');
    }
  }

  /* ── Style option ─────────────────────────────────────────────────────── */

  /* `w-style` is the developer's choice between the platform's own look and
   * the DuVay look. It is orthogonal to `w-theme` and `w-os`.
   *
   *   native (default)  the OS skin chosen by `w-os`
   *   brand             the DuVay look, the same on every system: no OS skin
   *
   * Brand is the unskinned baseline (`w-os=""`). The system the page runs on is
   * kept in `w-os-system`, so switching back to native restores its skin. Colour,
   * sizes, spacing, the type scale and accessibility never change with style. */

  const STYLE_ATTR = 'w-style';
  const SYSTEM_OS_ATTR = 'w-os-system';
  const STYLES = ['native', 'brand'];

  /**
   * @param {string | null} value
   * @returns {string}
   */
  function normalizeStyle(value) {
    return STYLES.indexOf(/** @type {string} */ (value)) === -1 ? 'native' : /** @type {string} */ (value);
  }

  /** @param {string | null} style */
  function applyStyle(style) {
    const root = document.documentElement;
    const next = normalizeStyle(style);
    root.setAttribute(STYLE_ATTR, next);
    if (next === 'brand') {
      if (!root.hasAttribute(SYSTEM_OS_ATTR)) root.setAttribute(SYSTEM_OS_ATTR, root.getAttribute(OS_ATTR) || '');
      root.setAttribute(OS_ATTR, '');
      return next;
    }
    if (root.hasAttribute(SYSTEM_OS_ATTR)) {
      const system = root.getAttribute(SYSTEM_OS_ATTR);
      root.removeAttribute(SYSTEM_OS_ATTR);
      if (system) root.setAttribute(OS_ATTR, system);
      else root.removeAttribute(OS_ATTR);
    }
    return next;
  }

  applyStyle(document.documentElement.getAttribute(STYLE_ATTR));

  // Auto-theme: listen for system preference changes
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
      if (document.documentElement.getAttribute(THEME_ATTR) === 'auto') {
        // Force a repaint by re-applying
        applyTheme('auto');
      }
    });
  }

  // Wire theme toggle buttons
  document.addEventListener('click', function (e) {
    const toggle = /** @type {Element} */ (e.target).closest('[w-theme-toggle]');
    if (!toggle) return;

    const current = document.documentElement.getAttribute(THEME_ATTR) || 'light';
    cycleTheme(current);
  });

  /* ── Dropdown ─────────────────────────────────────────────────────────── */

  document.addEventListener('click', function (e) {
    const trigger = /** @type {Element} */ (e.target).closest('[w-dropdown-trigger]');
    if (!trigger) return;

    e.preventDefault();
    e.stopPropagation();

    const targetId = trigger.getAttribute('aria-controls') || trigger.getAttribute('w-dropdown-trigger');
    const dropdown = document.getElementById(/** @type {string} */ (targetId)) || document.querySelector('[w-dropdown="' + targetId + '"]');
    if (!dropdown) return;

    const isOpen = dropdown.classList.contains('open');

    // Close all other dropdowns first
    document.querySelectorAll('[w-dropdown].open').forEach(function (d) {
      if (d !== dropdown) {
        d.classList.remove('open');
        var t = document.querySelector('[aria-controls="' + d.id + '"]');
        if (t) t.setAttribute('aria-expanded', 'false');
      }
    });

    dropdown.classList.toggle('open', !isOpen);
    trigger.setAttribute('aria-expanded', !isOpen ? 'true' : 'false');
  });

  // Close dropdowns on outside click
  document.addEventListener('click', function (e) {
    if (!/** @type {Element} */ (e.target).closest('[w-dropdown]') && !/** @type {Element} */ (e.target).closest('[w-dropdown-trigger]')) {
      document.querySelectorAll('[w-dropdown].open').forEach(function (d) {
        d.classList.remove('open');
        var t = document.querySelector('[aria-controls="' + d.id + '"]');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    }
  });

  // Close dropdowns on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('[w-dropdown].open').forEach(function (d) {
        d.classList.remove('open');
        var t = /** @type {HTMLElement | null} */ (document.querySelector('[aria-controls="' + d.id + '"]'));
        if (t) {
          t.setAttribute('aria-expanded', 'false');
          t.focus();
        }
      });
    }
  });

  /* ── Collapsible sections ─────────────────────────────────────────────── */

  document.addEventListener('click', function (e) {
    const header = /** @type {Element} */ (e.target).closest('[w-section-toggle]');
    if (!header) return;

    const section = header.closest('.w-sidebar-section') || header.parentElement;
    if (!section) return;

    section.classList.toggle('collapsed');
  });

  /* ── Toast ────────────────────────────────────────────────────────────── */

  /**
   * Show a toast notification.
   * @param {string} message - Text to display.
   * @param {number} [duration=3000] - Milliseconds before auto-dismiss.
   */
  /** @type {DuvayWindow} */ (window).WToast = function (/** @type {string} */ message, /** @type {number | undefined} */ duration) {
    duration = duration || 3000;

    // Remove any existing toast
    var existing = document.querySelector('.w-toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.className = 'w-toast';
    toast.textContent = message;
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);

    setTimeout(function () {
      toast.remove();
    }, duration);
  };

  /* ── Sidebar overlay (for mobile) ─────────────────────────────────────── */

  document.addEventListener('click', function (e) {
    var toggle = /** @type {Element} */ (e.target).closest('[w-sidebar-toggle]');
    if (!toggle) return;

    var sidebar = document.querySelector('.w-sidebar');
    if (!sidebar) return;

    var overlay = document.querySelector('.w-sidebar-overlay');
    var isOpen = sidebar.classList.contains('open');

    if (isOpen) {
      sidebar.classList.remove('open');
      document.body.classList.remove('w-sidebar-open');
      if (overlay) overlay.remove();
    } else {
      sidebar.classList.add('open');

      // Create overlay
      var ov = document.createElement('div');
      ov.className = 'w-sidebar-overlay';
      ov.setAttribute('w-sidebar-overlay', '');
      ov.addEventListener('click', function () {
        /** @type {Element} */ (sidebar).classList.remove('open');
        document.body.classList.remove('w-sidebar-open');
        ov.remove();
      });
      document.body.appendChild(ov);
      document.body.classList.add('w-sidebar-open');
    }
  });

  /* ── Dialog / Modal ────────────────────────────────────────────────────── */

  /**
   * @param {Element} el
   * @param {string} attr
   */
  function getTargetEl(el, attr) {
    var targetId = el.getAttribute(attr);
    if (!targetId) return null;
    return document.getElementById(targetId) || document.querySelector('[w-dialog="' + targetId + '"]') || document.querySelector('[w-sheet="' + targetId + '"]') || document.querySelector('[w-expand="' + targetId + '"]');
  }

  // Open dialog/sheet
  document.addEventListener('click', function (e) {
    var opener = /** @type {Element} */ (e.target).closest('[w-dialog-open], [w-sheet-open]');
    if (!opener) return;

    var isDialog = opener.hasAttribute('w-dialog-open');
    var targetEl = getTargetEl(opener, isDialog ? 'w-dialog-open' : 'w-sheet-open');
    if (!targetEl) return;

    // Show overlay if present
    var overlayId = targetEl.getAttribute('w-overlay');
    var overlay = overlayId ? document.getElementById(overlayId) : document.querySelector('.w-overlay');
    if (overlay) { overlay.classList.add('open'); }

    targetEl.classList.add('open');
    targetEl.setAttribute('aria-hidden', 'false');

    // Focus first focusable element in dialog
    if (isDialog) {
      setTimeout(function () {
        var focusable = /** @type {HTMLElement | null} */ (/** @type {Element} */ (targetEl).querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'));
        if (focusable) focusable.focus();
      }, 100);
    }
  });

  // Close dialog/sheet
  document.addEventListener('click', function (e) {
    var closer = /** @type {Element} */ (e.target).closest('[w-dialog-close], [w-sheet-close]');
    if (!closer) return;

    var isDialog = closer.hasAttribute('w-dialog-close');
    var targetEl = getTargetEl(closer, isDialog ? 'w-dialog-close' : 'w-sheet-close');
    if (!targetEl) {
      // Close the nearest open wrapper
      targetEl = closer.closest('.w-dialog-wrapper.open, .w-sheet-bottom.open');
    }
    if (!targetEl) return;

    targetEl.classList.remove('open');
    targetEl.setAttribute('aria-hidden', 'true');

    // Hide overlay
    var overlayId = targetEl.getAttribute('w-overlay');
    var overlay = overlayId ? document.getElementById(overlayId) : document.querySelector('.w-overlay');
    if (overlay && !document.querySelector('.w-dialog-wrapper.open, .w-sheet-bottom.open')) {
      overlay.classList.remove('open');
    }
  });

  // Close dialog/sheet on overlay click
  document.addEventListener('click', function (e) {
    var overlay = /** @type {Element} */ (e.target).closest('.w-overlay');
    if (!overlay) return;

    document.querySelectorAll('.w-dialog-wrapper.open, .w-sheet-bottom.open').forEach(function (el) {
      el.classList.remove('open');
      el.setAttribute('aria-hidden', 'true');
    });
    overlay.classList.remove('open');
  });

  // Close dialog/sheet on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;

    var openDialogs = document.querySelectorAll('.w-dialog-wrapper.open, .w-sheet-bottom.open');
    if (openDialogs.length === 0) return;

    var last = openDialogs[openDialogs.length - 1];
    last.classList.remove('open');
    last.setAttribute('aria-hidden', 'true');

    var overlayId = last.getAttribute('w-overlay');
    var overlay = overlayId ? document.getElementById(overlayId) : document.querySelector('.w-overlay');
    if (overlay && !document.querySelector('.w-dialog-wrapper.open, .w-sheet-bottom.open')) {
      overlay.classList.remove('open');
    }
  });

  /* ── Expansion Panel ──────────────────────────────────────────────────── */

  document.addEventListener('click', function (e) {
    var header = /** @type {Element} */ (e.target).closest('[w-expand-toggle]');
    if (!header) return;

    var panel = header.closest('.w-expand');
    if (!panel) {
      var targetId = header.getAttribute('w-expand-toggle');
      panel = document.getElementById(/** @type {string} */ (targetId)) || document.querySelector('[w-expand="' + targetId + '"]');
    }
    if (!panel) return;

    const next = !panel.classList.contains('open');
    if (/** @type {DuvayWindow} */ (window).WMotion && typeof /** @type {DuvayWindow} */ (window).WMotion.setExpand === 'function') {
      /** @type {DuvayWindow} */ (window).WMotion.setExpand(panel, next);
    } else {
      panel.classList.toggle('open', next);
      header.setAttribute('aria-expanded', String(next));
    }
  });

  /* ── Speed Dial ───────────────────────────────────────────────────────── */

  document.addEventListener('click', function (e) {
    var trigger = /** @type {Element} */ (e.target).closest('[w-speed-dial]');
    if (!trigger) return;

    var dial = trigger.closest('.w-speed-dial');
    if (dial) {
      dial.classList.toggle('open');
    } else {
      trigger.classList.toggle('open');
    }
  });

  // Close speed dial on outside click
  document.addEventListener('click', function (e) {
    if (!/** @type {Element} */ (e.target).closest('.w-speed-dial')) {
      document.querySelectorAll('.w-speed-dial.open').forEach(function (d) {
        d.classList.remove('open');
      });
    }
  });

  /* ── Alert dismiss ────────────────────────────────────────────────────── */

  document.addEventListener('click', function (e) {
    var dismiss = /** @type {Element} */ (e.target).closest('[w-alert-dismiss]');
    if (!dismiss) return;

    var alert = dismiss.closest('.w-alert');
    if (!alert) return;
    if (/** @type {DuvayWindow} */ (window).WMotion && typeof /** @type {DuvayWindow} */ (window).WMotion.leave === 'function') {
      /** @type {DuvayWindow} */ (window).WMotion.leave(alert, 'fade', { hide: false }).then(function () { /** @type {Element} */ (alert).remove(); });
    } else {
      alert.remove();
    }
  });

  /* ── Keyboard shortcuts ───────────────────────────────────────────────── */

  document.addEventListener('keydown', function (e) {
    // Cmd/Ctrl + K: focus search input
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      var searchInput = /** @type {HTMLElement | null} */ (document.querySelector('[w-search]'));
      if (searchInput) searchInput.focus();
    }
  });

  /* ── Auto-init ────────────────────────────────────────────────────────── */

  // Expose the theme API for programmatic control
  /** @type {DuvayWindow} */ (window).WTheme = {
    get: function () {
      return document.documentElement.getAttribute(THEME_ATTR) || 'light';
    },
    set: function (/** @type {string} */ theme) {
      applyTheme(theme);
      setStoredTheme(theme);
    },
    cycle: function () {
      return cycleTheme(this.get());
    }
  };

  /** @type {DuvayWindow} */ (window).WStyle = {
    get: function () {
      return normalizeStyle(document.documentElement.getAttribute(STYLE_ATTR));
    },
    set: function (/** @type {string} */ style) {
      return applyStyle(style);
    }
  };

})();
