# César Juárez · Portafolio

Sitio personal estático: HTML, CSS y JavaScript sin dependencias ni paso de build.

## Verlo en local

Abre `index.html` en el navegador, o sírvelo para probarlo igual que en producción:

```bash
python3 -m http.server 4321
# http://localhost:4321
```

## Estructura

- `index.html`: contenido y metadatos (Open Graph, JSON-LD).
- `assets/css/styles.css`: tokens de diseño y estilos.
- `assets/js/main.js`: menú móvil, sección activa, animaciones de entrada y el fondo animado en `<canvas>`. Es un script clásico con `defer` para que funcione también abriendo el archivo desde el disco.
- `assets/img/`: foto y capturas de los proyectos.

## Caché

GitHub Pages guarda el CSS y el JS 10 minutos en el navegador. Si cambias `styles.css` o `main.js`, sube el `?v=` de sus enlaces en `index.html` (por ejemplo, al hash corto del último commit); si no, quien ya visitó la página verá el HTML nuevo con los estilos viejos.

## Publicar en GitHub Pages

1. Sube el repositorio a GitHub.
2. En **Settings › Pages**, elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
3. El sitio queda en `https://<usuario>.github.io/<repositorio>/`. Todas las rutas son relativas, así que funciona dentro de esa subcarpeta.

Las URLs absolutas (`canonical`, `og:url`, `og:image` y el JSON-LD) apuntan a `https://cljuarez97.github.io/cesar-juarez/`. Si el repositorio o el dominio cambian, actualízalas en `index.html`: las redes sociales no resuelven rutas relativas.
