export declare class WFocusTarget {
  static TABBABLE: string
  static FOCUSABLE: string
  static of(element: Element | null | undefined): HTMLElement | null
  static focus(element: Element | null | undefined, options?: FocusOptions): HTMLElement | null
}
