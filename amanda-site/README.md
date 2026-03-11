# Media Kit Studio — Sitio Estático

Presentaciones interactivas de marca para creadores de contenido. 100% estático, sin build steps.

## Stack
- **HTML + CSS + JavaScript vanilla**
- **GSAP 3.12 + ScrollTrigger** (CDN) — animaciones y scroll
- **Chart.js 4.4** (CDN) — gráficos de crecimiento
- **Google Fonts** — Cormorant Garamond + DM Sans + DM Mono
- **Vercel** — deploy estático

---

## Estructura del proyecto

```
/
├── index.html                          → Landing / menú de presentaciones
├── vercel.json                         → Rewrites para URLs limpias
│
├── shared/
│   ├── css/base.css                    → Variables, reset, layout, mockups, KPIs
│   └── js/core.js                      → Contadores, video autoplay, barra progreso, tabs
│
├── brands/
│   └── amandamarriaza/
│       ├── index.html                  → Presentación completa
│       ├── css/theme.css               → Variables de identidad visual (sobrescribe base.css)
│       ├── js/main.js                  → Lógica GSAP + Chart.js específica
│       └── assets/                     → (vacío) — agregar imágenes/videos aquí
│
└── data/
    └── amandamarriaza.json             → Métricas, colaboraciones, datos dinámicos
```

---

## Agregar una nueva presentación

1. Crear carpeta: `/brands/nueva-marca/`
2. Copiar estructura: `css/theme.css`, `js/main.js`, `index.html`
3. Crear data en `/data/nueva-marca.json`
4. Agregar card en `/index.html`
5. Agregar rewrite en `vercel.json`:
   ```json
   { "source": "/brands/nueva-marca", "destination": "/brands/nueva-marca/index.html" }
   ```

---

## Deploy en Vercel

### Opción 1: Vercel CLI
```bash
npm i -g vercel
cd amanda-site
vercel
```

### Opción 2: GitHub + Vercel
1. Push del proyecto a GitHub
2. Ir a vercel.com → "New Project"
3. Importar el repositorio
4. Framework: **Other** (sitio estático)
5. Build Command: *(vacío)*
6. Output Directory: `.` (raíz del proyecto)
7. Deploy ✓

### Opción 3: Drag & Drop
Comprimir la carpeta del proyecto y arrastrar a vercel.com/new

---

## Personalizar identidad visual

Solo editar las variables CSS en `/brands/tu-marca/css/theme.css`:

```css
:root {
  --accent:        #c9a96e;   /* Color principal */
  --accent-light:  #e8d0a8;   /* Versión clara */
  --bg-primary:    #090807;   /* Fondo oscuro */
  --font-display:  'Cormorant Garamond', serif; /* Tipografía display */
}
```

---

## Secciones de la presentación

1. **Hero** — título grande con foto de fondo, stats rápidos
2. **About** — perfil, retrato, mini cards de hitos
3. **Content Pillars** — sección pinneada con 3 tabs scrolleables
4. **Featured Content** — grid de reels + triple phone display
5. **Metrics** — KPI counters animados + demografía con barras
6. **Growth Chart** — Chart.js inicializado al scroll
7. **Collaborations** — grid de marcas con cards
8. **Rates** — tabla de tarifas
9. **Closing/Contact** — CTA con firma animada

---

## Variables disponibles en base.css

| Variable | Uso |
|----------|-----|
| `--accent` | Color de marca principal |
| `--font-display` | Tipografía para headings grandes |
| `--font-body` | Tipografía para texto corrido |
| `--bg-primary` | Color de fondo principal |
| `--border` | Color de bordes de cards |
| `--section-pad` | Padding vertical de secciones |
