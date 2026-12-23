export default class YckrCommand {
  static of(options: string[]): string[] {
    return ['yckr', ...options.flatMap((option) => YckrCommand.withPath(option))]
  }

  private static withPath(option: string): string[] {
    const paths: Record<string, string | undefined> = {
      '--kw': process.env.KWYCKR_PATH,
      '--k': process.env.KYCKR_PATH,
    }
    const path = paths[option]
    return path ? [option, `${option}-path`, path] : [option]
  }
}
