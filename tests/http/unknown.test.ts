import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import MenuCalls from '../support/MenuCalls'
import RunningApp from '../support/RunningApp'

let app: RunningApp
let calls: MenuCalls

beforeAll(async () => {
  app = await RunningApp.start(18486)
  calls = new MenuCalls(app.address)
}, 30000)

afterAll(async () => {
  await app?.stop()
})

describe('an unknown item', () => {
  test('read answers 404', async () => {
    const answer = await calls.send('GET', '/non-existent-id')
    expect(answer.status).toBe(404)
    expect(answer.body.message).toBe('Menu item not found')
  })

  test('update answers 404 and makes no half item', async () => {
    const answer = await calls.send('PUT', `/${crypto.randomUUID()}`, { productName: 'Updated Coffee' })
    expect(answer.status).toBe(404)
    expect(answer.body.message).toBe('Menu item not found')
    expect((await calls.send('GET', '')).body).toEqual({ menuItems: [], count: 0 })
  })

  test('delete answers 404', async () => {
    const answer = await calls.send('DELETE', `/${crypto.randomUUID()}`)
    expect(answer.status).toBe(404)
    expect(answer.body.message).toBe('Menu item not found')
  })
})
