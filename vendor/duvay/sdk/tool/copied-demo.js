import { dirname } from 'node:path';
import { ModulePath } from './module-path.js';
import { TemplateWriter } from './template-writer.js';

export class CopiedDemo {
  /**
   * @param {import('./types.js').CopiedEntry} entry
   * @param {import('./types.js').CopiedEntry[]} all
   * @param {string} source
   * @param {import('./project-file.js').ProjectFile} project
   * @returns {string}
   */
  static write(entry, all, source, project) {
    const folder = dirname(project.fileOf(entry, 'js'));
    const modules = CopiedDemo.#order(entry, all, new Set()).map((other) => ModulePath.between(folder, project.fileOf(other, 'js')));
    const scripts = [...modules, `${source}/sdk/core.js`].map((path) => `    <script type="module" src="${path}"></script>`).join('\n');
    return TemplateWriter.render('copy.demo.html.tmpl', { TAG: entry.tag, SOURCE: source, SCRIPTS: scripts });
  }

  /**
   * @param {import('./types.js').CopiedEntry} entry
   * @param {import('./types.js').CopiedEntry[]} all
   * @param {Set<string>} seen
   * @returns {import('./types.js').CopiedEntry[]}
   */
  static #order(entry, all, seen) {
    if (seen.has(entry.tag)) return [];
    seen.add(entry.tag);
    const needed = entry.needs.map((tag) => /** @type {import('./types.js').CopiedEntry} */ (all.find((other) => other.defines.includes(tag)))).flatMap((other) => CopiedDemo.#order(other, all, seen));
    return [...needed, entry];
  }
}
