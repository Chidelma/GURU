import type { MenuItem } from '/models/MenuItem.ts'

@Test(MenuTestSetup, {"partition":"tests"})
export default class MenuStoreServiceTest {
  private static readonly TIME = '2026-01-01T00:00:00.000Z'
  private static readonly LATER = '2026-01-02T00:00:00.000Z'

  @Fake
  dataSource!: DataSource

  async testKeepsAnItem(): Promise<void> {
    const store = this.store()
    const item = this.item()
    await store.add(item)
    Assert.equals([item], await store.find(item.id))
    Assert.equals([item], (await store.list()).filter((found) => found.id === item.id))
  }

  async testChangesOnlyTheGivenFields(): Promise<void> {
    const store = this.store()
    const item = this.item()
    await store.add(item)
    const expected = [{ ...item, price: 5, isAvailable: false, updatedAt: MenuStoreServiceTest.LATER }]
    Assert.equals(expected, await store.change(item.id, { price: 5, isAvailable: false }, MenuStoreServiceTest.LATER))
    Assert.equals(expected, await store.find(item.id))
  }

  async testNeverMakesAnItemByAChange(): Promise<void> {
    const store = this.store()
    const id = crypto.randomUUID()
    Assert.equals([], await store.change(id, { productName: 'Ghost' }, MenuStoreServiceTest.LATER))
    Assert.equals([], await store.find(id))
  }

  async testRemovesAnItemOnce(): Promise<void> {
    const store = this.store()
    const item = this.item()
    await store.add(item)
    Assert.equals(true, await store.remove(item.id))
    Assert.equals(false, await store.remove(item.id))
    Assert.equals([], await store.find(item.id))
  }

  private store(): MenuStoreService {
    this.dataSource = new DataSource()
    return this.construct(MenuStoreService)
  }

  private item(): MenuItem {
    return {
      id: crypto.randomUUID(),
      productName: "Barista's \"special\"; DROP TABLE menu_items",
      description: 'Strong coffee',
      price: 2.99,
      category: 'Coffee',
      isAvailable: true,
      createdAt: MenuStoreServiceTest.TIME,
      updatedAt: MenuStoreServiceTest.TIME,
    }
  }
}
