import { pathToFileURL } from 'node:url';
import { ReleaseVersion } from './release-version.mjs';

export class ReleaseName {
  /** @type {RegExp} */
  static OLD_FORM = /^[0-9]{2}\.[0-9]{2}\.[0-9]{2}(-[1-9][0-9]*)?$/;
  /** @type {RegExp} */
  static PACKAGE_FORM = /^[0-9]{2}\.[1-9][0-9]?\.[1-9][0-9]{2}(-[1-9][0-9]*)?$/;
  /** @type {ReleaseVersion} */
  static BEFORE_EVERY_RELEASE = ReleaseVersion.fromDate(2000, 1, 1);
  /** @type {string} */
  static HELP = 'usage: release-name.mjs of|new <package version> | advances <latest release> <incoming release>';

  /**
   * @param {string} version
   * @returns {string}
   */
  static of(version) {
    return ReleaseName.#named(version);
  }

  /**
   * @param {string} version
   * @returns {string}
   */
  static ofNew(version) {
    ReleaseName.#requirePackageForm(version);
    return ReleaseVersion.parse(version).fourPart();
  }

  /**
   * @param {string} latest
   * @param {string} incoming
   * @returns {boolean}
   */
  static advances(latest, incoming) {
    return ReleaseVersion.compare(ReleaseName.#dated(incoming), ReleaseName.#dated(latest)) >= 0;
  }

  /** @param {string[]} argv */
  static main(argv) {
    process.stdout.write(`${ReleaseName.#command(argv)}\n`);
  }

  /**
   * @param {string} version
   * @returns {string}
   */
  static #named(version) {
    if (ReleaseName.OLD_FORM.test(version)) {
      return version;
    }
    return ReleaseVersion.parse(version).fourPart();
  }

  /**
   * @param {string} name
   * @returns {ReleaseVersion}
   */
  static #dated(name) {
    if (ReleaseVersion.isValid(name)) {
      return ReleaseVersion.parse(name);
    }
    return ReleaseName.BEFORE_EVERY_RELEASE;
  }

  /**
   * @param {string[]} argv
   * @returns {string}
   */
  static #command([name, first, second]) {
    const commands = new Map([
      ['of', () => ReleaseName.of(first)],
      ['new', () => ReleaseName.ofNew(first)],
      ['advances', () => String(ReleaseName.advances(first, second))],
    ]);
    return (commands.get(name) ?? ReleaseName.#refuseCommand)();
  }

  /** @returns {never} */
  static #refuseCommand() {
    throw new Error(ReleaseName.HELP);
  }

  /** @param {string} version */
  static #requirePackageForm(version) {
    if (!ReleaseName.PACKAGE_FORM.test(version)) {
      throw new Error(`release version \`${version}\` is not valid for a new release: package.json takes YY.MM.WWDD, with an optional -N`);
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  ReleaseName.main(process.argv.slice(2));
}
