// GRABADORA: las 5 grabaciones del micrófono a mano, abajo de la grilla, mientras armás el tema.
// - Mantené apretado un número para grabar ahí (hasta 8 segundos); al soltar queda guardada.
// - Tocá un número para elegirlo y escucharlo.
// - Tocá un instrumento de la fila de abajo (está alineada con las columnas de la grilla) para que suene
//   con la grabación elegida. Después marcás sus cuadros en la grilla como siempre.
// - "Todos los tracks": la grabación queda puesta en ese instrumento en los 8 tracks, para temas largos
//   (intro, estrofa, estribillo...) sin tener que ponerla track por track.
// - Si volvés a grabar un número que ya estaba en uso, se cambia solo en los instrumentos y tracks donde estaba.
// - LOOP (con el dado), abajo: arma un ritmo para la grabación elegida en el instrumento que la tiene, en este track
//   (o en todos, con "Todos los tracks"). Tiene en cuenta cuánto dura: unos la repiten entera, otros pican el principio
//   y siempre dejan lugar para que se escuche completa al menos una vez. Cada toque, otro; deshacer vuelve atrás.
// - El lápiz abre el editor de grabaciones (trozos, efectos y tono) en la grabación elegida.
// - "–" la achica a un botón redondo; "×" la cierra (se vuelve a abrir desde el menú, Herramientas).

(window.PAMPAD || window.GREENPAD).plugin({
  id: 'grabadora',
  nombre: 'Grabadora',
  autor: 'PAMPAD',
  version: '1.1',
  tipo: 'herramienta',
  descripcion: 'Las 5 grabaciones siempre a mano abajo de la grilla: mantené un número para grabar, tocalo para escuchar, tocá un instrumento para usarla (en este track o en todos) y LOOP arma ritmos con ella según lo que dura.',

  setup(gp) {
    const KEY = 'pampad.grabadora.v1', LETS = 'ABCDEFGH', PIS = gp.pistas, N = 5, MAX = 8, HOLD = 280;
    const NOMBRES = ['bombo', 'caja', 'hi-hat', 'percu', 'bajo', 'guitarra', 'acordes', 'melodía'];
    const NECESITA = ['grabacionDe', 'ondaGrabacion', 'abrirGrabaciones', 'usarGrabacion', 'grabar', 'pararGrabacion', 'misGrabaciones', 'ultimaGrabacion', 'grabacionLargo', 'notas', 'ponerNotas', 'marcarDeshacer'];
    const MEL = [false, false, false, false, true, true, true, true];   // bajo, guitarra, acordes y melodía: el número es la altura
    const DADO = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="2" y="2" width="12" height="12" rx="3"/><circle cx="5.5" cy="5.5" r=".9" fill="currentColor" stroke="none"/><circle cx="10.5" cy="10.5" r=".9" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r=".9" fill="currentColor" stroke="none"/></svg>';
    const MIC = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="5.5" y="1.8" width="5" height="8" rx="2.5"/><path d="M3.2 7.6a4.8 4.8 0 009.6 0M8 12.4v2.2"/></svg>';
    const LAPIZ = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 2.6l2.8 2.8L5.6 13.2l-3.4.6.6-3.4z"/></svg>';

    gp.estilo(`
.grd{position:fixed;z-index:5;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));max-width:460px;margin:0 auto;display:flex;flex-direction:column;gap:7px;padding:8px 8px 7px;border-radius:18px;background:color-mix(in srgb,var(--drawer) 94%,transparent);box-shadow:var(--shadow),inset 0 0 0 1px var(--line);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-family:var(--font);color:var(--ink2);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.grd[hidden],.grd-dot[hidden]{display:none}
.grd button{font-family:var(--font);-webkit-tap-highlight-color:transparent;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.grd-h{display:flex;align-items:center;gap:6px;min-height:30px}
.grd-t{display:flex;align-items:center;gap:6px;flex:1;min-width:0;font-size:11px;font-weight:800;letter-spacing:.12em;color:var(--ink);white-space:nowrap;overflow:hidden}
.grd-t svg{width:16px;height:16px;color:var(--red);flex:none}
.grd-t b{color:var(--ink2);letter-spacing:.04em;font-size:13px}
.grd-h button{height:30px;min-width:30px;padding:0 10px;border:0;border-radius:999px;background:var(--chip);color:var(--ink2);font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:6px;flex:none}
.grd-h button svg{width:15px;height:15px}
.grd-h .grd-ic{padding:0;width:30px}
.grd-todos i{width:14px;height:14px;border-radius:4px;box-shadow:inset 0 0 0 1.8px currentColor;opacity:.7}
.grd-todos.on{background:var(--cy);color:var(--acc-ink)}
.grd-todos.on i{opacity:1;box-shadow:inset 0 0 0 4px currentColor}
.grd-sl{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.grd-s{position:relative;height:44px;border:0;border-radius:12px;background:var(--chip);color:var(--ink);display:flex;align-items:center;gap:6px;padding:0 7px;overflow:hidden}
.grd-s b{font-size:15px;font-weight:800;flex:none;min-width:9px}
.grd-s .grd-w{flex:1;height:24px;display:flex;align-items:center;gap:1.5px;min-width:0}
.grd-s .grd-w i{flex:1;min-width:1px;border-radius:2px;background:currentColor;opacity:.75}
.grd-s.vacia{background:transparent;box-shadow:inset 0 0 0 1.5px var(--line);color:var(--ink)}
.grd-s.vacia .grd-w::before{content:"+";flex:1;text-align:center;font-size:17px;font-weight:700;opacity:.55}
.grd-s.sel{box-shadow:inset 0 0 0 2px var(--red);color:var(--ink2)}
.grd-s.sel b{color:var(--red)}
.grd-s.apretado{transform:scale(.96)}
.grd-s.rec{background:var(--red);color:#fff;box-shadow:none}
.grd-s.rec b{color:#fff}
.grd-s.rec .grd-w::before{content:none}
.grd-s.rec .grd-w i{display:none}
.grd-s em{position:absolute;left:0;bottom:0;height:3px;width:0;background:#fff;opacity:.8;font-style:normal}
.grd-s.rec .grd-w::after{content:attr(data-t);flex:1;text-align:center;font-size:13px;font-weight:800;font-variant-numeric:tabular-nums}
.grd-in{position:relative;height:40px;display:grid;grid-template-columns:repeat(4,1fr) 10px repeat(4,1fr);gap:4px}
.grd-in.alineada{display:block}
.grd-p{position:relative;height:40px;border:0;border-radius:11px;background:var(--chip);color:var(--ink);display:flex;align-items:center;justify-content:center;padding:0}
.grd-in.alineada .grd-p{position:absolute;top:0}
.grd-p:nth-child(5){grid-column:6}
.grd-p svg{width:24px;height:24px;max-width:72%;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.grd-p em{position:absolute;top:-6px;right:-4px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:var(--red);color:#fff;font:800 10.5px/17px var(--font);font-style:normal;text-align:center;box-shadow:0 0 0 2px var(--drawer)}
.grd-p em[hidden]{display:none}
.grd-p.usa{color:var(--red);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--red) 55%,transparent)}
.grd-p.toca{transform:scale(.92)}
.grd-pie{display:flex;align-items:center;gap:6px;min-height:28px}
.grd-pie .grd-msg{flex:1;min-width:0}
.grd-dado{flex:none;height:28px;padding:0 10px 0 8px;border:0;border-radius:999px;background:var(--chip);color:var(--ink2);font-size:11px;font-weight:800;letter-spacing:.08em;display:flex;align-items:center;gap:5px}
.grd-dado svg{width:15px;height:15px}
.grd-dado[hidden]{display:none}
.grd-dado.tira svg{animation:grdDado .35s ease-out}
@keyframes grdDado{from{transform:rotate(-200deg) scale(.6)}to{transform:none}}
.grd-msg{margin:0;min-height:16px;font-size:12px;line-height:1.35;font-weight:600;color:var(--ink);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.grd-msg b{color:var(--ink2)}
.grd-dot{position:fixed;z-index:5;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));width:50px;height:50px;border:0;border-radius:50%;background:var(--drawer);color:var(--red);box-shadow:var(--shadow),inset 0 0 0 1px var(--line);display:flex;align-items:center;justify-content:center;padding:0;-webkit-tap-highlight-color:transparent}
.grd-dot svg{width:24px;height:24px}
.grd-dot.rec{background:var(--red);color:#fff}
html.grd-pad #app.v #stage{padding-bottom:calc(var(--grd-h,170px) + 22px)}
html.grd-pad #app:not(.v) #stage{padding-bottom:calc(var(--grd-h,170px) + 16px)}
@media (prefers-reduced-motion:reduce){.grd-s.apretado,.grd-p.toca{transform:none}}
`);

    // ---------- preferencias (quedan en este equipo) ----------
    const pref = Object.assign({ abierta: false, min: false, todos: false, sel: 1, ult: -1 }, (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } })());
    const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch {} };

    // ---------- armado ----------
    const ui = gp.zona('pantalla');
    const dock = document.createElement('div'); dock.className = 'grd'; dock.hidden = true; dock.setAttribute('role', 'region'); dock.setAttribute('aria-label', 'Grabadora');
    dock.innerHTML = `<div class="grd-h"><span class="grd-t">${MIC}<span>TRACK</span><b>A</b></span>
      <button class="grd-todos" aria-pressed="false" title="Lo que pongas queda en ese instrumento en los 8 tracks"><i></i>Todos los tracks</button>
      <button class="grd-ic grd-ed" aria-label="Editar la grabación: trozos, efectos y tono" title="Editar: trozos, efectos y tono">${LAPIZ}</button>
      <button class="grd-ic grd-min" aria-label="Achicar">–</button>
      <button class="grd-ic grd-x" aria-label="Cerrar la grabadora">×</button></div>
      <div class="grd-sl"></div><div class="grd-in"></div><div class="grd-pie"><p class="grd-msg" aria-live="polite"></p><button class="grd-dado" hidden title="Armar un loop con la grabación (cada toque, otro)">${DADO}LOOP</button></div>`;
    const dot = document.createElement('button'); dot.className = 'grd-dot'; dot.hidden = true; dot.setAttribute('aria-label', 'Mostrar la grabadora'); dot.innerHTML = MIC;
    ui.appendChild(dock); ui.appendChild(dot);
    const $ = (s) => dock.querySelector(s);
    const elTrack = $('.grd-t b'), elTodos = $('.grd-todos'), elMsg = $('.grd-msg'), elDado = $('.grd-dado'), slRow = $('.grd-sl'), inRow = $('.grd-in');
    const slots = [], insts = [];
    for (let n = 1; n <= N; n++) {
      const b = document.createElement('button'); b.className = 'grd-s'; b.dataset.n = n;
      b.innerHTML = `<b>${n}</b><span class="grd-w"></span><em></em>`;
      slRow.appendChild(b); slots.push(b); holdable(b, n);
    }
    for (let p = 0; p < 8; p++) {
      const b = document.createElement('button'); b.className = 'grd-p'; b.dataset.p = p;
      b.innerHTML = '<em hidden></em>'; b.addEventListener('click', () => poner(p));
      inRow.appendChild(b); insts.push(b);
    }
    dock.addEventListener('contextmenu', (e) => e.preventDefault());

    // ---------- estado ----------
    let lleno = Array(N).fill(false), track = 'A', rec = null, aviso = '', avisoT = 0, visible = false, modalAntes = false;
    const est = () => gp.estado() || {};

    function iconos() { // los mismos íconos de las columnas de la grilla
      const trk = document.querySelectorAll('#board .trk');
      insts.forEach((b, p) => {
        if (b.querySelector('svg')) return;
        const sv = trk[p] && trk[p].querySelector('svg');
        if (sv) b.insertBefore(sv.cloneNode(true), b.firstChild); else if (!b.querySelector('span')) b.insertAdjacentHTML('afterbegin', `<span style="font-size:11px;font-weight:800">${p + 1}</span>`);
        b.setAttribute('aria-label', `Usar la grabación en ${NOMBRES[p]}`);
      });
    }
    // en el teléfono parado, cada instrumento queda justo debajo de su columna
    function alinear() {
      const trk = [...document.querySelectorAll('#board .trk')], app = document.getElementById('app');
      const ok = app && app.classList.contains('v') && trk.length === 8 && !dock.hidden;
      inRow.classList.toggle('alineada', !!ok);
      if (!ok) { insts.forEach(b => { b.style.left = b.style.width = ''; }); return; }
      const r0 = inRow.getBoundingClientRect();
      trk.forEach((t, p) => { const r = t.getBoundingClientRect(); insts[p].style.left = (r.left - r0.left) + 'px'; insts[p].style.width = r.width + 'px'; });
    }
    function decir(html, ms) { aviso = html; clearTimeout(avisoT); if (ms) avisoT = setTimeout(() => { aviso = ''; pintar(); }, ms); pintar(); }

    function pintar() {
      if (dock.hidden) return;
      const sel = pref.sel;
      elTrack.textContent = track;
      elTodos.classList.toggle('on', !!pref.todos); elTodos.setAttribute('aria-pressed', pref.todos ? 'true' : 'false');
      slots.forEach((b, i) => {
        const n = i + 1, grabando = rec && rec.n === n;
        b.classList.toggle('vacia', !lleno[i] && !grabando); b.classList.toggle('sel', n === sel && !grabando); b.classList.toggle('rec', !!grabando);
        b.setAttribute('aria-label', `Grabación ${n}` + (lleno[i] ? ': tocá para escuchar, mantené apretado para grabar de nuevo' : ' (vacía): mantené apretado para grabar'));
        const w = b.querySelector('.grd-w'), bars = lleno[i] && !grabando ? gp.ondaGrabacion(n, 9) : null, key = bars ? bars.join() : '';
        if (w._k !== key) { w._k = key; w.innerHTML = bars ? bars.map(v => `<i style="height:${Math.max(12, Math.round(v * 100))}%"></i>`).join('') : ''; }
      });
      insts.forEach((b, p) => {
        const k = gp.grabacionDe(PIS[p]), em = b.querySelector('em');
        b.classList.toggle('usa', k !== 0); em.hidden = k === 0; em.textContent = k > 0 ? k : '•';
      });
      dot.classList.toggle('rec', !!rec);
      const dp = destino(); elDado.hidden = !!rec || dp < 0;
      if (dp >= 0) elDado.setAttribute('aria-label', `Armar un loop con la ${sel} en ${NOMBRES[dp]}`);
      if (rec) { elMsg.innerHTML = rec.ok ? `Grabando en la <b>${rec.n}</b>. Soltá para terminar` : 'Pidiendo permiso para usar el micrófono…'; return; }
      if (aviso) { elMsg.innerHTML = aviso; return; }
      elMsg.innerHTML = !lleno.some(Boolean) ? 'Mantené apretado un número y grabá cualquier sonido'
        : !lleno[sel - 1] ? `Mantené apretado el <b>${sel}</b> para grabar ahí`
        : dp >= 0 ? `En ${NOMBRES[dp]}: marcá cuadros o <b>LOOP</b>`
        : `Tocá un instrumento para usar la <b>${sel}</b> ${pref.todos ? 'en <b>todos los tracks</b>' : `en el track <b>${track}</b>`}`;
    }
    function refrescar() {
      return Promise.resolve(gp.misGrabaciones()).then((l) => { lleno = Array.from({ length: N }, (_, i) => !!(l && l[i])); pintar(); }).catch(() => pintar());
    }

    // ---------- mostrar, achicar, cerrar ----------
    function medir() {
      const h = dock.hidden ? 0 : dock.offsetHeight, on = h > 0 && innerHeight > 520; // teléfono acostado: la grilla no se achica, se tapa un poco
      document.documentElement.style.setProperty('--grd-h', h + 'px');
      if (document.documentElement.classList.contains('grd-pad') !== on) { document.documentElement.classList.toggle('grd-pad', on); dispatchEvent(new Event('resize')); }
    }
    function ver() { // qué se muestra según la vista: solo en la grilla
      const board = document.getElementById('board'), enGrilla = !!board && !board.hidden;
      const quiere = pref.abierta && enGrilla;
      const d = !(quiere && !pref.min), o = !(quiere && pref.min);
      if (dock.hidden !== d || dot.hidden !== o) {
        dock.hidden = d; dot.hidden = o;
        if (!d) { iconos(); pintar(); requestAnimationFrame(() => { alinear(); medir(); }); } else medir();
      }
      visible = !d;
    }
    function abrir() {
      if (falta()) return;
      pref.abierta = true; pref.min = false; guardar();
      const st = est(); if (st.track) track = st.track;
      ver(); refrescar();
      if (dock.hidden) gp.aviso('La grabadora aparece en la grilla. Volvé a la vista de la grilla para usarla.', 2800);
    }
    function cerrar() {
      if (rec) parar();
      pref.abierta = false; guardar(); ver();
      gp.aviso('Grabadora cerrada. Se vuelve a abrir desde el menú, en Herramientas.', 2400);
    }
    $('.grd-min').addEventListener('click', () => { pref.min = true; guardar(); ver(); });
    $('.grd-x').addEventListener('click', cerrar);
    dot.addEventListener('click', () => { pref.min = false; guardar(); ver(); refrescar(); });
    elTodos.addEventListener('click', () => { pref.todos = !pref.todos; guardar(); aviso = ''; pintar(); });
    $('.grd-ed').addEventListener('click', () => { if (rec) return; gp.abrirGrabaciones(pref.sel); });

    // ---------- números: tocar para escuchar, mantener para grabar ----------
    function holdable(b, n) {
      let t = 0, id = null;
      b.addEventListener('pointerdown', (e) => {
        if (rec || id !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
        id = e.pointerId; try { b.setPointerCapture(id); } catch {}
        b.classList.add('apretado');
        t = setTimeout(() => { t = 0; empezar(n); }, HOLD);
      });
      const fin = (e) => {
        if (e.pointerId !== id) return; id = null; b.classList.remove('apretado');
        if (t) { clearTimeout(t); t = 0; if (e.type === 'pointerup') tocarNum(n); return; }
        if (rec && rec.n === n) parar();
      };
      b.addEventListener('pointerup', fin); b.addEventListener('pointercancel', fin);
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocarNum(n); } }); // con teclado: elegir y escuchar
    }
    function tocarNum(n) {
      pref.sel = n; guardar(); aviso = '';
      if (lleno[n - 1]) gp.tocarGrabacion(n);
      pintar();
    }
    // dónde suena cada número ahora: al grabarlo de nuevo, se cambia ahí solo
    function usos(n) {
      const m = new Map();
      for (let p = 0; p < 8; p++) for (const L of LETS) if (gp.grabacionDe(PIS[p], L) === n) { if (!m.has(p)) m.set(p, []); m.get(p).push(L); }
      return m;
    }
    function empezar(n) {
      if (rec) return;
      pref.sel = n; guardar(); aviso = '';
      const r = rec = { n, ok: false, t0: 0, raf: 0, usos: usos(n) };
      pintar();
      Promise.resolve(gp.grabar(n)).then((ok) => {
        if (rec !== r) return;                                   // ya soltaron
        if (!ok) { rec = null; decir('Ahora no se puede grabar. Probá de nuevo en un momento', 2600); return; }
        r.ok = true; r.t0 = performance.now(); pintar(); reloj(r);
      }, (err) => {
        if (rec === r) rec = null;
        decir('No pude usar el micrófono' + (err && err.message && err.message !== 'cancelado' ? ': ' + err.message : '. Revisá el permiso del navegador'), 4000);
      });
    }
    function reloj(r) {
      if (rec !== r) return;
      const s = (performance.now() - r.t0) / 1000, b = slots[r.n - 1];
      b.querySelector('.grd-w').dataset.t = `0:0${Math.min(MAX, Math.floor(s))}`;
      b.querySelector('em').style.width = Math.min(100, s / MAX * 100) + '%';
      if (s >= MAX - .12) { parar(); return; }   // antes del corte de la app, así se guarda igual
      r.raf = requestAnimationFrame(() => reloj(r));
    }
    function parar() {
      const r = rec; if (!r) return;
      rec = null; cancelAnimationFrame(r.raf);
      const b = slots[r.n - 1]; b.querySelector('em').style.width = '0';
      if (!r.ok) { gp.pararGrabacion(true, true); pintar(); return; }                         // soltaron antes del permiso
      if (performance.now() - r.t0 < 250) { gp.pararGrabacion(true, true); decir(`Mantené apretado el <b>${r.n}</b> mientras sonás`, 2600); return; }
      Promise.resolve(gp.pararGrabacion(false, true)).then((k) => {
        const u = gp.ultimaGrabacion();
        if (!k && u && u.numero === r.n) k = r.n;   // la app ya la había cortado por largo
        if (!k) { pintar(); return; }
        lleno[k - 1] = true;
        const cambios = [...r.usos].map(([p, ls]) => gp.usarGrabacion(k, PIS[p], ls));
        return Promise.all(cambios).then(() => {
          const lugares = [...r.usos.keys()].map(p => NOMBRES[p]);
          decir(lugares.length ? `La <b>${k}</b> nueva ya suena en ${lugares.join(', ')}` : `La <b>${k}</b> está lista. Tocá un instrumento para usarla`, 4000);
          gp.tocarGrabacion(k);
        });
      }).catch(() => pintar());
    }

    // ---------- instrumentos: poner la grabación elegida ----------
    function poner(p) {
      if (rec) return;
      const n = pref.sel, b = insts[p];
      if (!lleno[n - 1]) { decir(`La <b>${n}</b> está vacía. Mantené apretado el <b>${n}</b> para grabar`, 2600); return; }
      b.classList.add('toca'); setTimeout(() => b.classList.remove('toca'), 140);
      const yaEsta = pref.todos ? [...LETS].every(L => gp.grabacionDe(PIS[p], L) === n) : gp.grabacionDe(PIS[p]) === n;
      if (yaEsta) { gp.tocar(PIS[p]); return; }   // ya la tiene: solo suena
      gp.marcarDeshacer();                         // así se puede volver atrás con deshacer
      Promise.resolve(gp.usarGrabacion(n, PIS[p], pref.todos ? 'todos' : undefined)).then((ok) => {
        if (!ok) { decir('No pude poner esa grabación. Probá grabarla de nuevo', 2600); return; }
        pref.ult = p; guardar();
        gp.tocar(PIS[p]);
        decir(`La <b>${n}</b> suena en ${NOMBRES[p]}${pref.todos ? ' en todos los tracks' : ''}`, 2600);
      });
    }

    // ---------- LOOP: ritmos para la grabación, según lo que dura (como el dado, pero para ella) ----------
    // el instrumento: el último donde la pusiste, si la tiene en este track; si no, el primero que la tenga
    function destino() {
      const n = pref.sel; if (!lleno[n - 1]) return -1;
      if (pref.ult >= 0 && gp.grabacionDe(PIS[pref.ult]) === n) return pref.ult;
      for (let p = 0; p < 8; p++) if (gp.grabacionDe(PIS[p]) === n) return p;
      return -1;
    }
    // las variantes para un track de N pasos y una grabación que dura L pasos. Cada golpe la hace empezar de nuevo
    // (y corta la anterior), así que "entera" quiere decir que después de ese golpe hay lugar para que suene toda
    function variantes(N, L, mel) {
      const Lc = Math.max(1, Math.ceil(L - .2)), pot = (x) => { let q = 1; while (q < x) q *= 2; return q; };
      const P = Math.min(N, Math.max(4, pot(Lc)));           // cada cuánto entra entera (en los tiempos)
      const v = [], fila = () => Array(N).fill(0);
      const add = (nombre, f) => { if (f.some(Boolean) && !v.some(x => x.f.join() === f.join())) v.push({ nombre, f }); };
      { const f = fila(); for (let s = 0; s < N; s += P) f[s] = 1; add(P >= N ? 'Entera, una vez' : 'Entera', f); }
      if (Lc > N) return { v, larga: true };                 // dura más que el track: solo entera
      { const f = fila(); for (let s = P / 2; s < N; s += P) f[s] = 1; add('Entera, corrida', f); }
      // picada: repite el principio y después entra entera, justo a tiempo para terminar con el track
      const Pf = Math.max(4, pot(Lc)), R = N - Pf;
      if (R >= 3) {
        const f = fila(); for (let s = 0; s < R - 2; s += 2) f[s] = 1; f[R - 2] = f[R - 1] = 1; f[R] = 1; add('Picada y entera', f);
        if (R >= 6) { const g = fila(); for (let s = 0; s <= R - 2; s += 3) g[s] = 1; g[R] = 1; add('Tresillo y entera', g); }
        if (mel) { const g = fila(), sube = [1, 2, 3, 5, 6, 8]; const hs = []; for (let s = Math.max(0, R - 6); s < R; s++) hs.push(s); hs.forEach((s, i) => { g[s] = sube[Math.min(sube.length - 1, i)]; }); g[R] = 1; add('Sube y entera', g); }
      }
      // remate: entera al principio y un redoble con el pedazo del principio en el lugar que sobra al final
      const libre = N - (N - P) - Lc;                          // lo que sobra después de la última entera
      if (libre >= 2) {
        const f = fila(); for (let s = 0; s < N; s += P) f[s] = 1;
        const r = Math.min(4, libre); for (let s = N - r; s < N; s++) f[s] = 1; add('Entera y redoble', f);
      }
      // eco: entera y al rato el principio dos veces, en el espacio libre del compás
      if (P <= N / 2 && Lc <= P / 2) { const f = fila(); f[0] = 1; f[P] = 1; f[P + P / 2] = 1; if (P * 2 < N) for (let s = P * 2; s < N; s += P) f[s] = 1; add('Llamada', f); }
      return { v, larga: false };
    }
    let ultLoop = '';
    function tirar() {
      const n = pref.sel, p = destino(); if (p < 0 || rec) return;
      const letras = pref.todos ? [...LETS].filter(L => gp.grabacionDe(PIS[p], L) === n) : [null];
      const notas = gp.notas(); let nombre = '', larga = false, cuantos = 0, i0 = -1;
      for (const L of letras) {
        const x = gp.grabacionLargo(PIS[p], L); if (!x) continue;
        const { v, larga: lg } = variantes(x.pasos, x.segundos / x.paso, MEL[p]); if (!v.length) continue;
        if (i0 < 0) { const otras = v.map((_, i) => i).filter(i => v[i].nombre !== ultLoop); i0 = otras.length ? otras[(Math.random() * otras.length) | 0] : 0; nombre = v[i0].nombre; }
        const elegida = v.find(y => y.nombre === nombre) || v[0];   // el mismo tipo de loop en todos los tracks
        const k = LETS.indexOf(x.track); notas[k][p] = elegida.f.slice(); cuantos++; larga = larga || lg;
      }
      if (!cuantos) return;
      ultLoop = nombre;
      gp.marcarDeshacer(); gp.ponerNotas(notas);
      if (!(est().tocando)) gp.play();
      elDado.classList.remove('tira'); void elDado.offsetWidth; elDado.classList.add('tira');
      decir(`<b>${nombre}</b> en ${NOMBRES[p]}${letras.length > 1 || pref.todos ? ` (${cuantos} track${cuantos > 1 ? 's' : ''})` : ''}` + (larga ? '. Dura más que el track' : ''), 3600);
    }
    elDado.addEventListener('click', tirar);

    // ---------- avisos de la app ----------
    const alCambiar = (e) => { if (e && e.track && e.track !== track) { track = e.track; aviso = ''; } if (visible) pintar(); };
    gp.cuando('track', alCambiar);
    gp.cuando('cambio', alCambiar);
    addEventListener('resize', () => { if (visible) requestAnimationFrame(() => { alinear(); medir(); }); });
    // vista (grilla, bandejas, video) y editor de grabaciones: se mira cada tanto, solo mientras está abierta
    setInterval(() => {
      if (!pref.abierta) return;
      ver();
      const modal = !!document.querySelector('.modal.on');
      if (modalAntes && !modal) refrescar();          // se cerró el editor (u otra ventana): puede haber cambiado algo
      modalAntes = modal;
    }, 400);

    function falta() {
      const f = NECESITA.filter(k => typeof gp[k] !== 'function');
      if (f.length) gp.aviso('La grabadora necesita la versión nueva de PAMPAD. Recargá la página.', 3200);
      return f.length > 0;
    }

    gp.herramienta({
      id: 'grabadora',
      nombre: 'Grabadora',
      detalle: 'Las 5 grabaciones a mano abajo de la grilla, para grabar y usarlas sin salir del tema',
      abrir() { if (pref.abierta && !pref.min && !dock.hidden) cerrar(); else abrir(); },
    });

    // si quedó abierta la última vez, vuelve a aparecer
    if (pref.abierta && !falta()) setTimeout(() => { const st = est(); if (st.track) track = st.track; ver(); refrescar(); }, 300);
  },
});
