// TECLAS: modo teclado como el de Koala, para tocar lo que ya suena.
// - En las bandejas (botón TECLAS): mientras mantenés una tecla, la bandeja A, la B o las dos suben o bajan a esa nota
//   (como un loop en el teclado de Koala); al soltar vuelven. También puede tocar una de las 5 grabaciones.
// - En la grilla (menú, Herramientas, Teclas): a pantalla completa, para que las teclas sean grandes. Mueve todo el tema
//   a la nota que mantenés, o toca un instrumento (con REC prendido queda grabado) o una grabación.
// Dos formas de tocar, se elige arriba:
// - GRILLA: cada casilla es una nota; hacia la derecha sube la escala y cada fila empieza tres notas más arriba.
//   Las casillas rojas son la nota base, las bordó la misma una octava más arriba.
// - PIANO: trabado a la escala (las teclas que no combinan se ven apagadas y no suenan); los números son los de la
//   grilla de PAMPAD (el 1 es la nota base). ‹ › cambia de octava.
// ESCALA: la del tema (siempre combina), pentatónica, pentatónica mayor, mayor, menor, blues o árabe.
// Lo melódico (bajo, guitarra, acordes, melodía y las grabaciones puestas ahí) cambia de nota; la batería no.
(window.PAMPAD || window.GREENPAD).plugin({
  id: 'teclas',
  nombre: 'Teclas',
  autor: 'PAMPAD',
  version: '2.0',
  tipo: 'bandeja',
  descripcion: 'Modo teclado como el de Koala: mientras mantenés una tecla, lo que suena (una bandeja, las dos, o todo el tema en la grilla) sube a esa nota. En grilla de notas o piano trabado a la escala; también toca tus grabaciones. En la grilla, a pantalla completa.',

  setup(gp) {
    const KEY = 'pampad.teclas.v2';
    const ESCALAS = [
      ['tema', 'Del tema', null],
      ['penta', 'Pentatónica', [0, 3, 5, 7, 10]],
      ['pentaM', 'Pentatónica mayor', [0, 2, 4, 7, 9]],
      ['mayor', 'Mayor', [0, 2, 4, 5, 7, 9, 11]],
      ['menor', 'Menor', [0, 2, 3, 5, 7, 8, 10]],
      ['blues', 'Blues', [0, 3, 5, 6, 7, 10]],
      ['arabe', 'Árabe', [0, 1, 4, 5, 7, 8, 10]],
    ];
    const GRABS = [1, 2, 3, 4, 5].map(n => ['g' + n, 'Grabación ' + n]);
    const FUENTES = {   // [valor, nombre]
      bandejas: [['ambas', 'Las dos bandejas'], ['A', 'Bandeja A'], ['B', 'Bandeja B'], ...GRABS],
      grilla: [['todo', 'Todo el tema'], ['LD', 'Melodía'], ['GT', 'Guitarra'], ['CH', 'Acordes'], ['BS', 'Bajo'], ...GRABS],
    };
    const OCT = { LD: 60, GT: 48, CH: 48, BS: 36 };
    const pref = Object.assign({ b: { modo: 'grilla', esc: 'tema', fu: 'ambas', oct: 0 }, g: { modo: 'piano', esc: 'tema', fu: 'todo', oct: 0 }, visto: false },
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
    function transpositor(donde) {
      const pila = [];
      const aplicar = () => { const v = pila.length ? pila[pila.length - 1].s : 0; gp.transponerSemitonos(v, donde === 'todo' ? undefined : donde); return v; };
      return {
        mantener(semis) { const x = { s: semis }; pila.push(x); aplicar(); if (!(gp.estado() || {}).tocando) gp.play(); return { parar() { const i = pila.indexOf(x); if (i >= 0) pila.splice(i, 1); aplicar(); } }; },
        soltarTodo() { pila.length = 0; aplicar(); },
      };
    }
    const TR = { ambas: transpositor('ambas'), A: transpositor('A'), B: transpositor('B'), todo: transpositor('todo') };
    const soltarTodo = () => Object.values(TR).forEach(t => t.soltarTodo());
    gp.cuando('stop', soltarTodo);

    // ---------- arma un teclado (en la hoja de las bandejas o a pantalla completa) ----------
    // lugar: 'bandejas' o 'grilla'
    function armarTeclado(el, lugar, extra) {
      const P = pref[lugar === 'bandejas' ? 'b' : 'g'], fuentes = FUENTES[lugar], full = lugar === 'grilla';
      el.innerHTML = `<div class="tk-top">${extra || ''}<span class="tk-modo"><button data-m="grilla">GRILLA</button><button data-m="piano">PIANO</button></span>
        <select class="tk-esc" aria-label="Escala">${ESCALAS.map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select>
        <select class="tk-fu" aria-label="Qué suena">${fuentes.map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select>
        <span class="tk-oct"><button data-d="-1" aria-label="Bajar una octava">‹</button>OCT<button data-d="1" aria-label="Subir una octava">›</button></span><span class="tk-est"></span></div><div class="tk-body"></div>`;
      const body = el.querySelector('.tk-body'), selE = el.querySelector('.tk-esc'), selF = el.querySelector('.tk-fu'), modo = el.querySelector('.tk-modo'), est = el.querySelector('.tk-est');
      if (!fuentes.some(f => f[0] === P.fu)) P.fu = fuentes[0][0];
      selE.value = P.esc; selF.value = P.fu;
      let notas = [0, 3, 5, 7, 10], raiz = 60, alt = [];
      const inst = () => OCT[P.fu] != null;
      function preparar() {
        notas = escala(P);
        alt = []; if (inst() && typeof gp.alturas === 'function') try { alt = gp.alturas(P.fu).map(f => Math.round(ftom(f))); } catch {}
        raiz = (alt.length ? alt[0] : (inst() ? OCT[P.fu] : 60) + clave()) + P.oct * 12;   // la nota base, en la octava del sonido (el 1 de la grilla)
      }
      const midiDe = (i) => raiz + notas[((i % notas.length) + notas.length) % notas.length] + 12 * Math.floor(i / notas.length);
      const indiceDe = (m) => { const d = m - raiz, o = Math.floor(d / 12), k = notas.indexOf(pc(d)); return k < 0 ? -1 : k + o * notas.length; };
      const mostrar = (txt) => { est.innerHTML = txt; };
      function tocar(m, fuerza) {
        const f = P.fu, i = indiceDe(m);
        mostrar(i >= 0 ? `<b>${i + 1}</b>` : '');
        if (f[0] === 'g') {                                                  // una grabación, más aguda o más grave
          const n = +f[1], h = gp.tocarGrabacion(n, { velocidad: Math.pow(2, (m - (60 + clave())) / 12), volumen: fuerza });
          if (!h) gp.aviso(`La grabación ${n} está vacía. Grabala con el botón del micrófono.`, 2600);
          return h || null;
        }
        if (TR[f]) return TR[f].mantener(m - (60 + clave()));                // lo que suena sube a esa nota (desde la base del tema)
        const st = gp.estado() || {}, a = alt.indexOf(m);
        if (a >= 0 && a < 8 && st.tocando && st.grabando) { gp.enVivo(f, a + 1); return null; }   // instrumento con REC: queda en la grilla
        const hz = f === 'CH' && i >= 0 ? [0, 2, 4].map(k => mtof(midiDe(i + k))) : [mtof(m)];
        return gp.tocarNotas(f, hz, { dur: 8, volumen: fuerza });
      }
      function dibujar() {
        preparar(); body.innerHTML = '';
        modo.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === P.modo));
        const W = full ? innerWidth : body.clientWidth || innerWidth, H = full ? body.clientHeight || (innerHeight - 70) : 0, acostado = full && innerWidth > innerHeight;
        const cfg = { inicio: () => raiz, enEscala: (m) => notas.includes(pc(m - raiz)), grado: (m) => { const i = indiceDe(m); return i >= 0 ? String(i + 1) : ''; }, raiz: (m) => pc(m - raiz) === 0 };
        if (P.modo === 'piano') {
          if (full && !acostado) { const a = piano(body, Object.assign({}, cfg, { inicio: () => raiz + 12 }), 1); const b = piano(body, cfg, 1); tocable(a, tocar); tocable(b, tocar); }   // parado: dos octavas, una arriba de la otra
          else tocable(piano(body, cfg, full ? 2 : 1), tocar);
          return;
        }
        const g = document.createElement('div'); g.className = 'tk-g'; body.appendChild(g);
        const nc = full && acostado ? 12 : 8, nr = full ? Math.max(4, Math.min(9, Math.floor(H / 62))) : (innerHeight < 500 ? 4 : 5);
        g.style.setProperty('--nc', nc); g.style.setProperty('--nr', nr);
        const i0 = TR[P.fu] ? -3 * Math.floor(nr / 2) : 0;   // moviendo lo que suena: la nota base queda en la fila del medio (se puede bajar y subir)
        for (let f = nr - 1; f >= 0; f--) for (let c = 0; c < nc; c++) {
          const i = i0 + c + f * 3, d = document.createElement('div'), r = ((i % notas.length) + notas.length) % notas.length === 0;
          d.className = 'tk-c' + (r ? (Math.abs(Math.floor(i / notas.length)) % 2 ? ' oct' : ' raiz') : ''); d.dataset.m = midiDe(i); if (full && i >= 0) d.textContent = i + 1; g.appendChild(d);
        }
        tocable(g, tocar);
      }
      modo.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; P.modo = b.dataset.m; guardar(); dibujar(); });
      selE.addEventListener('change', () => { P.esc = selE.value; guardar(); dibujar(); });
      selF.addEventListener('change', () => { soltarTodo(); P.fu = selF.value; guardar(); dibujar(); });
      el.querySelector('.tk-oct').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; P.oct = Math.max(-2, Math.min(2, P.oct + +b.dataset.d)); guardar(); dibujar(); mostrar(P.oct ? `octava ${P.oct > 0 ? '+' : ''}${P.oct}` : 'octava normal'); });
      let tam = innerWidth + 'x' + innerHeight;
      addEventListener('resize', () => { const t = innerWidth + 'x' + innerHeight; if (t !== tam) { tam = t; if (el.isConnected && el.offsetParent !== null) dibujar(); } });
      gp.cuando('track', () => { if (P.esc === 'tema' || inst()) dibujar(); });
      return { dibujar };
    }

    // ---------- en la grilla: a pantalla completa ----------
    let vista = null;
    function abrirVista() {
      if (!vista) {
        const raizEl = document.createElement('div'); raizEl.className = 'tcs'; raizEl.hidden = true; raizEl.setAttribute('role', 'dialog'); raizEl.setAttribute('aria-label', 'Teclas');
        gp.zona('pantalla').appendChild(raizEl);
        const t = armarTeclado(raizEl, 'grilla', `<button class="tk-rb tk-x" aria-label="Cerrar Teclas">×</button><button class="tk-rb tk-pl" aria-label="Play o parar">${SVG_PLAY}</button>`);
        raizEl.querySelector('.tk-x').addEventListener('click', cerrarVista);
        const pl = raizEl.querySelector('.tk-pl');
        pl.addEventListener('click', () => { const st = gp.estado() || {}; if (st.tocando) gp.parar(); else gp.play(); });
        setInterval(() => { if (raizEl.hidden) return; const st = gp.estado() || {}; pl.innerHTML = st.tocando ? SVG_STOP : SVG_PLAY; pl.style.color = st.grabando ? '#ff5d5d' : ''; }, 300);
        vista = { el: raizEl, t };
      }
      vista.el.hidden = false; requestAnimationFrame(() => vista.t.dibujar());
      if (!pref.visto) { pref.visto = true; guardar(); gp.aviso('Mantené una tecla: todo lo melódico del tema sube a esa nota. Arriba elegís grilla o piano, la escala y qué suena.', 4600); }
    }
    function cerrarVista() { soltarTodo(); if (vista) vista.el.hidden = true; }
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && vista && !vista.el.hidden) { e.preventDefault(); cerrarVista(); } }, true);

    if (typeof gp.panel !== 'function' || typeof gp.transponerSemitonos !== 'function') { gp.boton({ id: 'aviso', nombre: 'Teclas', tocar() { gp.aviso('Teclas necesita la versión nueva de PAMPAD. Recargá la página.', 3200); } }); return; }
    gp.panel({ nombre: 'Teclas', armar(el) { armarTeclado(el, 'bandejas').dibujar(); } });
    gp.herramienta({ id: 'teclas', nombre: 'Teclas', detalle: 'Teclado a pantalla completa: mientras mantenés una tecla, todo el tema sube a esa nota; o tocá un instrumento o una grabación', abrir: abrirVista });
    if (typeof gp.ayuda === 'function') gp.ayuda([
      'Un teclado como el de Koala para tocar lo que ya suena: mientras mantenés una tecla, la bandeja elegida (o las dos) sube a esa nota; al soltar vuelve. La batería no cambia. También puede tocar una de tus grabaciones, más aguda o más grave según la tecla.',
      'GRILLA: cada casilla es una nota. Hacia la derecha sube la escala y cada fila empieza tres notas más arriba. Las rojas son la nota base del tema; las bordó, la misma una octava más arriba.',
      'PIANO: trabado a la escala, las teclas apagadas no suenan. Los números son los de la grilla de PAMPAD: el 1 es la nota base. ‹ › cambia de octava.',
      'ESCALA: "Del tema" usa las notas del ambiente del track, así siempre combina. En la grilla, Teclas está en el menú, Herramientas, a pantalla completa.',
    ].join('\n'));
  },
});
