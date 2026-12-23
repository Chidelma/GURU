export interface WOverlayHost extends HTMLElement {
  open: boolean
  close(reason: string): void
}

export interface WActivatedHost extends WOverlayHost {
  show(): void
}

export interface WBox {
  left: number
  top: number
  width: number
  height: number
}

export declare function wBindActivation(host: WActivatedHost, activator: Element | null | undefined): void
export declare function wBindCloseOnBack(host: WOverlayHost): void
export declare function wConnectedStyles(host: Element): string[]
export declare function wOffsetPair(value: unknown): [number, number]
export declare function wOriginPercent(value: unknown): string
export declare function wOverlayFlag(host: Element, name: string, fallback?: boolean): boolean
export declare function wOverlayLength(value: unknown): string
export declare function wOverlayNumber(host: Element, name: string, fallback?: number): number
export declare function wPushBackState(host: Element): void
export declare function wTargetBox(host: Element): WBox | null
export declare function wTransitionClass(value: unknown, prefix: string): string
export declare function wTrapFocus(event: KeyboardEvent, root: Element | null | undefined): void
export declare function wUnbindCloseOnBack(host: Element): void
