import type { MenuInput } from '/models/MenuInput.ts'
import type { MenuItemAnswer } from '/models/MenuItemAnswer.ts'
import type { MenuItemList } from '/models/MenuItemList.ts'

@HTTPClient
export default class MenuClient {
  @GetRequest("/menu-items")
  async list(): Promise<MenuItemList | void> {}

  @PostRequest("/menu-items")
  async add(@RequestBody item: MenuInput): Promise<MenuItemAnswer | void> {}

  @PutRequest("/menu-items/{id}")
  async change(@PathVariable("id") id: string, @RequestBody item: MenuInput): Promise<MenuItemAnswer | void> {}

  @DeleteRequest("/menu-items/{id}")
  async remove(@PathVariable("id") id: string): Promise<void> {}
}
