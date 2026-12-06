import { expect, it } from 'vitest'
import { en } from './en'
import { pt } from './pt'

function keyPaths(dictionary: object, prefix = ''): string[] {
  return Object.entries(dictionary)
    .flatMap(([key, value]) => {
      const path = prefix + key
      return typeof value === 'object' && value !== null
        ? [path, ...keyPaths(value, path + '.')]
        : [path]
    })
    .sort()
}

it('keeps the same translation keys at every level', () => {
  expect(keyPaths(en)).toEqual(keyPaths(pt))
})
