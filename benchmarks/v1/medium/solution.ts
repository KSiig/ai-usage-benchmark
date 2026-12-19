export class Queue {
  constructor(limit: number, sleep?: (ms: number) => Promise<void>) {}
  add<T>(id: string, work: () => T | Promise<T>, priority = 0, retries = 0): Promise<T> {
    throw new Error('TODO')
  }
  cancel(id: string): boolean { return false }
}
