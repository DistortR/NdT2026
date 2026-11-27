<script setup>
import codigo from './celebracion.js?raw'
import { meta, comprobar } from './celebracion.js'

const secciones = [
  ['inicio', 'Máquina'],
  ['algoritmo', 'Algoritmo'],
  ['codigo', 'Código'],
  ['glosario', 'Glosario'],
  ['python', 'Python']
]
const pantalla = ref('inicio')
const silenciado = ref(false)
let audio

const presentacion = ref(null)
let ultimoGesto = -Infinity

function deslizarBloque(evento) {
  if (evento.ctrlKey || evento.shiftKey || !evento.deltaY || Math.abs(evento.deltaX) > Math.abs(evento.deltaY)) return
  if (evento.target.closest('textarea, pre') || matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const contenedor = presentacion.value
  const actual = document.getElementById(pantalla.value)
  if (!actual || actual.offsetHeight > contenedor.clientHeight + 1) return

  const destino = evento.deltaY > 0 ? actual.nextElementSibling : actual.previousElementSibling
  if (!destino || !evento.cancelable) return

  evento.preventDefault()
  const ahora = performance.now()
  if (ahora - ultimoGesto < 160) {
    ultimoGesto = ahora
    return
  }
  ultimoGesto = ahora
  const desplazamiento = destino.getBoundingClientRect().top - contenedor.getBoundingClientRect().top
  contenedor.scrollTo({ top: contenedor.scrollTop + desplazamiento, behavior: 'smooth' })
}

function actualizarPantalla() {
  const contenedor = presentacion.value
  const mitad = contenedor.getBoundingClientRect().top + contenedor.clientHeight / 2
  const visible = [...contenedor.children].find((seccion) => seccion.getBoundingClientRect().bottom > mitad)
  if (visible) pantalla.value = visible.id
}

onMounted(actualizarPantalla)
onBeforeUnmount(() => audio?.close().catch(() => {}))

const aplausos = ref(0)
const mensaje = computed(() => comprobar(aplausos.value))
function prepararAudio() {
  if (silenciado.value) return
  audio ??= new AudioContext({ latencyHint: 'interactive' })
  if (audio.state !== 'running') return audio.resume()
}

async function anticiparAudio() {
  try {
    await prepararAudio()
  } catch {
    // Si el navegador bloquea esta interacción, el clic vuelve a intentarlo.
  }
}

async function aplaudir() {
  aplausos.value++
  if (silenciado.value) return

  const festejo = Boolean(mensaje.value)
  try {
    const arranque = prepararAudio()
    if (arranque) await arranque
    if (silenciado.value) return
    const inicio = audio.currentTime
    const notas = festejo ? [262, 330, 392, 523, 659, 784, 1047] : [440, 660]
    const intervalo = festejo ? .15 : .045

    notas.forEach((frecuencia, indice) => {
      const tiempo = inicio + indice * intervalo
      const duracion = festejo && indice === notas.length - 1 ? .65 : intervalo + .035
      const tono = audio.createOscillator()
      const volumen = audio.createGain()
      tono.type = 'triangle'
      tono.frequency.value = frecuencia
      volumen.gain.setValueAtTime(.0001, tiempo)
      volumen.gain.exponentialRampToValueAtTime(.15, tiempo + .004)
      volumen.gain.exponentialRampToValueAtTime(.0001, tiempo + duracion)
      tono.connect(volumen).connect(audio.destination)
      tono.start(tiempo)
      tono.stop(tiempo + duracion)
    })
  } catch {
    // La máquina sigue funcionando si el navegador bloquea el audio.
  }
}

const papelitos = Array.from({ length: 72 }, (_, i) => ({
  '--x': `${(i * 37) % 100}vw`,
  '--giro': `${i % 2 ? -720 : 720}deg`,
  '--viento': `${((i * 13) % 28) - 14}vw`,
  '--demora': `${(i % 9) * .19}s`,
  '--caida': `${2.8 + (i % 7) * .17}s`,
  '--color': ['#ff984d', '#ffe098', '#ff5285', '#6ef0e3'][i % 4]
}))

const pasos = [
  ['Recibe un clic', '', 'cursor'],
  ['Suma un aplauso', '+1'],
  ['Comprueba la meta', '', 'bandera'],
  ['Celebra al llegar', '✦']
]
const glosario = [
  ['Programación', 'Escribir instrucciones para que una computadora haga algo.'],
  ['Algoritmo', 'Una serie de pasos para resolver un problema.'],
  ['Variable', 'Un nombre que usamos para guardar un valor, como el número de aplausos.'],
  ['Condición', 'Una pregunta que el programa responde con verdadero o falso.'],
  ['Función', 'Un grupo de instrucciones que puedes ejecutar llamándolo por su nombre.'],
  ['Ciclo', 'Una forma de repetir instrucciones varias veces.']
]
</script>

<template>
  <header class="top">
    <a class="brand" href="#inicio"><span aria-hidden="true">◆</span> NOCHE DE TALENTOS</a>
    <nav aria-label="Secciones">
      <a
        v-for="[id, nombre] in secciones"
        :key="id"
        :href="`#${id}`"
        :aria-current="pantalla === id ? 'page' : undefined"
      >{{ nombre }}</a>
    </nav>
  </header>

  <main ref="presentacion" :data-pantalla="pantalla" aria-label="Presentación" tabindex="0" @scroll.passive="actualizarPantalla" @wheel="deslizarBloque">
    <section id="inicio" class="hero" aria-labelledby="titulo">
      <div>
        <h1 id="titulo">Máquina de <em>aplausos</em></h1>
        <p class="pregunta">¿Qué instrucciones le darías a una computadora para que sepa cuándo celebrar?</p>
        <a class="text-link" href="#algoritmo">Ver el algoritmo ↓</a>
      </div>
      <div class="panel machine" :class="{ celebrando: mensaje }">
        <div class="machine-head"><span>APLAUSOS</span><span>META {{ meta }}</span></div>
        <output class="count" aria-label="Aplausos">{{ String(aplausos).padStart(2, '0') }}</output>
        <progress :value="aplausos" :max="meta" aria-label="Progreso hacia la meta" />
        <div class="actions">
          <button class="primary" :disabled="aplausos >= meta" @pointerdown="anticiparAudio" @click="aplaudir">+ Aplauso</button>
          <button @click="aplausos = 0">Reiniciar</button>
          <button :aria-pressed="silenciado" @click="silenciado = !silenciado">Silenciar</button>
        </div>
        <p class="result" aria-live="polite">{{ mensaje }}</p>
      </div>
      <div v-if="mensaje" class="confeti" aria-hidden="true">
        <span v-for="(papel, indice) in papelitos" :key="indice" :style="papel" />
      </div>
    </section>

    <section id="algoritmo">
      <h2>¿Qué hace la máquina?</h2>
      <div class="algorithm-layout">
        <ol class="steps">
          <li v-for="[paso, icono, figura] in pasos" :key="paso" class="panel">
            <div class="step-content">
              <span>{{ paso }}</span>
              <span class="step-icon" :class="figura" aria-hidden="true">{{ icono }}</span>
            </div>
          </li>
        </ol>
        <div class="panel algorithm-preview" aria-hidden="true">
          <div class="preview-screen" :class="{ activa: pantalla === 'algoritmo' }">
            <div class="preview-label">APLAUSOS <span>META {{ meta }}</span></div>
            <div class="preview-counter" :style="{ '--total': meta + 1 }">
              <div class="preview-digits">
                <span v-for="numero in meta + 1" :key="numero">
                  {{ String(numero - 1).padStart(2, '0') }}
                </span>
              </div>
            </div>
            <div class="preview-meter"><span /></div>
            <div class="preview-burst">✦</div>
          </div>
        </div>
      </div>
    </section>

    <section id="codigo">
      <h2>Revela el código</h2>
      <details class="panel reveal">
        <summary>Mostrar la regla de celebración</summary>
        <pre><code>{{ codigo.trim() }}</code></pre>
      </details>
    </section>

    <section id="glosario">
      <h2>Glosario</h2>
      <dl class="glossary">
        <div v-for="[termino, definicion] in glosario" :key="termino" class="panel">
          <dt>{{ termino }}</dt>
          <dd>{{ definicion }}</dd>
        </div>
      </dl>
    </section>

    <PythonConsole />
  </main>
</template>

<style>
:root{color-scheme:dark;--bg:#100c09;--panel:#1b130d;--line:#59402d;--ink:#fff0dc;--muted:#d1b69e;--accent:#ff9a4d;--mono:ui-monospace,"Cascadia Mono",monospace}
*{box-sizing:border-box}
html,body{overflow:clip}
#__nuxt{position:fixed;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr);overflow:clip}
body{margin:0;background:radial-gradient(ellipse at 76% 5%,#43200f88,transparent 48rem),linear-gradient(#d4824220 1px,transparent 1px),linear-gradient(90deg,#d4824220 1px,transparent 1px),var(--bg);background-size:auto,44px 44px,44px 44px;color:var(--ink);font:1rem/1.55 var(--mono)}
a{color:inherit}
.top{position:relative;z-index:4;display:flex;align-items:center;justify-content:space-between;gap:.65rem 2rem;flex-wrap:wrap;padding:.9rem clamp(1rem,4vw,4rem);border-bottom:1px solid var(--line);background:#100c09f5}
.brand{font-weight:900;text-decoration:none}.brand span,.text-link,dt{color:var(--accent)}
nav,.actions{display:flex;gap:.65rem;flex-wrap:wrap}
nav a{padding:.15rem .45rem;color:var(--muted);text-decoration:none}
nav a:hover,nav a[aria-current="page"]{color:var(--accent)}
nav a[aria-current="page"]{box-shadow:inset 0 -2px var(--accent)}
button[aria-pressed="true"]{border-color:var(--accent);color:var(--accent)}
main{overflow-y:auto;overscroll-behavior-y:contain;overflow-anchor:none;scroll-behavior:smooth;scroll-snap-type:y mandatory}
main:focus-visible{outline-offset:-3px}
@media(prefers-reduced-motion:no-preference){
  main > section > :not(.confeti){transition:opacity .48s ease-out,translate .55s ease-out}
  main:not([data-pantalla="inicio"]) > #inicio > :not(.confeti),
  main:not([data-pantalla="algoritmo"]) > #algoritmo > *,
  main:not([data-pantalla="codigo"]) > #codigo > *,
  main:not([data-pantalla="glosario"]) > #glosario > *,
  main:not([data-pantalla="python"]) > #python > *{opacity:.82;translate:0 .65rem}
}
main > section{width:min(1120px,calc(100% - 2rem));min-height:100%;margin-inline:auto;padding:clamp(2rem,5vh,4rem) 0;display:flex;flex-direction:column;justify-content:center;scroll-snap-align:start;scroll-snap-stop:always}

main > .hero{display:grid;align-content:center;grid-template-columns:1.25fr 1fr;gap:clamp(1.5rem,5vw,5rem);align-items:center}
h1,h2{font-family:system-ui,sans-serif;line-height:.98;letter-spacing:-.05em;text-transform:uppercase;margin:0 0 1.3rem;font-weight:950}
h1{font-size:clamp(2.9rem,8vw,7.5rem)}
h1 em{font-style:normal;color:var(--accent);display:block}
h2{font-size:clamp(1.65rem,4vw,3rem)}
.pregunta{max-width:37ch;color:var(--muted);font-size:clamp(1rem,2vw,1.3rem);margin-bottom:1.4rem}
.panel{background:linear-gradient(145deg,#23170e,var(--panel));border:1px solid var(--line);border-top-color:#9d6440;padding:clamp(1rem,2.5vw,1.65rem)}
.machine{box-shadow:0 1rem 4rem #0008;border-top:3px solid var(--accent)}
.machine-head{display:flex;justify-content:space-between;gap:.5rem;color:var(--muted);letter-spacing:.08em;font-size:.9rem}
.count{display:block;color:var(--accent);font-size:clamp(5rem,12vw,9rem);font-weight:900;line-height:1.15;text-shadow:0 0 25px #ff9a4d48}
progress{width:100%;height:.55rem;accent-color:var(--accent);margin-bottom:1rem}
button{font:inherit;font-weight:bold;color:var(--ink);background:#261b13;border:1px solid #846346;padding:.55rem .8rem;cursor:pointer}
button:hover:not(:disabled){border-color:var(--accent)}
button:disabled{opacity:.65;cursor:default}
.primary{color:#1a0d03;background:var(--accent);border-color:var(--accent)}
:focus-visible{outline:2px solid #ffe1ac;outline-offset:3px}
.result{color:var(--accent);font-weight:900;min-height:1.55em;margin:.65rem 0 0}
.celebrando{animation:celebrar 4.8s ease-out;border-color:var(--accent)}
@keyframes celebrar{
  8%,25%{box-shadow:0 0 70px #ff9a4db0;transform:scale(1.035) rotate(-1deg)}
  16%,37%{box-shadow:0 0 45px #ff528580;transform:scale(1.02) rotate(1deg)}
  60%{box-shadow:0 0 55px #ff9a4d70}
}
.confeti{position:fixed;inset:0;z-index:3;pointer-events:none;overflow:hidden}
.confeti span{position:absolute;top:-1rem;left:var(--x);width:.55rem;height:.9rem;background:var(--color);opacity:0;animation:lluvia var(--caida) var(--demora) ease-in both}
@keyframes lluvia{
  8%,80%{opacity:1}
  to{transform:translate(var(--viento),105vh) rotate(var(--giro));opacity:0}
}
.algorithm-layout{display:grid;grid-template-columns:1fr 1fr;gap:clamp(1rem,3vw,2.5rem)}
.steps,.glossary{display:grid;gap:.75rem;margin:0}
.steps{list-style-position:inside;padding:0}
.steps li{padding:clamp(.75rem,2vh,1.35rem) clamp(.85rem,2vw,1.65rem);font-size:clamp(1.1rem,2.4vw,1.7rem);font-weight:800}
.steps li::marker{color:var(--accent)}
.step-content{display:inline-flex;width:calc(100% - 2.1em);align-items:center;justify-content:space-between;gap:.6rem;vertical-align:middle}
.step-icon{display:grid;place-items:center;flex:0 0 auto;width:clamp(2.3rem,3.2vw,3rem);aspect-ratio:1;border:1px solid #8d5435;border-radius:2px;background:repeating-linear-gradient(0deg,#0003 0 1px,transparent 1px 4px),#321b11;color:#ffb366;font-size:clamp(1.25rem,2.5vw,2rem);line-height:1;text-shadow:-1px 0 #ff527b,1px 0 #ffcf8990;box-shadow:inset 0 0 .65rem #ff945528}
.step-icon.cursor::before,.step-icon.bandera::before{content:"";width:55%;aspect-ratio:1;background:currentColor}
.step-icon.cursor::before{clip-path:polygon(17% 3%,87% 58%,57% 61%,73% 93%,55% 100%,40% 69%,17% 87%)}
.step-icon.bandera::before{clip-path:polygon(11% 3%,24% 3%,24% 12%,88% 12%,74% 34%,88% 56%,24% 56%,24% 97%,11% 97%)}
.algorithm-preview{display:grid;align-items:center;min-height:13rem;overflow:hidden;background:radial-gradient(ellipse at center,#ff9a4d18,transparent 72%),var(--panel)}
.preview-screen{position:relative;padding:clamp(.5rem,2vw,1.5rem)}
.preview-label{display:flex;justify-content:space-between;gap:.5rem;color:var(--muted)}
.preview-counter{text-align:center;height:1.25em;overflow:hidden;color:var(--accent);font-size:clamp(5rem,12vw,10rem);font-weight:900;line-height:1.25;text-shadow:0 0 30px #ff9a4d70}
.activa .preview-digits{animation:contar 6s steps(var(--total),end) infinite}
.preview-digits span{display:block}
.preview-meter{height:.55rem;background:#432c1d;overflow:hidden}
.preview-meter span{display:block;height:100%;background:var(--accent);transform-origin:left;transform:scaleX(0)}
.activa .preview-meter span{animation:llenar 6s linear infinite}
.preview-burst{position:absolute;right:8%;top:27%;color:#ffe098;font-size:clamp(2.5rem,6vw,5rem);opacity:0}
.activa .preview-burst{animation:destello 6s ease-out infinite}
@keyframes contar{to{transform:translateY(-100%)}}
@keyframes llenar{0%{transform:scaleX(0)}80%,100%{transform:scaleX(1)}}
@keyframes destello{0%,78%,100%{opacity:0;transform:scale(.5)}86%,94%{opacity:1;transform:scale(1.2)}}
#glosario{width:min(1340px,calc(100% - 2rem))}
.glossary{grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(.75rem,1.5vw,1.25rem)}
.glossary .panel{padding:clamp(1rem,2.8vw,2.5rem);overflow-wrap:anywhere}
.glossary dt{font-size:clamp(1.25rem,2.15vw,2rem)}
.glossary dd{font-size:clamp(1rem,1.55vw,1.4rem);line-height:1.5}
@media(hover:hover) and (pointer:fine){
  .glossary .panel{transition:transform .22s ease,border-color .22s ease,box-shadow .22s ease}
  .glossary .panel:hover{transform:translateY(-.3rem);border-color:#d58b52;box-shadow:0 .65rem 1.6rem #0006,0 0 1.3rem #ff9a4d22}
}
@media(prefers-reduced-motion:reduce){
  .glossary .panel{transition:none}
  .glossary .panel:hover{transform:none}
}
dt{font-weight:800}dd{margin:.35rem 0 0;color:var(--muted)}
summary{cursor:pointer;font-weight:800}
#codigo h2,.reveal summary{text-align:center}
.reveal pre{width:fit-content;max-width:100%;margin:0 auto;padding-top:1rem;text-align:left;font-variant-ligatures:none}
@supports (interpolate-size:allow-keywords){
  .reveal{interpolate-size:allow-keywords}
  .reveal::details-content{
    block-size:0;
    overflow:clip;
    opacity:0;
    transition:block-size .38s ease,opacity .28s ease,content-visibility .38s allow-discrete
  }
  .reveal[open]::details-content{block-size:auto;opacity:1}
}
pre{white-space:pre-wrap;overflow-wrap:anywhere}
@media(max-width:760px){main > .hero{grid-template-columns:1fr}.algorithm-layout{grid-template-columns:1fr}.glossary{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:400px){.glossary{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){main{scroll-behavior:auto}.reveal::details-content{transition:none}.celebrando{animation:none}.confeti{display:none}.activa .preview-digits,.activa .preview-meter span,.activa .preview-burst{animation:none}}
</style>
