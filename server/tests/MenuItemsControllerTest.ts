@Test(MenuTestSetup, {"partition":"tests"})
export default class MenuItemsControllerTest {
  private static readonly LATTE = { productName: 'Latte', price: 3.99, category: 'Coffee' }

  @Fake
  menuService!: MenuService

  async testPassesEachRequestOn(): Promise<void> {
    const calls: unknown[] = []
    this.menuService = {
      list: async () => [{ id: 'a' }],
      find: async (id: string) => ({ id }),
      add: async (item: NewMenuItem) => item,
      change: async (id: string, change: MenuItemChange) => ({ id, ...change }),
      remove: async (id: string) => { calls.push(id) },
    } as unknown as MenuService
    const controller = this.construct(MenuItemsController)
    Assert.equals({ menuItems: [{ id: 'a' }], count: 1 }, await controller.getMenuItems())
    Assert.equals({ menuItem: { id: 'b' } }, await controller.getMenuItem('b'))
    Assert.equals({ menuItem: MenuItemsControllerTest.LATTE }, await controller.postMenuItem(MenuItemsControllerTest.LATTE))
    Assert.equals({ menuItem: { id: 'c', price: 4 } }, await controller.putMenuItem('c', { price: 4 }))
    await controller.deleteMenuItem('d')
    Assert.equals(['d'], calls)
  }
}
