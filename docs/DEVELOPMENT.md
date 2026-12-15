# Development guide

Internal implementation reference. For lessons, benchmark evidence and local setup, start with the [project README](../README.md).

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
Create an HTML slide in the appropriate chapter directory using the shared shell, register its path and ID in the catalog, and add its simulation renderer/step state to the runtime (or a chapter-specific module when the catalog grows). Check the current chapter catalog before adding a lesson. Do not invent content just to fill chapters.

## Keys
Left/right or Page Up/Down: slide. Up/down or Space: animation step. Home: restart. D: theme. F: presentation mode. In presenter mode, use the outer fullscreen control to keep fullscreen while changing topics.

Visual references: https://kubernetes.io/docs/home/ and https://lucide.dev/icons/.

## Architecture application framework

- `scripts/core/layout.js` + `styles/architecture-layout.css`: shared 70/30 diagram/explanation split, drag/keyboard resizing, SVG viewBox zoom/pan/fit, explanation-only and native fullscreen architecture view. Layout state is separate from step state.
- `scripts/components/catalog.js`: 54 semantic types for Kubernetes, Longhorn, Ceph, AWS, S3, MinIO, networking and multi-cluster diagrams.
- `scripts/components/architecture.js`: fixed-position SVG renderer for nodes, nested boundaries, labeled management/data/response/failure/recovery/hash flows, packet animation, legends and official-icon lookup. `styles/components.css` defines technology palettes and traffic semantics.
- `icons/official/`: 17 source-tracked upstream SVGs and attribution. Unavailable icons use custom schematic glyphs. AWS files are from a public distribution mirror; see attribution for sources and release limitations.
- `scripts/lessons/longhorn-control-data.js`: first declarative lesson. Register via `window.StorageLessons[id]`, with `steps`, `notes` (array or function), `initial()`, `render(state, root)` and optional controls. Optional `onStep(state, step)`, `onAction(state, action, value)` and `onInput(state, key, value)` allow interactive simulations using data-lesson-action and data-lesson-input attributes. Native Reveal.js fragment indices synchronize with animation steps for registered lessons. Existing six simulations remain compatible through their original renderers.
- Layout shortcuts: +/− zoom; 0 reset while the slide has focus. Drag diagram to pan, drag the divider to resize. Fullscreen architecture keeps the step and slide controls. Presenter mode remains available separately.

The new lesson uses the Longhorn V1 ordinary replicated RWO model and logical controller grouping; it is not an exhaustive pod/process topology. See https://longhorn.io/docs/1.13.0/concepts/ and https://longhorn.io/docs/1.13.0/terminology/. No benchmark values are implied.

## Global navigation contract
Every topic uses the catalog-driven shared runtime. Keep Reveal's native slide counter disabled (`slideNumber: false`) and use `.topic-slide-number` for the custom counter. Counters are passive, and explicit Previous slide / Next slide links do not depend on animation state. Left/right and Page Up/Down navigate topics; up/down and Space advance animation steps. Reuse the shared footer and current asset cache versions on every new slide. Run the Chromium visual/navigation regression suite before publishing.

## Experiment evidence

- [Block storage: Ceph RBD versus Longhorn (fio)](../evidence/aws-block-storage/README.md) — workload folders, measured trial CSVs, reconstructed job files and private original-report links.
- [Object storage: Ceph RGW versus MinIO (Warp)](../evidence/aws-object-storage/README.md) — workload folders and measured evidence.
