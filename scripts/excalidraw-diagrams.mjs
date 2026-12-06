// Dev-only: renders the study flows as REAL Excalidraw SVGs (official exporter)
// into src/assets/diagrams. Not part of the site bundle.
import fs from 'node:fs'
import path from 'node:path'
import { JSDOM } from 'jsdom'

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  pretendToBeVisual: true,
  url: 'https://example.com/',
})
globalThis.window = dom.window
globalThis.document = dom.window.document
// Expose the rest of jsdom's globals (Element, Node, Image, ...) the way a
// browser would, without clobbering the ones Node already owns.
for (const key of Object.getOwnPropertyNames(dom.window)) {
  if (key in globalThis) continue
  try {
    globalThis[key] = dom.window[key]
  } catch {
    // read-only getters (location, ...) stay where they are
  }
}
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0)
globalThis.cancelAnimationFrame = clearTimeout
// jsdom leaves these to the browser; Excalidraw's module scope touches them.
dom.window.matchMedia ??= (query) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  dispatchEvent: () => false,
})
globalThis.matchMedia = dom.window.matchMedia
globalThis.devicePixelRatio = 1
// Excalidraw probes a 2d context at module scope; a stub is enough for SVG export.
const stubCtx = {
  filter: 'none',
  font: '',
  measureText: (t) => ({ width: String(t).length * 6 }),
  fillText() {},
  strokeText() {},
  save() {},
  restore() {},
  scale() {},
  translate() {},
  rotate() {},
  clearRect() {},
  fillRect() {},
  drawImage() {},
  beginPath() {},
  closePath() {},
  moveTo() {},
  lineTo() {},
  arc() {},
  fill() {},
  stroke() {},
  getImageData: () => ({ data: [] }),
}
dom.window.HTMLCanvasElement.prototype.getContext = () => stubCtx
dom.window.HTMLCanvasElement.prototype.toDataURL = () => ''
globalThis.FontFace = class {
  constructor(family, source, descriptors = {}) {
    Object.assign(
      this,
      { family, source, unicodeRange: 'U+0000-00FF', style: 'normal', weight: '400', display: 'swap' },
      descriptors,
    )
  }
  load() {
    return Promise.resolve(this)
  }
}
dom.window.document.fonts ??= {
  add() {},
  delete() {},
  check: () => true,
  forEach() {},
  ready: Promise.resolve(),
}
globalThis.FontFaceSet = dom.window.FontFaceSet ?? class {}
dom.window.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = dom.window.ResizeObserver

const { exportToSvg } = await import('@excalidraw/excalidraw')

const STUDIES = [
  ['01-caching', ['Client', 'Redis', 'Postgres']],
  ['02-cdn', ['Browser', 'Edge PoP', 'Origin']],
  ['03-auth', ['Client', 'Gateway', 'Service']],
  ['04-kafka', ['Producer', 'Topic', 'Consumer group']],
  ['05-location', ['Query', 'Cell index', 'PostGIS']],
  ['06-databases', ['Query', 'B-tree', 'Table']],
  ['07-url-shortener', ['Client', 'Edge', 'Key store']],
  ['08-yelp', ['Client', 'Search', 'Ranking', 'PostGIS']],
  ['09-google-drive', ['Client', 'Metadata', 'Object storage']],
  ['10-group-chat', ['Client', 'WS gateway', 'Fan-out', 'Members']],
  ['11-youtube', ['Upload', 'Queue', 'Transcode', 'CDN']],
  ['12-instagram-feed', ['Follow graph', 'Fan-out', 'Redis feed']],
]

const NODE_W = 116
const NODE_H = 46
const GAP = 30
const PITCH = NODE_W + GAP
const Y = 24

let seed = 1
const base = (over) => ({
  id: `e${seed}`,
  angle: 0,
  strokeColor: '#1f3a93',
  backgroundColor: 'transparent',
  fillStyle: 'solid',
  strokeWidth: 1,
  strokeStyle: 'solid',
  roughness: 1,
  opacity: 100,
  groupIds: [],
  frameId: null,
  roundness: null,
  seed: (seed += 1),
  index: `a${String(seed).padStart(4, '0')}`,
  version: 1,
  versionNonce: seed,
  isDeleted: false,
  boundElements: [],
  updated: 1,
  link: null,
  locked: false,
  ...over,
})

const scene = (steps) => {
  const elements = []
  steps.forEach((label, i) => {
    const x = i * PITCH
    elements.push(
      base({
        type: 'rectangle',
        x,
        y: Y,
        width: NODE_W,
        height: NODE_H,
        backgroundColor: '#eaeefb',
        roundness: { type: 3 },
      }),
    )
    const fontSize = 12
    const textW = Math.max(24, label.length * fontSize * 0.62)
    elements.push(
      base({
        type: 'text',
        x: x + (NODE_W - textW) / 2,
        y: Y + (NODE_H - fontSize * 1.25) / 2,
        width: textW,
        height: fontSize * 1.25,
        text: label,
        originalText: label,
        fontSize,
        fontFamily: 3,
        textAlign: 'center',
        verticalAlign: 'middle',
        baseline: Math.round(fontSize * 0.8),
        lineHeight: 1.25,
        containerId: null,
        strokeColor: '#1f3a93',
        roundness: null,
      }),
    )
    if (i < steps.length - 1) {
      elements.push(
        base({
          type: 'arrow',
          x: x + NODE_W + 3,
          y: Y + NODE_H / 2,
          width: GAP - 6,
          height: 0,
          points: [
            [0, 0],
            [GAP - 6, 0],
          ],
          lastCommittedPoint: null,
          startBinding: null,
          endBinding: null,
          startArrowhead: null,
          endArrowhead: 'arrow',
          strokeColor: '#8a8699',
          roundness: { type: 2 },
        }),
      )
    }
  })
  return elements
}

const appState = {
  exportBackground: false,
  exportPadding: 12,
  exportScale: 1,
  viewBackgroundColor: 'transparent',
  exportWithDarkMode: false,
  frameRendering: { enabled: false, name: false, outline: false, clip: false },
}

const outDir = path.resolve('src/assets/diagrams')
fs.mkdirSync(outDir, { recursive: true })

for (const [name, steps] of STUDIES) {
  const svg = await exportToSvg({ elements: scene(steps), appState, files: null })
  // Drop the embedded font (same data in every file) and use the site's mono.
  const html = svg.outerHTML
    .replace(/<style class="style-fonts">[\s\S]*?<\/style>/, '<style/>')
    .replace(/font-family="Cascadia, Segoe UI Emoji"/g, 'font-family="IBM Plex Mono, monospace"')
  const file = path.join(outDir, `${name.slice(0, 2)}.svg`)
  fs.writeFileSync(file, html)
  console.log(`${path.basename(file)} ${fs.statSync(file).size} bytes`)
}
