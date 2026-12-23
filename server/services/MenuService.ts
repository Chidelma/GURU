import type { MenuItem } from '/models/MenuItem.ts'
import type { MenuItemChange } from '/models/MenuItemChange.ts'
import type { NewMenuItem } from '/models/NewMenuItem.ts'

@Service
export default class MenuService {
  private static readonly MISSING = 'Menu item not found'

  @Needs
  menuRulesService!: MenuRulesService

  @Needs
  menuStoreService!: MenuStoreService

  async list(): Promise<MenuItem[]> {
    return await this.menuStoreService.list()
  }

  async find(id: string): Promise<MenuItem> {
    return this.requireItem(await this.menuStoreService.find(id))
  }

  async add(item: NewMenuItem): Promise<MenuItem> {
    this.menuRulesService.check(item)
    const time = new Date().toISOString()
    const menuItem = {
      id: crypto.randomUUID(),
      productName: item.productName,
      description: this.given(item.description, ''),
      price: item.price,
      category: item.category,
      isAvailable: this.given(item.isAvailable, true),
      createdAt: time,
      updatedAt: time,
    }
    await this.menuStoreService.add(menuItem)
    return menuItem
  }

  async change(id: string, change: MenuItemChange): Promise<MenuItem> {
    this.menuRulesService.check(change)
    return this.requireItem(await this.menuStoreService.change(id, change, new Date().toISOString()))
  }

  async remove(id: string): Promise<void> {
    this.requireRemoved(await this.menuStoreService.remove(id))
  }

  private given<Value>(value: Value | undefined, usual: Value): Value {
    return value ?? usual
  }

  private requireItem(items: MenuItem[]): MenuItem {
    if (items.length === 0) {
      throw new MenuItemMissing(MenuService.MISSING)
    }
    return items[0]
  }

  private requireRemoved(removed: boolean): void {
    if (!removed) {
      throw new MenuItemMissing(MenuService.MISSING)
    }
  }
}
