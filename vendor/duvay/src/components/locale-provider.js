/* <w-locale-provider> — sets locale and text direction for descendants (Vuetify VLocaleProvider).
 *
 * Attributes:
 *   locale          - BCP-47 language tag, applied as `lang` on the scope.
 *   fallback-locale - fallback language tag (reflected as data-fallback-locale).
 *   rtl             - force right-to-left layout (sets dir="rtl"; otherwise ltr).
 *   messages        - JSON translation dictionary. It may be a direct nested
 *                     dictionary or keyed first by locale.
 *
 * Slot: default — content rendered within the locale scope. Descendants inherit
 * `lang` and `dir`, so RTL-aware layout (logical properties, :dir()) flips.
 */

export class WLocaleProvider extends WElement {
  static attrs = ['locale', 'fallback-locale', 'rtl', 'messages'];

  get locale() { return this._attr('locale', ''); }
  get fallbackLocale() { return this._attr('fallback-locale', ''); }
  get rtl() { return this._bool('rtl'); }
  /** @returns {Record<string, unknown>} */
  get messages() {
    const raw = this._dataAttr('messages', '{}');
    if (raw && typeof raw === 'object') return /** @type {Record<string, unknown>} */ (raw);
    try {
      const value = JSON.parse(/** @type {string} */ (raw));
      return value && typeof value === 'object' ? value : {};
    } catch (_) {
      return {};
    }
  }
  set messages(value) { this._setData('messages', value); }

  // Descendants can resolve provider-owned messages without a framework
  // runtime: `element.closest('w-locale-provider').translate('actions.save')`.
  /**
   * @param {string} path
   * @param {Record<string, unknown>} [replacements]
   */
  // @ts-expect-error -- the method name hides HTMLElement.translate; a rename would change behaviour
  translate(path, replacements = {}) {
    const messages = this.messages;
    const localeMessages = this._dictionaryFor(messages, this.locale)
      || this._dictionaryFor(messages, this.fallbackLocale)
      || messages;
    const value = String(path).split('.').reduce((/** @type {unknown} */ current, part) => (
      current && typeof current === 'object' ? /** @type {Record<string, unknown>} */ (current)[part] : undefined
    ), localeMessages);
    if (value == null || typeof value === 'object') return String(path);
    return String(value).replace(/\{(\w+)\}/g, (match, key) => (
      Object.prototype.hasOwnProperty.call(replacements, key) ? String(replacements[key]) : match
    ));
  }

  /**
   * @param {Record<string, unknown> | null} messages
   * @param {string} locale
   * @returns {Record<string, unknown> | null}
   */
  _dictionaryFor(messages, locale) {
    if (!locale || !messages || typeof messages !== 'object') return null;
    const dictionary = messages[locale];
    return dictionary && typeof dictionary === 'object' ? /** @type {Record<string, unknown>} */ (dictionary) : null;
  }

  _template() {
    const dir = this.rtl ? 'rtl' : 'ltr';
    const lang = this.locale ? ` lang="${this._esc(this.locale)}"` : '';
    const fallback = this.fallbackLocale;
    const fallbackAttr = fallback ? ` data-fallback-locale="${this._esc(fallback)}"` : '';
    return `<div class="w-locale-provider" dir="${dir}"${lang}${fallbackAttr}><slot></slot></div>`;
  }
}

if (!customElements.get('w-locale-provider')) customElements.define('w-locale-provider', /** @type {CustomElementConstructor} */ (/** @type {unknown} */ (WLocaleProvider)));
