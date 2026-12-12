// TECLAS: modo teclado para las bandejas, como el de Koala. Se abre con su botón en las bandejas (TECLAS).
// - Una grilla de notas: cada fila sube tres notas respecto de la de abajo, así con un dedo se tocan melodías y con
//   varios, acordes. Las casillas de color son la nota base (la "raíz"); las demás, el resto de la escala.
// - ESCALA: la del tema (las notas del ambiente del track, siempre combinan con lo que suena), pentatónica,
//   pentatónica mayor, mayor, menor, blues o árabe.
// - SONIDO: melodía, guitarra, acordes o bajo (con el estilo que tengan en el track) o una de las 5 grabaciones.
//   Las grabaciones suenan mientras mantenés la casilla; los instrumentos suenan como un golpe.
// - Deslizando el dedo va tocando cada casilla que cruza. − y + bajan o suben una octava.
// - Sale por los efectos de las bandejas (En vivo, reverb, eco...).
(window.PAMPAD || window.GREENPAD).plugin({
  id: 'teclas',
  nombre: 'Teclas',
  autor: 'PAMPAD',
  version: '1.0',
  tipo: 'bandeja',
  descripcion: 'Modo teclado para las bandejas, como el de Koala: una grilla de notas en la escala que elijas (la del tema, pentatónica, blues...) para tocar melodías y acordes con un instrumento o con tus grabaciones.',

  setup(gp) {
    const KEY = 'pampad.teclas.v1';
    const ESCALAS = [
      ['tema', 'Del tema', null],
      ['penta', 'Pentatónica', [0, 3, 5, 7, 10]],
      ['pentaM', 'Pentatónica mayor', [0, 2, 4, 7, 9]],
      ['mayor', 'Mayor', [0, 2, 4, 5, 7, 9, 11]],
      ['menor', 'Menor', [0, 2, 3, 5, 7, 8, 10]],
      ['blues', 'Blues', [0, 3, 5, 6, 7, 10]],
      ['arabe', 'Árabe', [0, 1, 4, 5, 7, 8, 10]],
    ];
    const SONIDOS = [['LD', 'Melodía', 60], ['GT', 'Guitarra', 52], ['CH', 'Acordes', 48], ['BS', 'Bajo', 36], ...[1, 2, 3, 4, 5].map(n => ['g' + n, 'Grabación ' + n, 60])];
    const pref = Object.assign({ esc: 'tema', son: 'LD', oct: 0 }, (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } })());
    const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch {} };
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12), ftom = (f) => 69 + 12 * Math.log2(f / 440);

    gp.estilo(`
.tk-top{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:2px 0 8px}
.tk-top select{height:32px;max-width:46%;padding:0 26px 0 10px;border:0;border-radius:999px;background:var(--chip);color:var(--cy);font:800 12px var(--font);letter-spacing:.04em;-webkit-appearance:none;appearance:none;
  background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);background-position:calc(100% - 13px) 14px,calc(100% - 8px) 14px;background-size:5px 5px;background-repeat:no-repeat}
.tk-oct{margin-left:auto;display:flex;align-items:center;gap:4px;font-size:10px;font-weight:800;letter-spacing:.1em;color:var(--ink)}
.tk-oct button{width:30px;height:30px;border:0;border-radius:50%;background:var(--chip);color:var(--ink2);font:800 16px/30px var(--font);padding:0}
.tk-g{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.tk-c{height:42px;border-radius:7px;background:var(--pad);box-shadow:inset 0 0 0 1px var(--line);transition:background .05s}
.tk-c.raiz{background:#e0284c}
.tk-c.oct{background:#7a1730}
.tk-c.on{background:#f4f4f4}
#dj.ds .tk-c{height:34px}
`);

    let base = 60, notas = [0, 3, 5, 7, 10], filas = 5;
    const vivos = new Map();                                                 // dedo -> { celda, sonando }
    function escala() {
      const e = ESCALAS.find(x => x[0] === pref.esc) || ESCALAS[0];
      if (e[2]) return e[2];
      // la del tema: las raíces de los acordes 1 a 7 del track (son las notas del ambiente)
      try {
        if (typeof gp.acorde !== 'function') return ESCALAS[1][2];
        const r = [1, 2, 3, 4, 5, 6, 7].map(v => gp.acorde(v)[0]), m0 = ftom(r[0]);
        const l = [...new Set(r.map(f => ((Math.round(ftom(f) - m0) % 12) + 12) % 12))].sort((a, b) => a - b);
        return l.length >= 5 ? l : ESCALAS[1][2];
      } catch { return ESCALAS[1][2]; }
    }
    function preparar() {
      notas = escala();
      const s = SONIDOS.find(x => x[0] === pref.son) || SONIDOS[0], key = ((gp.estado() || {}).notaBase || 0);
      base = s[2] + key + pref.oct * 12;
      filas = innerHeight < 500 ? 4 : 5;
    }
    const midiDe = (i) => base + notas[i % notas.length] + 12 * Math.floor(i / notas.length);

    function sonar(i) {
      const s = pref.son;
      if (s[0] === 'g') {                                                    // grabación: suena mientras se mantiene
        const n = +s[1], son = gp.tocarGrabacion(n, { velocidad: Math.pow(2, (midiDe(i) - base) / 12) });
        if (!son) gp.aviso(`La grabación ${n} está vacía. Grabala con el botón del micrófono.`, 2600);
        return son || null;
      }
      const hz = s === 'CH' ? [0, 2, 4].map(k => mtof(midiDe(i + k))) : [mtof(midiDe(i))];
      gp.tocarNotas(s, hz, { dur: .5 });
      return null;
    }
    function parar(x) { if (x && x.sonando && x.sonando.parar) x.sonando.parar(); }

    function armar(el) {
      el.innerHTML = `<div class="tk-top"><select class="tk-esc" aria-label="Escala">${ESCALAS.map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select>
        <select class="tk-son" aria-label="Sonido">${SONIDOS.map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select>
        <span class="tk-oct"><button data-d="-1" aria-label="Bajar una octava">−</button>OCT<button data-d="1" aria-label="Subir una octava">+</button></span></div><div class="tk-g"></div>`;
      const g = el.querySelector('.tk-g'), selE = el.querySelector('.tk-esc'), selS = el.querySelector('.tk-son');
      selE.value = pref.esc; selS.value = pref.son;
      function dibujar() {
        preparar(); g.innerHTML = '';
        for (let f = filas - 1; f >= 0; f--) for (let c = 0; c < 8; c++) {
          const i = c + f * 3, d = document.createElement('div'); d.className = 'tk-c' + (i % notas.length === 0 ? (Math.floor(i / notas.length) % 2 ? ' oct' : ' raiz') : ''); d.dataset.i = i; g.appendChild(d);
        }
      }
      selE.addEventListener('change', () => { pref.esc = selE.value; guardar(); dibujar(); });
      selS.addEventListener('change', () => { pref.son = selS.value; guardar(); dibujar(); });
      el.querySelector('.tk-oct').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; pref.oct = Math.max(-2, Math.min(2, pref.oct + +b.dataset.d)); guardar(); preparar(); gp.aviso(pref.oct ? `Octava ${pref.oct > 0 ? '+' : ''}${pref.oct}` : 'Octava normal', 900); });
      const celda = (e) => { const d = document.elementFromPoint(e.clientX, e.clientY); return d && d.classList && d.classList.contains('tk-c') && g.contains(d) ? d : null; };
      function entrar(id, d) {
        const x = vivos.get(id) || {}; if (x.celda === d) return;
        if (x.celda) { x.celda.classList.remove('on'); parar(x); }
        x.celda = d; x.sonando = null;
        if (d) { d.classList.add('on'); x.sonando = sonar(+d.dataset.i); }
        vivos.set(id, x);
      }
      g.addEventListener('pointerdown', (e) => {
        const d = celda(e); if (!d) return; e.preventDefault();
        try { g.setPointerCapture(e.pointerId); } catch {}
        preparar(); entrar(e.pointerId, d);
      });
      g.addEventListener('pointermove', (e) => { if (vivos.has(e.pointerId)) entrar(e.pointerId, celda(e)); });
      const fin = (e) => { const x = vivos.get(e.pointerId); if (!x) return; vivos.delete(e.pointerId); if (x.celda) x.celda.classList.remove('on'); parar(x); };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => g.addEventListener(ev, fin));
      g.addEventListener('contextmenu', (e) => e.preventDefault());
      addEventListener('resize', () => { const f = innerHeight < 500 ? 4 : 5; if (f !== filas) dibujar(); });
      gp.cuando('track', () => { if (pref.esc === 'tema') dibujar(); });
      dibujar();
    }

    if (typeof gp.panel !== 'function' || typeof gp.tocarNotas !== 'function') { gp.boton({ id: 'aviso', nombre: 'Teclas', tocar() { gp.aviso('Teclas necesita la versión nueva de PAMPAD. Recargá la página.', 3200); } }); return; }
    gp.panel({ nombre: 'Teclas', armar });
    if (typeof gp.ayuda === 'function') gp.ayuda([
      'Un teclado como el de Koala: cada casilla es una nota. Hacia la derecha sube la escala y cada fila empieza tres notas más arriba que la de abajo. Las casillas rojas son la nota base del tema; las bordó, la misma una octava más arriba.',
      'ESCALA: "Del tema" usa las notas del ambiente del track, así siempre combina con lo que suena. Las otras (pentatónica, mayor, menor, blues, árabe) arrancan desde la nota base del tema.',
      'SONIDO: melodía, guitarra, acordes o bajo suenan con el estilo que tengan en el track. Con una grabación, suena mientras mantenés la casilla, más aguda o más grave según dónde toques.',
      'Deslizá el dedo para tocar varias seguidas, o apoyá varios dedos para un acorde. − y + cambian de octava.',
    ].join('\n'));
  },
});
