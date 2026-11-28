<script setup>
import codigo from './celebracion.js?raw'
import { meta, registrarClic } from './celebracion.js'

// shortcut: resalta la sintaxis del ejemplo de clase, usa un analizador si se amplía a JavaScript arbitrario.
const partesCodigo = codigo.trim().split(/(\/\/[^\n]*|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b(?:export|const|let|function|if|return)\b|\b\d+(?:\.\d+)?\b|\b\w+(?=\()|===)/g)
  .map((texto, indice) => {
    if (indice % 2 === 0) return { texto }
    if (texto.startsWith('//')) return { texto, estilo: 'comentario' }
    if (texto.startsWith("'") || texto.startsWith('"')) return { texto, estilo: 'cadena' }
    if (/^\d/.test(texto)) return { texto, estilo: 'numero' }
    if (/^(export|const|let|function|if|return)$/.test(texto)) return { texto, estilo: 'palabra' }
    if (texto === '===') return { texto, estilo: 'operador' }
    return { texto, estilo: 'funcion' }
  })

const secciones = [
  ['inicio', 'Máquina'],
  ['algoritmo', 'Algoritmo'],
  ['codigo', 'Código'],
  ['glosario', 'Glosario'],
  ['python', 'Python']
]
const qrFondoClaro = ref(false)
const urlPublica = 'https://ndt2026.netlify.app'
const pantalla = ref('inicio')
const silenciado = ref(false)
let audio

const presentacion = ref(null)
let ultimoDeslizamiento = -Infinity

function deslizarBloque(evento) {
  if (evento.ctrlKey || evento.shiftKey || !evento.deltaY || Math.abs(evento.deltaX) > Math.abs(evento.deltaY)) return
  if (evento.target.closest('textarea, pre') || matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const contenedor = presentacion.value
  if (getComputedStyle(contenedor).scrollSnapType === 'none') return
  const actual = document.getElementById(pantalla.value)
  if (!actual || actual.offsetHeight > contenedor.clientHeight + 1) return

  const destino = evento.deltaY > 0 ? actual.nextElementSibling : actual.previousElementSibling
  if (!destino || !evento.cancelable) return

  evento.preventDefault()
  const ahora = performance.now()
  // Espera a que avance el bloque aunque el trackpad siga enviando eventos.
  if (ahora - ultimoDeslizamiento < 420) return
  ultimoDeslizamiento = ahora
  const desplazamiento = destino.getBoundingClientRect().top - contenedor.getBoundingClientRect().top
  contenedor.scrollTo({ top: contenedor.scrollTop + desplazamiento, behavior: 'smooth' })
}

function actualizarPantalla() {
  const contenedor = presentacion.value
  const mitad = contenedor.getBoundingClientRect().top + contenedor.clientHeight / 2
  const visible = [...contenedor.children].find((seccion) => seccion.getBoundingClientRect().bottom > mitad)
  if (visible) pantalla.value = visible.id
}

const admitePantallaCompleta = ref(false)
const pantallaCompleta = ref(false)
const errorPantallaCompleta = ref('')

function actualizarPantallaCompleta() {
  pantallaCompleta.value = Boolean(document.fullscreenElement)
}

async function alternarPantallaCompleta() {
  errorPantallaCompleta.value = ''
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    errorPantallaCompleta.value = 'El navegador no pudo cambiar el modo de pantalla.'
  }
}

onMounted(() => {
  actualizarPantalla()
  admitePantallaCompleta.value = document.fullscreenEnabled
  actualizarPantallaCompleta()
  document.addEventListener('fullscreenchange', actualizarPantallaCompleta)
})
onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', actualizarPantallaCompleta)
  audio?.close().catch(() => {})
})

const maquina = ref({ clics: 0, mensaje: '' })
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

async function alHacerClic() {
  maquina.value = registrarClic(maquina.value.clics)
  if (silenciado.value) return

  const festejo = Boolean(maquina.value.mensaje)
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
  ['Suma un clic', '+1'],
  ['Comprueba la meta', '', 'bandera'],
  ['Celebra al llegar', '✦']
]
const glosario = [
  ['Programación', 'Escribir instrucciones para que una computadora haga algo.'],
  ['Algoritmo', 'Una serie de pasos para resolver un problema.'],
  ['Variable', 'Un nombre que usamos para guardar un valor, como el número de clics.'],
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
    <button
      v-if="admitePantallaCompleta"
      type="button"
      class="fullscreen"
      :aria-label="pantallaCompleta ? 'Salir de pantalla completa' : 'Pantalla completa'"
      :title="pantallaCompleta ? 'Salir de pantalla completa' : 'Pantalla completa'"
      @click="alternarPantallaCompleta"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path v-if="pantallaCompleta" d="M3 8h5V3m13 5h-5V3M3 16h5v5m13-5h-5v5" />
        <path v-else d="M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5" />
      </svg>
    </button>
    <p v-if="errorPantallaCompleta" class="fullscreen-error" role="alert">{{ errorPantallaCompleta }}</p>
  </header>

  <main ref="presentacion" :data-pantalla="pantalla" aria-label="Presentación" tabindex="0" @scroll.passive="actualizarPantalla" @wheel="deslizarBloque">
    <section id="inicio" class="hero" aria-labelledby="titulo">
      <div>
        <h1 id="titulo">Máquina de <em>clics</em></h1>
        <p class="pregunta">¿Qué instrucciones le darías a una computadora para que sepa cuándo celebrar?</p>
        <a class="text-link" href="#algoritmo">Ver el algoritmo ↓</a>
      </div>
      <div class="panel machine" :class="{ celebrando: maquina.mensaje }">
        <div class="machine-head"><span>CLICS</span><span>META {{ meta }}</span></div>
        <output class="count" aria-label="Clics">{{ String(maquina.clics).padStart(2, '0') }}</output>
        <progress :value="maquina.clics" :max="meta" aria-label="Progreso hacia la meta" />
        <div class="actions">
          <button class="primary" :disabled="maquina.clics >= meta" @pointerdown="anticiparAudio" @click="alHacerClic">+ Clic</button>
          <button @click="maquina = { clics: 0, mensaje: '' }">Reiniciar</button>
          <button :aria-pressed="silenciado" @click="silenciado = !silenciado">Silenciar</button>
        </div>
        <p class="result" aria-live="polite">{{ maquina.mensaje }}</p>
      </div>
      <div v-if="maquina.mensaje" class="confeti" aria-hidden="true">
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
            <div class="preview-label">CLICS <span>META {{ meta }}</span></div>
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
        <summary>Mostrar el algoritmo de la máquina</summary>
        <pre><code><span v-for="({ texto, estilo }, indice) in partesCodigo" :key="indice" :class="estilo">{{ texto }}</span></code></pre>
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

  <details class="qr-popup" :class="{ 'qr-fondo-claro': qrFondoClaro }">
    <summary aria-label="Mostrar u ocultar el código QR">
      <img :src="qrFondoClaro ? '/qr-ndt2026-contraste.png' : '/qr-ndt2026.png'" width="370" height="370" alt="">
    </summary>
    <div class="qr-link">
      <a :href="urlPublica">ndt2026.netlify.app</a>
      <button type="button" @click="qrFondoClaro = !qrFondoClaro">{{ qrFondoClaro ? 'Fondo naranja' : 'Fondo claro' }}</button>
    </div>
  </details>
</template>

<style>
:root{color-scheme:dark;--bg:#100c09;--panel:#1b130d;--line:#59402d;--ink:#fff0dc;--muted:#d1b69e;--accent:#ff9a4d;--mono:ui-monospace,"Cascadia Mono",monospace}
*{box-sizing:border-box}
::selection{background:var(--accent);color:#1a0d03}
html,body{overflow:clip}
#__nuxt{position:fixed;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr);overflow:clip}
body{margin:0;background:radial-gradient(ellipse at 76% 5%,#43200f88,transparent 48rem),linear-gradient(#d4824220 1px,transparent 1px),linear-gradient(90deg,#d4824220 1px,transparent 1px),var(--bg);background-size:auto,44px 44px,44px 44px;color:var(--ink);font:1rem/1.55 var(--mono)}
a{color:inherit}
.top{position:relative;z-index:4;display:flex;align-items:center;justify-content:space-between;gap:.65rem 2rem;flex-wrap:wrap;padding:.9rem clamp(1rem,4vw,4rem);border-bottom:1px solid var(--line);background:#100c09f5}
.top nav{margin-inline-start:auto}
.fullscreen{display:grid;place-items:center;padding:.35rem;color:var(--accent)}
.fullscreen-error{position:absolute;right:1rem;top:100%;margin:0;padding:.5rem .75rem;background:var(--panel);border:1px solid var(--line)}
@media(max-width:760px){.top nav{order:1;width:100%;margin-inline-start:0}}
.brand{font-weight:900;text-decoration:none}.brand span,.text-link,dt{color:var(--accent)}
nav,.actions{display:flex;gap:.65rem;flex-wrap:wrap}
nav a{padding:.15rem .45rem;color:var(--muted);text-decoration:none}
nav a:hover,nav a[aria-current="page"]{color:var(--accent)}
nav a[aria-current="page"]{box-shadow:inset 0 -2px var(--accent)}
button[aria-pressed="true"]{border-color:var(--accent);color:var(--accent)}
main{overflow-y:auto;overscroll-behavior-y:contain;overflow-anchor:none;scroll-behavior:smooth;scroll-snap-type:y mandatory}
.qr-popup{position:fixed;z-index:5;bottom:max(.85rem,env(safe-area-inset-bottom));left:max(.85rem,env(safe-area-inset-left))}
.qr-popup summary{
  display:grid;
  place-items:center;
  list-style:none;
  width:3rem;
  aspect-ratio:1;
  padding:.35rem;
  border:1px solid var(--accent);
  border-radius:.55rem;
  background:#1b130d;
  box-shadow:0 .55rem 1.5rem #0009;
  transform-origin:bottom left;
  transition:width .58s cubic-bezier(.22,1,.36,1),background-color .42s,border-radius .42s
}
.qr-popup summary::-webkit-details-marker{display:none}
.qr-popup img{display:block;width:100%;height:auto;filter:sepia(1) saturate(5);mix-blend-mode:screen;transition:filter .45s ease}
.qr-popup[open] summary{
  width:min(21rem,calc(100vw - 2rem),calc(100dvh - 5rem));
  background:#8b350c;
  border-radius:.8rem;
  animation:qr-genio .58s ease-out both
}
.qr-popup.qr-fondo-claro[open] summary{background:#fff0d9}
.qr-popup[open] img{filter:none;mix-blend-mode:normal}
.qr-link{position:absolute;left:0;bottom:calc(100% + .45rem);padding:.35rem .65rem;background:var(--panel);color:var(--accent);display:flex;flex-wrap:wrap;align-items:center;gap:.4rem;font-size:.8rem;animation:qr-enlace .38s .18s both}
.qr-link button{padding:.2rem .4rem}
@keyframes qr-genio{
  0%{transform:scaleY(.65)}
  38%{transform:skewY(-9deg) scaleY(.86)}
  72%{transform:skewY(2deg)}
  100%{transform:none}
}
@keyframes qr-enlace{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){
  .qr-popup summary,.qr-popup img{transition:none}
  .qr-popup[open] summary,.qr-link{animation:none}
}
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
.reveal pre{width:fit-content;max-width:100%;margin:0 auto;padding-top:1rem;text-align:left;font-variant-ligatures:none;font-size:clamp(1rem,min(2.35vw,3.15dvh),30px);line-height:1.38}
.reveal code .palabra{color:#ff9a73;font-weight:800}
.reveal code .funcion{color:#ffd184;font-style:italic;font-weight:700}
.reveal code .cadena{color:#b7e3ad;font-style:italic}
.reveal code .numero,.reveal code .operador{color:#ffc0e4;font-weight:700}
.reveal code .comentario{color:var(--muted);font-style:italic}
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
@media(hover:none) and (pointer:coarse){
  main{scroll-behavior:auto;scroll-snap-type:none}
  main > section{min-height:auto;scroll-snap-align:none}
  main > section:last-child{padding-bottom:5rem}
}
@media(max-width:400px){.glossary{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){main{scroll-behavior:auto}.reveal::details-content{transition:none}.celebrando{animation:none}.confeti{display:none}.activa .preview-digits,.activa .preview-meter span,.activa .preview-burst{animation:none}}
</style>
