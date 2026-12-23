/* <w-menubar-item> - menubar item with submenu */

/** @typedef {HTMLElement & { __wMenubarKeyboardNavUntil?: number }} MenubarHost */
/** @typedef {HTMLElement & { _setOpen?: (open: boolean, emit?: boolean) => void }} MenubarEntry */

const MENUBAR_ITEM_KEYS = {
  ArrowDown: '_keyOpen',
  Enter: '_keyOpen',
  ' ': '_keyOpen',
  Escape: '_keyClose',
  ArrowRight: '_keyMove',
  ArrowLeft: '_keyMove',
};

export class WMenubarItem extends WElement {
  static attrs = ['label', 'open', 'inline'];

  get label() { return this._attr('label', 'Menu'); }
  get open() { return this._bool('open'); }
  get inline() { return this._bool('inline'); }

  _template() {
    const classes = [
      'w-menubar-item',
      this.open ? 'open' : '',
      this.inline ? 'w-menubar-item--inline' : '',
    ].filter(Boolean).join(' ');

    return `<span class="${classes}">
      <button class="w-menubar-trigger" role="menuitem" type="button" aria-haspopup="menu" aria-expanded="${this.open}">${this._esc(this.label)}</button>
      <span class="w-menu-content w-menubar-content" role="menu"${this.open ? '' : ' inert'}><slot></slot></span>
    </span>`;
  }

  _events() {
    if (!this.__wMenubarHostKeydown) {
      this.__wMenubarHostKeydown = (/** @type {KeyboardEvent} */ event) => {
        if (!/** @type {Element | null} */ (event.target)?.closest?.('.w-menubar-trigger')) return;
        if (!this.contains(/** @type {Node | null} */ (event.target))) return;
        this._onKeydown(event);
      };
      this.addEventListener('keydown', this.__wMenubarHostKeydown);
    }

    const trigger = this._q('.w-menubar-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', (event) => {
      event.stopPropagation();
      this._setOpen(!this.open);
      this._q('.w-menubar-trigger')?.focus();
    });
    trigger.addEventListener('mouseenter', () => {
      /** @type {MenubarHost | null} */ const menubar = this.closest('w-menubar');
      if (menubar?.__wMenubarKeyboardNavUntil && Date.now() < menubar.__wMenubarKeyboardNavUntil) return;
      if (this.parentElement?.querySelector('w-menubar-item[open]')) this._setOpen(true);
    });
    trigger.addEventListener('keydown', (event) => this._onKeydown(event));

    this._qAll('[role="menuitem"]').forEach((item) => {
      if (item === trigger) return;
      item.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        this._setOpen(false);
        this._q('.w-menubar-trigger')?.focus();
      });
    });

    if (!this.__wMenubarDocumentClick) {
      this.__wMenubarDocumentClick = (/** @type {Event} */ event) => {
        if (this.open && !this.contains(/** @type {Node | null} */ (event.target))) this._setOpen(false);
      };
      document.addEventListener('click', this.__wMenubarDocumentClick);
    }
  }

  /** @param {KeyboardEvent & { __wMenubarHandled?: boolean }} event */
  _onKeydown(event) {
    if (event.__wMenubarHandled) return;
    event.__wMenubarHandled = true;

    const action = MENUBAR_ITEM_KEYS[/** @type {keyof typeof MENUBAR_ITEM_KEYS} */ (event.key)];
    const trigger = this._q('.w-menubar-trigger');
    if (!action || !trigger) return;
    /** @type {Record<string, (event: KeyboardEvent, trigger: HTMLElement) => void>} */ (/** @type {unknown} */ (this))[action](event, trigger);
  }

  /** @param {KeyboardEvent} event */
  _keyOpen(event) {
    event.preventDefault();
    this._setOpen(true);
    this._q('.w-menubar-content [role="menuitem"]')?.focus();
  }

  /** @param {KeyboardEvent} event @param {HTMLElement} trigger */
  _keyClose(event, trigger) {
    event.preventDefault();
    this._setOpen(false);
    trigger.focus();
  }

  focusReturnTarget() {
    return this._q('.w-menubar-trigger');
  }

  /** @param {KeyboardEvent} event */
  _keyMove(event) {
    event.preventDefault();
    const items = this._items();
    const index = items.indexOf(this);
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = items[(index + delta + items.length) % items.length];
    if (!next) return;
    /** @type {MenubarHost | null} */ const menubar = this.closest('w-menubar');
    if (menubar) menubar.__wMenubarKeyboardNavUntil = Date.now() + 400;
    if (typeof next._setOpen === 'function') next._setOpen(true);
    else {
      this._setOpen(false, false);
      next.setAttribute('open', '');
    }
    /** @type {HTMLElement | null} */ (next.querySelector('.w-menubar-trigger'))?.focus();
  }

  /** @param {boolean} open */
  _setOpen(open, emit = true) {
    if (open === this.open) return;
    if (open) this._closeSiblings();
    this._silentSet('open', open ? '' : null);
    this._render();
    this._events();
    if (emit) this._emit(open ? 'toggle' : 'close', {});
  }

  _closeSiblings() {
    this._items().filter((item) => item.hasAttribute('open')).forEach((item) => {
      if (item === this) return;
      if (typeof item._setOpen === 'function') item._setOpen(false, false);
      else item.removeAttribute('open');
    });
  }

  /** @returns {MenubarEntry[]} */
  _items() {
    /** @type {MenubarHost | null} */ const menubar = this.closest('w-menubar');
    return /** @type {MenubarEntry[]} */ (Array.from((menubar || this.parentElement)?.querySelectorAll('w-menubar-item') || []));
  }
}

if (!customElements.get('w-menubar-item')) {
  customElements.define('w-menubar-item', WMenubarItem);
}
