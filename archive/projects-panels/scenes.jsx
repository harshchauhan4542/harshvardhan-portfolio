import { useRef, useState } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/motion';

/**
 * One small performance per product, shown in its panel on the home page.
 * Each plays when its panel arrives and starts over if you scroll back up.
 * All names and figures are the sample data from the products' own demos.
 */
function useScene(build) {
  const ref = useRef(null);
  useGSAP(() => {
    const el = ref.current;
    const tl = build(gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } }), gsap.utils.selector(el), el);
    if (prefersReducedMotion()) { tl.progress(1); return undefined; }
    tl.progress(0);
    const st = { trigger: el.closest('.case'), start: 'top 55%', onEnter: () => tl.play(), onLeaveBack: () => tl.pause(0) };
    gsap.to({}, { duration: 0.01, scrollTrigger: st });
    // layers drift with the pointer, by their own --depth
    const x = gsap.quickTo(el, '--mx', { duration: 0.8, ease: 'power3' });
    const y = gsap.quickTo(el, '--my', { duration: 0.8, ease: 'power3' });
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      x(((e.clientX - r.left) / r.width) * 2 - 1); y(((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const onLeave = () => { x(0); y(0); };
    el.addEventListener('pointermove', onMove); el.addEventListener('pointerleave', onLeave);
    return () => { el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave); };
  }, { scope: ref });
  return ref;
}

/* ---------- Pinpitch: find the business with no website, write to it ---------- */

const wobble = (i, k) => Math.sin(i * 12.9898 + k * 78.233) * 0.5;
const ROADS = [
  ...Array.from({ length: 11 }, (_, i) => `M${i * 84 + wobble(i, 1) * 40 - 20} -20L${i * 84 + wobble(i, 2) * 70} 820`),
  ...Array.from({ length: 11 }, (_, i) => `M-20 ${i * 80 + wobble(i, 3) * 40}L820 ${i * 80 + wobble(i, 4) * 70}`),
];
const PINS = [
  { x: 44, y: 60, name: 'Vastu Nest Interiors' }, { x: 66, y: 36, name: 'Kesar Interior Works' },
  { x: 28, y: 34 }, { x: 52, y: 24 }, { x: 70, y: 62 }, { x: 30, y: 72 }, { x: 56, y: 46 }, { x: 38, y: 46 },
];
const MESSAGE = "Hi Vastu Nest Interiors team, I'm Aarav, a web designer here in Jaipur. I found you on Google Maps with 126 reviews and a 4.8 rating, but there's no website linked. I'd be happy to make you a free sample homepage first.";

function PinpitchScene() {
  const ref = useScene((tl, q) => tl
    .fromTo(q('.pp-map'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 1 })
    .fromTo(q('.pp-radar'), { attr: { r: 0 }, opacity: 1 }, { attr: { r: 250 }, duration: 1.3, ease: 'power2.out' }, 0.4)
    .fromTo(q('.pin__body'), { y: -260, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'bounce.out', stagger: 0.09 }, 0.6)
    .to(q('.pin:not(.pin--lead) .pin__body'), { opacity: 0.35, scale: 0.7, duration: 0.5, stagger: 0.04 }, 1.9)
    .fromTo(q('.pin__tag'), { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2)', stagger: 0.15 }, 2)
    .fromTo(q('.pp-phone'), { yPercent: 125, rotate: 14 }, { yPercent: 0, rotate: 4, duration: 1, ease: 'back.out(1.2)' }, 2.5)
    .fromTo(q('.pp-out'), { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.35 }, 3.2)
    .fromTo(q('.pp-out i'), { opacity: 0 }, { opacity: 1, duration: 0.05, stagger: 0.045, ease: 'none' }, 3.3)
    .fromTo(q('.pp-tick'), { color: '#8C9A92' }, { color: '#2F7BE8', duration: 0.2 }, '+=0.3')
    .fromTo(q('.pp-in'), { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, '+=0.35'));
  return (
    <div className="scene3d pp" ref={ref} role="img" aria-label="Pins drop on a map. Two businesses are marked as having no website, and a phone shows a message written to one of them and the owner's interested reply.">
      <div className="pp-tilt">
        <div className="pp-map">
          <svg viewBox="0 0 800 800">
            <rect width="800" height="800" fill="#F8EDE4" />
            <path d="M470 90l170-30 60 130-90 120-150-60z" fill="#D3DFC0" /><path d="M90 520l130-20 30 140-120 60z" fill="#D3DFC0" />
            <path d="M-20 250C160 300 240 180 420 260S640 420 820 380" fill="none" stroke="#C4DCE6" strokeWidth="26" />
            {ROADS.map((d, i) => <path key={d} d={d} stroke="#fff" strokeWidth={i % 4 === 1 ? 18 : 8} />)}
            <path d="M-20 690L820 150" stroke="#F3B79A" strokeWidth="20" /><path d="M-20 690L820 150" stroke="#fff" strokeWidth="2" strokeDasharray="14 12" />
            <circle className="pp-radar" cx="400" cy="400" r="250" fill="#D9431E" fillOpacity=".1" stroke="#D9431E" strokeWidth="5" />
          </svg>
          {PINS.map((p) => (
            <div key={`${p.x}${p.y}`} className={`pin${p.name ? ' pin--lead' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
              <div className="pin__body">
                {p.name && <span className="pin__tag"><b>{p.name}</b>No website</span>}
                <svg viewBox="0 0 40 52"><path d="M20 52C20 52 38 31 38 19A18 18 0 1 0 2 19C2 31 20 52 20 52Z" fill={p.name ? '#D9431E' : '#6B6C75'} /><circle cx="20" cy="19" r="7" fill="#fff" /></svg>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="drift pp-hand" style={{ '--depth': 22 }}>
        <div className="pp-phone">
          <p className="pp-top"><b>VN</b>Vastu Nest Interiors</p>
          <p className="pp-out">{MESSAGE.split(' ').map((w, i) => <i key={i}>{w} </i>)}<span className="pp-tick">✓✓</span></p>
          <p className="pp-in">Hi Aarav! Yes, please send the sample.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- CampusFest: 58 rows of a spreadsheet become a pipeline ---------- */

const STAGES = [['Prospecting', 6], ['Contacted', 6], ['Proposal sent', 7], ['Negotiating', 14], ['Confirmed', 25]];
const SHADES = ['#B9B3A2', '#938D7E', '#6A665D', '#3E3D3B', '#17171A'];
const DEALS = STAGES.flatMap(([, n], s) => Array.from({ length: n }, (_, i) => ({ s, i })))
  .map((d, n) => ({ ...d, cell: (n * 23) % 58 })); // where the deal sits in the spreadsheet
const COLS = 8;

function CampusFestScene() {
  const ref = useScene((tl, q) => {
    const chips = q('.cf-deal');
    const ring = q('.cf-ring circle')[1];
    const cash = { v: 0 };
    const label = q('.cf-cash b')[0];
    tl.fromTo(q('.cf-board'), { rotateX: 48, rotateZ: -16, scale: 0.94, y: 30 }, { rotateX: 0, rotateZ: 0, scale: 1, y: 0, duration: 1.5, ease: 'power3.inOut' }, 0.7)
      .fromTo(q('.cf-sheet'), { opacity: 1 }, { opacity: 0, duration: 0.6, ease: 'none' }, 1);
    chips.forEach((c, n) => {
      const { s, i, cell } = DEALS[n];
      const at = 0.75 + s * 0.16 + i * 0.018;
      tl.fromTo(c, {
        left: `${4 + (cell % COLS) * 11.5}%`, top: `${9 + Math.floor(cell / COLS) * 7.4}%`, width: '11%', height: '6.8%', backgroundColor: '#FFFFFF', borderRadius: 0,
      }, {
        left: `${25 + i * 2.62}%`, top: `${6 + s * 11.6}%`, width: '2.2%', height: '8.4%', backgroundColor: SHADES[s], borderRadius: 4, duration: 1, ease: 'power3.inOut',
      }, at).fromTo(c.firstChild, { opacity: 1 }, { opacity: 0, duration: 0.3, ease: 'none' }, at);
    });
    return tl.fromTo(q('.cf-stage'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.1 }, 1.8)
      .fromTo(q('.cf-cash'), { yPercent: 70, opacity: 0, rotate: -5 }, { yPercent: 0, opacity: 1, rotate: -2, duration: 0.8, ease: 'back.out(1.5)' }, 2.5)
      .fromTo(ring, { strokeDashoffset: 100 }, { strokeDashoffset: 32, duration: 1.4, ease: 'power2.inOut' }, 2.7)
      .to(cash, { v: 1710000, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { label.textContent = `₹${Math.round(cash.v).toLocaleString('en-IN')}`; } }, 2.7)
      .fromTo(q('.cf-task'), { yPercent: 70, opacity: 0, rotate: 7 }, { yPercent: 0, opacity: 1, rotate: 3, duration: 0.8, ease: 'back.out(1.5)', stagger: 0.2 }, 3);
  });
  return (
    <div className="scene3d cf" ref={ref} role="img" aria-label="Fifty-eight deals leave a spreadsheet and line up by the stage each one reached. Cards then show the cash collected and the next task, with a person and a date.">
      <div className="drift cf-space" style={{ '--depth': 8 }}>
        <div className="cf-board">
          <div className="cf-sheet">{'ABCDEFGH'.split('').map((c) => <span key={c}>{c}</span>)}</div>
          {STAGES.map(([name, n], s) => <p key={name} className="cf-stage" style={{ top: `${6 + s * 11.6}%` }}>{name}<b>{n}</b></p>)}
          {DEALS.map((d) => <div key={`${d.s}-${d.i}`} className="cf-deal"><span>₹{20 + ((d.cell * 37) % 80)}k</span></div>)}
        </div>
      </div>
      <div className="drift cf-a" style={{ '--depth': 20 }}>
        <div className="cf-cash">
          <div>Cash collected<b>₹17,10,000</b></div>
          <svg className="cf-ring" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15.9" /><circle cx="20" cy="20" r="15.9" pathLength="100" strokeDasharray="100" /><text x="20" y="23.4" textAnchor="middle">68%</text></svg>
        </div>
      </div>
      <div className="drift cf-b" style={{ '--depth': 30 }}>
        <div className="cf-task"><span>Next</span><b>Chase second milestone invoices</b>Meera, by 10 April</div>
      </div>
    </div>
  );
}

/* ---------- Aangan: the drawing becomes the house ---------- */

const COSTS = [['Modular furniture and joinery', 100], ['Civil, electrical and plumbing', 48], ['Ceilings, paint and lighting', 39]];

function AanganScene() {
  const [cut, setCut] = useState(45);
  const auto = useRef(true); // until the visitor takes over
  const ref = useScene((tl, q) => {
    const c = { v: 100 };
    return tl
      .fromTo(q('.ag-dim path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: 0.12 }, 0.2)
      .fromTo(q('.ag-dim text'), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.12 }, 0.9)
      .fromTo(c, { v: 100 }, { v: 36, duration: 2, ease: 'power2.inOut', onUpdate: () => { if (auto.current) setCut(c.v); } }, 1.5)
      .fromTo(q('.ag-cost'), { yPercent: 60, opacity: 0, rotate: 5 }, { yPercent: 0, opacity: 1, rotate: -2, duration: 0.8, ease: 'back.out(1.5)' }, 2.9)
      .fromTo(q('.ag-cost i'), { scaleX: 0 }, { scaleX: 1, duration: 0.9, stagger: 0.12 }, 3.2);
  });
  const take = (v) => { auto.current = false; setCut(v); };
  return (
    <div
      className="scene3d ag" ref={ref} style={{ '--cut': `${cut}%` }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
        const r = e.currentTarget.getBoundingClientRect();
        take(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
      }}
    >
      <img src="/assets/work/aangan-house.webp" alt="A modern villa at dusk with its lights on" width="1080" height="568" loading="lazy" decoding="async" />
      <div className="ag-drawing">
        <img src="/assets/work/aangan-sketch.webp" alt="" width="1080" height="568" loading="lazy" decoding="async" />
        <svg className="ag-dim" viewBox="0 0 760 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path pathLength="1" d="M60 70H700M60 58v24M700 58v24" /><path pathLength="1" d="M40 110V500M28 110h24M28 500h24" /><path pathLength="1" d="M60 548H262M60 536v24M262 536v24" />
          <text x="72" y="54">Lakeside Villa, front</text><text x="64" y="310">Two storeys</text><text x="72" y="584">Living room</text>
        </svg>
      </div>
      <span className="ag-line" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" /></svg></span>
      <input type="range" min="0" max="100" value={Math.round(cut)} onChange={(e) => take(Number(e.target.value))} aria-label="Compare the drawing with the finished house" />
      <div className="drift ag-corner" style={{ '--depth': 18 }}>
        <div className="ag-cost" aria-hidden="true">
          <span>3 BHK, 1,400 sq ft</span><b>₹32.8 L to ₹40.8 L</b>
          {COSTS.map(([t, w]) => <p key={t}>{t}<u><i style={{ width: `${w}%` }} /></u></p>)}
        </div>
      </div>
    </div>
  );
}

export const SCENES = { pinpitch: PinpitchScene, campusfest: CampusFestScene, aangan: AanganScene };
