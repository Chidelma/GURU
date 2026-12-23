import type { MenuItem } from '/models/MenuItem.ts'

@Test(MenuTestSetup, {"partition":"tests"})
export default class MenuServiceTest {
  private static readonly LATTE = { productName: 'Latte', price: 3.99, category: 'Coffee' }

  @Fake
  menuRulesService!: MenuRulesService

  @Fake
  menuStoreService!: MenuStoreService

  async testAddsAnItemWithDefaults(): Promise<void> {
    const added: MenuItem[] = []
    const service = this.service({ add: async (item: MenuItem) => { added.push(item) }, list: async () => added })
    const item = await service.add(MenuServiceTest.LATTE)
    Assert.equals('', item.description)
    Assert.equals(true, item.isAvailable)
    Assert.equals(item.createdAt, item.updatedAt)
    Assert.equals([item], await service.list())
  }

  async testAnswersTheItem(): Promise<void> {
    const item = { ...MenuServiceTest.LATTE, id: 'a' }
    const service = this.service({ find: async () => [item], change: async () => [item], remove: async () => true })
    Assert.equals(item, await service.find('a'))
    Assert.equals(item, await service.change('a', { price: 4 }))
    await service.remove('a')
  }

  async testReportsAnUnknownItem(): Promise<void> {
    const service = this.service({ find: async () => [], change: async () => [], remove: async () => false })
    const calls = [service.find('a'), service.change('a', {}), service.remove('a')]
    const results = await Promise.allSettled(calls)
    Assert.equals([true, true, true], results.map((result) => (result as PromiseRejectedResult).reason instanceof MenuItemMissing))
  }

  private service(store: Record<string, unknown>): MenuService {
    this.menuRulesService = new MenuRulesService()
    this.menuStoreService = store as unknown as MenuStoreService
    return this.construct(MenuService)
  }
}
