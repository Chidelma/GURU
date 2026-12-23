import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import MenuCalls from '../support/MenuCalls'
import RunningApp from '../support/RunningApp'

const ITEM = JSON.stringify({ productName: 'Latte', price: 3.99, category: 'Coffee' })
const OTHER_SITE = 'http://other.example'

let app: RunningApp
let calls: MenuCalls

beforeAll(async () => {
  app = await RunningApp.start(18487)
  calls = new MenuCalls(app.address)
}, 30000)

afterAll(async () => {
  await app?.stop()
})

async function post(headers: Record<string, string>): Promise<number> {
  const answer = await fetch(`${app.address}/menu-items`, { method: 'POST', headers, body: ITEM })
  return answer.status
}

describe('a request from another website', () => {
  for (const type of ['application/json', 'text/plain', 'application/x-www-form-urlencoded']) {
    test(`cannot add an item with a ${type} body`, async () => {
      expect(await post({ 'content-type': type, origin: OTHER_SITE })).toBe(403)
      expect((await calls.send('GET', '')).body).toEqual({ menuItems: [], count: 0 })
    })
  }

  test('cannot use another host name for the server', async () => {
    expect(await post({ 'content-type': 'application/json', host: 'other.example' })).toBe(403)
    expect((await calls.send('GET', '')).body).toEqual({ menuItems: [], count: 0 })
  })
})
