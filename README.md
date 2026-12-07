# Kubernetes Storage — interactive engineering presentation

Kubernetes-inspired, independent learning presentation. Not an official Kubernetes or CNCF website.

- `slides/<chapter>/`: individual HTML slides; original root URLs remain compatible.
- `styles/tokens.css`: shared color, typography and accessibility tokens.
- `styles/layout.css`: documentation shell, breadcrumbs and chapter navigation.
- `styles/slides.css`: 16:9 Reveal.js layout, diagram styles and simulation controls.
- `scripts/chapters.js`: single catalog of chapters and slide URLs. Register every new slide here.
- `scripts/presentation.js`: existing Longhorn simulations and shared slide runtime.
- `scripts/presenter.js` + `present.html`: dedicated presenter mode with a persistent fullscreen container.
- `icons/`: local Lucide SVG subset and license notice.
- `assets/`: project mark and legacy assets retained for compatibility.

## Design conventions
Use Kubernetes blue (#326CE5), flat neutral surfaces, compact Lucide controls, fixed-position SVG components, clearly distinguished request/response/failure colors, and local step navigation independent from slide navigation. Maintain accessible labels, keyboard support, reduced-motion handling, and light/dark palettes. Use illustrative numbers unless backed by verified lab results.

## Add a topic
Create an HTML slide in the appropriate chapter directory using the shared shell, register its path and ID in the catalog, and add its simulation renderer/step state to the runtime (or a chapter-specific module when the catalog grows). Kubernetes, Ceph and MinIO currently have no published slides. Do not invent content just to fill chapters.

## Keys
Left/right or Page Up/Down: slide. Up/down or Space: animation step. Home: restart. D: theme. F: presentation mode. In presenter mode, use the outer fullscreen control to keep fullscreen while changing topics.

Visual references: https://kubernetes.io/docs/home/ and https://lucide.dev/icons/.
