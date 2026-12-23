import type {
  Locator,
  Page,
  PlaywrightTestArgs,
  PlaywrightTestOptions,
  PlaywrightWorkerArgs,
  PlaywrightWorkerOptions,
  TestType,
} from '@playwright/test'

export { expect } from '@playwright/test'

export interface AccessibilityOptions {
  ignore?: string[]
  themes?: string[]
}

export interface AccessibilityError {
  theme: string
  id: string
  impact: string | null | undefined
  help: string
  targets: string[]
}

export interface RecordedEvent {
  type: string
  detail: unknown
}

export interface ProjectDetails {
  readonly folder: string
  readonly prefix: string
  readonly components: ReadonlyArray<{ tag: string, folder: string }>
  readonly copied: ReadonlyArray<{ tag: string, folder: string, defines: string[] }>
}

export interface ComponentServer {
  url(path: string): string
}

export interface ComponentFixtures {
  duvayOs: string
  mount(html: string): Promise<Locator>
  setTheme(theme: string): Promise<void>
  accessibilityErrors(options?: AccessibilityOptions): Promise<AccessibilityError[]>
}

export interface ComponentWorkerFixtures {
  project: ProjectDetails
  componentServer: ComponentServer
}

export declare const test: TestType<
  PlaywrightTestArgs & PlaywrightTestOptions & ComponentFixtures,
  PlaywrightWorkerArgs & PlaywrightWorkerOptions & ComponentWorkerFixtures
>

export declare const axeSource: string

export declare function recordEvents(page: Page, selector: string, eventNames: string[]): Promise<void>
export declare function readEvents(page: Page, selector: string): Promise<RecordedEvent[]>
