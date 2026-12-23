export declare class ReleaseVersion {
  static parse(text: string): ReleaseVersion
  static isValid(text: string): boolean
  static fromDate(year: number, month: number, day: number, sequence?: number): ReleaseVersion
  static compare(left: ReleaseVersion, right: ReleaseVersion): number
  date(): [number, number, number]
  fourPart(): string
  threePart(): string
  toString(): string
  static main(argv: string[]): number
}
