@Test(MenuTestSetup, {"partition":"tests"})
export default class MenuServiceTest {
  private static readonly LATTE = { id: 'a', productName: 'Latte', description: '', price: 3.5, category: 'Coffee', isAvailable: true, createdAt: '', updatedAt: '' }

  @Fake
  menuClient!: MenuClient

  async testShowsTheMenu(): Promise<void> {
    const menu = await this.menu([])
    Assert.equals([{ id: 'a', productName: 'Latte', category: 'Coffee', price: '3.50', sale: 'Yes' }], menu.rows)
  }

  async testAddsTheWrittenItem(): Promise<void> {
    const calls: unknown[] = []
    const menu = await this.menu(calls)
    menu.write({ detail: { name: 'productName', value: 'Mocha' } })
    menu.write({ detail: { name: 'category', value: 'Coffee' } })
    menu.write({ detail: { name: 'price', value: '4' } })
    menu.writeSale({ detail: { checked: false } })
    await menu.add()
    Assert.equals([['add', { productName: 'Mocha', description: '', price: 4, category: 'Coffee', isAvailable: false }]], calls)
    Assert.equals('Mocha is on the menu.', menu.notice)
    Assert.equals('', menu.draft.productName)
  }

  async testChangesTheChosenItem(): Promise<void> {
    const calls: unknown[] = []
    const menu = await this.menu(calls)
    menu.choose({ detail: { selected: ['a'] } })
    menu.write({ detail: { name: 'price', value: '4' } })
    await menu.change()
    Assert.equals([['change', 'a', { productName: 'Latte', description: '', price: 4, category: 'Coffee', isAvailable: true }]], calls)
    Assert.equals([], menu.selected)
  }

  async testDeletesOnlyAfterTheAnswer(): Promise<void> {
    const calls: unknown[] = []
    const menu = await this.menu(calls)
    menu.choose({ detail: { selected: ['a'] } })
    await menu.remove({ detail: { reason: 'cancel' } })
    Assert.equals([], calls)
    await menu.remove({ detail: { reason: 'action' } })
    Assert.equals([['remove', 'a']], calls)
  }

  async testKeepsTheTextWhenTheServerRefuses(): Promise<void> {
    const menu = await this.menu([])
    this.menuClient.add = async () => { throw new Error('No price') }
    menu.write({ detail: { name: 'productName', value: 'Mocha' } })
    await menu.add()
    Assert.equals('No price', menu.problem)
    Assert.equals('Mocha', menu.draft.productName)
    menu.clear()
    Assert.equals('', menu.problem)
  }

  private async menu(calls: unknown[]): Promise<MenuService> {
    this.menuClient = {
      list: async () => ({ menuItems: [MenuServiceTest.LATTE], count: 1 }),
      add: async (item: MenuInput) => { calls.push(['add', item]) },
      change: async (id: string, item: MenuInput) => { calls.push(['change', id, item]) },
      remove: async (id: string) => { calls.push(['remove', id]) },
    } as unknown as MenuClient
    const menu = this.construct(MenuService)
    await menu.open()
    return menu
  }
}
