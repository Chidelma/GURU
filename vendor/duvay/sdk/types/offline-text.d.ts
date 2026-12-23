export type WTimeStyle = 'none' | 'clock' | 'weekday' | 'date' | 'date-year'

export interface WByteParts {
  value: number
  unit: string
  fractionDigits: number
}

export declare class WOfflineText {
  static fallbackLocale: string
  static weekDays: number
  static dayMs: number
  static byteBase: number
  static byteUnits: string[]
  static oneDecimalBelow: number
  static pluralCategories: string[]
  static otherCategory: string
  static hourCycles: string[]

  static locale(element: Element | null | undefined): string
  static firstLocale(candidates: Array<string | null | undefined>): string
  static safeLocale(locale: string): string
  static time(iso: string | null | undefined, locale: string, now?: Date, hourCycle?: string): string
  static timeStyle(date: Date, now: Date): WTimeStyle
  static dateStyle(date: Date, now: Date): 'date' | 'date-year'
  static daysBetween(date: Date, now: Date): number
  static isDate(date: unknown): boolean
  static hourCycle(value: unknown): string
  static cycleOption(hourCycle: string): Pick<Intl.DateTimeFormatOptions, 'hourCycle'>
  static partsFor(style: string, hourCycle?: string): Intl.DateTimeFormatOptions | null
  static formatTime(date: Date, locale: string, parts: Intl.DateTimeFormatOptions | null): string

  static number(count: number, locale: string): string
  static countText(element: Element, name: string, count: number, fallback: string): string
  static pluralAttributes(names: string[]): string[]
  static textNames(name: string, category: string): string[]
  static pluralCategory(count: number, locale: string): string
  static queueParts(sent: number, pending: number): { current: number, total: number } | null

  static bytes(count: number, locale: string): string
  static byteParts(count: number): WByteParts
  static formatBytes(parts: WByteParts, locale: string): string
  static fractionDigits(value: number): number
  static unitPower(count: number): number
  static positiveNumber(value: unknown): number
  static wholeNumber(value: unknown): number

  static fill(template: string | null | undefined, values: Record<string, string | number | null | undefined>): string
  static valueFor(values: Record<string, string | number | null | undefined> | undefined, name: string, placeholder: string): string
}
