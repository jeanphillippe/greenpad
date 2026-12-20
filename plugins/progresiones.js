// PROGRESIONES: acordes que combinan, sin saber de música.
// Ocho progresiones comunes, cada una son cuatro números (los grados del MOOD del track: 1 es la nota base).
// Tocar una la hace sonar; ✓ la escribe en la grilla en ACORDES y BAJO (y en GUITARRA, si el track ya tiene guitarra):
// - ▮ en este track: los cuatro acordes dentro del track (uno por tiempo; con 2 compases, dos por compás).
// - ▮▮▮▮ en 4 tracks: un acorde por track, desde el que se edita. Los tracks vacíos se llenan con una copia de este
//   (batería, sonido, MOOD y KEY) y se prende CHAIN para que suenen uno detrás del otro.
// Si el instrumento ya tiene notas, se respeta su ritmo y solo cambia la altura; si está vacío, se pone un ritmo simple.
GREENPAD.plugin({
  id: 'progresiones',
  nombre: 'Chords',
  autor: 'PAMPAD',
  version: '1.0',
  tipo: 'herramienta',
  descripcion: 'Ocho progresiones de acordes comunes: tocás una para escucharla y con ✓ queda escrita en ACORDES y BAJO, en este track o una por track en cuatro tracks seguidos.',

  setup(gp) {
    const LET = 'ABCDEFGH', BS = 4, GT = 5, CH = 6;
    const PROG = [
      { n: 'POP', g: [1, 5, 6, 4] },
      { n: 'FEELS', g: [6, 4, 1, 5] },
      { n: '50s', g: [1, 6, 4, 5] },
      { n: 'ROCK', g: [1, 4, 5, 4] },
      { n: 'EPIC', g: [1, 6, 3, 7] },
      { n: 'LATIN', g: [1, 7, 6, 5] },
      { n: 'JAZZ', g: [2, 5, 1, 1] },
      { n: 'ANIME', g: [4, 5, 3, 6] },
    ];
    const PK = 'greenpad.progresiones.v1';
    const pref = Object.assign({ sel: 0, modo: 'track' }, (() => { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } })());
    const guardar = () => { try { localStorage.setItem(PK, JSON.stringify(pref)); } catch {} };
    const color = (g) => `var(--s${(g - 1) % 8})`;

    gp.estilo(`
.prg{position:fixed;z-index:7;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));max-width:460px;margin:0 auto;display:grid;gap:9px;padding:10px;border-radius:18px;background:color-mix(in srgb,var(--drawer) 96%,transparent);box-shadow:var(--shadow,0 10px 40px rgba(0,0,0,.45)),inset 0 0 0 1px var(--line);font-family:var(--font);color:var(--ink2)}
.prg[hidden]{display:none}
.prg button{font-family:var(--font);border:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation;-webkit-user-select:none;user-select:none;cursor:pointer}
.prg-h{display:flex;align-items:center;gap:8px}
.prg-h svg{width:20px;height:20px;flex:none;fill:none;stroke:var(--cy);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.prg-t{flex:1;min-width:0;font-size:11px;font-weight:800;letter-spacing:.14em;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.prg-t b{color:var(--ink2);letter-spacing:.04em;margin-left:6px}
.prg-x{width:32px;height:32px;border-radius:50%;background:var(--chip);color:var(--ink2);font-size:15px;flex:none}
.prg-l{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.prg-c{display:grid;gap:4px;padding:6px;border-radius:12px;background:var(--chip);color:var(--ink);text-align:left}
.prg-c.on{box-shadow:inset 0 0 0 2px var(--cy);background:color-mix(in srgb,var(--cy) 12%,var(--chip))}
.prg-g{display:grid;grid-template-columns:repeat(4,1fr);gap:3px}
.prg-g i{height:26px;border-radius:7px;display:grid;place-items:center;font-style:normal;font-size:14px;font-weight:800;color:#0d1410;background:var(--c);opacity:.88;transition:transform .12s,opacity .12s}
.prg-g i.now{transform:scale(1.1);opacity:1;box-shadow:0 0 0 2px var(--ink2)}
.prg-n{font-size:9px;font-weight:800;letter-spacing:.14em;color:var(--ink)}
.prg-f{display:flex;align-items:center;gap:6px}
.prg-m{flex:1;height:40px;border-radius:12px;background:var(--chip);color:var(--ink2);display:flex;align-items:center;justify-content:center;gap:6px;font-size:10.5px;font-weight:800;letter-spacing:.08em}
.prg-m.on{background:color-mix(in srgb,var(--cy) 22%,var(--chip));color:var(--ink2);box-shadow:inset 0 0 0 1.5px var(--cy)}
.prg-m svg{width:26px;height:14px;fill:currentColor}
.prg-ok{width:64px;height:40px;border-radius:12px;background:var(--cy);color:var(--acc-ink);font-size:20px;font-weight:800;flex:none}
`);
    const IC_M1 = '<svg viewBox="0 0 26 14"><rect x="1" y="2" width="24" height="10" rx="2.5" opacity=".35"/><rect x="2.5" y="3.5" width="4.5" height="7" rx="1"/><rect x="8" y="3.5" width="4.5" height="7" rx="1"/><rect x="13.5" y="3.5" width="4.5" height="7" rx="1"/><rect x="19" y="3.5" width="4.5" height="7" rx="1"/></svg>';
    const IC_M4 = '<svg viewBox="0 0 26 14"><rect x="1" y="2" width="5.5" height="10" rx="1.5"/><rect x="7.3" y="2" width="5.5" height="10" rx="1.5"/><rect x="13.6" y="2" width="5.5" height="10" rx="1.5"/><rect x="19.9" y="2" width="5.5" height="10" rx="1.5"/></svg>';
    const IC = '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="4" height="16" rx="1.2"/><rect x="10" y="4" width="4" height="16" rx="1.2"/><rect x="17" y="4" width="4" height="16" rx="1.2"/><path d="M5 9h0M12 13h0M19 7h0" stroke-width="3.2"/></svg>';

    let box = null, tim = [];
    function armar() {
      box = document.createElement('div'); box.className = 'prg notranslate'; box.setAttribute('translate', 'no'); box.hidden = true;
      box.innerHTML = `<div class="prg-h">${IC}<span class="prg-t">CHORDS<b></b></span><button class="prg-x" data-a="x" aria-label="Close">✕</button></div>`
        + `<div class="prg-l">${PROG.map((p, k) => `<button class="prg-c" data-k="${k}" aria-label="${p.n} ${p.g.join(' ')}"><span class="prg-g">${p.g.map(g => `<i style="--c:${color(g)}">${g}</i>`).join('')}</span><span class="prg-n">${p.n}</span></button>`).join('')}</div>`
        + `<div class="prg-f"><button class="prg-m" data-m="track" title="Los cuatro acordes en este track">${IC_M1}<span class="prg-ml"></span></button><button class="prg-m" data-m="cuatro" title="Un acorde por track, en cuatro tracks seguidos">${IC_M4}<span class="prg-ml"></span></button><button class="prg-ok" data-a="ok" aria-label="Apply">✓</button></div>`;
      gp.zona('pantalla').appendChild(box);
      box.addEventListener('click', (e) => {
        const c = e.target.closest('.prg-c'), m = e.target.closest('.prg-m'), a = e.target.closest('[data-a]');
        if (c) { pref.sel = +c.dataset.k; guardar(); pintar(); escuchar(); }
        else if (m) { pref.modo = m.dataset.m; guardar(); pintar(); }
        else if (a && a.dataset.a === 'ok') aplicar();
        else if (a && a.dataset.a === 'x') cerrar();
      });
      addEventListener('keydown', (e) => { if (e.key === 'Escape' && box && !box.hidden) { e.stopPropagation(); cerrar(); } }, true);
    }
    function pintar() {
      const e = gp.estado() || { track: 'A' }, am = gp.ambiente(), cur = LET.indexOf(e.track), desde = Math.min(cur, 4);
      box.querySelector('.prg-t b').textContent = `${window.PAMPAD ? PAMPAD.etiqueta(am.modo) : am.modo}`;
      box.querySelectorAll('.prg-c').forEach(b => b.classList.toggle('on', +b.dataset.k === pref.sel));
      box.querySelectorAll('.prg-m').forEach(b => b.classList.toggle('on', b.dataset.m === pref.modo));
      box.querySelector('[data-m="track"] .prg-ml').textContent = e.track;
      box.querySelector('[data-m="cuatro"] .prg-ml').textContent = LET.slice(desde, desde + 4).split('').join(' ');
    }
    function abrir() { if (!box) armar(); box.hidden = false; pintar(); }
    function cerrar() { tim.forEach(clearTimeout); tim = []; if (box) { box.hidden = true; box.querySelectorAll('.prg-g i.now').forEach(i => i.classList.remove('now')); } }

    // suena: los cuatro acordes con su bajo, medio segundo cada uno, y se marca el que suena
    function escuchar() {
      tim.forEach(clearTimeout); tim = [];
      const p = PROG[pref.sel], card = box.querySelector(`.prg-c[data-k="${pref.sel}"]`), bajos = gp.alturas('BS');
      p.g.forEach((g, i) => tim.push(setTimeout(() => {
        card.querySelectorAll('.prg-g i').forEach((x, j) => x.classList.toggle('now', j === i));
        gp.tocarNotas('CH', gp.acorde(g), { dur: .5, volumen: .8 });
        gp.tocarNotas('BS', [bajos[g - 1]], { dur: .45, volumen: .8 });
      }, i * 520)));
      tim.push(setTimeout(() => card.querySelectorAll('.prg-g i').forEach(x => x.classList.remove('now')), 4 * 520 + 200));
    }

    // escribe la progresión. rows: [pista][paso] de un track; deg(s): el grado que va en el paso s
    function ponerEn(rows, pasos, deg, segLen) {
      const tieneGT = rows[GT].some(v => v > 0);
      for (const t of [CH, BS].concat(tieneGT ? [GT] : [])) {
        const r = rows[t], vacio = !r.some(v => v > 0);
        for (let s = 0; s < pasos; s++) {
          if (vacio) {
            const k = s % segLen;
            const pone = t === CH ? k % 4 === 0 : segLen === 4 ? (k === 0 || k === 2) : [0, 3, 6].includes(k % 8); // acordes en cada tiempo, bajo con un poco de swing
            r[s] = pone ? deg(s) : 0;
          } else if (r[s] > 0) r[s] = deg(s);
        }
      }
    }
    function aplicar() {
      const e = gp.estado() || { track: 'A' }, cur = LET.indexOf(e.track), p = PROG[pref.sel];
      if (cur < 0) return;
      gp.marcarDeshacer();
      if (pref.modo === 'track') {
        const n = gp.notas(), pasos = n[cur][0].length || 16, seg = pasos / 4;
        ponerEn(n[cur], pasos, (s) => p.g[Math.min(3, Math.floor(s / seg))], seg);
        gp.ponerNotas(n);
        gp.aviso(`${p.g.join(' ')} ✓ · ${e.track}`, 1600);
      } else {
        const desde = Math.min(cur, 4), letras = LET.slice(desde, desde + 4).split('');
        let n = gp.notas();
        const vacio = (i) => !n[i].some(r => r.some(v => v > 0));
        // los tracks vacíos arrancan como copia del que se edita (batería, sonido, MOOD y KEY)
        letras.forEach((l, k) => { const i = desde + k; if (i !== cur && vacio(i)) gp.copiarTrack(e.track, l); });
        n = gp.notas();
        letras.forEach((l, k) => { const i = desde + k, pasos = n[i][0].length || 16; ponerEn(n[i], pasos, () => p.g[k], Math.min(16, pasos)); });
        gp.ponerNotas(n);
        gp.irATrack(e.track);
        if (!e.cancion) gp.encadenar(true);
        gp.aviso(`${letras.map((l, k) => l + p.g[k]).join(' · ')} ✓`, 2200);
      }
      cerrar();
    }

    gp.herramienta({
      id: 'progresiones',
      nombre: 'Chords',
      detalle: 'Progresiones de acordes: elegís una y queda escrita en ACORDES y BAJO',
      abrir() { if (box && !box.hidden) cerrar(); else abrir(); },
    });
    gp.cuando('track', () => { if (box && !box.hidden) pintar(); });
  },
});
