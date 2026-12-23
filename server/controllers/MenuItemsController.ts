import type { MenuItemAnswer } from '/models/MenuItemAnswer.ts'
import type { MenuItemChange } from '/models/MenuItemChange.ts'
import type { MenuItemList } from '/models/MenuItemList.ts'
import type { NewMenuItem } from '/models/NewMenuItem.ts'

@RequestRoute("/menu-items")
@Public
export default class MenuItemsController {
  @Needs
  menuService!: MenuService

  @GetRoute
  async getMenuItems(): Promise<MenuItemList> {
    const menuItems = await this.menuService.list()
    return { menuItems, count: menuItems.length }
  }

  @GetRoute("/{id}")
  async getMenuItem(@FromPath id: string): Promise<MenuItemAnswer> {
    return { menuItem: await this.menuService.find(id) }
  }

  @PostRoute
  @ResponseStatus(201)
  async postMenuItem(@FromBody item: NewMenuItem): Promise<MenuItemAnswer> {
    return { menuItem: await this.menuService.add(item) }
  }

  @PutRoute("/{id}")
  async putMenuItem(@FromPath id: string, @FromBody change: MenuItemChange): Promise<MenuItemAnswer> {
    return { menuItem: await this.menuService.change(id, change) }
  }

  @DeleteRoute("/{id}")
  async deleteMenuItem(@FromPath id: string): Promise<void> {
    await this.menuService.remove(id)
  }
}
