import { createServer } from 'node:http'

export function createScheduler(file: string, now: () => number) {
  return createServer((req, res) => {
    res.writeHead(501).end()
  })
}
