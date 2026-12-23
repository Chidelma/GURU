export interface WRedrawnHost extends Element {
  _rerender(): void
}

export declare function wMobileMode(host: Element): boolean
export declare function wWatchMobile(host: WRedrawnHost): void
