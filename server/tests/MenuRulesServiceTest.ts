import type { MenuItemChange } from '/models/MenuItemChange.ts'

@Test(MenuTestSetup, {"partition":"tests"})
export default class MenuRulesServiceTest {
  @ValueSource([{}, {"price":0.01}, {"price":100000}, {"productName":"Latte","description":"","category":"Coffee"}])
  async testAcceptsGoodValues(change: MenuItemChange): Promise<void> {
    Assert.equals(undefined, this.construct(MenuRulesService).check(change))
  }

  @ValueSource([{"price":0}, {"price":-1}, {"price":100001}, {"productName":""}, {"productName":"  "}, {"category":""}])
  async testRefusesBadValues(change: MenuItemChange): Promise<void> {
    const error = Assert.throws(() => this.construct(MenuRulesService).check(change))
    Assert.isTrue(error instanceof MenuItemRejected)
  }

  async testRefusesLongTexts(): Promise<void> {
    const rules = this.construct(MenuRulesService)
    const changes = [{ productName: 'a'.repeat(121) }, { category: 'a'.repeat(61) }, { description: 'a'.repeat(1001) }]
    const errors = changes.map((change) => Assert.throws(() => rules.check(change)) as Error)
    Assert.equals([
      'productName must have at most 120 characters.',
      'category must have at most 60 characters.',
      'description must have at most 1000 characters.',
    ], errors.map((error) => error.message))
  }
}
