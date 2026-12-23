import { DuvayPin } from './duvay-pin.js';
import { GitCheckout } from './git-checkout.js';
import { ProjectOpener } from './project-opener.js';
import { UsageError } from './usage-error.js';

export class PinCommand {
  /** @type {string} */
  static usage = 'pin [--commit <sha>]';

  /** @type {import('./types.js').CommandContext} */
  context;

  /** @param {import('./types.js').CommandContext} context */
  constructor(context) {
    this.context = context;
  }

  /** @returns {number} */
  run() {
    const project = ProjectOpener.existing(this.context);
    PinCommand.#requireClean(new GitCheckout(this.context.duvay.root));
    const before = project.duvay;
    project.data.duvay = DuvayPin.of(this.context.duvay, /** @type {string | undefined} */ (this.context.line.options.commit));
    project.save();
    this.context.print(`Pinned DuVay ${project.duvay.release} (${project.duvay.commit}); it was ${before?.release} (${before?.commit}).`);
    return 0;
  }

  /**
   * @param {GitCheckout} checkout
   * @returns {void}
   */
  static #requireClean(checkout) {
    const changed = checkout.exists() ? checkout.changedFiles() : [];
    if (changed.length > 0) throw new UsageError(`The DuVay checkout has changed files (${changed[0].trim()}). Restore them first: the DuVay source is read-only.`);
  }
}
