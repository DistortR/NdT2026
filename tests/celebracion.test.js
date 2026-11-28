import { expect, test } from 'bun:test'
import { meta, celebrar, registrarClic } from '../app/celebracion.js'

test('suma un clic y celebra exactamente al alcanzar la meta', () => {
  let resultado = { clics: 0, mensaje: '' }
  for (let esperado = 1; esperado <= meta + 1; esperado++) {
    resultado = registrarClic(resultado.clics)
    expect(resultado).toEqual({
      clics: esperado,
      mensaje: esperado === meta ? celebrar() : ''
    })
  }
})
