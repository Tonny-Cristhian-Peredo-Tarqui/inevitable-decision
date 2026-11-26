# Inevitable Decision

Minijuego web para la materia de Inglés (tema: **comparatives & superlatives**).
Es un sitio **estático** (solo HTML + CSS + JS), sin instalar nada.

## Cómo funciona

- Pantalla inicial: tarjeta de **gatos** y tarjeta de **perros** con el mensaje
  *"We know what you will choose, you can't fool us"*.
- **Perros:** cada vez que el cursor se acerca o intenta hacer clic, la tarjeta escapa a
  un lugar aleatorio, se **encoge** y aparece un mensaje irónico.
- **Gatos:** la tarjeta **crece** en cada intento (desde el 5.º intento ocupa casi toda la pantalla).
  Al hacer clic suena un **maullido + ronroneo** y aparece
  *"We knew you would make the smartest decision"*.
- Los comparativos (azul) y superlativos (dorado) están resaltados en los mensajes, y la
  pantalla final incluye una tabla **Grammar Spotlight**.

## Dispositivos

Diseño adaptable (responsive): celulares en vertical y horizontal, tablets, laptops y
pantallas grandes o proyectores. No usa emojis; los iconos y el confeti son formas dibujadas con CSS.

## Estructura

```text
inevitable-decision/
├── index.html
├── render.yaml              # opcional (Render Blueprint)
├── css/styles.css
├── js/
│   ├── main.js              # lógica del juego
│   ├── mediaData.js         # <-- AQUÍ cambias fotos y mensajes
│   └── audio.js             # audio real o sintetizado
└── assets/
    ├── audio/               # meow.mp3 y purr.mp3 (opcionales)
    └── images/
        ├── cats/            # cat-1.jpg ... cat-6.jpg
        └── dogs/            # dog-1.jpg ... dog-6.jpg
```

## Tus propias imágenes

1. Guarda tus fotos con estos nombres (o cambia los nombres en `js/mediaData.js`):
   - `assets/images/cats/cat-1.jpg` … `cat-6.jpg`
   - `assets/images/dogs/dog-1.jpg` … `dog-6.jpg`
2. No necesitas tener las 6: el juego usa solo las que existan (mínimo 1 por equipo).
3. Si no hay ninguna foto local, usa fotos de respaldo en línea; si tampoco cargan,
   muestra un recuadro con el texto CAT / DOG (nunca una imagen rota).
4. Consejo: usa fotos de ~800 px de ancho y menos de 300 KB cada una.
   Si tu archivo es `.png` o `.webp`, solo cambia la extensión en `mediaData.js`.

## Audio

- Si agregas `assets/audio/meow.mp3` y/o `assets/audio/purr.mp3`, se usan automáticamente
  (el ronroneo se desvanece solo a los 8 segundos).
- Si falta alguno, el juego **sintetiza** un maullido suave y un ronroneo con la Web Audio API.
- Los navegadores solo permiten sonido después de un clic: elegir al gato es ese clic.
- Si descargas audios de internet, revisa que la licencia permita usarlos (por ejemplo, CC0).

## Probar en tu computadora

Funciona abriendo `index.html` con doble clic. Para simular el servidor real (opcional):

```bash
python -m http.server 8000
# abre http://localhost:8000
```

## Subir a GitHub

```bash
cd inevitable-decision
git init
git add .
git commit -m "Inevitable Decision: first version"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/inevitable-decision.git
git push -u origin main
```

## Publicar en Render (gratis)

1. En Render: **New + → Static Site** y conecta tu repositorio de GitHub.
2. Configura:
   - **Branch:** `main`
   - **Build Command:** *(vacío)*
   - **Publish Directory:** `.`
3. **Create Static Site**. Cada `git push` vuelve a publicar automáticamente.

(Alternativa: **New + → Blueprint** usando el archivo `render.yaml` incluido.)

## Personalizar mensajes

En `js/mediaData.js`, dentro de `TAUNTS`:
`[c]smaller[/c]` = comparativo (azul) · `[s]the best[/s]` = superlativo (dorado).

## Reglas de gramática usadas

- Adjetivos cortos: **-er / the -est** (small → smaller → the smallest). Si termina en
  consonante-vocal-consonante se duplica la última (big → bigger → the biggest).
- Terminados en **-y**: la y cambia a i (messy → messier → the messiest).
- Adjetivos largos: **more / the most** (elegant → more elegant → the most elegant).
- Irregulares: good → better → the best · bad → worse → the worst.
