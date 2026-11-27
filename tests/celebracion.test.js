import { expect, test } from 'bun:test'
import { meta, celebrar, comprobar } from '../app/celebracion.js'

test('celebra exactamente al alcanzar la meta', () => {
  expect(comprobar(meta - 1)).toBe('')
  expect(comprobar(meta)).toBe(celebrar())
  expect(comprobar(meta + 1)).toBe('')
})
