export declare class WElement extends HTMLElement {
  constructor()

  static attrs: string[]
  static props?: Record<string, string>
  static get observedAttributes(): string[]

  _rendered: boolean
  _skipRender?: boolean

  connectedCallback(): void
  disconnectedCallback?(): void
  attributeChangedCallback(name: string, before: string | null, after: string | null): void

  _template?(): string
  _events?(): void
  _render(): void

  _attr(name: string): string | undefined
  _attr<Fallback>(name: string, fallback: Fallback): string | Fallback
  _bool(name: string): boolean

  _hasData(name: string): boolean
  _hasDataProperty(name: string): boolean
  _dataAttr(name: string, fallback?: unknown): unknown
  _setData(name: string, value: unknown): void

  _emit(name: string, detail?: unknown): void
  _silentSet(name: string, value: unknown): void

  _q<Tag extends keyof HTMLElementTagNameMap>(selector: Tag): HTMLElementTagNameMap[Tag] | null
  _q<Tag extends keyof SVGElementTagNameMap>(selector: Tag): SVGElementTagNameMap[Tag] | null
  _q<Found extends Element = HTMLElement>(selector: string): Found | null
  _qAll<Tag extends keyof HTMLElementTagNameMap>(selector: Tag): NodeListOf<HTMLElementTagNameMap[Tag]>
  _qAll<Tag extends keyof SVGElementTagNameMap>(selector: Tag): NodeListOf<SVGElementTagNameMap[Tag]>
  _qAll<Found extends Element = HTMLElement>(selector: string): NodeListOf<Found>

  _esc(value: unknown): string
  _imageUrl(value: string): string
  _styleDeclaration(property: string, value: string): string
  _styleToken(name: string): string
  _styleSize(value: string): string
  _styleInteger(value: string): string
  _styleLength(value: string): string
  _cls(map: Record<string, unknown>): string
  _attrs(map: Record<string, unknown>): string
  _ariaAttrs(names: string[]): Record<string, string>
  _validationAttrs(names?: string[]): string
  _commonClass(prefix: string, value: unknown): string

  _applyCommonProps(): void
  _attachRipple(element: HTMLElement | null | undefined): void
  _hasAuthoredContent(): boolean
}
