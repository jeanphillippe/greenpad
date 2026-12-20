// VIDEO: la música sobre un video del equipo, en sincronía. Antes era la tercera pantalla de PAMPAD; ahora es un plugin.
// - Se abre desde Menu > Tools > Video (o la tecla J, o soltando un video sobre la página) y ocupa el lugar de la grilla.
// - El video no se sube a ningún lado: se elige del equipo y se ve con la canción. Play toca los dos juntos: manda el
//   video y la música se engancha sola si se corre.
// - Abajo, la onda del sonido del video y la de la música (con el color de cada parte). Arrastrar la de la música
//   corre dónde empieza; tocar arriba va a ese momento. Las rayas amarillas son los cortes del video (cambios fuertes
//   de sonido) y, si otro orden de los bloques o otro tempo hace caer más cambios de parte justo ahí, lo sugiere.
// - Volumen del video aparte del de la música, FIT TEMPO (que la canción termine con el video) y el audio para el
//   video en MP3 o WAV: el mismo largo del video, con silencio hasta donde empieza la música.
// - Dónde empieza la música queda guardado con el tema.
GREENPAD.plugin({
  id: 'video',
  nombre: 'Video',
  autor: 'PAMPAD',
  version: '1.0',
  tipo: 'herramienta',
  descripcion: 'La música sobre un video del equipo, en sincronía: ondas del video y de la música, cortes del video, dónde empieza la música, volumen aparte, ajustar el tempo y el audio para ese video en MP3 o WAV.',

  setup(gp) {
    const LET = 'ABCDEFGH', NP = 8;
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const PK = 'greenpad.video.v1';
    const pref = Object.assign({ vvol: 1, visto: false }, (() => { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch { return {}; } })());
    const guardar = () => { try { localStorage.setItem(PK, JSON.stringify(pref)); } catch {} };
    const fmtT = (x) => { x = Math.max(0, Math.round(x)); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; };
    const fmtOff = (x) => { x = Math.max(0, x); const m = Math.floor(x / 60); return `${m}:${(x - m * 60).toFixed(2).padStart(5, '0').replace('.', ',')}`; };
    const isVideoFile = (f) => !!f && (/^video\//.test(f.type) || /\.(mp4|m4v|mov|webm|ogv|3gp)$/i.test(f.name || ''));
    const decodeAB = (c, ab) => new Promise((res, rej) => { try { const p = c.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } });
    const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const isField = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
    const est = () => gp.estado() || { bpm: 120, cancion: false, vueltas: true, track: 'A', tocando: false };
    const sv = () => gp.temaDato('video') || { f: '', off: 0, m: [] };            // qué video, dónde empieza la música
    const song = () => gp.cancion().map(b => ({ p: LET.indexOf(b.track), n: b.veces, k: b.compases || 1 }));
    const barSec = () => 240 / (est().bpm || 120);
    function holdRepeat(btn, f) {
      let t = 0, iv = 0;
      const fin = () => { clearTimeout(t); clearInterval(iv); };
      btn.addEventListener('pointerdown', (e) => { e.preventDefault(); f(); t = setTimeout(() => { iv = setInterval(f, 60); }, 350); });
      btn.addEventListener('pointerup', fin); btn.addEventListener('pointerleave', fin); btn.addEventListener('pointercancel', fin);
    }

    gp.estilo(`
.pv-vid{display:grid;grid-template-columns:minmax(0,1fr) 290px;grid-template-rows:minmax(0,1fr) auto;grid-template-areas:"scr side" "strip side";gap:12px 16px;width:100%;max-width:1360px;height:100%;align-items:center;margin:0 auto}
.pv-vid .vd-pick{display:none}
.pv-vid.empty{grid-template-columns:100%;grid-template-rows:auto;grid-template-areas:"pick";align-content:center}
.pv-vid.empty>:not(.vd-pick){display:none}
.pv-vid.empty .vd-pick{grid-area:pick;justify-self:center;display:flex;flex-direction:column;align-items:center;gap:10px;max-width:340px;padding:30px 26px;border-radius:20px;background:var(--head);box-shadow:inset 0 0 0 1.5px var(--line);color:var(--ink2);font-family:var(--font);text-align:center}
.vd-pick svg{width:54px;height:54px;color:var(--cy)}
.vd-pick b{font-size:16px}
.vd-pick small{font-size:12px;line-height:1.45;color:var(--ink)}
.vd-pick:active{transform:scale(.98)}
.vd-scr{grid-area:scr;justify-self:center;position:relative;width:var(--vw,480px);height:var(--vh,270px);border-radius:14px;overflow:hidden;background:#000;box-shadow:0 0 0 1px var(--line);touch-action:manipulation}
.vd-scr video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}
.vd-big{position:absolute;inset:0;display:grid;place-items:center;color:#fff;background:rgba(0,0,0,.18);transition:opacity .2s}
.vd-big svg{width:64px;height:64px;fill:currentColor;filter:drop-shadow(0 2px 10px rgba(0,0,0,.5))}
.vd-run .vd-big{opacity:0}
.vd-strip{grid-area:strip;position:relative;width:100%;height:112px;border-radius:12px;background:var(--pad);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden;touch-action:none;cursor:pointer}
.vd-strip canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.vd-side{grid-area:side;align-self:stretch;display:flex;flex-direction:column;gap:12px;overflow-y:auto;background:var(--head);border-radius:18px;padding:14px;box-shadow:inset 0 0 0 1px var(--line);min-height:0}
.vd-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.vd-sec{display:flex;flex-direction:column;gap:7px}
.vd-tr{gap:10px;flex-wrap:nowrap}
.vd-play{width:44px;height:44px;border-radius:50%;background:var(--cy);color:var(--acc-ink);display:grid;place-items:center;flex:none}
.vd-play svg{grid-area:1/1;width:20px;height:20px;fill:currentColor}
.vd-play .ia,.vd-run .vd-play .ip{display:none}
.vd-run .vd-play .ia{display:block}
.vd-time{flex:1;font-size:13px;font-weight:700;color:var(--ink2);font-variant-numeric:tabular-nums;white-space:nowrap}
.vd-off{min-width:66px;text-align:center;font-size:14px;color:var(--cy);font-variant-numeric:tabular-nums}
.vd-n{width:36px;padding:0;font-size:16px}
.vd-vol{display:grid;grid-template-columns:62px 1fr;align-items:center;gap:8px;font-size:9.5px;font-weight:800;letter-spacing:.1em;color:var(--ink)}
.vd-vol input{width:100%;margin:0;accent-color:var(--cy);height:24px}
.vd-info{margin:0;font-size:12px;line-height:1.45;color:var(--ink2)}
.vd-info i{font-style:normal;color:#ffd84a;font-weight:800}
.vd-sug{display:flex;flex-direction:column;gap:12px;padding:10px;border-radius:12px;background:color-mix(in srgb,#ffd84a 12%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,#ffd84a 45%,transparent)}
.vd-sug[hidden]{display:none}
.vd-sg{display:flex;flex-direction:column;gap:8px}
.vd-sg+.vd-sg{padding-top:12px;border-top:1px solid color-mix(in srgb,#ffd84a 30%,transparent)}
.vd-sug p{margin:0;font-size:12px;line-height:1.45;color:var(--ink2)}
.vd-sug b{color:var(--c,var(--cy))}
.vd-sug i{font-style:normal;color:#ffd84a;font-weight:800}
.vd-more{flex-direction:row;flex-wrap:wrap;gap:6px;margin-top:auto}
.vd-more .mbt{flex:1 1 auto}
.vd-more .mbt.wait{opacity:.6;pointer-events:none}
.vd-out{display:flex;flex-direction:column;gap:6px}.vd-out[hidden]{display:none}
.vd-out audio{width:100%;height:36px}
.vd-out .vd-row .mbt{flex:1}
@media (pointer:coarse){.vd-side .mbt{height:38px}}
.v .pv-vid{grid-template-columns:100%;grid-template-rows:auto auto auto;grid-template-areas:"scr" "strip" "side";height:auto;gap:10px;padding-bottom:6px}
.v .vd-side{overflow:visible;padding:12px}
.v .vd-strip{height:100px}
.cmp:not(.v) .pv-vid{grid-template-columns:minmax(0,1fr) 250px;gap:8px 10px}
.cmp:not(.v) .vd-strip{height:72px}
.cmp:not(.v) .vd-side{padding:10px;gap:10px}
.v .pv-vid.empty{min-height:60vh}
`);
    const PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4.6v14.8c0 .8.9 1.3 1.6.8l11.6-7.4c.6-.4.6-1.3 0-1.7L8.6 3.8C7.9 3.3 7 3.8 7 4.6z"/></svg>';
    const DL = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v7.5M4.8 7l3.2 3.2L11.2 7"/><path d="M2.8 11.2v1.3a1.5 1.5 0 001.5 1.5h7.4a1.5 1.5 0 001.5-1.5v-1.3"/></svg>';

    const VD = { on: false, url: null, dur: 0, ar: 16 / 9, run: false, anchor: null, col: null, tema: '' };
    let root = null, vidV = null, vidCv = null, vidStrip = null, fileIn = null;
    const q = (sel) => root.querySelector(sel);

    function armar(el) {
      root = document.createElement('div'); root.className = 'pv-vid empty';
      root.innerHTML = `<button class="vd-pick" data-a="pick"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="19" height="18" rx="3.5"/><path d="M22 13.5l7-4v13l-7-4"/><path d="M12.5 12v8M8.5 16h8"/></svg><b>Video</b><small>Queda en este equipo, no se sube a ningún lado.</small></button>`
        + `<div class="vd-scr"><video playsinline webkit-playsinline preload="auto"></video><button class="vd-big" data-a="toggle" aria-label="Play">${PLAY}</button></div>`
        + `<div class="vd-strip" aria-label="Video and music waves"><canvas></canvas></div>`
        + `<div class="vd-side">`
        + `<div class="vd-row vd-tr"><button class="vd-play" data-a="toggle" aria-label="Play"><svg class="ip" viewBox="0 0 24 24"><path d="M7 4.6v14.8c0 .8.9 1.3 1.6.8l11.6-7.4c.6-.4.6-1.3 0-1.7L8.6 3.8C7.9 3.3 7 3.8 7 4.6z"/></svg><svg class="ia" viewBox="0 0 24 24"><rect x="5.5" y="4" width="4.6" height="16" rx="1.3"/><rect x="13.9" y="4" width="4.6" height="16" rx="1.3"/></svg></button><span class="vd-time">0:00</span></div>`
        + `<div class="vd-sec"><span class="lbl">VOLUME</span><label class="vd-vol"><span>VIDEO</span><input type="range" class="vd-vv" min="0" max="100" step="1"></label><label class="vd-vol"><span>MUSIC</span><input type="range" class="vd-vm" min="0" max="100" step="1"></label></div>`
        + `<div class="vd-sec"><span class="lbl">MUSIC START</span><div class="vd-row"><button class="mbt vd-n vd-om" aria-label="−">−</button><b class="vd-off">0:00,00</b><button class="mbt vd-n vd-op" aria-label="+">+</button><button class="mbt" data-a="here" title="La música empieza en este momento del video">HERE</button></div></div>`
        + `<div class="vd-sec"><p class="vd-info vd-cuts"></p><div class="vd-sug" hidden></div></div>`
        + `<div class="vd-sec vd-out" hidden></div>`
        + `<div class="vd-sec vd-more"><button class="mbt" data-a="fit" title="Cambia el tempo para que la canción termine con el video">FIT TEMPO</button><button class="mbt" data-a="pick">NEW VIDEO</button><button class="mbt pri" data-a="mp3">${DL}MP3</button><button class="mbt pri" data-a="wav">${DL}WAV</button></div>`
        + `</div>`;
      el.appendChild(root);
      vidV = q('video'); vidCv = q('.vd-strip canvas'); vidStrip = q('.vd-strip');
      fileIn = document.createElement('input'); fileIn.type = 'file'; fileIn.accept = 'video/*'; fileIn.hidden = true; root.appendChild(fileIn);
      fileIn.addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) vidLoad(f); });
      root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-a]'); if (!b) return;
        const a = b.dataset.a;
        if (a === 'pick') pickVideo();
        else if (a === 'toggle') vidToggle();
        else if (a === 'here') vidOff(vidV.currentTime);
        else if (a === 'fit') fitTempo();
        else if (a === 'mp3' || a === 'wav') exportar(a, b);
      });
      q('.vd-vv').addEventListener('input', (e) => { pref.vvol = +e.target.value / 100; guardar(); vidRoute(); });
      q('.vd-vm').addEventListener('input', (e) => gp.volumen(+e.target.value / 100));
      holdRepeat(q('.vd-om'), () => vidOff(sv().off - .05, true));
      holdRepeat(q('.vd-op'), () => vidOff(sv().off + .05, true));
      q('.vd-sug').addEventListener('click', aplicarSugerencia);
      vidStrip.addEventListener('pointerdown', tocarOndas);
      vidV.addEventListener('loadedmetadata', () => {
        VD.dur = isFinite(vidV.duration) ? vidV.duration : 0;
        VD.ar = vidV.videoWidth && vidV.videoHeight ? vidV.videoWidth / vidV.videoHeight : 16 / 9;
        if (sv().off >= VD.dur) gp.temaDato('video', Object.assign(sv(), { off: 0 }));
        try { vidV.currentTime = .001; } catch {} // el iPhone muestra el primer cuadro
        medir(); vidDirty();
        if (VD.file) vidAudioWave(VD.file);
        gp.aviso(`Video ${fmtT(VD.dur)} · ▶`, 2200);
      });
      vidV.addEventListener('seeked', vidDirty);
      vidV.addEventListener('ended', () => { if (VD.run) vidPause(); });
      vidV.addEventListener('waiting', () => { if (VD.run && !VD.sync) { if (est().tocando) gp.parar(); VD.anchor = null; VD.sync = { vt: vidV.currentTime }; } });
      vidV.addEventListener('error', () => { if (VD.url) gp.aviso('Este navegador no abre ese video. Probá un MP4.', 3000); });
    }

    // ---- la pantalla
    let ult = { aw: 0, ah: 0, vert: false };
    const vista = gp.vista({
      id: 'video',
      nombre: 'Video',
      abrir(el) {
        if (!root) armar(el);
        VD.on = true; gp.contexto();
        if (gp.cancion().length && !est().cancion) gp.modoCancion(true);
        VD.col = null; vidDirty();
        if (!pref.visto) { pref.visto = true; guardar(); gp.aviso('Video: elegí un video y se ve en sincronía con la canción.', 3200); }
      },
      cerrar() { if (VD.run) vidPause(); VD.on = false; gp.mostrarEnCancion(null); },
      medir(aw, ah, vert) { ult = { aw, ah, vert }; medir(); },
      play() { vidToggle(); return true; },
      teclas(e) { return vidKeys(e); },
    });
    gp.herramienta({
      id: 'video',
      nombre: 'Video',
      detalle: 'La música sobre un video del equipo, en sincronía',
      abrir() { if (vista.abierta) vista.cerrar(); else vista.abrir(); },
    });
    gp.alSoltarArchivo((f) => { if (!isVideoFile(f)) return false; vista.abrir(); vidLoad(f); return true; });
    addEventListener('keydown', (e) => {
      if (e.code !== 'KeyJ' || e.ctrlKey || e.metaKey || e.altKey || isField(document.activeElement)) return;
      if (vista.abierta) vista.cerrar(); else vista.abrir();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && VD.run) vidPause(); });

    function medir() {
      if (!root) return;
      root.classList.toggle('empty', !VD.url);
      if (!VD.url) { // el video no se guarda: después de recargar hay que elegirlo otra vez (el inicio de la música sí queda)
        const f = sv().f, nm = f ? f.replace(/:\d+$/, '') : '';
        q('.vd-pick small').textContent = nm ? `↻ “${nm}”` : 'Queda en este equipo, no se sube a ningún lado.';
        return;
      }
      const { aw, ah, vert } = ult, short = !vert && ah < 440, stripH = vert ? 100 : short ? 72 : 112;
      const mw = vert ? aw : aw - (short ? 260 : 306), mh = vert ? clamp(ah - stripH - 250, 170, ah * .55) : ah - stripH - (short ? 8 : 12);
      let w = Math.max(80, mw), h = w / VD.ar; if (h > mh) { h = Math.max(80, mh); w = h * VD.ar; }
      root.style.setProperty('--vw', Math.floor(w) + 'px'); root.style.setProperty('--vh', Math.floor(h) + 'px');
      requestAnimationFrame(vidDraw);
    }

    // ---- bloques de música a lo largo del video (si la canción se repite, sigue hasta tapar el video)
    function vidSegs(order) {
      const e = est(), bs = 240 / e.bpm, D = VD.dur || 0, out = [], S0 = song(), L = order ? order.map(i => S0[i]) : S0;
      let t = sv().off;
      if (e.cancion && L.length) {
        for (let k = 0; k < 400; k++) {
          for (let i = 0; i < L.length; i++) { const b = L[i], d = b.n * bs * b.k; out.push({ p: b.p, n: b.n, i, k, t0: t, t1: t + d }); t += d; }
          if (!e.vueltas || t >= D) break;
        }
      } else { const p = Math.max(0, LET.indexOf(e.track)), rb = bs * (gp.compases() || 1), n = Math.max(1, Math.ceil((D - t) / rb)); out.push({ p, n, i: -1, k: 0, t0: t, t1: t + n * rb }); }
      return out;
    }
    const vidSegAt = (vt) => vidSegs().find(g => vt >= g.t0 - 1e-6 && vt < g.t1 - 1e-6) || null;
    const vidSig = () => { const e = est(); return JSON.stringify([gp.cancion(), e.cancion, e.vueltas, e.bpm, e.swing, sv().off, e.cancion ? -1 : e.track]); };
    // arranca la música en el punto del video vt (si ahí todavía no empezó, espera)
    function vidMusic(vt) {
      const off = sv().off, r = gp.tocarDesde(Math.max(0, vt - off), Math.max(0, off - vt));
      if (!r) return false;
      VD.anchor = { ct: r.ct, vt: off + r.en };
      return true;
    }
    function vidPlay() {
      if (!VD.url) return pickVideo();
      gp.contexto(); vidRoute();
      const v = vidV;
      if (v.ended || v.currentTime >= VD.dur - .05) v.currentTime = 0;
      const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); // en el mismo toque: así el iPhone deja reproducirlo
      VD.run = true; root.classList.add('vd-run'); gp.pantallaPrendida(true);
      const tk = VD.tk = (VD.tk || 0) + 1;
      gp.cargado().then(() => { if (tk === VD.tk && VD.run) vidGo(); }); // la primera vez espera las grabaciones, igual que Play
    }
    // (re)engancha la música con el punto del video
    function vidGo() {
      const v = vidV; v.playbackRate = 1;
      if (est().tocando) gp.parar();
      VD.anchor = null; VD.sig = vidSig(); VD.drift = 0; VD.bad = 0;
      VD.sync = { vt: v.currentTime }; // la música entra cuando el video ya está andando (ver vidTick)
      if (v.paused) {
        const pr = v.play();
        if (pr && pr.catch) pr.catch((e) => { if (e && e.name === 'NotAllowedError' && !v.muted) { v.muted = true; v.play().catch(() => {}); gp.aviso('El navegador no dejó arrancar el video con sonido: suena sin su audio', 2600); } });
      }
      vidLoop();
    }
    function vidPause() {
      VD.tk = (VD.tk || 0) + 1; VD.run = false; VD.anchor = null;
      if (vidV) { vidV.pause(); vidV.playbackRate = 1; }
      if (root) root.classList.remove('vd-run');
      gp.parar(); gp.pantallaPrendida(false);
      vidDirty();
    }
    function vidToggle() { gp.contexto(); if (!VD.url) return pickVideo(); VD.run ? vidPause() : vidPlay(); }
    function vidLoop() { if (!VD.raf) VD.raf = requestAnimationFrame(vidTick); }
    function vidTick() {
      VD.raf = 0; if (!VD.on) return;
      const v = vidV, c = gp.contexto();
      if (VD.run) {
        if (vidSig() !== VD.sig) { vidGo(); return; } // cambió la canción, el tempo o dónde empieza: se vuelve a enganchar
        const lat = c ? (c.outputLatency || c.baseLatency || 0) : 0;
        if (VD.sync) {
          // manda el video: cuando ya avanza, la música arranca justo en ese punto (contando lo que tarda en salir el sonido)
          if (!v.paused && !v.seeking && v.readyState >= 3 && v.currentTime > VD.sync.vt + .02) { VD.sync = null; vidMusic(v.currentTime + .06 + lat); }
        } else if (VD.anchor && est().tocando && c && !v.paused && !v.seeking) {
          // si con el tiempo se separan más de un octavo de segundo, se vuelve a enganchar la música (el video sigue igual)
          const d = v.currentTime - (VD.anchor.vt + (c.currentTime - lat - VD.anchor.ct));
          VD.drift = VD.drift * .9 + d * .1;
          VD.bad = Math.abs(VD.drift) > .12 ? VD.bad + 1 : 0;
          if (VD.bad > 30) { vidGo(); return; }
        }
      }
      vidUI(); vidDraw();
      if (VD.run) vidLoop();
    }
    function vidSeek(t, snap) {
      const D = VD.dur; t = clamp(t, 0, Math.max(0, D - .02));
      if (snap) { const W = vidStrip.clientWidth || 1, near = (VD.cuts || []).concat(sv().off).find(m => Math.abs(m - t) / D * W < 8); if (near != null) t = near; }
      vidV.currentTime = t;
      if (VD.run) vidGo(); else vidDirty();
    }
    // al moverse con la música quieta: el track de ese momento queda elegido
    function vidFollow() {
      if (VD.run) return;
      const g = vidSegAt(vidV.currentTime);
      if (g && est().track !== LET[g.p]) gp.irATrack(LET[g.p]);
      vidDirty();
    }
    function vidDirty() {
      if (VD.on && root && !VD.dq) VD.dq = requestAnimationFrame(() => {
        VD.dq = 0; vidUI(); vidDraw();
        if (!VD.run && VD.url) { vidWantWave(); const sg = vidSig() + (VD.cuts ? VD.cuts.length : '-'); if (VD.sugSig !== sg) { VD.sugSig = sg; vidSuggest(); } }
      });
    }
    const vtxt = (sel, html) => { const el = q(sel); if (el && el.__h !== html) { el.__h = html; el.innerHTML = html; } };
    const ordTxt = (L) => L.map(b => `<b style="--c:var(--s${b.p})">${LET[b.p]}</b>${b.n > 1 ? '×' + b.n : ''}`).join(' · ');
    function vidUI() {
      if (!VD.on || !VD.url) return;
      const vt = vidV.currentTime || 0, e = est();
      vtxt('.vd-time', `${fmtT(Math.floor(vt))} / ${fmtT(Math.floor(VD.dur))}`);
      vtxt('.vd-off', fmtOff(sv().off));
      // arriba, en la canción: por dónde va (también con la música quieta)
      if (!e.tocando) { const g = vidSegAt(vt); if (g && g.i >= 0 && !g.k) gp.mostrarEnCancion(g.i, (vt - g.t0) / (g.t1 - g.t0)); else gp.mostrarEnCancion(null); }
      const C = VD.cuts, hits = VD.hits;
      vtxt('.vd-cuts', VD.vw === 'leyendo' ? '…'
        : VD.vw === 'nada' ? 'Este video no tiene sonido para dibujar. La sincronía funciona igual.'
          : VD.vw === 'grande' ? 'Video muy pesado para dibujar su sonido. La sincronía funciona igual.'
            : !C || !C.length ? ''
              : `<i>${C.length}</i> ✂` + (hits != null ? ` · ${hits} ✓` : ''));
      const sg = q('.vd-sug'), su = VD.sug || [], S0 = song(); sg.hidden = !su.length;
      const few = (L) => ordTxt(L.slice(0, 9)) + (L.length > 9 ? ` · +${L.length - 9}` : '');
      vtxt('.vd-sug', su.map((x, k) => `<div class="vd-sg"><p>${x.kind === 'ord' ? `${few(x.ord.map(i => S0[i]))}`
        : x.kind === 'bpm' ? `Tempo <b>${x.bpm}</b> (${e.bpm} →)`
          : `Tempo <b>${x.bpm}</b> · ${few(x.song)}`} · <i>${x.h}</i>/${VD.nc} ✂ (${hits} →)</p><button class="mbt pri" data-k="${k}">TRY</button></div>`).join(''));
      const vv = q('.vd-vv'), vm = q('.vd-vm');
      if (document.activeElement !== vv) vv.value = Math.round(pref.vvol * 100);
      if (document.activeElement !== vm) vm.value = Math.round(gp.volumen() * 100);
    }
    function vidColors() {
      const cs = getComputedStyle(document.documentElement), v = (k) => cs.getPropertyValue(k).trim();
      VD.tema = document.documentElement.dataset.theme || '';
      VD.col = { s: [...Array(NP)].map((_, i) => v('--s' + i)), line: v('--line'), ink: v('--ink'), ink2: v('--ink2'), ph: v('--phon'), pad: v('--pad'), font: getComputedStyle(document.body).fontFamily };
    }
    // picos de un audio en n columnas (de 0 a 1)
    function wavePeaks(buf, n, dur) {
      const out = new Float32Array(n), len = buf.length, per = (dur || buf.duration) * buf.sampleRate / n, chs = [...Array(Math.min(2, buf.numberOfChannels))].map((_, k) => buf.getChannelData(k));
      let mx = 1e-4;
      for (let i = 0; i < n; i++) {
        const a = Math.floor(i * per), b = Math.min(len, Math.floor((i + 1) * per)); let p = 0;
        for (const d of chs) for (let k = a; k < b; k += 3) { const x = Math.abs(d[k]); if (x > p) p = x; }
        out[i] = p; if (p > mx) mx = p;
      }
      for (let i = 0; i < n; i++) out[i] = Math.sqrt(out[i] / mx); // raíz: se ven también las partes suaves
      return out;
    }
    function vidDraw() {
      if (!VD.on || !VD.url) return;
      const W = vidStrip.clientWidth, H = vidStrip.clientHeight; if (!W || !H) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1), cv = vidCv;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      if (!VD.col || VD.tema !== (document.documentElement.dataset.theme || '')) vidColors();
      const C = VD.col, D = VD.dur || 1, X = (t) => t / D * W, hh = (H - 4) / 2, yv = 2, ym = 2 + hh, pad = 5, off = sv().off;
      const lab = (txt, y) => { g.font = `800 8.5px ${C.font}`; g.textBaseline = 'top'; const w = g.measureText(txt).width; g.fillStyle = C.pad; g.globalAlpha = .85; rrect(g, 4, y + 3, w + 8, 13, 4); g.fill(); g.fillStyle = C.ink2; g.globalAlpha = 1; g.fillText(txt, 8, y + 5.5); };
      const bars = (pk, y, h, colorAt) => {
        const n = pk.length, cy = y + h / 2, amp = h / 2 - pad;
        for (let x = 0; x < W; x += 2) { const i = Math.min(n - 1, Math.floor(x / W * n)), a = Math.max(.6, pk[i] * amp); g.fillStyle = colorAt(x); g.fillRect(x, cy - a, 1.4, a * 2); }
      };
      // arriba: el sonido del video
      g.fillStyle = C.line; g.globalAlpha = .35; g.fillRect(0, yv, W, hh - 1); g.globalAlpha = 1;
      if (VD.vw && VD.vw.pk) { g.globalAlpha = .85; bars(VD.vw.pk, yv, hh, () => C.ink2); g.globalAlpha = 1; }
      // abajo: la música, con el color de cada parte
      const segs = vidSegs(), xo = X(off), colAt = (x) => { const t = x / W * D; for (const sg of segs) if (t < sg.t1) return C.s[sg.p]; return C.ink; };
      for (const sg of segs) { if (sg.t0 >= D) break; const x0 = X(sg.t0), x1 = Math.min(W, X(sg.t1)); g.fillStyle = C.s[sg.p]; g.globalAlpha = sg.k ? .07 : .14; g.fillRect(x0, ym, x1 - x0, hh); g.globalAlpha = .7; g.fillRect(x0, ym, 1.5, hh); }
      g.globalAlpha = 1;
      const fresh = VD.mw && VD.mw.sig === vidWaveSig();
      if (VD.mw) { g.globalAlpha = fresh ? 1 : .35; bars(VD.mw.pk, ym, hh, colAt); g.globalAlpha = 1; }
      // dónde empieza la música (se arrastra)
      g.fillStyle = C.ph; g.fillRect(xo - 1, ym, 2, hh);
      g.beginPath(); g.moveTo(xo - 1, ym); g.lineTo(xo + 7, ym); g.lineTo(xo - 1, ym + 8); g.closePath(); g.fill();
      // cortes en el sonido del video
      g.fillStyle = '#ffd84a';
      for (const c of VD.cuts || []) { const x = X(c); g.globalAlpha = .9; g.fillRect(x - 1, yv, 2, hh); g.beginPath(); g.moveTo(x - 5, yv); g.lineTo(x + 5, yv); g.lineTo(x, yv + 6); g.closePath(); g.fill(); }
      g.globalAlpha = 1;
      lab('VIDEO', yv); lab(fresh || !VD.mw ? 'MUSIC' : 'MUSIC …', ym);
      // por dónde va
      const xp = clamp(X(vidV.currentTime || 0), 1.25, W - 1.25); g.fillStyle = C.ph; g.shadowColor = C.ph; g.shadowBlur = 6; g.fillRect(xp - 1.25, 0, 2.5, H); g.shadowBlur = 0;
    }
    // el sonido del video: se lee una vez, para dibujar su onda y encontrar los cortes
    async function vidAudioWave(f) {
      const id = VD.url; VD.vw = 'leyendo'; VD.cuts = null; VD.sugSig = null; vidDirty();
      if (f.size > 350 * 1048576) { VD.vw = 'grande'; vidDirty(); return; }
      try {
        const c = gp.contexto(), ab = await f.arrayBuffer(); if (id !== VD.url) return;
        const b = await decodeAB(c, ab); if (id !== VD.url) return;
        VD.vw = { pk: wavePeaks(b, 1400, VD.dur || b.duration) }; VD.cuts = findCuts(b);
      } catch { if (id === VD.url) VD.vw = 'nada'; }
      vidDirty();
    }
    // cortes: momentos donde el sonido del video cambia fuerte, en volumen o en color (graves, medios y agudos por separado),
    // comparando el promedio de 0,4 s antes contra 0,4 s después
    function findCuts(b) {
      const sr = b.sampleRate, hop = Math.round(sr * .02), n = Math.floor(b.length / hop), c0 = b.getChannelData(0), c1 = b.numberOfChannels > 1 ? b.getChannelData(1) : null;
      if (n < 60) return [];
      const aL = 1 - Math.exp(-2 * Math.PI * 200 / sr), aH = 1 - Math.exp(-2 * Math.PI * 2500 / sr), E = [0, 1, 2, 3].map(() => new Float64Array(n + 1)), lg = (x) => Math.log10(1e-6 + x / hop);
      let l = 0, h = 0;
      for (let i = 0; i < n; i++) {
        let s0 = 0, s1 = 0, s2 = 0; const o = i * hop;
        for (let k = 0; k < hop; k++) {
          const x = c1 ? (c0[o + k] + c1[o + k]) * .5 : c0[o + k];
          l += aL * (x - l); h += aH * (x - h);
          const m = h - l, a = x - h; s0 += l * l; s1 += m * m; s2 += a * a;
        }
        E[0][i + 1] = E[0][i] + lg(s0 + s1 + s2); E[1][i + 1] = E[1][i] + lg(s0); E[2][i + 1] = E[2][i] + lg(s1); E[3][i + 1] = E[3][i] + lg(s2);
      }
      const w = 20, nov = new Float32Array(n), dif = (e, i) => Math.abs((e[i + w] - e[i]) - (e[i] - e[i - w])) / w;
      let sum = 0, sq = 0, cnt = 0;
      for (let i = w; i < n - w; i++) { const v = Math.max(dif(E[0], i), (dif(E[1], i) + dif(E[2], i) + dif(E[3], i)) / 3); nov[i] = v; sum += v; sq += v * v; cnt++; }
      if (!cnt) return [];
      const mu = sum / cnt, sd = Math.sqrt(Math.max(0, sq / cnt - mu * mu)), thr = Math.max(mu + sd, .3); // .3 = unos 3 dB
      const pk = [];
      for (let i = w; i < n - w; i++) { if (nov[i] < thr) continue; let top = true; for (let k = Math.max(0, i - 30); k <= Math.min(n - 1, i + 30); k++) if (nov[k] > nov[i]) { top = false; break; } if (top) pk.push({ t: i * hop / sr, v: nov[i] }); }
      return pk.sort((a, z) => z.v - a.v).slice(0, 24).map(x => +x.t.toFixed(2)).sort((a, z) => a - z);
    }
    // Sugerencias para que más cambios de parte caigan justo en los cortes del video:
    //  1. liviana: otro orden de los mismos bloques, o solo otro tempo (lo que caiga en más momentos)
    //  2. rearmar: con el tempo que mejor encaja, partes nuevas que empiezan en los momentos, repitiendo los tracks de la canción
    function vidSuggest() {
      VD.sug = []; VD.hits = null; VD.nc = 0;
      const e = est(), off = sv().off, cuts = (VD.cuts || []).filter(c => c > off + .3 && c < VD.dur - .3), L = song(), n = L.length, B = e.bpm;
      if (!cuts.length || !e.cancion || !n) return vidDirtyUI();
      VD.nc = cuts.length;
      const lo = Math.max(40, Math.round(B * .8)), hi = Math.min(240, Math.round(B * 1.25)), tolOf = (bs) => clamp(bs / 8, .12, .3);
      const hitsFor = (bd, bs) => { const tol = tolOf(bs); let h = 0, s = 0; for (const c of cuts) { let d = 1e9; for (const x of bd) { const q2 = Math.abs(c - x); if (q2 < d) d = q2; } if (d <= tol) h++; s += Math.max(0, 1 - d / bs); } return { h, s: h + s * .01 }; };
      const bounds = (o, bs) => { const bd = []; let t = off; for (let k = 0; k < 400 && t < VD.dur; k++) { for (const i of o) { bd.push(t); t += L[i].n * bs * L[i].k; } if (!e.vueltas) break; } bd.push(t); return bd; };
      const score = (o, bs) => hitsFor(bounds(o, bs), bs);
      const id = [...Array(n)].map((_, i) => i), bs0 = 240 / B, cur = score(id, bs0), k0 = id.map(i => L[i].p + 'x' + L[i].n).join(' ');
      VD.hits = cur.h;
      const light = [];
      // 1a. otro orden, con el mismo tempo
      let best = null;
      const consider = (o) => {
        const r = score(o, bs0); if (r.h <= cur.h) return;
        const moved = o.reduce((a, x, i) => a + (x !== i), 0);
        if (!best || r.s > best.s + 1e-9 || (Math.abs(r.s - best.s) < 1e-9 && moved < best.moved)) { if (o.map(i => L[i].p + 'x' + L[i].n).join(' ') !== k0) best = { ord: o.slice(), h: r.h, s: r.s, moved }; }
      };
      if (n >= 2 && n <= 7) { // todos los órdenes posibles
        const a = id.slice(), c = Array(n).fill(0); consider(a);
        for (let i = 0; i < n;) { if (c[i] < i) { const j = i % 2 ? c[i] : 0; [a[i], a[j]] = [a[j], a[i]]; consider(a); c[i]++; i = 0; } else { c[i] = 0; i++; } }
      } else if (n > 7) { // muchos bloques: cambios de a dos hasta que no mejora
        let o = id.slice(), sc = cur;
        for (let it = 0; it < 30; it++) {
          let bo = null, bsc = sc;
          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const q2 = o.slice(); [q2[i], q2[j]] = [q2[j], q2[i]]; const r = score(q2, bs0); if (r.s > bsc.s + 1e-9) { bsc = r; bo = q2; } }
          if (!bo) break; o = bo; sc = bsc;
        }
        consider(o);
      }
      if (best) light.push({ kind: 'ord', h: best.h, ord: best.ord });
      // 1b. solo otro tempo, con la misma canción
      let bt = null;
      for (let T = lo; T <= hi; T++) { if (T === B) continue; const r = score(id, 240 / T); if (r.h > cur.h && (!bt || r.h > bt.h || (r.h === bt.h && Math.abs(T - B) < Math.abs(bt.bpm - B)))) bt = { kind: 'bpm', h: r.h, bpm: T }; }
      if (bt) light.push(bt);
      light.sort((a, z) => z.h - a.h || (a.kind === 'ord' ? -1 : 1));
      // 2. rearmar
      const re = vidRearm(cuts, lo, hi, tolOf, L, B, off);
      const top = light[0];
      VD.sug = [top, re && re.h > cur.h && (!top || re.h > top.h) ? re : null].filter(Boolean);
      vidDirtyUI();
    }
    function vidRearm(cuts, lo, hi, tolOf, L, B, off) {
      const pats = L.map(b => b.p).filter((p, i, a) => i === 0 || p !== a[i - 1]);
      if (!pats.length) return null;
      let best = null;
      for (let T = lo; T <= hi; T++) { // el tempo donde más momentos caen justo al empezar un compás
        const bs = 240 / T, tol = tolOf(bs), ks = new Set(); let h = 0, err = 0;
        for (const c of cuts) { const k = Math.round((c - off) / bs), e = Math.abs(c - off - k * bs); if (k >= 1 && e <= tol) { h++; ks.add(k); err += e; } }
        const sc = h - Math.abs(T - B) / B * .5 - err * .05;
        if (h && (!best || sc > best.sc)) best = { T, h, sc, ks: [...ks].sort((a, z) => a - z) };
      }
      if (!best) return null;
      const bs = 240 / best.T, end = Math.max(1, Math.ceil((VD.dur - off) / bs - 1e-6)), marks = [0, ...best.ks.filter(k => k < end), end], out = [];
      let pi = 0, prev = -1;
      for (let j = 0; j < marks.length - 1; j++) {
        let g = marks[j + 1] - marks[j], p = pats[pi % pats.length];
        if (p === prev && pats.length > 1) p = pats[++pi % pats.length]; // dos partes seguidas no repiten track
        pi++; prev = p;
        while (g > 0) { const k = Math.min(16, g); out.push({ p, n: k }); g -= k; }
      }
      if (out.length > 48) return null;
      return { kind: 'new', h: best.h, bpm: best.T, song: out };
    }
    function vidDirtyUI() { if (VD.on) requestAnimationFrame(() => { vidUI(); vidDraw(); }); }
    function aplicarSugerencia(e) {
      const b = e.target.closest('button[data-k]'), x = b && VD.sug && VD.sug[+b.dataset.k]; if (!x) return;
      const L = song(), lista = (arr) => arr.map(y => ({ track: LET[y.p], veces: y.n }));
      if (x.kind === 'ord') gp.ponerCancion(lista(x.ord.map(i => L[i])));
      else if (x.kind === 'new') gp.ponerCancion(lista(x.song), true);
      else gp.marcarDeshacer();
      if (x.bpm) gp.tempo(x.bpm);
      VD.sug = []; vidDirty();
      gp.aviso(`${x.kind === 'bpm' ? `Tempo ${x.bpm}` : 'SONG'} ✓ · Undo`, 2000);
    }
    // la onda de la música: se mezcla aparte (liviano, sin conexión) cuando la canción cambia y no está sonando
    const vidWaveSig = () => vidSig() + ':' + (VD.dur || 0).toFixed(2);
    function vidWantWave() {
      const sig = vidWaveSig();
      if (!VD.dur || (VD.mw && VD.mw.sig === sig) || VD.mwBusy === sig) return;
      clearTimeout(VD.mwT); VD.mwT = setTimeout(() => vidRenderWave(sig), VD.mw ? 700 : 60);
    }
    async function vidRenderWave(sig) {
      if (!VD.on || VD.run || est().tocando || sig !== vidWaveSig()) return;
      if (VD.mwBusy || VD.busy) { clearTimeout(VD.mwT); VD.mwT = setTimeout(() => vidRenderWave(sig), 1500); return; }
      VD.mwBusy = sig;
      try { const buf = await gp.renderizar({ largo: VD.dur, desde: sv().off, sr: 11025, formato: 'buffer' }); VD.mw = { sig, pk: wavePeaks(buf, 1400) }; } catch {}
      VD.mwBusy = null; vidDirty();
    }
    function pickVideo() { if (fileIn) fileIn.click(); }
    function vidLoad(f) {
      if (!isVideoFile(f)) { gp.aviso('✕ Video', 1600); return; }
      if (!root) return;
      if (VD.run) vidPause();
      if (VD.url) URL.revokeObjectURL(VD.url);
      const id = `${f.name}:${f.size}`;
      if (sv().f !== id) gp.temaDato('video', { f: id, off: 0, m: [] }); // otro video: arranca de cero (el mismo video conserva dónde empieza la música)
      VD.url = URL.createObjectURL(f); VD.dur = 0; VD.mw = null; VD.sug = null; VD.file = f;
      const out = q('.vd-out'); out.hidden = true; out.innerHTML = '';
      vidV.muted = false; vidV.src = VD.url; vidV.load();
      medir();
    }
    // volumen del video aparte de la música: el sonido del video pasa por su propio control
    // (en iPhone el volumen de un video no se puede cambiar de otra forma)
    function vidRoute() {
      if (VD.gain === undefined) {
        VD.gain = null;
        try { const c = gp.contexto(), src = c.createMediaElementSource(vidV), gn = c.createGain(); src.connect(gn); gn.connect(c.destination); VD.gain = gn; } catch {}
      }
      const v = pref.vvol;
      if (VD.gain) { VD.gain.gain.value = v; vidV.volume = 1; } else vidV.volume = v;
    }
    function vidOff(t, quiet) {
      gp.temaDato('video', Object.assign(sv(), { off: clamp(t, 0, Math.max(0, VD.dur - .1)) })); vidDirty();
      if (!quiet) gp.aviso(`Music start: ${fmtOff(sv().off)}`, 1200);
    }
    function fitTempo() {
      if (!est().cancion || !song().length) { gp.aviso('SONG ✕', 2000); return; }
      const len = VD.dur - sv().off; if (len < 1) return;
      const bars = song().reduce((a, b) => a + b.n * b.k, 0), bpm = Math.round(240 * bars / len);
      if (bpm < 40 || bpm > 240) { gp.aviso(`Tempo ${bpm} ✕`, 2600); return; }
      gp.marcarDeshacer(); gp.tempo(bpm);
      gp.aviso(`Tempo ${bpm} ✓`, 1600);
    }
    // el audio para el video: la canción (o el track en loop) desde donde empieza hasta el final del video
    async function exportar(fmt, btn) {
      if (!VD.url || VD.busy) return;
      if (VD.run) vidPause();
      VD.busy = true; btn.classList.add('wait');
      try {
        const blob = await gp.renderizar({ largo: VD.dur, desde: sv().off, formato: fmt });
        const nombre = (String(est().nombre || 'My song').replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 60) || 'My song') + ' (video).' + fmt;
        const url = URL.createObjectURL(blob), out = q('.vd-out');
        out.innerHTML = `<audio controls src="${url}"></audio><div class="vd-row"><a class="mbt pri" download>${DL}Download</a><button class="mbt" hidden>Share</button></div><p class="vd-info">${fmtT(VD.dur)} · ${(blob.size / 1048576).toFixed(1)} MB</p>`;
        const a = out.querySelector('a'); a.href = url; a.download = nombre;
        const file = new File([blob], nombre, { type: blob.type }), sh = out.querySelector('button');
        if (navigator.canShare && navigator.canShare({ files: [file] })) { sh.hidden = false; sh.addEventListener('click', () => navigator.share({ files: [file], title: nombre }).catch(() => {})); }
        out.hidden = false;
      } catch (e) {
        gp.aviso(fmt === 'mp3' ? 'No se pudo armar el MP3. Probá WAV.' : 'No se pudo armar el audio en este navegador.', 3000);
      } finally { VD.busy = false; btn.classList.remove('wait'); }
    }
    // ondas: tocar o arrastrar arriba va a ese momento; arrastrar la onda de la música la corre
    function tocarOndas(e) {
      if (!VD.url || !VD.dur) return;
      e.preventDefault(); try { vidStrip.setPointerCapture(e.pointerId); } catch {}
      const r = vidStrip.getBoundingClientRect(), D = VD.dur, tAt = (x) => clamp((x - r.left) / r.width * D, 0, D);
      const lane2 = e.clientY - r.top > r.height / 2, st = { x0: e.clientX, off0: sv().off, mode: lane2 ? 'tap' : 'seek', was: VD.run };
      if (st.was) vidPause();
      if (!lane2) vidSeek(tAt(e.clientX), true);
      const mv = (ev) => {
        if (st.mode === 'tap' && Math.abs(ev.clientX - st.x0) > 6) st.mode = 'off';
        if (st.mode === 'off') vidOff(st.off0 + (ev.clientX - st.x0) / r.width * D, true);
        else if (st.mode === 'seek') vidSeek(tAt(ev.clientX), true);
      };
      const up = (ev) => {
        vidStrip.removeEventListener('pointermove', mv); vidStrip.removeEventListener('pointerup', up); vidStrip.removeEventListener('pointercancel', up);
        if (st.mode === 'tap') vidSeek(tAt(ev.clientX), true);
        if (st.mode === 'off') gp.aviso(`Music start: ${fmtOff(sv().off)}`, 1200);
        vidFollow();
        if (st.was) vidPlay();
      };
      vidStrip.addEventListener('pointermove', mv); vidStrip.addEventListener('pointerup', up); vidStrip.addEventListener('pointercancel', up);
    }
    function vidKeys(e) {
      const c = e.code, ae = document.activeElement;
      if (c === 'Escape') { if (VD.run) { vidPause(); return true; } return false; }
      if (!VD.url) return false;
      if (c === 'ArrowLeft' || c === 'ArrowRight') { e.preventDefault(); vidSeek(vidV.currentTime + (c === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? barSec() : 1)); vidFollow(); return true; }
      if (c === 'Enter' && ae && ae.tagName === 'BUTTON') return false;
      if (['ArrowUp', 'ArrowDown', 'Enter', 'Delete', 'Backspace', 'KeyX'].includes(c)) { e.preventDefault(); return true; } // en video no se edita la grilla escondida
      return false;
    }
  },
});
