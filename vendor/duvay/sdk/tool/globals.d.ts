declare global {
  var WElement: typeof import('../types/element.js').WElement
  var axe: typeof import('../../website/node_modules/axe-core/axe.js')

  namespace Bun {
    class Transpiler {
      constructor(options: { loader: 'js' })
      scanImports(code: string): Array<{ path: string }>
    }
    function which(command: string): string | null
  }
}

export {}
