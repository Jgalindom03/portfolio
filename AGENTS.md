# AGENTS.md — portfolio-github

Portfolio estático de Javier Galindo (Astro 7 + TypeScript), desplegado en GitHub Pages en `https://jgalindom03.github.io/portfolio/` (`base: /portfolio`, `trailingSlash: always`). Inglés en `/`, español en `/es/`.

## Arquitectura

- `src/content/`: contenido validado con Zod (`src/content.config.ts`). Un YAML por proyecto en `projects/<id>.yaml` con bloques `en`/`es`; experiencia, badges, cursos y toolkit en ficheros únicos. Acceso solo vía `src/lib/content.ts` (`getProjects(lang)`, …).
- `src/i18n/ui.ts`: todo el texto de interfaz, EN y ES. El tipo `Dictionary` obliga a que ambos idiomas tengan las mismas claves. Nunca hardcodear texto visible en componentes ni scripts; las plantillas usan `format("…{n}…", { n })`.
- `src/views/HomePage.astro` compone las secciones (`src/components/sections/*`); `pages/index.astro` y `pages/es/index.astro` solo fijan el idioma.
- `src/scripts/`: comportamiento en cliente sin frameworks (filtros, recorridos, voz, lanzador de demos). Las plantillas de texto llegan por atributos `data-*`.
- Demos (`src/demos/`):
  - `core/` contiene tipos (`DemoModule`, `DemoFactory`), `ui` (helpers de HTML), `locale` (`t(en, es)`), `files` (PDF/DOCX locales con pdfjs-dist y mammoth bajo demanda), `registry` y `shell` (diálogo).
  - Cada `src/demos/<id>/index.ts` exporta por defecto un `DemoFactory`; el registro lo detecta por `import.meta.glob` y la tarjeta muestra «Try demo» si existe. `core/` y `shared/` nunca deben contener un `index.ts`.
  - El shell y el CSS de las demos (`core/styles/shell.css`, inyectado con `?inline`) solo se cargan al abrir una demo.
  - `ticket-triage/app/` es una app independiente servida en `/demos/tickets/` dentro de un iframe; su `body.html` se inyecta literal (los espacios entre etiquetas importan) y está excluido de Prettier.
- Estilos: `src/styles/global.css` importa, en orden, `fonts`, `tokens`, `base`, `layout`, `components` y un parcial por sección. Componentes nuevos: estilos `<style>` acotados del propio `.astro` y tokens `var(--color-*)`, `--font-*`, `--layout-*`. Quedan colores literales heredados en los parciales; migrarlos a tokens al tocar cada sección.

## Comandos

- `npm run dev` · `npm run build` · `npm run preview` (http://localhost:4321/portfolio/)
- `npm run verify`: formato, lint, `astro check`, Vitest, build y Playwright. Es el criterio de aceptación y lo mismo que ejecuta CI.
- `npm run test:e2e` usa `astro preview`: requiere build previo y `npx playwright install chromium`.
- Windows: si Vitest dice «failed to find the current suite», el directorio de trabajo tiene la unidad en minúscula (`c:\`). Ejecutar desde `C:\…`.

## Añadir contenido

- **Proyecto:** crear `src/content/projects/<id>.yaml` (copiar uno existente; `order` único; `artwork: generic` exige `preview` en ambos idiomas). `npm run build` falla con el campo exacto si falta algo.
- **Demo:** crear `src/demos/<id>/index.ts` + `index.test.ts`. Usar `ui`/`t()`, estado tipado (`interface State extends DemoState`) y datos ficticios locales. Si la demo necesita una figura, importarla (`?url`/`import.meta.glob`), no usar rutas absolutas.

## Reglas del proyecto

- Demos 100 % locales: ninguna petición a LLM, voz, WhatsApp o APIs. Los e2e fallan si se contacta un host distinto del sitio o `images.credly.com`.
- Privacidad: sin secretos, `.env`, PDF/DOCX/CSV, datos de clientes ni código original de los proyectos. Banco y clientes, siempre anónimos; no inventar métricas.
- Rutas siempre con `withBase()`/`localeHref()` (`src/lib/url.ts`); nada de `/` absoluto.
- Astro 7 descarta los saltos de línea entre etiquetas (semántica tipo JSX): un espacio visible entre elementos debe estar en la misma línea o como `{" "}`.
- Accesibilidad: HTML semántico, foco visible, `prefers-reduced-motion`, contraste AA. ESLint aplica reglas a11y a `.astro`.
- Cambios visuales: comprobar ambos idiomas y 375 px sin desbordamiento (`tests/e2e/layout.spec.ts`).

## Despliegue

`.github/workflows/deploy.yml`: verify en cada push/PR; en `main` publica `dist/` en Pages (Settings → Pages → Source: GitHub Actions). Autor de commits: `Jgalindom03 <jgalindom2003@gmail.com>`.
