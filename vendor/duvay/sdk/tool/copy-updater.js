import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Checksum } from './checksum.js';
import { ComponentFiles } from './component-files.js';
import { CopyTexts } from './copy-texts.js';
import { TemplateWriter } from './template-writer.js';
import { UsageError } from './usage-error.js';

export class CopyUpdater {
  /** @type {number} */
  static mergeError = 128;

  /** @type {import('./project-file.js').ProjectFile} */
  project;
  /** @type {import('./copy-tools.js').CopyTools} */
  tools;
  /** @type {CopyTexts} */
  texts;

  /**
   * @param {import('./project-file.js').ProjectFile} project
   * @param {import('./copy-tools.js').CopyTools} tools
   */
  constructor(project, tools) {
    this.project = project;
    this.tools = tools;
    this.texts = new CopyTexts(project, tools);
  }

  /**
   * @param {import('./types.js').CopiedEntry[]} entries
   * @returns {Array<{ entry: import('./types.js').CopiedEntry, part?: import('./types.js').Part }>}
   */
  plan(entries) {
    return entries.map((entry) => ({ entry, part: this.#partFor(entry) }));
  }

  /**
   * @param {{ entry: import('./types.js').CopiedEntry, part?: import('./types.js').Part }} planned
   * @returns {{ tag: string, state: string }}
   */
  apply(planned) {
    return planned.part ? this.#merge(planned.entry, planned.part) : { tag: planned.entry.tag, state: 'removed' };
  }

  /**
   * @param {import('./types.js').CopiedEntry} entry
   * @returns {import('./types.js').Part | undefined}
   */
  #partFor(entry) {
    const file = /** @type {string} */ (entry.source.file.split('/').at(-1));
    return existsSync(join(this.tools.duvay.componentsFolder, file)) ? this.#planned(entry, file) : undefined;
  }

  /**
   * @param {import('./types.js').CopiedEntry} entry
   * @param {string} file
   * @returns {import('./types.js').Part}
   */
  #planned(entry, file) {
    const part = /** @type {import('./types.js').Part} */ (this.tools.plan([entry.tag]).find((candidate) => candidate.file === file));
    this.#requireNeeds(part);
    return part;
  }

  /**
   * @param {{ tag: string, needs: string[] }} part
   * @returns {void}
   */
  #requireNeeds(part) {
    const missing = part.needs.filter((tag) => !this.project.copied.some((entry) => entry.defines.includes(tag)));
    if (missing.length > 0) throw new UsageError(`The new <${part.tag}> also needs ${missing.join(', ')}. Run "duvay-sdk copy ${missing.join(' ')}" first.`);
  }

  /**
   * @param {import('./types.js').CopiedEntry} entry
   * @param {import('./types.js').Part} part
   * @returns {{ tag: string, state: string }}
   */
  #merge(entry, part) {
    const all = this.project.copied;
    const code = this.#mergeFile(entry, 'js', this.texts.code(part.file, entry, all));
    const test = this.#mergeFile(entry, 'test.js', this.texts.test(part, entry, all).text);
    entry.source = { ...entry.source, release: this.tools.duvay.release(), commit: this.project.duvay.commit };
    entry.needs = part.needs;
    entry.defines = part.defines;
    return this.#seal(entry, code || test);
  }

  /**
   * @param {import('./types.js').CopiedEntry} entry
   * @param {boolean} conflicted
   * @returns {{ tag: string, state: string }}
   */
  #seal(entry, conflicted) {
    if (conflicted) return { tag: entry.tag, state: 'conflict' };
    entry.checksum = Checksum.ofFiles(ComponentFiles.tracked(this.project, entry));
    return { tag: entry.tag, state: 'updated' };
  }

  /**
   * @param {import('./types.js').CopiedEntry} entry
   * @param {string} extension
   * @param {string} next
   * @returns {boolean}
   */
  #mergeFile(entry, extension, next) {
    const folder = mkdtempSync(join(tmpdir(), 'duvay-merge-'));
    const incoming = join(folder, 'incoming');
    writeFileSync(incoming, next, 'utf8');
    const labels = ['-L', 'yours', '-L', 'duvay-old', '-L', 'duvay-new'];
    const yours = this.project.fileOf(entry, extension);
    const result = spawnSync('git', ['merge-file', '-p', ...labels, yours, this.texts.basePath(entry, extension), incoming], { encoding: 'utf8' });
    rmSync(folder, { recursive: true, force: true });
    CopyUpdater.#requireMerged(result, yours);
    TemplateWriter.save(yours, result.stdout);
    TemplateWriter.save(this.texts.basePath(entry, extension), next);
    return /** @type {number} */ (result.status) > 0;
  }

  /**
   * @param {{ status: number | null, stderr: string }} result
   * @param {string} file
   * @returns {void}
   */
  static #requireMerged(result, file) {
    const failed = result.status === null || result.status >= CopyUpdater.mergeError;
    if (failed) throw new Error(`git merge-file could not merge ${file}: ${result.stderr || 'git is not installed'}`);
  }
}
