export const meta = 3

export function celebrar() {
  return '¡Se cayó el estadio!'
}

export function comprobar(clics) {
  if (clics === meta) return celebrar()
  return ''
}
