export const meta = 3

export function celebrar() {
  return '¡Se cayó el estadio!'
}

export function registrarClic(clics) {
  clics = clics + 1
  let mensaje = ''

  if (clics === meta) {
    mensaje = celebrar()
  }

  return { clics, mensaje }
}
