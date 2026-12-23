export interface WIconOptions {
  iconClass?: string
}

export interface WIconSet {
  type: 'text' | 'ligature' | 'class' | 'svg' | 'component'
  prefix?: string
  viewBox?: string
  paths?: Record<string, string>
  render?(name: string, set: WIconSet, options: Required<WIconOptions>): string
}

export interface WIconRegistry {
  sets: Record<string, WIconSet>
  aliases: Record<string, string>
  defaultSet: string
  set(name: string, config: WIconSet): this
  alias(name: string, value: string): this
  resolve(value: unknown, options?: WIconOptions): string
}

export declare const WIcons: WIconRegistry
