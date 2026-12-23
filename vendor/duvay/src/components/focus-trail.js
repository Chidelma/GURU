import { WFocusTarget } from './focus-target.js';

export class WFocusTrail {
  /** @param {Element | null | undefined} origin */
  constructor(origin) {
    this.origin = origin;
    this.ancestors = WFocusTrail._ancestorsOf(origin);
  }

  /**
   * @param {Node} host
   * @returns {HTMLElement | null}
   */
  fallback(host) {
    const places = [this._replacement(), ...this.ancestors.flatMap(WFocusTrail._controlsIn)];
    return places.filter((place) => place && !host.contains(place)).map(WFocusTarget.of).find(WFocusTrail._isShown) || null;
  }

  /** @returns {HTMLElement | null} */
  _replacement() {
    return this.origin?.id ? document.getElementById(this.origin.id) : null;
  }

  /**
   * @param {HTMLElement | null} target
   * @returns {boolean}
   */
  static _isShown(target) {
    return target !== null && getComputedStyle(target).visibility !== 'hidden';
  }

  /**
   * @param {Element | null | undefined} origin
   * @returns {HTMLElement[]}
   */
  static _ancestorsOf(origin) {
    const ancestors = [];
    for (let node = origin?.parentElement; node; node = node.parentElement) ancestors.push(node);
    return ancestors;
  }

  /**
   * @param {HTMLElement} ancestor
   * @returns {Element[]}
   */
  static _controlsIn(ancestor) {
    return Array.from(ancestor.querySelectorAll(WFocusTarget.TABBABLE));
  }
}
