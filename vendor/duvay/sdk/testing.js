import { expect, test as base } from '@playwright/test';
import { AccessibilityScan } from './testing/accessibility-scan.js';
import { TestPage } from './testing/test-page.js';
import { TestServer } from './testing/test-server.js';
import { ProjectFile } from './tool/project-file.js';

/** @typedef {Element & { __wRecordedEvents: import('./testing.d.ts').RecordedEvent[] }} RecordingElement */

export { expect };
export const axeSource = AccessibilityScan.source();

export const test = base.extend(/** @type {Parameters<typeof base.extend>[0]} */ (/** @type {unknown} */ (/** @type {import('@playwright/test').Fixtures<import('./testing.d.ts').ComponentFixtures, import('./testing.d.ts').ComponentWorkerFixtures, Omit<import('@playwright/test').PlaywrightTestArgs, 'mount'>, import('@playwright/test').PlaywrightWorkerArgs>} */ ({
  duvayOs: ['', { option: true }],

  project: [async ({}, use) => {
    await use(ProjectFile.locate());
  }, { scope: 'worker' }],

  componentServer: [async ({ project }, use) => {
    const server = new TestServer(/** @type {import('./tool/project-file.js').ProjectFile} */ (/** @type {unknown} */ (project)));
    await server.listen();
    await use(server);
    await server.close();
  }, { scope: 'worker' }],

  mount: async ({ page, componentServer, project, duvayOs }, use) => {
    /** @type {string[]} */
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(componentServer.url(TestPage.path));
    await waitForComponents(page, expectedTags(project), errors);
    await page.evaluate((os) => os && document.documentElement.setAttribute('w-os', os), duvayOs);

    await use(async (html) => {
      await page.locator('#root').evaluate((root, next) => {
        root.innerHTML = next;
      }, html);
      await page.waitForTimeout(0);
      return page.locator('#root');
    });
  },

  setTheme: async ({ page }, use) => {
    await use((theme) => page.evaluate((value) => document.documentElement.setAttribute('w-theme', value), theme));
  },

  accessibilityErrors: async ({ page }, use) => {
    await use((options) => /** @type {Promise<import('./testing.d.ts').AccessibilityError[]>} */ (/** @type {unknown} */ (AccessibilityScan.run(page, options))));
  },
}))));

/**
 * @param {import('./testing.d.ts').ProjectDetails} project
 * @returns {string[]}
 */
function expectedTags(project) {
  const own = project.components.map((entry) => entry.tag);
  const copied = project.copied.flatMap((entry) => entry.defines);
  return ['w-btn', ...own, ...copied];
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {string[]} tags
 * @param {string[]} errors
 * @returns {Promise<void>}
 */
async function waitForComponents(page, tags, errors) {
  const missing = () => page.evaluate((names) => names.filter((name) => !customElements.get(name)), tags);
  await page.waitForFunction((names) => names.every((name) => customElements.get(name)), tags, { timeout: 10000 })
    .catch(async () => {
      throw new Error(`These tags did not register: ${(await missing()).join(', ')}. Page errors: ${errors.join(' | ') || 'none'}`);
    });
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 * @param {string[]} eventNames
 * @returns {Promise<void>}
 */
export async function recordEvents(page, selector, eventNames) {
  await page.evaluate(({ selector: targetSelector, eventNames: names }) => {
    const target = /** @type {RecordingElement} */ (document.querySelector(targetSelector));
    target.__wRecordedEvents = [];
    names.forEach((name) => {
      target.addEventListener(name, (event) => {
        target.__wRecordedEvents.push({ type: event.type, detail: /** @type {CustomEvent} */ (event).detail || null });
      });
    });
  }, { selector, eventNames });
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 * @returns {Promise<import('./testing.d.ts').RecordedEvent[]>}
 */
export async function readEvents(page, selector) {
  return page.evaluate((targetSelector) => {
    return /** @type {RecordingElement} */ (document.querySelector(targetSelector)).__wRecordedEvents || [];
  }, selector);
}
