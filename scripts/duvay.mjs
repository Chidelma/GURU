import { mkdir, rm } from 'node:fs/promises'

const out = 'client/shared/assets/duvay'
const modules = [
  'vendor/duvay/src/components/base.js',
  'vendor/duvay/src/components/alert-dialog.js',
  'vendor/duvay/src/components/btn.js',
  'vendor/duvay/src/components/data-table.js',
  'vendor/duvay/src/components/switch.js',
  'vendor/duvay/src/components/text-field.js',
  'vendor/duvay/src/components/textarea.js',
  'ui/w-alert/w-alert.js',
]
const styles = ['vendor/duvay/src/duvay.css', 'ui/w-alert/w-alert.css']

const build = async (name, lines, kind) => {
  const entry = `scripts/.entry.${kind}`
  await Bun.write(entry, lines.join('\n'))
  const result = await Bun.build({ entrypoints: [entry], minify: true, target: 'browser', format: 'esm' })
  await rm(entry)
  if (!result.success) throw new AggregateError(result.logs, `${name} did not build`)
  const text = await result.outputs[0].text()
  await Bun.write(`${out}/${name}`, text)
  return new Bun.CryptoHasher('sha256').update(text).digest('hex')
}

await mkdir(out, { recursive: true })
const { version, license } = await Bun.file('vendor/duvay/package.json').json()
const source = (sha256) => ({ kind: 'vendor', package: 'duvay', version, license, sha256 })
const { kind, ...script } = source(await build('duvay.min.js', modules.map((path) => `import '../${path}';`), 'js'))
const manifest = await Bun.file('client/manifest.json').json()
manifest.tac.scriptSources['/shared/assets/duvay/duvay.min.js'] = script
manifest.tac.styleSources['/shared/assets/duvay/duvay.min.css'] =
  source(await build('duvay.min.css', styles.map((path) => `@import '../${path}';`), 'css'))
await Bun.write('client/manifest.json', `${JSON.stringify(manifest, null, 2)}\n`)
