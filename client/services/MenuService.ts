import type { DialogClose } from '/models/DialogClose.ts'
import type { FieldChange } from '/models/FieldChange.ts'
import type { MenuDraft } from '/models/MenuDraft.ts'
import type { MenuInput } from '/models/MenuInput.ts'
import type { MenuItem } from '/models/MenuItem.ts'
import type { MenuItemList } from '/models/MenuItemList.ts'
import type { MenuTableRow } from '/models/MenuTableRow.ts'
import type { Problem } from '/models/Problem.ts'
import type { RowSelection } from '/models/RowSelection.ts'
import type { SwitchChange } from '/models/SwitchChange.ts'

@Service
export default class MenuService {
  private static readonly PRICE_DIGITS = 2
  private static readonly EMPTY: MenuDraft = { productName: '', description: '', price: '', category: '', isAvailable: true }

  @Needs
  readonly menuClient!: MenuClient

  private items: MenuItem[] = []
  rows: MenuTableRow[] = []
  selected: string[] = []
  draft: MenuDraft = { ...MenuService.EMPTY }
  problem = ''
  notice = ''

  @OnStart
  async open(): Promise<void> {
    await this.report(async () => this.load())
  }

  choose(event: RowSelection): void {
    const chosen = this.items.filter((item) => event.detail.selected.includes(item.id))
    this.clear()
    chosen.forEach((item) => this.edit(item))
  }

  write(event: FieldChange): void {
    this.draft = { ...this.draft, [event.detail.name]: event.detail.value }
  }

  writeSale(event: SwitchChange): void {
    this.draft = { ...this.draft, isAvailable: event.detail.checked }
  }

  clear(): void {
    this.selected = []
    this.draft = { ...MenuService.EMPTY }
    this.problem = ''
    this.notice = ''
  }

  async add(): Promise<void> {
    await this.finish(`${this.draft.productName} is on the menu.`, async () => {
      await this.menuClient.add(this.input())
    })
  }

  async change(): Promise<void> {
    await this.finish(`${this.draft.productName} is saved.`, async () => {
      await Promise.all(this.selected.map((id) => this.menuClient.change(id, this.input())))
    })
  }

  async remove(event: DialogClose): Promise<void> {
    const confirmed = this.selected.filter(() => event.detail.reason === 'action')
    await Promise.all(confirmed.map((id) => this.finish('The item is deleted.', async () => this.menuClient.remove(id))))
  }

  private edit(item: MenuItem): void {
    const { id, productName, description, price, category, isAvailable } = item
    this.selected = [id]
    this.draft = { productName, description, price: this.priceText(price), category, isAvailable }
  }

  private input(): MenuInput {
    return { ...this.draft, price: Number(this.draft.price) }
  }

  private priceText(price: number): string {
    return price.toFixed(MenuService.PRICE_DIGITS)
  }

  private async load(): Promise<void> {
    const { menuItems } = await this.menuClient.list() as MenuItemList
    this.items = menuItems
    this.rows = menuItems.map((item) => this.row(item))
  }

  private row(item: MenuItem): MenuTableRow {
    const { id, productName, category } = item
    return { id, productName, category, price: this.priceText(item.price), sale: item.isAvailable ? 'Yes' : 'No' }
  }

  private async finish(notice: string, action: () => Promise<void>): Promise<void> {
    await this.report(async () => {
      await action()
      await this.load()
      this.clear()
      this.notice = notice
    })
  }

  private async report(action: () => Promise<void>): Promise<void> {
    this.problem = ''
    this.notice = ''
    try {
      await action()
    } catch (error) {
      const { message } = { message: (error as Error).message, ...Behaviors.errorBody<Problem>(error) }
      this.problem = message
    }
  }
}
