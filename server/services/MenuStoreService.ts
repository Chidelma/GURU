import type { MenuItem } from '/models/MenuItem.ts'
import type { MenuItemChange } from '/models/MenuItemChange.ts'
import type { MenuRow } from '/models/MenuRow.ts'

@Service
export default class MenuStoreService {
  private static readonly PAGE_SIZE = 100
  private static readonly PAGE = 'SELECT * FROM menu_items WHERE position > ? ORDER BY position LIMIT ?'
  private static readonly FIND = 'SELECT * FROM menu_items WHERE id = ?'
  private static readonly ADD = `INSERT INTO menu_items
    (id, product_name, description, price, category, is_available, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  private static readonly CHANGE = `UPDATE menu_items SET
    product_name = COALESCE(?, product_name),
    description = COALESCE(?, description),
    price = COALESCE(?, price),
    category = COALESCE(?, category),
    is_available = COALESCE(?, is_available),
    updated_at = ?
    WHERE id = ? RETURNING *`
  private static readonly REMOVE = 'DELETE FROM menu_items WHERE id = ?'

  @Needs
  dataSource!: DataSource

  async list(): Promise<MenuItem[]> {
    return await this.readAfter(0)
  }

  async find(id: string): Promise<MenuItem[]> {
    return this.items(await this.dataSource.query(MenuStoreService.FIND, [id]))
  }

  async add(item: MenuItem): Promise<void> {
    await this.dataSource.execute(MenuStoreService.ADD, [
      item.id, item.productName, item.description, item.price,
      item.category, item.isAvailable, item.createdAt, item.updatedAt,
    ])
  }

  async change(id: string, change: MenuItemChange, time: string): Promise<MenuItem[]> {
    return this.items(await this.dataSource.query(MenuStoreService.CHANGE, [
      this.orNull(change.productName), this.orNull(change.description), this.orNull(change.price),
      this.orNull(change.category), this.orNull(change.isAvailable), time, id,
    ]))
  }

  async remove(id: string): Promise<boolean> {
    const { affectedRows } = await this.dataSource.execute(MenuStoreService.REMOVE, [id])
    return affectedRows > 0
  }

  private orNull<Value>(value: Value | undefined): Value | null {
    return value ?? null
  }

  private async readAfter(position: number): Promise<MenuItem[]> {
    const rows = await this.dataSource.query(MenuStoreService.PAGE, [position, MenuStoreService.PAGE_SIZE])
    const items = this.items(rows)
    if (rows.length < MenuStoreService.PAGE_SIZE) {
      return items
    }
    return [...items, ...await this.readAfter(Number(rows[rows.length - 1].position))]
  }

  private items(rows: Record<string, unknown>[]): MenuItem[] {
    return (rows as unknown as MenuRow[]).map((row) => ({
      id: row.id,
      productName: row.product_name,
      description: row.description,
      price: row.price,
      category: row.category,
      isAvailable: row.is_available === 1,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }))
  }
}
