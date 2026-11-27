import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v0.29.2/full/pyodide.mjs'

const motor = loadPyodide()
motor.catch(() => {})

self.onmessage = async ({ data: codigo }) => {
  let salida = ''
  const escribir = (linea) => {
    // shortcut: limita la salida a 8 000 caracteres, amplíala si la clase requiere resultados largos.
    if (salida.length < 8000) salida += linea.slice(0, 8000 - salida.length) + '\n'
  }

  try {
    const python = await motor
    self.postMessage({ listo: true })
    python.setStdout({ batched: escribir })
    python.setStderr({ batched: escribir })
    const variables = python.toPy({})
    try {
      const resultado = await python.runPythonAsync(codigo, { globals: variables })
      if (resultado !== undefined) {
        try {
          escribir(String(resultado))
        } finally {
          if (resultado instanceof python.ffi.PyProxy) resultado.destroy()
        }
      }
    } finally {
      variables.destroy()
    }
  } catch (error) {
    escribir(error.message)
  }
  self.postMessage({ salida })
}
