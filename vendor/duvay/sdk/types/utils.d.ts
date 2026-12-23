export declare function wBoolAttr(host: Element, name: string, fallback?: boolean): boolean
export declare function wClamp(value: number, min: number, max: number): number

export declare function wNumberAttr(host: Element, name: string): number | undefined
export declare function wNumberAttr<Fallback>(host: Element, name: string, fallback: Fallback): number | Fallback

export declare function wNumberList(value: unknown, fallback?: number[]): number[]
export declare function wNumberProperty(host: Element, name: string, value: unknown): number[] | string | null | undefined
export declare function wParseRecords(value: unknown, headers?: string[]): any[]

export declare function wPrimitiveBoolAttr(host: Element, name: string, fallback?: boolean): boolean
export declare function wPrimitiveValue(host: Element, fallback?: string): string
export declare function wPrimitiveValue<Fallback>(host: Element, fallback: Fallback): string | Fallback

export declare function wRecordValue<Value>(record: ReadonlyArray<Value> | Readonly<Record<string, Value>>, key: string, index?: number): NonNullable<Value> | string
export declare function wRecordValue(record: unknown, key: string, index?: number): any
export declare function wRows(value: unknown): string[]
export declare function wSafeImageUrl(value: unknown): string
export declare function wSafeUrl(value: unknown): string
export declare function wSetValue(host: Element, value: unknown): void

export declare function wValue(host: Element, fallback?: string): string
export declare function wValue<Fallback>(host: Element, fallback: Fallback): string | Fallback

export declare function wValueList(value: unknown): string[]
