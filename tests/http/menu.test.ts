import { Database } from 'bun:sqlite'
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'bun:test'
import MenuCalls from '../support/MenuCalls'
import RunningApp from '../support/RunningApp'

const cappuccino = {
  productName: 'Cappuccino',
  description: 'Classic Italian coffee drink',
  price: 4.99,
  category: 'Coffee',
  isAvailable: true,
}
let app: RunningApp
let calls: MenuCalls

const change = (sql: string) => {
  const database = new Database(app.database)
  database.run(sql)
  database.close()
}

const withoutTable = async (action: () => Promise<{ status: number; body: any }>) => {
  change('ALTER TABLE menu_items RENAME TO hidden_items')
  try {
    return await action()
  } finally {
    change('ALTER TABLE hidden_items RENAME TO menu_items')
  }
}

const add = async (item: object = cappuccino) => (await calls.send('POST', '', item)).body.menuItem

beforeAll(async () => {
  app = await RunningApp.start(18484)
  calls = new MenuCalls(app.address)
}, 30000)

beforeEach(() => change('DELETE FROM menu_items'))

afterAll(async () => {
  await app?.stop()
})

describe('list', () => {
  test('returns all menu items in the order of creation', async () => {
    for (const productName of ['Espresso', 'Latte', 'Croissant']) await add({ ...cappuccino, productName })
    const { status, body } = await calls.send('GET', '')
    expect(status).toBe(200)
    expect(body.count).toBe(3)
    expect(body.menuItems.map((item: { productName: string }) => item.productName)).toEqual(['Espresso', 'Latte', 'Croissant'])
  })

  test('handles an empty menu', async () => {
    expect(await calls.send('GET', '')).toEqual({ status: 200, body: { menuItems: [], count: 0 } })
  })

  test('returns more items than one database answer holds', async () => {
    change(`WITH RECURSIVE numbers(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM numbers WHERE n < 205)
      INSERT INTO menu_items (id, product_name, description, price, category, is_available, created_at, updated_at)
      SELECT 'id-' || n, 'Item ' || n, '', 1, 'Coffee', 1, 'now', 'now' FROM numbers`)
    const { body } = await calls.send('GET', '')
    expect(body.count).toBe(205)
    expect(new Set(body.menuItems.map((item: { id: string }) => item.id)).size).toBe(205)
  })

  test('answers 500 when the database fails', async () => {
    const answer = await withoutTable(() => calls.send('GET', ''))
    expect(answer.status).toBe(500)
    expect(answer.body.code).toBe('unexpected-error')
    expect(answer.body.message).not.toContain('menu_items')
  })
})

describe('create', () => {
  test('creates an item with all fields', async () => {
    const { status, body } = await calls.send('POST', '', cappuccino)
    expect(status).toBe(201)
    expect(body.menuItem).toMatchObject(cappuccino)
    expect(body.menuItem.id).toBeTruthy()
    expect(body.menuItem.createdAt).toBeTruthy()
    expect(body.menuItem.updatedAt).toBe(body.menuItem.createdAt)
    expect((await calls.send('GET', `/${body.menuItem.id}`)).body).toEqual(body)
  })

  test('creates an item with the required fields only', async () => {
    const { status, body } = await calls.send('POST', '', { productName: 'Espresso', price: 3.99, category: 'Coffee' })
    expect(status).toBe(201)
    expect(body.menuItem).toMatchObject({ productName: 'Espresso', price: 3.99, category: 'Coffee', description: '', isAvailable: true })
  })

  test.each(['productName', 'price', 'category'])('answers 400 when %s is missing', async (field) => {
    const { status, body } = await calls.send('POST', '', { ...cappuccino, [field]: undefined })
    expect(status).toBe(400)
    expect(body.message).toContain(field)
    expect((await calls.send('GET', '')).body.count).toBe(0)
  })

  test.each([
    ['an empty name', { productName: ' ' }],
    ['an empty category', { category: '' }],
    ['a price of zero', { price: 0 }],
    ['a price as text', { price: '4.99' }],
    ['a field that is not known', { id: 'mine' }],
  ])('answers 400 for %s', async (_name, wrong) => {
    expect((await calls.send('POST', '', { ...cappuccino, ...wrong })).status).toBe(400)
    expect((await calls.send('GET', '')).body.count).toBe(0)
  })

  test('keeps text that looks like SQL as text', async () => {
    const productName = "x'); DROP TABLE menu_items; --"
    await add({ ...cappuccino, productName })
    expect((await calls.send('GET', '')).body.menuItems[0].productName).toBe(productName)
  })

  test('answers 500 when the database fails', async () => {
    expect((await withoutTable(() => calls.send('POST', '', cappuccino))).status).toBe(500)
  })

  test('answers 400 for malformed JSON', async () => {
    expect((await calls.sendText('POST', '', '{malformed-json')).status).toBe(400)
    expect((await calls.send('GET', '')).body.count).toBe(0)
  })

  test('answers 413 for a body that is too large', async () => {
    expect((await calls.sendText('POST', '', 'a'.repeat(70000))).status).toBe(413)
  })
})

describe('read', () => {
  test('returns one item', async () => {
    const menuItem = await add()
    await add({ ...cappuccino, productName: 'Latte' })
    expect(await calls.send('GET', `/${menuItem.id}`)).toEqual({ status: 200, body: { menuItem } })
  })

  test('answers 500 when the database fails', async () => {
    expect((await withoutTable(() => calls.send('GET', '/item-1'))).status).toBe(500)
  })
})

describe('update', () => {
  test('changes only the given fields', async () => {
    const item = await add()
    const other = await add({ ...cappuccino, productName: 'Latte' })
    const wanted = { productName: 'Updated Coffee', description: 'Updated description', price: 5.99 }
    const { status, body } = await calls.send('PUT', `/${item.id}`, wanted)
    expect(status).toBe(200)
    expect(body.menuItem).toEqual({ ...item, ...wanted, updatedAt: body.menuItem.updatedAt })
    expect((await calls.send('GET', '')).body.menuItems).toEqual([body.menuItem, other])
  })

  test('can switch an item off and clear its description', async () => {
    const item = await add()
    const { body } = await calls.send('PUT', `/${item.id}`, { isAvailable: false, description: '' })
    expect(body.menuItem).toMatchObject({ isAvailable: false, description: '', productName: 'Cappuccino' })
  })

  test('answers 400 for a wrong value and changes nothing', async () => {
    const menuItem = await add()
    expect((await calls.send('PUT', `/${menuItem.id}`, { price: -1 })).status).toBe(400)
    expect((await calls.send('GET', `/${menuItem.id}`)).body).toEqual({ menuItem })
  })

  test('answers 500 when the database fails', async () => {
    const item = await add()
    expect((await withoutTable(() => calls.send('PUT', `/${item.id}`, { price: 1 }))).status).toBe(500)
  })
})

describe('delete', () => {
  test('deletes one item', async () => {
    const item = await add()
    const other = await add()
    expect(await calls.send('DELETE', `/${item.id}`)).toEqual({ status: 204, body: null })
    expect((await calls.send('GET', '')).body.menuItems).toEqual([other])
    expect((await calls.send('DELETE', `/${item.id}`)).status).toBe(404)
  })

  test('answers 500 when the database fails', async () => {
    const item = await add()
    expect((await withoutTable(() => calls.send('DELETE', `/${item.id}`))).status).toBe(500)
  })
})

describe('a request without an id', () => {
  test.each(['PUT', 'DELETE'])('%s changes nothing', async (method) => {
    await add()
    for (const path of ['', '/']) {
      const { status } = await calls.send(method, path, method === 'PUT' ? { price: 1 } : undefined)
      expect([404, 405]).toContain(status)
    }
    expect((await calls.send('GET', '')).body.menuItems).toMatchObject([cappuccino])
  })

  test('GET with an empty id answers no item', async () => {
    const { body } = await calls.send('GET', '/')
    expect(body?.menuItem).toBeUndefined()
  })
})
