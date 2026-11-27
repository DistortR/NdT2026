<script setup>
const ejemplos = [
  ['Print', 'print("¡Hola, noche de talentos!")'],
  ['Cálculo', 'print(7 * 6)'],
  ['Ciclo', 'for numero in range(1, 4):\n    print(numero, "👏")']
]
const codigo = ref(ejemplos[0][1])
const salida = ref('')
const estado = ref('')
let motor
let temporizador

function detener(mensaje) {
  clearTimeout(temporizador)
  motor?.terminate()
  motor = undefined
  estado.value = ''
  salida.value = mensaje
}

function ejecutar() {
  if (estado.value || !codigo.value.trim()) return
  salida.value = ''
  estado.value = 'Preparando Python…'
  try {
    motor ??= new Worker(new URL('python-worker.mjs', document.baseURI), { type: 'module' })
    motor.onerror = () => detener('No se pudo cargar Python. Revisa la conexión y vuelve a ejecutar.')
    motor.onmessage = ({ data }) => {
      clearTimeout(temporizador)
      if (data.listo) {
        estado.value = 'Ejecutando…'
        temporizador = setTimeout(() => detener('Se detuvo el programa tras 5 segundos.'), 5000)
        return
      }
      salida.value = data.salida || 'El programa terminó sin mostrar texto.'
      estado.value = ''
    }
    temporizador = setTimeout(() => detener('Python tardó demasiado en cargar. Vuelve a intentarlo.'), 30000)
    motor.postMessage(codigo.value)
  } catch {
    detener('No se pudo iniciar Python en este navegador.')
  }
}

onBeforeUnmount(() => detener(''))
</script>

<template>
  <section id="python">
    <h2>Prueba Python</h2>
    <div class="panel">
      <div class="actions examples" aria-label="Ejemplos de Python" role="group">
        <button v-for="[nombre, ejemplo] in ejemplos" :key="nombre" @click="codigo = ejemplo">{{ nombre }}</button>
      </div>
      <div class="console">
        <div>
          <label for="python-code">Código Python</label>
          <textarea id="python-code" v-model="codigo" spellcheck="false" autocapitalize="off" autocomplete="off" rows="7" @keydown.ctrl.enter.prevent="ejecutar" />
        </div>
        <div>
          <span>Salida</span>
          <pre aria-live="polite">{{ estado || salida || 'Ejecuta el código para ver el resultado.' }}</pre>
        </div>
      </div>
      <div class="actions">
        <button class="primary" :disabled="!!estado || !codigo.trim()" @click="ejecutar">▶ Ejecutar</button>
        <button v-if="estado" @click="detener('Ejecución detenida.')">Detener</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.examples{margin-bottom:1rem}
.console{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem}
.console > div{min-width:0}
textarea,pre{display:block;width:100%;min-height:12rem;margin:.4rem 0 0;padding:.8rem;background:#100c09;color:var(--ink);border:1px solid var(--line);font:inherit}
textarea{resize:vertical;tab-size:4}
pre{max-height:18rem;overflow:auto;color:var(--accent)}
@media(max-width:650px){.console{grid-template-columns:1fr}}
</style>
