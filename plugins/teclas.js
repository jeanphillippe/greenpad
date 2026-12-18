// TECLAS: modo teclado para tocar lo que ya suena.
// Mientras mantenés una tecla, lo elegido sube o baja a esa nota; al soltar vuelve. Se elige arriba, igual en los dos lugares:
// todo lo que suena, la bandeja A, la B, un instrumento (solo ese track, batería incluida) o una de las 5 grabaciones
// (esa suena más aguda o más grave según la tecla). Las grabaciones puestas en la batería también se mueven con "todo"
// y con las bandejas; la batería normal solo si elegís ese instrumento.
// - En las bandejas: botón TECLAS. - En la grilla: menú, Herramientas, Teclas, a pantalla completa.
// Dos formas de tocar:
// - GRILLA: cada casilla es una nota; hacia la derecha sube la escala y cada fila empieza tres notas más arriba.
//   La nota base (roja) queda en la fila del medio; las bordó son la misma una octava más arriba o más abajo.
// - PIANO: trabado a la escala (las teclas que no combinan se ven apagadas y no suenan); los números son los de la
//   grilla de PAMPAD (el 1 es la nota base). ‹ › cambia de octava.
// ESCALA: la del tema (siempre combina), pentatónica, pentatónica mayor, mayor, menor, blues o árabe.
// CANDADO: trabado, lo que suena se queda en la última nota tocada aunque sueltes la tecla (otra tecla lo cambia, el 1
// lo vuelve a la nota base). Si lo trabás con una tecla apretada, queda en esa. Destrabado, todo vuelve a la normal.
(window.PAMPAD || window.GREENPAD).plugin({
  id: 'teclas',
  nombre: 'Keys',
  autor: 'PAMPAD',
  version: '2.3',
  tipo: 'bandeja',
  descripcion: 'Modo teclado: mientras mantenés una tecla, lo que elegís (All, Deck A, Deck B, un instrumento o un sample) sube a esa nota. Grilla de notas o piano trabado a la escala. El candado deja lo que suena en la última nota tocada.',

  setup(gp) {
    const KEY = 'pampad.teclas.v2';
    const ESCALAS = [
      ['tema', 'Mood', null],
      ['penta', 'Pentatonic', [0, 3, 5, 7, 10]],
      ['pentaM', 'Major penta', [0, 2, 4, 7, 9]],
      ['mayor', 'Major', [0, 2, 4, 5, 7, 9, 11]],
      ['menor', 'Minor', [0, 2, 3, 5, 7, 8, 10]],
      ['blues', 'Blues', [0, 3, 5, 6, 7, 10]],
      ['arabe', 'Arabic', [0, 1, 4, 5, 7, 8, 10]],
    ];
    const GRABS = [1, 2, 3, 4, 5].map(n => ['g' + n, 'Sample ' + n]);
    const PISTAS = [['BD', 'Kick'], ['SN', 'Snare'], ['HH', 'Hi-hat'], ['PC', 'Perc'], ['BS', 'Bass'], ['GT', 'Guitar'], ['CH', 'Chords'], ['LD', 'Melody']];
    const FUENTE = [['todo', 'All'], ['A', 'Deck A'], ['B', 'Deck B'], ...PISTAS, ...GRABS];   // [valor, nombre], igual en los dos lugares
    const pref = Object.assign({ b: { modo: 'grilla', esc: 'tema', fu: 'todo', oct: 0 }, g: { modo: 'piano', esc: 'tema', fu: 'todo', oct: 0 }, visto: false },
      (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } })());
    const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch {} };
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12), ftom = (f) => 69 + 12 * Math.log2(f / 440);
    const pc = (m) => ((Math.round(m) % 12) + 12) % 12;
    const clave = () => ((gp.estado() || {}).notaBase || 0);
    const SVG_PLAY = '<svg viewBox="0 0 16 16" width="15" height="15"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>', SVG_STOP = '<svg viewBox="0 0 16 16" width="14" height="14"><rect x="3" y="3" width="10" height="10" rx="1.5" fill="currentColor"/></svg>';

    gp.estilo(`
.tk-top{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:2px 0 8px}
.tk-top select{height:32px;min-width:0;max-width:44%;padding:0 26px 0 10px;border:0;border-radius:999px;background:var(--chip);color:var(--cy);font:800 12px var(--font);letter-spacing:.04em;-webkit-appearance:none;appearance:none;
  background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);background-position:calc(100% - 13px) 14px,calc(100% - 8px) 14px;background-size:5px 5px;background-repeat:no-repeat}
.tk-modo{display:flex;border-radius:999px;background:var(--chip);padding:2px}
.tk-modo button{height:28px;padding:0 10px;border:0;border-radius:999px;background:none;color:var(--ink2);font:800 11px var(--font);letter-spacing:.06em}
.tk-modo button.on{background:var(--cy);color:var(--acc-ink)}
.tk-oct{display:flex;align-items:center;gap:4px;font-size:10px;font-weight:800;letter-spacing:.1em;color:var(--ink)}
.tk-oct button,.tk-rb{width:32px;height:32px;border:0;border-radius:50%;background:var(--chip);color:var(--ink2);font:800 16px/32px var(--font);padding:0;display:inline-flex;align-items:center;justify-content:center}
.tk-lock.on{background:var(--cy);color:var(--acc-ink)}
.tk-lock svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.tk-c.fija,.tk-w.fija,.tk-b.fija{box-shadow:inset 0 0 0 3px var(--cy)}
.tk-est{font-size:11px;font-weight:800;letter-spacing:.06em;color:var(--ink);min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tk-est b{color:var(--cy)} .tk-est i{font-style:normal;color:#ff5d5d}
.tk-body{display:flex;flex-direction:column;gap:6px}
.tk-g{display:grid;grid-template-columns:repeat(var(--nc,8),minmax(0,1fr));gap:4px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.tk-c{height:42px;border-radius:7px;background:var(--pad);box-shadow:inset 0 0 0 1px var(--line);display:flex;align-items:flex-end;justify-content:flex-start;padding:4px 6px;font:800 11px var(--font);color:rgba(255,255,255,.35);transition:background .05s}
.tk-c.raiz{background:#e0284c;color:#fff}
.tk-c.oct{background:#7a1730;color:#ffd5de}
.tk-c.on{background:#f4f4f4;color:#111}
#dj.ds .tk-c{height:34px}
.tk-p{position:relative;height:150px;display:flex;gap:3px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#dj.ds .tk-p{height:120px}
.tk-w{position:relative;flex:1;border-radius:0 0 9px 9px;background:#eceeea;box-shadow:inset 0 -5px 0 #c9cdc6;display:flex;align-items:flex-end;justify-content:center;padding-bottom:9px;font:800 14px var(--font);color:#5d6560;transition:background .05s}
.tk-b{position:absolute;top:0;width:calc(100% / var(--nb,8) * .62);height:60%;z-index:1;transform:translateX(-50%);border-radius:0 0 7px 7px;background:#1b211d;box-shadow:inset 0 -4px 0 #000,0 2px 4px rgba(0,0,0,.4);display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px;font:800 11px var(--font);color:#c9d2cc}
.tk-w.off{background:#8d928e;box-shadow:inset 0 -5px 0 #737873;color:transparent}
.tk-b.off{background:#3a403c;box-shadow:none;color:transparent}
.tk-w.raiz{background:#ffd5de;color:#c51e44}
.tk-b.raiz{background:#7a1730;color:#fff}
.tk-w.on,.tk-b.on{background:var(--cy);color:var(--acc-ink)}
/* a pantalla completa, en la grilla */
.tcs{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;gap:8px;padding:calc(env(safe-area-inset-top) + 8px) calc(env(safe-area-inset-right) + 8px) calc(env(safe-area-inset-bottom) + 8px) calc(env(safe-area-inset-left) + 8px);
  background:linear-gradient(135deg,#16231b,#080c0a 70%);color:#eef6f1;font-family:var(--font)}
.tcs[hidden]{display:none}
.tcs .tk-top{margin:0}
.tcs .tk-body{flex:1;min-height:0}
.tcs .tk-g{flex:1;grid-template-rows:repeat(var(--nr,5),minmax(0,1fr))}
.tcs .tk-c{height:auto;font-size:13px}
.tcs .tk-p{flex:1;height:auto;min-height:0}
.tcs .tk-w{font-size:18px;padding-bottom:14px}
`);

    // ---------- el piano: desde la nota base, una o dos octavas por fila ----------
    const NEGRA = new Set([1, 3, 6, 8, 10]);
    function piano(host, cfg, oct) {
      const p = document.createElement('div'); p.className = 'tk-p'; host.appendChild(p);
      const r0 = cfg.inicio(); let lo = r0, hi = r0 + 12 * (oct || 1); if (NEGRA.has(pc(lo))) lo--; if (NEGRA.has(pc(hi))) hi++;   // empieza y termina en blanca
      const tecla = (cls, m) => { const d = document.createElement('div'); d.className = cls; d.dataset.m = m; if (!cfg.enEscala(m)) d.classList.add('off'); else { d.textContent = cfg.grado(m); if (cfg.raiz(m)) d.classList.add('raiz'); } return d; };
      const blancas = []; for (let m = lo; m <= hi; m++) if (!NEGRA.has(pc(m))) blancas.push(m);
      p.style.setProperty('--nb', blancas.length);
      blancas.forEach(m => p.appendChild(tecla('tk-w', m)));
      for (let m = lo; m <= hi; m++) if (NEGRA.has(pc(m))) { const i = blancas.indexOf(m - 1) + 1, d = tecla('tk-b', m); d.style.left = (i / blancas.length * 100) + '%'; p.appendChild(d); }
      return p;
    }
    // toques: un dedo por vez en cada tecla, deslizar va tocando, varios dedos a la vez
    function tocable(zona, tocar) {
      const vivos = new Map();
      const bajo = (e) => { const d = document.elementFromPoint(e.clientX, e.clientY); return d && zona.contains(d) && d.dataset.m ? d : null; };
      function entrar(id, d, e) {
        const x = vivos.get(id) || {}; if (x.d === d) return;
        if (x.d) { x.d.classList.remove('on'); if (x.son && x.son.parar) x.son.parar(); }
        x.d = d; x.son = null;
        if (d && !d.classList.contains('off')) {
          const r = d.getBoundingClientRect(), fuerza = d.classList.contains('tk-c') ? .9 : Math.max(.3, Math.min(1, .3 + .7 * (e.clientY - r.top) / r.height));   // piano: más abajo, más fuerte
          d.classList.add('on'); x.son = tocar(+d.dataset.m, fuerza, d);
        }
        vivos.set(id, x);
      }
      zona.addEventListener('pointerdown', (e) => { const d = bajo(e); if (!d) return; e.preventDefault(); try { zona.setPointerCapture(e.pointerId); } catch {} entrar(e.pointerId, d, e); });
      zona.addEventListener('pointermove', (e) => { if (vivos.has(e.pointerId)) entrar(e.pointerId, bajo(e), e); });
      const fin = (e) => { const x = vivos.get(e.pointerId); if (!x) return; vivos.delete(e.pointerId); if (x.d) x.d.classList.remove('on'); if (x.son && x.son.parar) x.son.parar(); };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => zona.addEventListener(ev, fin));
      zona.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    function escala(P) {
      const e = ESCALAS.find(x => x[0] === P.esc) || ESCALAS[0];
      if (e[2]) return e[2];
      try { // la del tema: las raíces de los acordes 1 a 7 del track (son las notas del ambiente)
        const r = [1, 2, 3, 4, 5, 6, 7].map(v => gp.acorde(v)[0]), m0 = ftom(r[0]);
        const l = [...new Set(r.map(f => pc(ftom(f) - m0)))].sort((a, b) => a - b);
        return l.length >= 5 ? l : ESCALAS[1][2];
      } catch { return ESCALAS[1][2]; }
    }

    // transposición mantenida: con varios dedos manda el último; al soltar todos, vuelve a la normal
    // con el candado puesto, al soltar no vuelve a la normal sino a la última nota tocada (fijo)
    const FIJA = { on: false, m: null }, TECS = new Set();
    function transpositor(donde) {
      const pila = []; let fijo = 0;
      const aplicar = () => { const v = pila.length ? pila[pila.length - 1].s : fijo; gp.transponerSemitonos(v, donde === 'todo' ? undefined : donde); return v; };
      return {
        mantener(semis) { const x = { s: semis }; pila.push(x); if (FIJA.on) fijo = semis; aplicar(); if (!(gp.estado() || {}).tocando) gp.play(); return { parar() { const i = pila.indexOf(x); if (i >= 0) pila.splice(i, 1); aplicar(); } }; },
        soltarTodo() { pila.length = 0; aplicar(); },
        trabar() { if (pila.length) fijo = pila[pila.length - 1].s; },    // trabado con una tecla apretada: queda en esa
        destrabar() { fijo = 0; aplicar(); },
      };
    }
    const TR = { A: transpositor('A'), B: transpositor('B'), todo: transpositor('todo') };
    PISTAS.forEach(p => { TR[p[0]] = transpositor(p[0]); });
    const soltarTodo = () => Object.values(TR).forEach(t => t.soltarTodo());
    function candado(on) {
      FIJA.on = on;
      if (on) Object.values(TR).forEach(t => t.trabar());
      else { FIJA.m = null; Object.values(TR).forEach(t => t.destrabar()); }
      TECS.forEach(f => f());
    }
    gp.cuando('stop', soltarTodo);

    // ---------- arma un teclado (en la hoja de las bandejas o a pantalla completa) ----------
    // lugar: 'bandejas' o 'grilla'
    function armarTeclado(el, lugar, extra) {
      const P = pref[lugar === 'bandejas' ? 'b' : 'g'], fuentes = FUENTE, full = lugar === 'grilla';
      el.innerHTML = `<div class="tk-top">${extra || ''}<span class="tk-modo"><button data-m="grilla">GRID</button><button data-m="piano">PIANO</button></span>
        <select class="tk-esc" aria-label="Scale">${ESCALAS.map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select>
        <select class="tk-fu" aria-label="Source">${fuentes.map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select>
        <span class="tk-oct"><button data-d="-1" aria-label="Octave −">‹</button>OCT<button data-d="1" aria-label="Octave +">›</button></span><button class="tk-rb tk-lock" aria-label="Lock" aria-pressed="false" title="Lock: lo que suena se queda en la última nota"></button><span class="tk-est"></span></div><div class="tk-body"></div>`;
      const lock = el.querySelector('.tk-lock'),
        LK = (c) => `<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7.5" width="10" height="6.5" rx="1.5"/><path d="${c ? 'M5.5 7.5V5.2a2.5 2.5 0 0 1 5 0v2.3' : 'M5.5 7.5V5.2a2.5 2.5 0 0 1 5-.4'}"/></svg>`;
      // la tecla trabada queda marcada, en los dos teclados (bandejas y pantalla completa)
      const marcar = () => {
        lock.classList.toggle('on', FIJA.on); lock.setAttribute('aria-pressed', FIJA.on); lock.innerHTML = LK(FIJA.on);
        el.querySelectorAll('.fija').forEach(d => d.classList.remove('fija'));
        if (FIJA.on && FIJA.m != null && TR[P.fu]) el.querySelectorAll(`[data-m="${FIJA.m}"]`).forEach(d => { if (!d.classList.contains('off')) d.classList.add('fija'); });
      };
      TECS.add(marcar);
      lock.addEventListener('click', () => { candado(!FIJA.on); mostrar(FIJA.on ? (FIJA.m != null ? 'locked' : 'locked · tocá una tecla') : 'unlocked'); });
      const body = el.querySelector('.tk-body'), selE = el.querySelector('.tk-esc'), selF = el.querySelector('.tk-fu'), modo = el.querySelector('.tk-modo'), est = el.querySelector('.tk-est');
      if (!fuentes.some(f => f[0] === P.fu)) P.fu = fuentes[0][0];
      selE.value = P.esc; selF.value = P.fu;
      let notas = [0, 3, 5, 7, 10], raiz = 60, avisoB = false;
      function preparar() { notas = escala(P); raiz = 60 + clave() + P.oct * 12; }   // la nota base del tema (el 1 de la grilla)
      const midiDe = (i) => raiz + notas[((i % notas.length) + notas.length) % notas.length] + 12 * Math.floor(i / notas.length);
      const indiceDe = (m) => { const d = m - raiz, o = Math.floor(d / 12), k = notas.indexOf(pc(d)); return k < 0 ? -1 : k + o * notas.length; };
      const mostrar = (txt) => { est.innerHTML = txt; };
      function tocar(m, fuerza) {
        const f = P.fu, i = indiceDe(m);
        mostrar(i >= 0 ? `<b>${i + 1}</b>` : '');
        if (f[0] === 'g') {                                                  // una grabación, más aguda o más grave
          const n = +f[1], h = gp.tocarGrabacion(n, { velocidad: Math.pow(2, (m - (60 + clave())) / 12), volumen: fuerza });
          if (!h) gp.aviso(`Sample ${n}: vacío · 🎤`, 2200);
          return h || null;
        }
        if ((f === 'A' || f === 'B') && !(gp.estado() || {}).bandejas && !avisoB) { avisoB = true; gp.aviso(`Deck ${f} suena en DECKS (B). En la grilla usá All o un instrumento.`, 3200); }
        if (TR[f] && FIJA.on) { FIJA.m = m; TECS.forEach(x => x()); }
        return TR[f] ? TR[f].mantener(m - (60 + clave())) : null;   // lo que suena (todo, una bandeja o un instrumento) sube a esa nota, desde la base del tema
      }
      function dibujar() {
        preparar(); body.innerHTML = '';
        modo.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === P.modo));
        const W = full ? innerWidth : body.clientWidth || innerWidth, H = full ? body.clientHeight || (innerHeight - 70) : 0, acostado = full && innerWidth > innerHeight;
        const cfg = { inicio: () => raiz, enEscala: (m) => notas.includes(pc(m - raiz)), grado: (m) => { const i = indiceDe(m); return i >= 0 ? String(i + 1) : ''; }, raiz: (m) => pc(m - raiz) === 0 };
        if (P.modo === 'piano') {
          if (full && !acostado) { const a = piano(body, Object.assign({}, cfg, { inicio: () => raiz + 12 }), 1); const b = piano(body, cfg, 1); tocable(a, tocar); tocable(b, tocar); }   // parado: dos octavas, una arriba de la otra
          else tocable(piano(body, cfg, full ? 2 : 1), tocar);
          marcar(); return;
        }
        const g = document.createElement('div'); g.className = 'tk-g'; body.appendChild(g);
        const nc = full && acostado ? 12 : 8, nr = full ? Math.max(4, Math.min(9, Math.floor(H / 62))) : (innerHeight < 500 ? 4 : 5);
        g.style.setProperty('--nc', nc); g.style.setProperty('--nr', nr);
        const i0 = TR[P.fu] ? -3 * Math.floor(nr / 2) : 0;   // moviendo lo que suena: la nota base queda en la fila del medio (se puede bajar y subir)
        for (let f = nr - 1; f >= 0; f--) for (let c = 0; c < nc; c++) {
          const i = i0 + c + f * 3, d = document.createElement('div'), r = ((i % notas.length) + notas.length) % notas.length === 0;
          d.className = 'tk-c' + (r ? (Math.abs(Math.floor(i / notas.length)) % 2 ? ' oct' : ' raiz') : ''); d.dataset.m = midiDe(i); if (full && i >= 0) d.textContent = i + 1; g.appendChild(d);
        }
        tocable(g, tocar); marcar();
      }
      modo.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; P.modo = b.dataset.m; guardar(); dibujar(); });
      selE.addEventListener('change', () => { P.esc = selE.value; guardar(); dibujar(); });
      selF.addEventListener('change', () => { soltarTodo(); if (FIJA.on) { candado(false); candado(true); } P.fu = selF.value; guardar(); dibujar(); });   // otra fuente: lo trabado de antes vuelve a la normal
      el.querySelector('.tk-oct').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; P.oct = Math.max(-2, Math.min(2, P.oct + +b.dataset.d)); guardar(); dibujar(); mostrar(P.oct ? `octava ${P.oct > 0 ? '+' : ''}${P.oct}` : 'octava normal'); });
      let tam = innerWidth + 'x' + innerHeight;
      addEventListener('resize', () => { const t = innerWidth + 'x' + innerHeight; if (t !== tam) { tam = t; if (el.isConnected && el.offsetParent !== null) dibujar(); } });
      gp.cuando('track', () => { if (P.esc === 'tema') dibujar(); });
      return { dibujar };
    }

    // ---------- en la grilla: a pantalla completa ----------
    let vista = null;
    function abrirVista() {
      if (!vista) {
        const raizEl = document.createElement('div'); raizEl.className = 'tcs'; raizEl.hidden = true; raizEl.setAttribute('role', 'dialog'); raizEl.setAttribute('aria-label', 'Keys');
        gp.zona('pantalla').appendChild(raizEl);
        const t = armarTeclado(raizEl, 'grilla', `<button class="tk-rb tk-x" aria-label="Close">×</button><button class="tk-rb tk-pl" aria-label="Play / stop">${SVG_PLAY}</button>`);
        raizEl.querySelector('.tk-x').addEventListener('click', cerrarVista);
        const pl = raizEl.querySelector('.tk-pl');
        pl.addEventListener('click', () => { const st = gp.estado() || {}; if (st.tocando) gp.parar(); else gp.play(); });
        setInterval(() => { if (raizEl.hidden) return; const st = gp.estado() || {}; pl.innerHTML = st.tocando ? SVG_STOP : SVG_PLAY; pl.style.color = st.grabando ? '#ff5d5d' : ''; }, 300);
        vista = { el: raizEl, t };
      }
      vista.el.hidden = false; requestAnimationFrame(() => vista.t.dibujar());
      if (!pref.visto) { pref.visto = true; guardar(); gp.aviso('Mantené una tecla: lo que suena sube a esa nota. Arriba: GRID o PIANO, la escala y qué se mueve.', 4000); }
    }
    function cerrarVista() { soltarTodo(); if (vista) vista.el.hidden = true; }
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && vista && !vista.el.hidden) { e.preventDefault(); cerrarVista(); } }, true);

    if (typeof gp.panel !== 'function' || typeof gp.transponerSemitonos !== 'function') { gp.boton({ id: 'aviso', nombre: 'Keys', tocar() { gp.aviso('Keys necesita la versión nueva de PAMPAD. Recargá la página.', 3200); } }); return; }
    gp.panel({ nombre: 'Keys', armar(el) { armarTeclado(el, 'bandejas').dibujar(); } });
    gp.herramienta({ id: 'teclas', nombre: 'Keys', detalle: 'Teclado a pantalla completa: mientras mantenés una tecla, el tema sube a esa nota', abrir: abrirVista });
    if (typeof gp.ayuda === 'function') gp.ayuda([
      'Un teclado para tocar lo que ya suena: mientras mantenés una tecla, lo elegido sube a esa nota y al soltar vuelve. Elegí All, Deck A, Deck B, un instrumento o un sample.',
      'GRID: cada casilla es una nota. Hacia la derecha sube la escala y cada fila empieza tres notas más arriba. La roja del medio es la nota base del tema; las otras rojas y bordó son la misma más arriba o más abajo.',
      'PIANO: trabado a la escala, las teclas apagadas no suenan. Los números son los de la grilla de PAMPAD: el 1 es la nota base. ‹ › cambia de octava.',
      'Candado: trabado, lo que suena se queda en la última nota que tocaste aunque sueltes (otra tecla lo cambia, el 1 lo vuelve a la nota base). Si lo trabás con una tecla apretada, queda en esa. Destrabalo y vuelve a la normal.',
      'Escala: "Mood" usa las notas del MOOD del track, así siempre combina. En la grilla, Keys está en Menu > Tools.',
    ].join('\n'));
  },
});
