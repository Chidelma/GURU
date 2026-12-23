import RunningApp from './RunningApp'

const app = await RunningApp.start(18485)
const stop = async () => {
  await app.stop()
  process.exit(0)
}
process.on('SIGTERM', stop)
process.on('SIGINT', stop)
