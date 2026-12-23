import type { MenuItemChange } from '/models/MenuItemChange.ts'

@Service
export default class MenuRulesService {
  private static readonly NAME_FIELD = 'productName'
  private static readonly CATEGORY_FIELD = 'category'
  private static readonly NOT_SENT = 'not sent'
  private static readonly LOWEST_PRICE = 0.01
  private static readonly HIGHEST_PRICE = 100000
  private static readonly LONGEST_NAME = 120
  private static readonly LONGEST_CATEGORY = 60
  private static readonly LONGEST_DESCRIPTION = 1000

  check(item: MenuItemChange): void {
    const productName = this.given(item.productName, MenuRulesService.NOT_SENT)
    const category = this.given(item.category, MenuRulesService.NOT_SENT)
    this.requireText(MenuRulesService.NAME_FIELD, productName)
    this.requireText(MenuRulesService.CATEGORY_FIELD, category)
    this.requireLength(MenuRulesService.NAME_FIELD, productName, MenuRulesService.LONGEST_NAME)
    this.requireLength(MenuRulesService.CATEGORY_FIELD, category, MenuRulesService.LONGEST_CATEGORY)
    this.requireLength('description', this.given(item.description, MenuRulesService.NOT_SENT), MenuRulesService.LONGEST_DESCRIPTION)
    this.requirePrice(this.given(item.price, MenuRulesService.LOWEST_PRICE))
  }

  private given<Value>(value: Value | undefined, allowed: Value): Value {
    return value ?? allowed
  }

  private requireText(field: string, text: string): void {
    if (text.trim() === '') {
      throw new MenuItemRejected(`${field} must not be empty.`)
    }
  }

  private requireLength(field: string, text: string, longest: number): void {
    if (text.length > longest) {
      throw new MenuItemRejected(`${field} must have at most ${longest} characters.`)
    }
  }

  private requirePrice(price: number): void {
    const allowed = Math.min(Math.max(price, MenuRulesService.LOWEST_PRICE), MenuRulesService.HIGHEST_PRICE)
    if (price !== allowed) {
      throw new MenuItemRejected(`price must be from ${MenuRulesService.LOWEST_PRICE} to ${MenuRulesService.HIGHEST_PRICE}.`)
    }
  }
}
