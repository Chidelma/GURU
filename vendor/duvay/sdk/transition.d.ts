import { WElement } from './types/element.js'

export declare class WTransition extends WElement {
  static transition: string
  static wrapperClass: string

  _template(): string
  _events(): void

  items(): Element[]
  enter(element?: Element): Promise<unknown>
  leave(element?: Element): Promise<unknown>
  toggle(element?: Element, open?: boolean | null): Promise<unknown>
  swap(next: Element, from?: Element): Promise<unknown>
}
