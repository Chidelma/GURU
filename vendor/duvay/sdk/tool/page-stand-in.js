import { pathToFileURL } from 'node:url';

export class PageStandIn {
  /** @type {string} */
  static marker = 'DUVAY-SDK-COMPONENTS ';
  /** @type {Map<string, any>} */
  static registry = new Map();

  /**
   * @param {string[]} files
   * @returns {Promise<{ tags: Record<string, string[]>, errors: Record<string, string> }>}
   */
  static async load(files) {
    PageStandIn.#install();
    const errors = await PageStandIn.#importAll(files);
    return { tags: PageStandIn.#attributes(), errors };
  }

  /**
   * @param {string[]} files
   * @returns {Promise<Record<string, string>>}
   */
  static async #importAll(files) {
    const errors = {};
    for (const file of files) await PageStandIn.#import(file, errors);
    return errors;
  }

  /**
   * @param {string} file
   * @param {Record<string, string>} errors
   * @returns {Promise<void>}
   */
  static async #import(file, errors) {
    await import(pathToFileURL(file).href).catch((error) => {
      errors[file] = String(error.message);
    });
  }

  /** @returns {Record<string, string[]>} */
  static #attributes() {
    return Object.fromEntries([...PageStandIn.registry].map(([tag, component]) => [tag, PageStandIn.#declared(component)]));
  }

  /**
   * @param {any} component
   * @returns {string[]}
   */
  static #declared(component) {
    const found = [];
    for (let current = component; current && current !== globalThis.WElement; current = Object.getPrototypeOf(current)) {
      found.push(...PageStandIn.#own(current));
    }
    return [...new Set(found)];
  }

  /**
   * @param {any} component
   * @returns {string[]}
   */
  static #own(component) {
    return Object.hasOwn(component, 'attrs') ? component.attrs : [];
  }

  /** @returns {any} */
  static #Observer() {
    return class Observer {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }

  /** @returns {void} */
  static #install() {
    const nothing = () => {};
    const element = () => ({ style: {}, classList: { add: nothing, remove: nothing }, setAttribute: nothing, appendChild: nothing });
    Object.assign(globalThis, { window: globalThis });
    Object.assign(globalThis, { HTMLElement: class HTMLElement {} });
    Object.assign(globalThis, { Node: { ELEMENT_NODE: 1, TEXT_NODE: 3 } });
    Object.assign(globalThis, { addEventListener: nothing });
    Object.assign(globalThis, { removeEventListener: nothing });
    Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener: nothing, removeEventListener: nothing }) });
    Object.assign(globalThis, { requestAnimationFrame: nothing });
    Object.assign(globalThis, { localStorage: { getItem: () => null, setItem: nothing, removeItem: nothing } });
    Object.assign(globalThis, { sessionStorage: globalThis.localStorage });
    for (const name of ['MutationObserver', 'ResizeObserver', 'IntersectionObserver']) Object.assign(globalThis, { [name]: PageStandIn.#Observer() });
    Object.assign(globalThis, { document: {
      documentElement: element(),
      body: element(),
      head: element(),
      readyState: 'complete',
      addEventListener: nothing,
      removeEventListener: nothing,
      createElement: element,
      querySelector: () => null,
      querySelectorAll: () => [],
    } });
    Object.assign(globalThis, { customElements: {
      get: (/** @type {string} */ tag) => PageStandIn.registry.get(tag),
      define: (/** @type {string} */ tag, /** @type {Function} */ component) => PageStandIn.registry.set(tag, component),
      whenDefined: () => new Promise(nothing),
    } });
  }
}
