export default class MenuCalls {
  constructor(private readonly address: string) {}

  async send(method: string, path: string, body?: unknown): Promise<{ status: number; body: any }> {
    return await this.sendText(method, path, body === undefined ? undefined : JSON.stringify(body))
  }

  async sendText(method: string, path: string, body?: string): Promise<{ status: number; body: any }> {
    const headers = { 'content-type': 'application/json' }
    const answer = await fetch(`${this.address}/menu-items${path}`, { method, headers, body })
    const text = await answer.text()
    return { status: answer.status, body: text === '' ? null : JSON.parse(text) }
  }
}
