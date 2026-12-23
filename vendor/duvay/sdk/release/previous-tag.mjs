import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ReleaseVersion } from './release-version.mjs';

export class PreviousTag {
  /** @type {string} */
  static PREFIX = 'v';

  /**
   * @param {string} version
   * @param {string[]} tags
   * @returns {string}
   */
  static of(version, tags) {
    const release = ReleaseVersion.parse(version);
    const older = PreviousTag.#dated(tags).filter((entry) => ReleaseVersion.compare(entry.version, release) < 0);
    return PreviousTag.#newest(older);
  }

  /** @param {string[]} argv */
  static main([version]) {
    const tags = readFileSync(0, 'utf8').split('\n');
    process.stdout.write(`${PreviousTag.of(version, tags)}\n`);
  }

  /**
   * @param {string[]} tags
   * @returns {{tag: string, version: ReleaseVersion}[]}
   */
  static #dated(tags) {
    const names = tags.map((tag) => tag.trim()).filter((tag) => tag.startsWith(PreviousTag.PREFIX));
    const real = names.filter((tag) => ReleaseVersion.isValid(tag.slice(PreviousTag.PREFIX.length)));
    return real.map((tag) => ({ tag, version: ReleaseVersion.parse(tag.slice(PreviousTag.PREFIX.length)) }));
  }

  /**
   * @param {{tag: string, version: ReleaseVersion}[]} entries
   * @returns {string}
   */
  static #newest(entries) {
    const sorted = entries.toSorted((left, right) => ReleaseVersion.compare(right.version, left.version));
    return sorted[0]?.tag ?? '';
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  PreviousTag.main(process.argv.slice(2));
}
