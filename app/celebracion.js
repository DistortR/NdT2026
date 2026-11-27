export const meta = 3

export function celebrar() {
  return '¡Se cayó el estadio!'
}

export function comprobar(aplausos) {
  if (aplausos === meta) return celebrar()
  return ''
}
