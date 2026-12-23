import { Checksum } from '../checksum.js';
import { ComponentFiles } from '../component-files.js';
import { DuvayPin } from '../duvay-pin.js';
import { Problem } from '../problem.js';

export class CopiesCheck {
  /** @type {string} */
  static letter = 'f';
  /** @type {string} */
  static title = 'copied components: source known, changes noted';

  /** @type {import('../types.js').CheckContext} */
  context;

  /** @param {import('../types.js').CheckContext} context */
  constructor(context) {
    this.context = context;
  }

  /** @returns {Problem[]} */
  run() {
    const { project } = this.context;
    return project.copied.flatMap((entry) => [...CopiesCheck.#source(entry), ...CopiesCheck.changes(project, entry)]);
  }

  /**
   * @param {import('../types.js').CopiedEntry} entry
   * @returns {Problem[]}
   */
  static #source(entry) {
    const known = DuvayPin.commitPattern.test(String(entry.source?.commit));
    return Problem.when(!known, `The source commit of ${entry.tag} is unknown.`, entry.folder);
  }

  /**
   * @param {import('../project-file.js').ProjectFile} project
   * @param {import('../types.js').CopiedEntry} entry
   * @returns {Problem[]}
   */
  static changes(project, entry) {
    const current = Checksum.ofFiles(ComponentFiles.tracked(project, entry));
    const known = [entry.checksum, CopiesCheck.#lastNoted(entry)];
    return Problem.when(!known.includes(current), `${entry.tag} changed since it was copied or noted. Run: duvay-sdk note ${entry.tag} "why"`, entry.folder);
  }

  /**
   * @param {import('../types.js').CopiedEntry} entry
   * @returns {string | undefined}
   */
  static #lastNoted(entry) {
    return (entry.notes || []).filter((note) => note.text).at(-1)?.checksum;
  }
}
