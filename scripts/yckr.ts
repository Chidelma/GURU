import MenuDatabase from './MenuDatabase'
import YckrCommand from './YckrCommand'

const [file, ...options] = process.argv.slice(2)
const child = Bun.spawn(YckrCommand.of(options), {
  env: { ...process.env, MENU_DATABASE: await MenuDatabase.prepare(file) },
  stdio: ['inherit', 'inherit', 'inherit'],
})
process.on('SIGTERM', () => child.kill())
process.on('SIGINT', () => child.kill('SIGINT'))
process.exit(await child.exited)
