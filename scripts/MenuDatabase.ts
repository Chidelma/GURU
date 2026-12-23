import { Database } from 'bun:sqlite'
import { mkdir } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export default class MenuDatabase {
  private static readonly SCHEMA = join(import.meta.dir, '../database/schema.sql')

  static async prepare(file: string): Promise<string> {
    const path = resolve(file)
    await mkdir(dirname(path), { recursive: true })
    const database = new Database(path, { create: true })
    database.run(await Bun.file(MenuDatabase.SCHEMA).text())
    database.close()
    return `sqlite://${pathToFileURL(path).pathname}`
  }
}
