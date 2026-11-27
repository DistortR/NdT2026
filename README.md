# Máquina de aplausos

Demo de Nuxt y Bun para la Noche de Talentos.

```sh
bun install
bun run dev
```

Abre la URL que imprime Nuxt. Para ensayar el cambio con IA, abre
`app/celebracion.js` y cambia la meta y el mensaje. La máquina y
«Revela el código» usan ese mismo archivo. Después de guardar, reinicia
el contador y comprueba en qué clic se activa la celebración.

La consola ejecuta Python con Pyodide en el navegador. La primera
ejecución descarga el motor desde jsDelivr. Para el ensayo, prueba
Print, Cálculo y Ciclo en el equipo y la red de la presentación.

## Publicación

```sh
bun test
bun run generate
```

Netlify usa la configuración de `netlify.toml` para publicar
`.output/public`. Una vez publicado, usa la URL de producción para
el QR. Proyecta la versión de desarrollo para mostrar los cambios al guardar.
