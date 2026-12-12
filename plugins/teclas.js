// TECLAS: modo teclado como el de Koala, en las bandejas (botón TECLAS) y en la grilla (Herramientas, Piano).
// En las bandejas hay dos formas de tocar, se elige arriba:
// - GRILLA: cada casilla es una nota; hacia la derecha sube la escala y cada fila empieza tres notas más arriba.
//   Las casillas rojas son la nota base, las bordó la misma una octava más arriba.
// - PIANO: una octava de piano (con ‹ › o − + se cambia). Trabado a la escala: las teclas que no combinan se ven
//   apagadas y no suenan. Los números son los mismos de la grilla de PAMPAD (el 1 es la nota base).
// - ESCALA: la del tema (siempre combina con lo que suena), pentatónica, pentatónica mayor, mayor, menor, blues o árabe.
// - SONIDO: melodía, guitarra, acordes o bajo (con el estilo que tengan en el track) o una de las 5 grabaciones.
// - Mientras mantenés, la nota se sostiene; al soltar se corta. En el piano, tocar más arriba en la tecla suena más
//   suave y más abajo más fuerte. Deslizando el dedo va tocando cada tecla que cruza; varios dedos arman acordes.
// En la grilla (menú, Herramientas, Piano): un piano abajo de la grilla con las notas del instrumento elegido en el
// track. Con REC prendido, lo que tocás del 1 al 8 queda grabado en la grilla.
(window.PAMPAD || window.GREENPAD).plugin({
  id: 'teclas',
  nombre: 'Teclas',
  autor: 'PAMPAD',
  version: '1.1',
  tipo: 'bandeja',
  descripcion: 'Modo teclado como el de Koala: en las bandejas, una grilla de notas o un piano trabado a la escala (la del tema, pentatónica, blues...) con un instrumento o tus grabaciones; y en la grilla, un piano para tocar y grabar en vivo.',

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
    const INST = [['LD', 'Melodía', 60], ['GT', 'Guitarra', 48], ['CH', 'Acordes', 48], ['BS', 'Bajo', 36]];
    const SONIDOS = [...INST, ...[1, 2, 3, 4, 5].map(n => ['g' + n, 'Grabación ' + n, 60])];
    const pref = Object.assign({ esc: 'tema', son: 'LD', oct: 0, modo: 'grilla', pSon: 'LD', pOct: 0, abierta: false, min: false, visto: false },
      (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } })());
    const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch {} };
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12), ftom = (f) => 69 + 12 * Math.log2(f / 440);
    const pc = (m) => ((Math.round(m) % 12) + 12) % 12;
    const clave = () => ((gp.estado() || {}).notaBase || 0);

    gp.estilo(`
.tk-top{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:2px 0 8px}
.tk-top select{height:32px;min-width:0;max-width:40%;padding:0 26px 0 10px;border:0;border-radius:999px;background:var(--chip);color:var(--cy);font:800 12px var(--font);letter-spacing:.04em;-webkit-appearance:none;appearance:none;
  background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);background-position:calc(100% - 13px) 14px,calc(100% - 8px) 14px;background-size:5px 5px;background-repeat:no-repeat}
.tk-modo{display:flex;border-radius:999px;background:var(--chip);padding:2px}
.tk-modo button{height:28px;padding:0 10px;border:0;border-radius:999px;background:none;color:var(--ink2);font:800 11px var(--font);letter-spacing:.06em}
.tk-modo button.on{background:var(--cy);color:var(--acc-ink)}
.tk-oct{margin-left:auto;display:flex;align-items:center;gap:4px;font-size:10px;font-weight:800;letter-spacing:.1em;color:var(--ink)}
.tk-oct button{width:30px;height:30px;border:0;border-radius:50%;background:var(--chip);color:var(--ink2);font:800 16px/30px var(--font);padding:0}
.tk-g{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.tk-c{height:42px;border-radius:7px;background:var(--pad);box-shadow:inset 0 0 0 1px var(--line);transition:background .05s}
.tk-c.raiz{background:#e0284c}
.tk-c.oct{background:#7a1730}
.tk-c.on{background:#f4f4f4}
#dj.ds .tk-c{height:34px}
.tk-p{position:relative;height:150px;display:flex;gap:3px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#dj.ds .tk-p{height:120px}
.tk-w{position:relative;flex:1;border-radius:0 0 9px 9px;background:#eceeea;box-shadow:inset 0 -5px 0 #c9cdc6;display:flex;align-items:flex-end;justify-content:center;padding-bottom:9px;font:800 14px var(--font);color:#5d6560;transition:background .05s}
.tk-b{position:absolute;top:0;width:calc(100% / var(--nb,8) * .62);height:60%;z-index:1;transform:translateX(-50%);border-radius:0 0 7px 7px;background:#1b211d;box-shadow:inset 0 -4px 0 #000,0 2px 4px rgba(0,0,0,.4);display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px;font:800 11px var(--font);color:#c9d2cc}
.tk-w.off{background:#8d928e;box-shadow:inset 0 -5px 0 #737873;color:transparent}
.tk-b.off{background:#3a403c;box-shadow:none;color:transparent}
.tk-w.raiz{background:#ffd5de;color:#c51e44}
.tk-b.raiz{background:#7a1730;color:#fff}
.tk-w.on{background:var(--cy);color:var(--acc-ink)}
.tk-b.on{background:var(--cy);color:var(--acc-ink)}
.pno{position:fixed;z-index:5;left:8px;right:8px;bottom:calc(8px + var(--grd-h,0px) + var(--tcl-h,0px) + env(safe-area-inset-bottom));max-width:460px;margin:0 auto;display:flex;flex-direction:column;gap:6px;padding:7px 8px 8px;border-radius:18px;background:color-mix(in srgb,var(--drawer) 94%,transparent);box-shadow:var(--shadow),inset 0 0 0 1px var(--line);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-family:var(--font);color:var(--ink2)}
.pno[hidden],.pno-dot[hidden]{display:none}
.pno-h{display:flex;align-items:center;gap:6px}
.pno-h b{font-size:11px;letter-spacing:.12em;color:var(--ink)}
.pno-h select{height:28px;padding:0 24px 0 10px;border:0;border-radius:999px;background:var(--chip);color:var(--cy);font:800 12px var(--font);-webkit-appearance:none;appearance:none;
  background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);background-position:calc(100% - 12px) 12px,calc(100% - 7px) 12px;background-size:5px 5px;background-repeat:no-repeat}
.pno-h .rec{font-size:10px;font-weight:800;letter-spacing:.08em;color:#ff5d5d;margin-left:4px}
.pno-h .sp{flex:1}
.pno-h button{flex:none;height:28px;min-width:28px;padding:0 8px;border:0;border-radius:999px;background:var(--chip);color:var(--ink2);font:800 13px var(--font)}
.pno .tk-p{height:118px}
.pno-dot{position:fixed;z-index:5;right:12px;bottom:calc(12px + var(--grd-h,0px) + var(--tcl-h,0px) + env(safe-area-inset-bottom));width:50px;height:50px;border:0;border-radius:50%;background:var(--drawer);color:var(--cy);box-shadow:var(--shadow),inset 0 0 0 1px var(--line);font:800 20px var(--font)}
html.pno-pad body #app.v main#stage{padding-bottom:calc(var(--grd-h,0px) + var(--tcl-h,0px) + var(--pno-h,150px) + 22px)}
html.pno-pad body #app:not(.v) main#stage{padding-bottom:calc(var(--grd-h,0px) + var(--tcl-h,0px) + var(--pno-h,150px) + 16px)}
`);

    // ---------- el piano: una octava desde la nota base (con ‹ › se cambia de octava) ----------
    // cfg: { inicio() (la nota base de abajo, en midi), enEscala(m), grado(m) (número a mostrar o ''), raiz(m), tocar(m, fuerza) -> { parar } }
    const NEGRA = new Set([1, 3, 6, 8, 10]);
    function piano(host, cfg) {
      const p = document.createElement('div'); p.className = 'tk-p'; host.appendChild(p);
      const vivos = new Map();
      function dibujar() {
        p.innerHTML = ''; const r0 = cfg.inicio();
        let lo = r0, hi = r0 + 12; if (NEGRA.has(pc(lo))) lo--; if (NEGRA.has(pc(hi))) hi++;   // empieza y termina en tecla blanca
        const tecla = (cls, m) => { const d = document.createElement('div'); d.className = cls; d.dataset.m = m; if (!cfg.enEscala(m)) d.classList.add('off'); else { d.textContent = cfg.grado(m); if (cfg.raiz(m)) d.classList.add('raiz'); } return d; };
        const blancas = []; for (let m = lo; m <= hi; m++) if (!NEGRA.has(pc(m))) blancas.push(m);
        p.style.setProperty('--nb', blancas.length);
        blancas.forEach(m => p.appendChild(tecla('tk-w', m)));
        for (let m = lo; m <= hi; m++) if (NEGRA.has(pc(m))) { const i = blancas.indexOf(m - 1) + 1, d = tecla('tk-b', m); d.style.left = (i / blancas.length * 100) + '%'; p.appendChild(d); }
      }
      const bajo = (e) => { const d = document.elementFromPoint(e.clientX, e.clientY); return d && p.contains(d) && d.dataset.m ? d : null; };
      function entrar(id, d, e) {
        const x = vivos.get(id) || {}; if (x.d === d) return;
        if (x.d) { x.d.classList.remove('on'); if (x.son && x.son.parar) x.son.parar(); }
        x.d = d; x.son = null;
        if (d && !d.classList.contains('off')) {
          const r = d.getBoundingClientRect(), fuerza = Math.max(.3, Math.min(1, .3 + .7 * (e.clientY - r.top) / r.height));   // más abajo, más fuerte
          d.classList.add('on'); x.son = cfg.tocar(+d.dataset.m, fuerza);
        }
        vivos.set(id, x);
      }
      p.addEventListener('pointerdown', (e) => { const d = bajo(e); if (!d) return; e.preventDefault(); try { p.setPointerCapture(e.pointerId); } catch {} entrar(e.pointerId, d, e); });
      p.addEventListener('pointermove', (e) => { if (vivos.has(e.pointerId)) entrar(e.pointerId, bajo(e), e); });
      const fin = (e) => { const x = vivos.get(e.pointerId); if (!x) return; vivos.delete(e.pointerId); if (x.d) x.d.classList.remove('on'); if (x.son && x.son.parar) x.son.parar(); };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => p.addEventListener(ev, fin));
      p.addEventListener('contextmenu', (e) => e.preventDefault());
      dibujar();
      return { dibujar };
    }

    // ---------- en las bandejas ----------
    function escala() {
      const e = ESCALAS.find(x => x[0] === pref.esc) || ESCALAS[0];
      if (e[2]) return e[2];
      try { // la del tema: las raíces de los acordes 1 a 7 del track (son las notas del ambiente)
        if (typeof gp.acorde !== 'function') return ESCALAS[1][2];
        const r = [1, 2, 3, 4, 5, 6, 7].map(v => gp.acorde(v)[0]), m0 = ftom(r[0]);
        const l = [...new Set(r.map(f => pc(ftom(f) - m0)))].sort((a, b) => a - b);
        return l.length >= 5 ? l : ESCALAS[1][2];
      } catch { return ESCALAS[1][2]; }
    }
    function sonar(midis, fuerza) {                                          // midis: una nota o tres (acorde)
      const s = pref.son, son = SONIDOS.find(x => x[0] === s) || SONIDOS[0];
      if (s[0] === 'g') {
        const n = +s[1], h = gp.tocarGrabacion(n, { velocidad: Math.pow(2, (midis[0] - (son[2] + clave())) / 12), volumen: fuerza });
        if (!h) gp.aviso(`La grabación ${n} está vacía. Grabala con el botón del micrófono.`, 2600);
        return h || null;
      }
      return gp.tocarNotas(s, midis.map(mtof), { dur: 8, volumen: fuerza });   // se sostiene hasta soltar
    }
    function armar(el) {
      el.innerHTML = `<div class="tk-top"><span class="tk-modo"><button data-m="grilla">GRILLA</button><button data-m="piano">PIANO</button></span>
        <select class="tk-esc" aria-label="Escala">${ESCALAS.map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select>
        <select class="tk-son" aria-label="Sonido">${SONIDOS.map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select>
        <span class="tk-oct"><button data-d="-1" aria-label="Bajar una octava">‹</button>OCT<button data-d="1" aria-label="Subir una octava">›</button></span></div><div class="tk-body"></div>`;
      const body = el.querySelector('.tk-body'), selE = el.querySelector('.tk-esc'), selS = el.querySelector('.tk-son'), modo = el.querySelector('.tk-modo');
      selE.value = pref.esc; selS.value = pref.son;
      let notas = [0, 3, 5, 7, 10], base = 60;
      function preparar() { notas = escala(); const s = SONIDOS.find(x => x[0] === pref.son) || SONIDOS[0]; base = s[2] + clave() + pref.oct * 12; }
      const midiDe = (i) => base + notas[i % notas.length] + 12 * Math.floor(i / notas.length);
      const indiceDe = (m) => { const d = m - base, o = Math.floor(d / 12), k = notas.indexOf(pc(d)); return k < 0 ? -1 : k + o * notas.length; };
      function dibujar() {
        preparar(); body.innerHTML = '';
        modo.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === pref.modo));
        if (pref.modo === 'piano') {
          piano(body, {
            inicio: () => base,
            enEscala: (m) => notas.includes(pc(m - base)),
            grado: (m) => { const i = indiceDe(m); return i >= 0 ? String(i + 1) : ''; },   // 1 es la nota base, como en la grilla
            raiz: (m) => pc(m - base) === 0,
            tocar: (m, f) => { const i = indiceDe(m); return sonar(pref.son === 'CH' && i >= 0 ? [0, 2, 4].map(k => midiDe(i + k)) : [m], f); },
          });
          return;
        }
        const g = document.createElement('div'); g.className = 'tk-g'; body.appendChild(g);
        const filas = innerHeight < 500 ? 4 : 5, vivos = new Map();
        for (let f = filas - 1; f >= 0; f--) for (let c = 0; c < 8; c++) {
          const i = c + f * 3, d = document.createElement('div'); d.className = 'tk-c' + (i % notas.length === 0 ? (Math.floor(i / notas.length) % 2 ? ' oct' : ' raiz') : ''); d.dataset.i = i; g.appendChild(d);
        }
        const celda = (e) => { const d = document.elementFromPoint(e.clientX, e.clientY); return d && d.classList && d.classList.contains('tk-c') && g.contains(d) ? d : null; };
        function entrar(id, d) {
          const x = vivos.get(id) || {}; if (x.d === d) return;
          if (x.d) { x.d.classList.remove('on'); if (x.son && x.son.parar) x.son.parar(); }
          x.d = d; x.son = null;
          if (d) { d.classList.add('on'); const i = +d.dataset.i; x.son = sonar(pref.son === 'CH' ? [0, 2, 4].map(k => midiDe(i + k)) : [midiDe(i)], .9); }
          vivos.set(id, x);
        }
        g.addEventListener('pointerdown', (e) => { const d = celda(e); if (!d) return; e.preventDefault(); try { g.setPointerCapture(e.pointerId); } catch {} entrar(e.pointerId, d); });
        g.addEventListener('pointermove', (e) => { if (vivos.has(e.pointerId)) entrar(e.pointerId, celda(e)); });
        const fin = (e) => { const x = vivos.get(e.pointerId); if (!x) return; vivos.delete(e.pointerId); if (x.d) x.d.classList.remove('on'); if (x.son && x.son.parar) x.son.parar(); };
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => g.addEventListener(ev, fin));
        g.addEventListener('contextmenu', (e) => e.preventDefault());
      }
      modo.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; pref.modo = b.dataset.m; guardar(); dibujar(); });
      selE.addEventListener('change', () => { pref.esc = selE.value; guardar(); dibujar(); });
      selS.addEventListener('change', () => { pref.son = selS.value; guardar(); dibujar(); });
      el.querySelector('.tk-oct').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; pref.oct = Math.max(-2, Math.min(2, pref.oct + +b.dataset.d)); guardar(); dibujar(); gp.aviso(pref.oct ? `Octava ${pref.oct > 0 ? '+' : ''}${pref.oct}` : 'Octava normal', 900); });
      let filasAntes = innerHeight < 500;
      addEventListener('resize', () => { const f = innerHeight < 500; if (f !== filasAntes) { filasAntes = f; dibujar(); } });
      gp.cuando('track', () => { if (pref.esc === 'tema') dibujar(); });
      dibujar();
    }

    // ---------- en la grilla: un piano abajo, con las notas del instrumento en el track ----------
    function dock() {
      const ui = gp.zona('pantalla');
      const box = document.createElement('div'); box.className = 'pno'; box.hidden = true; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Piano');
      box.innerHTML = `<div class="pno-h"><b>PIANO</b><select aria-label="Instrumento">${INST.map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select><span class="rec" hidden>● GRABA</span><span class="sp"></span>
        <button data-d="-1" aria-label="Bajar una octava">‹</button><button data-d="1" aria-label="Subir una octava">›</button><button class="pmin" aria-label="Achicar">–</button><button class="px" aria-label="Cerrar el piano">×</button></div><div class="pno-k"></div>`;
      const dot = document.createElement('button'); dot.className = 'pno-dot'; dot.hidden = true; dot.textContent = '♪'; dot.setAttribute('aria-label', 'Mostrar el piano');
      ui.appendChild(box); ui.appendChild(dot);
      const sel = box.querySelector('select'), recEl = box.querySelector('.rec'), cont = box.querySelector('.pno-k');
      sel.value = pref.pSon;
      let alt = [], pz = null;   // alturas 1 a 15 del instrumento, en midi
      const prep = () => { try { alt = gp.alturas(pref.pSon).map(f => Math.round(ftom(f))); } catch { alt = []; } };
      const c0 = () => (alt[0] || 60) + pref.pOct * 12;   // desde la altura 1 del instrumento
      function dibujar() {
        prep(); cont.innerHTML = '';
        const pcs = new Set(alt.map(pc));
        pz = piano(cont, {
          inicio: c0,
          enEscala: (m) => pcs.has(pc(m)),
          grado: (m) => { const i = alt.indexOf(m); return i >= 0 ? String(i + 1) : ''; },   // del 1 al 8 se graban en la grilla
          raiz: (m) => pc(m) === pc(alt[0] || 0),
          tocar(m, f) {
            const i = alt.indexOf(m), st = gp.estado() || {};
            if (i >= 0 && i < 8 && st.tocando && st.grabando) { gp.enVivo(pref.pSon, i + 1); return null; }   // con REC: queda en la grilla
            const hz = pref.pSon === 'CH' && i >= 0 ? [0, 2, 4].map(k => mtof(alt[Math.min(alt.length - 1, i + k)])) : [mtof(m)];
            return gp.tocarNotas(pref.pSon, hz, { dur: 8, volumen: f });
          },
        });
      }
      function medir() {
        const h = box.hidden ? 0 : box.offsetHeight, on = h > 0 && innerHeight > 520;
        document.documentElement.style.setProperty('--pno-h', h + 'px');
        if (document.documentElement.classList.contains('pno-pad') !== on) { document.documentElement.classList.toggle('pno-pad', on); dispatchEvent(new Event('resize')); }
      }
      function ver() {
        const board = document.getElementById('board'), enGrilla = !!board && !board.hidden, quiere = pref.abierta && enGrilla;
        const d = !(quiere && !pref.min), o = !(quiere && pref.min);
        if (box.hidden !== d || dot.hidden !== o) { box.hidden = d; dot.hidden = o; if (!d) dibujar(); requestAnimationFrame(medir); }
        if (!box.hidden) { const st = gp.estado() || {}; recEl.hidden = !(st.grabando); }
      }
      function abrir() {
        pref.abierta = true; pref.min = false; guardar(); ver();
        if (box.hidden) gp.aviso('El piano aparece en la grilla. Volvé a la vista de la grilla para usarlo.', 2800);
        else if (!pref.visto) { pref.visto = true; guardar(); gp.aviso('Tocá las teclas encendidas: son las notas del instrumento en este track. Con REC prendido, lo que tocás queda en la grilla.', 4400); }
      }
      function cerrar() { pref.abierta = false; guardar(); ver(); gp.aviso('Piano cerrado. Se vuelve a abrir desde el menú, en Herramientas.', 2400); }
      sel.addEventListener('change', () => { pref.pSon = sel.value; guardar(); dibujar(); });
      box.querySelector('.pno-h').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-d]'); if (!b) return;
        pref.pOct = Math.max(-2, Math.min(2, pref.pOct + +b.dataset.d)); guardar(); dibujar();
      });
      box.querySelector('.pmin').addEventListener('click', () => { pref.min = true; guardar(); ver(); });
      box.querySelector('.px').addEventListener('click', cerrar);
      dot.addEventListener('click', () => { pref.min = false; guardar(); ver(); });
      gp.cuando('track', () => { if (!box.hidden) dibujar(); });
      gp.cuando('cambio', () => { if (!box.hidden) { const a = alt.join(); prep(); if (alt.join() !== a) dibujar(); } });
      addEventListener('resize', () => requestAnimationFrame(medir));
      setInterval(() => { if (pref.abierta) ver(); }, 400);
      gp.herramienta({ id: 'piano', nombre: 'Piano', detalle: 'Un piano abajo de la grilla con las notas del instrumento en el track; con REC prendido, lo que tocás queda grabado',
        abrir() { if (pref.abierta && !pref.min && !box.hidden) cerrar(); else abrir(); } });
      if (pref.abierta) setTimeout(ver, 300);
    }

    if (typeof gp.panel !== 'function' || typeof gp.tocarNotas !== 'function') { gp.boton({ id: 'aviso', nombre: 'Teclas', tocar() { gp.aviso('Teclas necesita la versión nueva de PAMPAD. Recargá la página.', 3200); } }); return; }
    gp.panel({ nombre: 'Teclas', armar });
    if (typeof gp.alturas === 'function') dock();
    if (typeof gp.ayuda === 'function') gp.ayuda([
      'Un teclado como el de Koala, con dos formas de tocar: GRILLA y PIANO.',
      'GRILLA: cada casilla es una nota. Hacia la derecha sube la escala y cada fila empieza tres notas más arriba que la de abajo. Las casillas rojas son la nota base; las bordó, la misma una octava más arriba.',
      'PIANO: una octava (‹ › cambia de octava). Está trabado a la escala: las teclas apagadas no combinan y no suenan. Los números son los de la grilla de PAMPAD: el 1 es la nota base. Más abajo en la tecla suena más fuerte, más arriba más suave.',
      'ESCALA: "Del tema" usa las notas del ambiente del track, así siempre combina con lo que suena. SONIDO: melodía, guitarra, acordes o bajo con el estilo del track, o una de tus grabaciones.',
      'Mientras mantenés, la nota se sostiene; al soltar se corta. Deslizá el dedo para tocar varias seguidas, o apoyá varios dedos para un acorde. En la grilla también hay un piano: menú, Herramientas, Piano.',
    ].join('\n'));
  },
});
