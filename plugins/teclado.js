// TECLADO: como el modo teclado de Koala, pero sobre todo el tema. En la grilla aparecen 8 teclas abajo: mientras
// mantenés una, todo lo melódico que está sonando (bajo, guitarra, acordes, melodía y las grabaciones puestas en ellos)
// sube a esa nota, siempre dentro del ambiente del tema, así suena bien sin saber de escalas. La batería no cambia.
// - Mantener una tecla: cambia mientras la tenés; al soltarla vuelve.
// - Un toque corto: queda en esa nota (con un borde blanco) hasta que tocás otra o el 1, que es como está el tema.
// - Con varios dedos manda la última que apoyaste.
// - En la compu: Shift + 1 a 8.
// - "–" lo achica a un botón redondo; "×" lo cierra (vuelve desde el menú, Herramientas).
(window.PAMPAD || window.GREENPAD).plugin({
  id: 'teclado',
  nombre: 'Teclado',
  autor: 'PAMPAD',
  version: '1.0',
  tipo: 'herramienta',
  descripcion: 'Ocho teclas abajo de la grilla: mientras mantenés una, todo lo melódico que suena sube a esa nota dentro del ambiente del tema (un toque la deja puesta). Como el modo teclado de Koala, sobre todo el tema.',

  setup(gp) {
    const KEY = 'pampad.teclado.v1', HOLD = 260;
    const ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="1.5" y="3" width="13" height="10" rx="1.6"/><path d="M5.5 3v6M8 3v6M10.5 3v6" stroke-linecap="round"/><path d="M4.6 3h1.8v5.5H4.6zM9.6 3h1.8v5.5H9.6z" fill="currentColor" stroke="none"/></svg>';
    gp.estilo(`
.tcl{position:fixed;z-index:5;left:8px;right:8px;bottom:calc(8px + var(--grd-h,0px) + env(safe-area-inset-bottom));max-width:460px;margin:0 auto;display:flex;flex-direction:column;gap:6px;padding:7px 8px 8px;border-radius:18px;background:color-mix(in srgb,var(--drawer) 94%,transparent);box-shadow:var(--shadow),inset 0 0 0 1px var(--line);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-family:var(--font);color:var(--ink2);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.tcl[hidden],.tcl-dot[hidden]{display:none}
.tcl button{font-family:var(--font);-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.tcl-h{display:flex;align-items:center;gap:6px;min-height:26px}
.tcl-t{flex:1;min-width:0;display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800;letter-spacing:.12em;color:var(--ink);white-space:nowrap;overflow:hidden}
.tcl-t svg{width:16px;height:16px;color:var(--cy);flex:none}
.tcl-t span{font-weight:600;letter-spacing:0;font-size:12px;overflow:hidden;text-overflow:ellipsis}
.tcl-h button{flex:none;height:26px;width:26px;border:0;border-radius:50%;background:var(--chip);color:var(--ink2);font-size:13px;font-weight:800;padding:0}
.tcl-k{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;touch-action:none}
.tcl-k button{position:relative;height:56px;border:0;border-radius:12px;padding:0;background:color-mix(in srgb,var(--kc) 22%,var(--chip));color:var(--ink2);font-size:15px;font-weight:800;box-shadow:inset 0 -3px 0 color-mix(in srgb,var(--kc) 60%,transparent);touch-action:none;transition:transform .06s,background .1s}
.tcl-k button.on{background:var(--kc);color:#06120c;transform:scale(.95)}
.tcl-k button.fija{box-shadow:inset 0 0 0 2px #fff,inset 0 -3px 0 color-mix(in srgb,var(--kc) 60%,transparent)}
.tcl-dot{position:fixed;z-index:5;left:12px;bottom:calc(12px + var(--grd-h,0px) + env(safe-area-inset-bottom));width:50px;height:50px;border:0;border-radius:50%;background:var(--drawer);color:var(--cy);box-shadow:var(--shadow),inset 0 0 0 1px var(--line);display:flex;align-items:center;justify-content:center;padding:0;-webkit-tap-highlight-color:transparent}
.tcl-dot svg{width:24px;height:24px}
.tcl-dot.fija{background:var(--cy);color:var(--acc-ink)}
html.tcl-pad body #app.v #stage{padding-bottom:calc(var(--grd-h,0px) + var(--tcl-h,90px) + 22px)}
html.tcl-pad body #app:not(.v) #stage{padding-bottom:calc(var(--grd-h,0px) + var(--tcl-h,90px) + 16px)}
@media (prefers-reduced-motion:reduce){.tcl-k button.on{transform:none}}
`);

    const pref = Object.assign({ abierta: false, min: false, visto: false }, (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } })());
    const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch {} };

    const ui = gp.zona('pantalla');
    const dock = document.createElement('div'); dock.className = 'tcl'; dock.hidden = true; dock.setAttribute('role', 'region'); dock.setAttribute('aria-label', 'Teclado');
    dock.innerHTML = `<div class="tcl-h"><span class="tcl-t">${ICON}TECLADO<span></span></span><button class="tcl-min" aria-label="Achicar">–</button><button class="tcl-x" aria-label="Cerrar el teclado">×</button></div><div class="tcl-k"></div>`;
    const dot = document.createElement('button'); dot.className = 'tcl-dot'; dot.hidden = true; dot.setAttribute('aria-label', 'Mostrar el teclado'); dot.innerHTML = ICON;
    ui.appendChild(dock); ui.appendChild(dot);
    const fila = dock.querySelector('.tcl-k'), msg = dock.querySelector('.tcl-t span'), teclas = [];
    for (let i = 0; i < 8; i++) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1; b.style.setProperty('--kc', `var(--s${i})`);
      b.setAttribute('aria-label', i ? `Subir todo a la nota ${i + 1}` : 'Como está el tema'); fila.appendChild(b); teclas.push(b);
    }

    // ---------- qué nota manda ----------
    let fija = 0;                                                            // la que quedó puesta con un toque (0 = la 1, como está el tema)
    const apretadas = [];                                                    // las que se están manteniendo, en orden
    function aplicar() {
      const g = apretadas.length ? apretadas[apretadas.length - 1].g : fija;
      gp.transponer(g);
      teclas.forEach((b, i) => { b.classList.toggle('on', apretadas.some(x => x.g === i)); b.classList.toggle('fija', i === fija && i > 0); });
      dot.classList.toggle('fija', fija > 0);
      msg.textContent = g ? `todo en la ${g + 1}` : 'mantené una tecla';
    }
    function abajo(i, id) {
      if (!apretadas.length && !(gp.estado() || {}).tocando) gp.play();
      apretadas.push({ g: i, id, t0: performance.now() }); aplicar();
    }
    function arriba(id) {
      const k = apretadas.findIndex(x => x.id === id); if (k < 0) return;
      const x = apretadas.splice(k, 1)[0];
      if (performance.now() - x.t0 < HOLD) fija = x.g === fija ? 0 : x.g;   // un toque corto: queda puesta (tocar la misma la saca)
      aplicar();
    }
    fila.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('button'); if (!b) return; e.preventDefault();
      try { b.setPointerCapture(e.pointerId); } catch {}
      abajo(teclas.indexOf(b), e.pointerId);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => fila.addEventListener(ev, (e) => arriba(e.pointerId)));
    fila.addEventListener('contextmenu', (e) => e.preventDefault());
    // en la compu: Shift + 1 a 8
    addEventListener('keydown', (e) => {
      if (dock.hidden || !e.shiftKey || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const i = '12345678'.indexOf(e.code.replace(/^Digit/, '')); if (i < 0 || !/^Digit/.test(e.code)) return;
      e.preventDefault(); e.stopPropagation(); abajo(i, 'k' + i);
    }, true);
    addEventListener('keyup', (e) => { const m = /^Digit([1-8])$/.exec(e.code); if (m) arriba('k' + (+m[1] - 1)); }, true);

    // ---------- mostrar, achicar, cerrar ----------
    function medir() {
      const h = dock.hidden ? 0 : dock.offsetHeight, on = h > 0 && innerHeight > 520;
      document.documentElement.style.setProperty('--tcl-h', h + 'px');
      if (document.documentElement.classList.contains('tcl-pad') !== on) { document.documentElement.classList.toggle('tcl-pad', on); dispatchEvent(new Event('resize')); }
    }
    function ver() { // solo en la vista de la grilla
      const board = document.getElementById('board'), enGrilla = !!board && !board.hidden, quiere = pref.abierta && enGrilla;
      const d = !(quiere && !pref.min), o = !(quiere && pref.min);
      if (dock.hidden !== d || dot.hidden !== o) { dock.hidden = d; dot.hidden = o; requestAnimationFrame(medir); }
    }
    function abrir() {
      pref.abierta = true; pref.min = false; guardar(); ver(); aplicar();
      if (dock.hidden) gp.aviso('El teclado aparece en la grilla. Volvé a la vista de la grilla para usarlo.', 2800);
      else if (!pref.visto) { pref.visto = true; guardar(); gp.aviso('Mantené una tecla: todo lo melódico sube a esa nota. Un toque la deja puesta; el 1 vuelve al tema como está.', 4600); }
    }
    function cerrar() {
      apretadas.length = 0; fija = 0; aplicar();
      pref.abierta = false; guardar(); ver();
      gp.aviso('Teclado cerrado. Se vuelve a abrir desde el menú, en Herramientas.', 2400);
    }
    dock.querySelector('.tcl-min').addEventListener('click', () => { pref.min = true; guardar(); ver(); });
    dock.querySelector('.tcl-x').addEventListener('click', cerrar);
    dot.addEventListener('click', () => { pref.min = false; guardar(); ver(); });
    addEventListener('resize', () => requestAnimationFrame(medir));
    setInterval(() => { if (pref.abierta) ver(); }, 400);
    // al parar la música, lo que se estaba manteniendo se suelta (lo puesto con un toque queda)
    gp.cuando('stop', () => { apretadas.length = 0; aplicar(); });

    if (typeof gp.transponer !== 'function') { gp.herramienta({ id: 'teclado', nombre: 'Teclado', detalle: 'Necesita la versión nueva de PAMPAD', abrir() { gp.aviso('El teclado necesita la versión nueva de PAMPAD. Recargá la página.', 3200); } }); return; }
    gp.herramienta({
      id: 'teclado',
      nombre: 'Teclado',
      detalle: 'Ocho teclas abajo de la grilla: mientras mantenés una, todo lo melódico sube a esa nota (un toque la deja puesta)',
      abrir() { if (pref.abierta && !pref.min && !dock.hidden) cerrar(); else abrir(); },
    });
    if (pref.abierta) setTimeout(() => { ver(); aplicar(); }, 300);
  },
});
