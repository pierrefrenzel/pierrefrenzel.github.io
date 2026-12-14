import { useEffect, useRef, useState } from 'react'

// Petites démonstrations vivantes (code, Bézier, montage, images clés, fil de fer). Aucune dépendance : SVG, canvas 2D et CSS.
export const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// Boucle d'animation qui s'arrête quand l'élément n'est plus visible.
export function useTick(ref, cb) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0, visible = true, last = 0
    const loop = (t) => { cb(t, t - last); last = t; if (visible) raf = requestAnimationFrame(loop) }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      cancelAnimationFrame(raf)
      if (visible && !reduceMotion()) raf = requestAnimationFrame(loop)
    })
    io.observe(el)
    if (reduceMotion()) cb(0, 0)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [])
}

/* ---------- Fenêtre de code qui s'écrit ---------- */
const CODE = `// Une seule source pour mes 23 projets
const list = PROJECTS.filter(
  (p) => cat === 'all' || p.cats.includes(cat)
)

export function Projets() {
  const [cat, setCat] = useState('all')
  return <Index list={list} onOpen={ouvrir} />
}`

function tokenize(src) {
  const re = /(\/\/.*)|('[^']*')|\b(const|export|function|return|true|false|useState)\b|(\b\d+\b)|(<\/?[A-Z]\w*|\/>)|(\b[a-zA-Z_]\w*)(?=\()/g
  const out = []; let i = 0, m
  while ((m = re.exec(src))) {
    if (m.index > i) out.push({ c: '', t: src.slice(i, m.index) })
    const c = m[1] ? 'cm' : m[2] ? 'st' : m[3] ? 'kw' : m[4] ? 'nb' : m[5] ? 'tg' : 'fn'
    out.push({ c, t: m[0] }); i = m.index + m[0].length
  }
  if (i < src.length) out.push({ c: '', t: src.slice(i) })
  return out
}
const TOKENS = tokenize(CODE)

export function CodeWindow({ className = '' }) {
  const ref = useRef(null)
  const [n, setN] = useState(reduceMotion() ? CODE.length : 0)
  useTick(ref, (t) => {
    if (reduceMotion()) return setN(CODE.length)
    const cycle = (CODE.length + 70) * 45
    const k = Math.floor((t % cycle) / 45)
    setN((p) => (p === Math.min(k, CODE.length) ? p : Math.min(k, CODE.length)))
  })
  let left = n
  return (
    <div ref={ref} className={`wd wd--code ${className}`} aria-hidden="true">
      <div className="wd__bar"><i /><i /><i /><span>projets.jsx</span></div>
      <pre>{TOKENS.map((tk, i) => {
        if (left <= 0) return null
        const s = tk.t.slice(0, left); left -= tk.t.length
        return <span key={i} className={tk.c}>{s}</span>
      })}<b className="caret" /></pre>
    </div>
  )
}

/* ---------- Courbe de Bézier (poignées animées, déplaçables) ---------- */
export function BezierEditor({ className = '', interactive = false }) {
  const svg = useRef(null)
  const els = useRef({})
  const pts = useRef({ a: [40, 150], b: [260, 150], h1: [90, 30], h2: [210, 30] })
  const dragged = useRef({})
  const drag = useRef(null)

  const draw = () => {
    const { a, b, h1, h2 } = pts.current, e = els.current
    if (!e.path) return
    e.path.setAttribute('d', `M${a} C${h1} ${h2} ${b}`)
    e.fill.setAttribute('d', `M${a} C${h1} ${h2} ${b} L${b[0]} 190 L${a[0]} 190Z`)
    e.l1.setAttribute('x2', h1[0]); e.l1.setAttribute('y2', h1[1])
    e.l2.setAttribute('x2', h2[0]); e.l2.setAttribute('y2', h2[1])
    e.c1.setAttribute('cx', h1[0]); e.c1.setAttribute('cy', h1[1])
    e.c2.setAttribute('cx', h2[0]); e.c2.setAttribute('cy', h2[1])
  }
  useTick(svg, (t) => {
    const p = pts.current, s = t / 1000
    if (!dragged.current.h1) p.h1 = [90 + Math.sin(s * 0.9) * 26, 40 + Math.cos(s * 1.2) * 34]
    if (!dragged.current.h2) p.h2 = [210 + Math.cos(s * 0.8) * 26, 40 + Math.sin(s * 1.1) * 34]
    draw()
  })
  useEffect(draw)

  const toLocal = (e) => {
    const r = svg.current.getBoundingClientRect()
    return [Math.max(0, Math.min(300, ((e.clientX - r.left) / r.width) * 300)), Math.max(0, Math.min(190, ((e.clientY - r.top) / r.height) * 200))]
  }
  const down = (k) => (e) => { if (!interactive) return; drag.current = k; dragged.current[k] = true; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => { if (drag.current) { pts.current[drag.current] = toLocal(e); draw() } }
  const up = () => { drag.current = null }
  const set = (k) => (el) => { els.current[k] = el }

  return (
    <div className={`wd wd--bezier ${className}${interactive ? ' is-live' : ''}`}>
      <svg ref={svg} viewBox="0 0 300 200" role="img" aria-label="Courbe de Bézier avec ses points d’ancrage et ses poignées" onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" strokeOpacity=".12" /></pattern></defs>
        <rect width="300" height="200" fill="url(#g)" />
        <path ref={set('fill')} className="bz-fill" />
        <line ref={set('l1')} className="bz-h" x1="40" y1="150" />
        <line ref={set('l2')} className="bz-h" x1="260" y1="150" />
        <path ref={set('path')} className="bz-curve" />
        <rect className="bz-a" x="33" y="143" width="14" height="14" />
        <rect className="bz-a" x="253" y="143" width="14" height="14" />
        <circle ref={set('c1')} className="bz-p" r={interactive ? 10 : 7} onPointerDown={down('h1')} />
        <circle ref={set('c2')} className="bz-p" r={interactive ? 10 : 7} onPointerDown={down('h2')} />
      </svg>
    </div>
  )
}

/* ---------- Timeline de montage ---------- */
export function Timeline({ className = '' }) {
  return (
    <div className={`wd wd--timeline ${className}`} aria-hidden="true">
      <div className="tl-ruler">{Array.from({ length: 9 }, (_, i) => <span key={i}>{`00:0${i}`}</span>)}</div>
      <div className="tl-track"><b>V2</b><span style={{ left: '8%', width: '34%' }} className="c1">Teaser GumOver</span><span style={{ left: '46%', width: '30%' }} className="c2">Titres</span></div>
      <div className="tl-track"><b>V1</b><span style={{ left: '0%', width: '28%' }} className="c3">B-Roll</span><span style={{ left: '30%', width: '40%' }} className="c4">Interview</span><span style={{ left: '72%', width: '26%' }} className="c3">Étalonnage</span></div>
      <div className="tl-track tl-track--a"><b>A1</b><span style={{ left: '0%', width: '98%' }} className="wave">Paysage sonore</span></div>
      <i className="tl-head" />
    </div>
  )
}

/* ---------- Courbe d'animation et images clés ---------- */
export function Keyframes({ className = '' }) {
  const path = 'M20 110 C 80 110, 90 20, 150 20 S 230 20, 280 20'
  return (
    <div className={`wd wd--keys ${className}`}>
      <svg viewBox="0 0 300 130" role="img" aria-label="Courbe d’animation avec images clés">
        <path d="M20 118H290M20 12V118" className="kf-axis" />
        <path d={path} className="kf-curve" />
        {[[20, 110], [150, 20], [280, 20]].map(([x, y]) => <rect key={x} className="kf-key" x={x - 6} y={y - 6} width="12" height="12" transform={`rotate(45 ${x} ${y})`} />)}
        <circle r="7" className="kf-dot" cx="20" cy="110">
          {!reduceMotion() && <animateMotion dur="3.4s" repeatCount="indefinite" path={path} keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear" />}
        </circle>
      </svg>
    </div>
  )
}

/* ---------- Objet en fil de fer (icosaèdre) ---------- */
const PHI = (1 + Math.sqrt(5)) / 2
const V = [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]].map((v) => { const l = Math.hypot(...v); return v.map((x) => x / l) })
const E = (() => { const e = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) < 1.06) e.push([i, j]); return e })()

export function Wireframe({ className = '', interactive = false }) {
  const cv = useRef(null)
  const rot = useRef({ x: 0.4, y: 0, vx: 0, vy: 0.006 })
  const drag = useRef(null)
  const css = () => getComputedStyle(cv.current)

  useTick(cv, () => {
    const c = cv.current, dpr = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight
    if (c.width !== w * dpr) { c.width = w * dpr; c.height = h * dpr }
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h)
    const r = rot.current
    if (!drag.current) { r.y += r.vy; r.x += r.vx; r.vx *= 0.96; r.vy += (0.006 - r.vy) * 0.03 }
    const sx = Math.sin(r.x), cx = Math.cos(r.x), sy = Math.sin(r.y), cy = Math.cos(r.y), R = Math.min(w, h) * 0.38
    const P = V.map(([x, y, z]) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx; const s = 1 / (1 - z2 * 0.25); return [w / 2 + x1 * R * s, h / 2 + y1 * R * s, z2] })
    const st = css(); g.lineWidth = 1.6; g.strokeStyle = st.getPropertyValue('--wire') || '#243C36'
    E.forEach(([i, j]) => { g.globalAlpha = 0.35 + 0.65 * ((P[i][2] + P[j][2]) / 2 + 1) / 2; g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(P[j][0], P[j][1]); g.stroke() })
    g.globalAlpha = 1; g.fillStyle = st.getPropertyValue('--wire-dot') || '#243C36'
    P.forEach(([x, y, z]) => { g.beginPath(); g.arc(x, y, 2 + (z + 1) * 1.2, 0, 7); g.fill() })
  })
  const down = (e) => { if (!interactive) return; drag.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => { if (!drag.current) return; const r = rot.current; r.vy = (e.clientX - drag.current[0]) * 0.004; r.vx = -(e.clientY - drag.current[1]) * 0.004; r.y += r.vy; r.x += r.vx; drag.current = [e.clientX, e.clientY] }
  const up = () => { drag.current = null }
  return <div className={`wd wd--wire ${className}`}><canvas ref={cv} role="img" aria-label="Objet 3D en fil de fer qui tourne" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} /></div>
}
