import type { CommandLine } from './command-line.js'
import type { DuvaySource } from './duvay-source.js'
import type { Problem } from './problem.js'
import type { ProjectFile } from './project-file.js'

export interface ComponentEntry {
  tag: string
  folder: string
}

export interface CopiedSource {
  release: string
  commit: string
  file: string
}

export interface CopiedEntry extends ComponentEntry {
  defines: string[]
  needs: string[]
  source: CopiedSource
  checksum: string
  notes: CopyNote[]
}

export interface CopyNote {
  text: string
  checksum: string
}

export interface ProjectData {
  prefix: string
  duvay: Record<string, string>
  components: ComponentEntry[]
  copied: CopiedEntry[]
}

export interface Part {
  file: string
  tag: string
  defines: string[]
  needs: string[]
  core: string[]
}

export interface CommandContext {
  line: CommandLine
  cwd: string
  print: (text: string) => void
  duvay: DuvaySource
}

export interface CheckContext extends CommandContext {
  project: ProjectFile
}

export interface CommandType {
  usage: string
  new (context: CommandContext): { run(): number | Promise<number> }
}

export interface CheckType {
  letter: string
  title: string
  new (context: CheckContext): { run(): Problem[] }
}
