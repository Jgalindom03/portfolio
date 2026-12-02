# DESIGN.md — sistema visual del portfolio

## Dirección

Portfolio editorial de ingeniería: trayectoria y evidencias con el mismo peso, lectura vertical, mucho aire y un acento violeta con verde señal como guiño de «sistema en marcha». Las demos se presentan como aplicaciones de trabajo reales en miniatura, siempre identificadas como simulaciones locales.

## Tokens (`src/styles/tokens.css`)

| Token                                            | Valor                                   | Uso                                      |
| ------------------------------------------------ | --------------------------------------- | ---------------------------------------- |
| `--color-ink` / `--color-ink-soft`               | `#191923` / `#333344`                   | Texto principal, fondos oscuros          |
| `--color-accent` / `--color-accent-strong`       | `#6a5fe8` / `#5146c5`                   | Enlaces, foco, estados activos           |
| `--color-violet` / `--color-lavender`            | `#8a7eff` / `#eeeaff`                   | Detalles y superficies suaves            |
| `--color-signal`                                 | `#d5f27a`                               | Indicadores de estado, nunca para texto  |
| `--color-paper` / `--color-paper-bright`         | `#f8f8fb` / `#fff`                      | Fondo de página y tarjetas               |
| `--color-muted` / `--color-muted-soft`           | `#69697a` / `#9695a4`                   | Texto secundario / decorativo            |
| `--color-line` / `--color-line-strong`           | `#e4e3ec` / `#414153`                   | Bordes                                   |
| `--font-sans` / `--font-mono` / `--font-display` | IBM Plex Sans / IBM Plex Mono / Georgia | Lectura / etiquetas y trazas / titulares |
| `--layout-content` / `--layout-gutter`           | `1180px` / fluido                       | Ancho de lectura y márgenes              |

`--color-muted-soft` y `--color-signal` no alcanzan contraste AA como texto sobre fondos claros: solo para elementos decorativos.

## Tipografía

- Titulares de sección: `--font-display` (serif), peso 400 e interlineado ajustado.
- Texto: IBM Plex Sans 400/500/600, servida localmente (`src/assets/fonts`) y con la regular precargada.
- Etiquetas, kickers, trazas y código: IBM Plex Mono en mayúsculas pequeñas.

## Layout y breakpoints

Móvil primero. Puntos de corte en uso: 430, 600, 760/761, 900, 980, 1000 y 1500 px. Cada sección vive en su parcial (`src/styles/sections/*.css`) y los primitivos compartidos (`.button`, `.text-link`, `.tag-list`) en `components.css`.

## Componentes clave

- **Tarjeta de proyecto:** miniatura tipo ventana (`.mini-window`, variante `generic` o ilustración propia), categoría, botón «Try demo», tecnologías y un `<details>` con reto, enfoque, resultado y recorrido.
- **Recorrido** (`.workflow-preview`), **transcripción de voz**, **vista de mensajería** y **mapa de agentes**: piezas de evidencia dentro del caso.
- **Workbench de demo** (`.wb-*`, `src/demos/core/styles/shell.css`): diálogo con navegación lateral, métricas, paneles, avisos y estado; se carga solo al abrir una demo.
- **App de tickets:** paleta propia e independiente (`src/demos/ticket-triage/app/styles.css`).

## Movimiento y accesibilidad

- Movimiento sutil; `prefers-reduced-motion` desactiva animaciones y transiciones (`base.css`).
- Foco visible global: contorno de 3 px `--color-accent` con desplazamiento de 4 px.
- Contraste AA en todo el texto; estados anunciados con `role="status"`/`aria-live`; enlace para saltar al contenido.

## Reglas para UI nueva

1. Usar tokens; nada de colores literales nuevos. Al tocar una sección, migrar sus literales heredados a tokens.
2. Estilos acotados en el propio componente `.astro`; parciales globales solo para piezas compartidas.
3. Revisar inglés y español a 375 y 1440 px, sin desbordamiento horizontal y con foco visible.
4. Ilustraciones y datos sintéticos; nunca marcas o datos de clientes.
