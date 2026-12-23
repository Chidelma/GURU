/* WFocusTarget — the control that takes focus for an element (DUVAY-12).
 *
 * Components give focus back to an element they remember: a menu's
 * activator, a dialog's opener or `return-focus` element, an overlay's last
 * focused control. That element is often a DuVay wrapper such as <w-btn> or
 * <w-icon-btn>, whose host cannot take focus, so `host.focus()` does nothing
 * and focus falls to <body>. `of(element)` returns the control instead:
 *
 *   - the element itself, when it can take focus (a native control, or any
 *     element with a tabindex, -1 included);
 *   - otherwise its first tabbable descendant (button, a[href], input,
 *     select, textarea, summary, or a tabindex other than -1);
 *   - otherwise its nearest tabbable ancestor (a click on the icon or label
 *     inside a button).
 *
 * Disabled, hidden and inert controls are skipped. <body>, <html>, a
 * detached element and anything that is not an element give null, so a
 * component never moves focus somewhere the user did not come from.
 */

/** @typedef {HTMLElement & { focusReturnTarget?(): Element | null | undefined }} WMenuOwner */

export class WFocusTarget {
  static TABBABLE = 'button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';

  static FOCUSABLE = 'button, a[href], input, select, textarea, summary, [tabindex], [contenteditable]:not([contenteditable="false"])';

  /**
   * @param {Element | null | undefined} element
   * @returns {HTMLElement | null}
   */
  static of(element) {
    return WFocusTarget._within(element) || WFocusTarget._menuButton(element);
  }

  /**
   * @param {Element | null | undefined} element
   * @param {FocusOptions} [options]
   * @returns {HTMLElement | null}
   */
  static focus(element, options) {
    const target = WFocusTarget.of(element);
    target?.focus(options);
    return target;
  }

  /**
   * @param {Element | null | undefined} element
   * @returns {HTMLElement | null}
   */
  static _within(element) {
    return /** @type {HTMLElement | undefined} */ (WFocusTarget._candidates(element).find(WFocusTarget._canTakeFocus)) || null;
  }

  /**
   * @param {Element | null | undefined} element
   * @returns {HTMLElement | null}
   */
  static _menuButton(element) {
    const owner = WFocusTarget._menuOwner(element);
    return owner ? WFocusTarget._within(owner.focusReturnTarget()) : null;
  }

  /**
   * @param {Element | null | undefined} element
   * @returns {Required<WMenuOwner> | null}
   */
  static _menuOwner(element) {
    if (!WFocusTarget._isReturnPoint(element)) return null;
    let node = /** @type {WMenuOwner | null} */ (element.parentElement);
    while (node && typeof node.focusReturnTarget !== 'function') node = /** @type {WMenuOwner | null} */ (node.parentElement);
    return /** @type {Required<WMenuOwner> | null} */ (node);
  }

  /**
   * @param {Element | null | undefined} element
   * @returns {Array<Element | null | undefined>}
   */
  static _candidates(element) {
    if (!WFocusTarget._isReturnPoint(element)) return [];
    const inside = Array.from(element.querySelectorAll(WFocusTarget.TABBABLE));
    return [element, ...inside, element.parentElement?.closest(WFocusTarget.TABBABLE)];
  }

  /**
   * @param {unknown} element
   * @returns {element is Element}
   */
  static _isReturnPoint(element) {
    if (!(element instanceof Element) || !element.isConnected) return false;
    return element !== document.body && element !== document.documentElement;
  }

  /**
   * @param {unknown} candidate
   * @returns {boolean}
   */
  static _canTakeFocus(candidate) {
    if (!(candidate instanceof HTMLElement) || !candidate.matches(WFocusTarget.FOCUSABLE)) return false;
    return !candidate.matches(':disabled') && !candidate.closest('[inert]') && candidate.getClientRects().length > 0;
  }
}
