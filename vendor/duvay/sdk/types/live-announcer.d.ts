export declare class WLiveAnnouncer {
  static regionId: string
  static tallyDelayMs: number
  static clearGapMs: number
  static announce(key: string, text: string, delayMs?: number): void
  static tally(key: string, template: string | ((count: number) => string), delayMs?: number): void
  static cancel(key: string): void
  static region(): HTMLElement
}
