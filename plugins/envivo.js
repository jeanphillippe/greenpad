// EN VIVO: todo lo de las bandejas para tocar en vivo, en un solo plugin (antes estaba repartido con DJ Kit).
// - Sobre toda la mezcla: corte en 1/8 y 1/16, freno de cinta, scratch de lo que está sonando, filtro que cierra,
//   subida (se van los graves y sube un soplido; al soltar vuelve todo el peso) y un eco que atrapa lo que suena.
// - Como GRABACIONES: mantenido suena hasta que lo soltás; un toque corto lo deja prendido y otro toque lo apaga.
// - Micrófono en vivo, mantené apretado y hablá: voz limpia, voz con eco y robot.
// - Grabar: ● GRABAR 1 y ● GRABAR 2 se tocan una vez para empezar y otra vez para terminar (hasta 8 segundos).
//   No se mantienen apretados, así no se confunden con tocar. Lo grabado suena con GRABACIONES 1 y 2 de la consola:
//   ahí, mantener apretado lo hace sonar mientras lo tenés.
// - Perillas: bombeo, jet y radio.
GREENPAD.plugin({
  id: 'envivo',
  nombre: 'En vivo',
  autor: 'PAMPAD',
  version: '2.2',
  tipo: 'bandeja',
  descripcion: 'Para tocar en vivo con las bandejas: cortes a tiempo, freno, scratch de lo que suena, filtro, subida y eco que atrapa (mantenidos o prendidos con un toque); micrófono con voz, eco y robot; grabar en 1 y 2 tocando una vez para empezar y otra para terminar; y las perillas bombeo, jet y radio.',
  setup(gp) {
    const GRIS = '#8fa69a', VERDE = '#3ee08a', NARANJA = '#ffae5c', ROSA = '#ff8fb1', CELESTE = '#6fc3ff', ROJO = '#ff5d5d', LILA = '#b49cff';
    function filtro(ctx, tipo, f, q, gan) { const b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; if (q) b.Q.value = q; if (gan) b.gain.value = gan; return b; }
    function cadena(...nodos) { for (let i = 0; i < nodos.length - 1; i++) nodos[i].connect(nodos[i + 1]); return nodos[0]; }
    function ruido(ctx, t, dur, vel) { const s = ctx.createBufferSource(); s.buffer = gp.ruido(); s.loop = true; s.playbackRate.value = vel || 1; s.start(t, Math.random() * .5); if (dur) s.stop(t + dur + .02); return s; }
    let U = null;   // la cadena de efectos que está sonando (se arma cuando arranca el audio)
    // los botones anotan cuáles están sonando, así SOLTAR apaga solo esos
    const SOLTAR = {}, activos = new Set();
    function boton(def) {
      if (def.soltar && !def.fijo && !def.mantener) {
        const tocar = def.tocar, soltar = def.soltar;
        SOLTAR[def.id] = soltar;
        def.tocar = function () { const r = tocar.apply(this, arguments); if (r !== false) activos.add(def.id); return r; };
        def.soltar = function () { activos.delete(def.id); return soltar.apply(this, arguments); };
      }
      gp.boton(def);
    }
    const CFG = { mic: .5, rebote: .55 };   // las perillas MIC y REBOTE (de 0 a 1)
    const nivelMic = () => CFG.mic * 2, rebote = () => .3 + CFG.rebote * .55;

    // Un efecto "oculto" no tiene perilla: queda siempre enchufado y lo manejan los botones.
    // Con todo suelto no cambia nada: volumen 1, filtros abiertos, sin atraso.
    gp.efecto({
      id: 'cadena', nombre: 'En vivo', oculto: true,
      crear(ctx) {
        const ent = ctx.createGain(), corte = ctx.createGain(), lp = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter(), cinta = ctx.createDelay(4), mudo = ctx.createGain(), sal = ctx.createGain();
        lp.type = 'lowpass'; lp.frequency.value = 20000; lp.Q.value = .7; hp.type = 'highpass'; hp.frequency.value = 10; hp.Q.value = .7; cinta.delayTime.value = 0;
        [ent, corte, lp, hp, cinta, mudo, sal].reduce((a, b) => (a.connect(b), b));
        // eco: lo que entra mientras el botón está apretado queda dando vueltas. Cada vuelta pierde graves y agudos, así no se embarra
        const manda = ctx.createGain(), eco = ctx.createDelay(2), vuelve = ctx.createGain(), opaco = filtro(ctx, 'lowpass', 2800), limpio = filtro(ctx, 'highpass', 220);
        manda.gain.value = 0; vuelve.gain.value = rebote();
        hp.connect(manda); manda.connect(eco); eco.connect(opaco); opaco.connect(limpio); limpio.connect(vuelve); vuelve.connect(eco); limpio.connect(sal);
        // la forma del corte: medio paso suena, medio paso calla
        const N = 2048, forma = ctx.createBuffer(1, N, ctx.sampleRate), d = forma.getChannelData(0);
        for (let i = 0; i < N; i++) { const x = i / N; d[i] = x < .5 ? 0 : -Math.min(1, (x - .5) * 80, (1 - x) * 80); }   // se suma al volumen (que vale 1): 0 deja pasar, -1 calla
        const u = { ctx, corte, lp, hp, cinta, mudo, manda, eco, vuelve, forma, N, info: { bpm: 120, inicio: null }, gate: null };
        if (typeof ctx.startRendering !== 'function') U = u;   // en Descargar la cadena existe pero nadie la toca
        return { entrada: ent, salida: sal, ajustar(valor, info) { u.info = info; } };
      },
    });

    // el próximo momento que cae justo en la cuadrícula (cada "cada" segundos, contando desde el primer paso del compás)
    function enCuadricula(u, t, cada) { const i = u.info.inicio; return i == null ? t : i + Math.ceil((t - i) / cada - .02) * cada; }
    // vuelve la cinta a tiempo: calla un instante, el atraso vuelve a cero y entra de golpe con lo que siguió sonando
    function cintaAlDia(u, t) {
      u.mudo.gain.cancelScheduledValues(t); u.mudo.gain.setTargetAtTime(0, t, .004);
      u.cinta.delayTime.cancelScheduledValues(t + .02); u.cinta.delayTime.setValueAtTime(0, t + .03);
      u.mudo.gain.setTargetAtTime(1, t + .04, .008);
    }

    // ================= SOBRE TODA LA MEZCLA (mantener apretado) =================
    // ---------- CORTE: la música entra y sale a tiempo ----------
    function corte(id, nombre, porNegra) {
      boton({ id, nombre, detalle: 'Mantené apretado: corta la música a tiempo', color: VERDE,
        tocar(ctx, salida, t, info) {
          const u = U; if (!u) return false;
          if (u.gate) try { u.gate.stop(); } catch (e) {}
          const dura = 60 / info.bpm / porNegra, s = ctx.createBufferSource(); s.buffer = u.forma; s.loop = true; s.playbackRate.value = (u.N / ctx.sampleRate) / dura;
          s.connect(u.corte.gain); s.start(enCuadricula(u, t, dura)); u.gate = s;
        },
        soltar(ctx, t) { const u = U; if (u && u.gate) { try { u.gate.stop(t); } catch (e) {} u.gate = null; } } });
    }
    corte('corte8', 'Corte 1/8', 2);
    corte('corte16', 'Corte 1/16', 4);

    // ---------- FRENO: como apagar un tocadiscos. El sonido se atrasa cada vez más rápido, y eso lo hace bajar de tono ----------
    let scr = null;
    boton({ id: 'freno', nombre: 'Freno', detalle: 'Mantené apretado: la música se frena como una cinta', color: NARANJA,
      tocar(ctx, salida, t) {
        const u = U; if (!u) return false;
        scr = null; const D = .9;
        u.cinta.delayTime.cancelScheduledValues(t); u.cinta.delayTime.setValueAtTime(0, t);
        for (let i = 1; i <= 12; i++) { const x = i / 12; u.cinta.delayTime.linearRampToValueAtTime(x * x * D / 2, t + x * D); }   // el atraso crece cada vez más rápido
        u.mudo.gain.cancelScheduledValues(t); u.mudo.gain.setValueAtTime(1, t + D * .75); u.mudo.gain.linearRampToValueAtTime(0, t + D);
      },
      soltar(ctx, t) { const u = U; if (u) cintaAlDia(u, t); } });

    // ---------- SCRATCH: la mano agarra el disco que está sonando y lo lleva y lo trae, una ida y vuelta por corchea ----------
    // Es la misma música de las bandejas: el disco se queda quieto donde lo agarraste y solo se mueve con la "mano".
    // Va en tandas de unos 3 segundos: al terminar cada una, el disco se vuelve a agarrar donde va la música (así puede quedar prendido).
    function tanda(u, s, desde) {
      const d = u.cinta.delayTime, T = s.T, A = Math.min(.12, T * .45), pasos = 20, n = Math.max(2, Math.floor(3 / T)) * pasos;
      d.setValueAtTime(0, desde);
      for (let i = 1; i <= n; i++) {
        const x = i * T / pasos, fase = (i % pasos) / pasos, mano = A * (1 - Math.cos(2 * Math.PI * fase)) / 2;
        d.linearRampToValueAtTime(Math.max(0, x - mano), desde + x);
      }
      const fin = desde + n * T / pasos;
      u.mudo.gain.setTargetAtTime(0, fin - .012, .003); u.mudo.gain.setTargetAtTime(1, fin + .004, .004);   // un corte cortito al volver a agarrar
      s.fin = fin;
      s.timer = setTimeout(() => { if (scr === s && U === u) tanda(u, s, s.fin); }, Math.max(50, (fin - u.ctx.currentTime - .6) * 1000));
    }
    boton({ id: 'scratch', nombre: 'Scratch', detalle: 'Mantené apretado (o tocá para dejarlo): lo que suena va y viene como un disco con la mano', color: NARANJA,
      tocar(ctx, salida, t, info) {
        const u = U; if (!u) return false;
        if (scr) clearTimeout(scr.timer);
        u.cinta.delayTime.cancelScheduledValues(t); u.mudo.gain.cancelScheduledValues(t); u.mudo.gain.setValueAtTime(1, t);
        const s = scr = { t0: t, T: 60 / info.bpm / 2 };
        tanda(u, s, t);
      },
      soltar(ctx, t) {
        const u = U; if (!u) return;
        const s = scr; scr = null; if (s) clearTimeout(s.timer);
        cintaAlDia(u, s ? Math.max(t, s.t0 + s.T) : t);                    // un toque corto hace al menos una ida y vuelta
      } });

    // ---------- CIERRA: se van los agudos de a poco (queda solo el grave) ----------
    boton({ id: 'cierra', nombre: 'Cierra', detalle: 'Mantené apretado: se van los agudos', color: ROSA,
      tocar(ctx, salida, t, info) {
        const u = U; if (!u) return false;
        u.lp.Q.setTargetAtTime(5, t, .02); u.lp.frequency.cancelScheduledValues(t); u.lp.frequency.setValueAtTime(16000, t); u.lp.frequency.exponentialRampToValueAtTime(220, t + 60 / info.bpm * 4);
      },
      soltar(ctx, t) { const u = U; if (!u) return; u.lp.frequency.cancelScheduledValues(t); u.lp.frequency.setTargetAtTime(20000, t, .04); u.lp.Q.setTargetAtTime(.7, t, .05); } });

    // ---------- SUBIDA: se van los graves de a poco y sube un soplido suave. Soltalo en el uno: vuelve todo el peso ----------
    let subida = null;
    boton({ id: 'subida', nombre: 'Subida', detalle: 'Mantené apretado (o tocá para dejarla) y soltá en el uno: vuelve todo el peso', color: CELESTE,
      tocar(ctx, salida, t, info) {
        const u = U; if (!u || subida) return false;
        const largo = 60 / info.bpm * 8;                                                                               // llega arriba en dos compases
        u.hp.Q.setTargetAtTime(2.5, t, .02); u.hp.frequency.cancelScheduledValues(t); u.hp.frequency.setValueAtTime(30, t); u.hp.frequency.exponentialRampToValueAtTime(2400, t + largo);
        // un soplido oscuro que crece: ruido con un filtro que se abre despacio, sin silbido agudo
        const n = ruido(ctx, t, 0, .7), lp = filtro(ctx, 'lowpass', 300, .5), hp = filtro(ctx, 'highpass', 120), g = ctx.createGain();
        lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(3200, t + largo);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.02, t + .4); g.gain.linearRampToValueAtTime(.14, t + largo);
        cadena(n, hp, lp, g, salida);
        subida = { n, g };
      },
      soltar(ctx, t) {
        const u = U; if (u) { u.hp.frequency.cancelScheduledValues(t); u.hp.frequency.setTargetAtTime(10, t, .012); u.hp.Q.setTargetAtTime(.7, t, .03); }
        if (!subida) return; const s = subida; subida = null;
        s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, .015);
        try { s.n.stop(t + .15); } catch (e) {}
      } });

    // ---------- ATRAPA: lo que suena mientras está apretado queda rebotando ----------
    boton({ id: 'eco', nombre: 'Atrapa', detalle: 'Mantené apretado: lo que suena queda rebotando', color: NARANJA,
      tocar(ctx, salida, t, info) { const u = U; if (!u) return false; u.eco.delayTime.setValueAtTime(Math.min(1.9, 60 / info.bpm * .75), t); u.manda.gain.setTargetAtTime(1, t, .01); },
      soltar(ctx, t) { const u = U; if (u) u.manda.gain.setTargetAtTime(0, t, .01); } });

    // ================= MICRÓFONO (mantener apretado y hablar) =================
    // La primera vez el navegador pide permiso. El micrófono se apaga solo si pasa un rato sin usarse.
    const ecos = new WeakMap();
    function ecoVoz(ctx, salida, bpm) {                                     // el eco de dub de la voz: repite a tiempo y cada vuelta sale más opaca
      let e = ecos.get(ctx);
      if (!e) {
        const ent = ctx.createGain(), d = ctx.createDelay(2), fb = ctx.createGain(), lp = filtro(ctx, 'lowpass', 2400), hp = filtro(ctx, 'highpass', 320), out = ctx.createGain();
        fb.gain.value = rebote() * .85; out.gain.value = .8;
        cadena(ent, d, lp, hp, out, salida); hp.connect(fb); fb.connect(d);
        ecos.set(ctx, e = { ent, d, fb });
      }
      e.d.delayTime.value = Math.min(1.9, 60 / (bpm || 100) * .75);       // tres semicorcheas
      return e.ent;
    }
    // Las voces suenan solo mientras se mantiene apretado (no quedan prendidas con un toque): así el micrófono no queda
    // abierto sin querer. Al soltar se cierra a los pocos segundos.
    let voz = null;
    function hablar(armar) {
      return function (ctx, salida, t, info) {
        if (voz) callar(ctx, ctx.currentTime, true);
        const yo = voz = { vivo: true, fin: null, t0: performance.now(), ent: null };
        return gp.microfono().then((mic) => {
          if (!yo.vivo) return false;                                     // soltaron antes de que llegara el permiso
          const ent = yo.ent = ctx.createGain(); ent.gain.setValueAtTime(0, ctx.currentTime); ent.gain.linearRampToValueAtTime(nivelMic(), ctx.currentTime + .03);
          mic.connect(ent);
          const extra = armar(ctx, ent, salida, info) || [];
          yo.fin = (cuando) => {
            ent.gain.cancelScheduledValues(cuando); ent.gain.setTargetAtTime(0, cuando, .02);
            setTimeout(() => { try { mic.disconnect(ent); } catch (e) {} extra.forEach(o => { try { o.stop(); } catch (e) {} }); }, 250);
          };
          return true;
        }).catch(() => { gp.aviso('No pude usar el micrófono. Revisá el permiso del navegador.', 3600); return false; });
      };
    }
    function callar(ctx, t, otra) {
      if (!voz) return; const v = voz; voz = null; v.vivo = false; if (v.fin) v.fin(t);
      if (otra) return;
      const corto = performance.now() - v.t0 < 260;
      gp.soltarMicrofono(corto ? 300 : 5000);                               // un toque corto: el micrófono se cierra enseguida
      if (corto) gp.aviso('Mantené apretado mientras hablás: la voz suena hasta que soltás.', 2600);
    }

    boton({ id: 'voz', nombre: 'Voz', detalle: 'Mantené apretado y hablá', color: ROJO, mantener: true, soltar: callar,
      tocar: hablar((ctx, ent, salida) => {                                // voz de locutor: sin graves que retumben, con presencia y pareja
        const comp = ctx.createDynamicsCompressor(), vol = ctx.createGain(); comp.threshold.value = -24; comp.ratio.value = 5; vol.gain.value = 1.5;
        cadena(ent, filtro(ctx, 'highpass', 140), filtro(ctx, 'peaking', 3200, 1, 5), comp, vol, salida);
      }) });
    boton({ id: 'voz-eco', nombre: 'Voz eco', detalle: 'Mantené apretado: la voz queda rebotando', color: ROJO, mantener: true, soltar: callar,
      tocar: hablar((ctx, ent, salida, info) => {
        const vol = ctx.createGain(), manda = ctx.createGain(); vol.gain.value = 1.3; manda.gain.value = .85;
        cadena(ent, filtro(ctx, 'highpass', 160), vol, salida); vol.connect(manda); manda.connect(ecoVoz(ctx, salida, info.bpm));
      }) });
    boton({ id: 'robot', nombre: 'Robot', detalle: 'Mantené apretado: voz de robot', color: ROJO, mantener: true, soltar: callar,
      tocar: hablar((ctx, ent, salida) => {                                // la voz multiplicada por un tono fijo: quedan solo las "consonantes" metálicas
        const anillo = ctx.createGain(), osc = ctx.createOscillator(), vol = ctx.createGain(); anillo.gain.value = 0; osc.type = 'sine'; osc.frequency.value = 72; vol.gain.value = 2.2;
        osc.connect(anillo.gain); osc.start();
        cadena(ent, filtro(ctx, 'highpass', 200), anillo, filtro(ctx, 'lowpass', 3400), vol, salida);
        return [osc];
      }) });

    // ================= GRABAR 1 y 2: un toque empieza, otro toque termina =================
    // No se mantienen apretados (eso es para tocar): así no se graba sin querer. Lo grabado suena con GRABACIONES 1 y 2 de la consola.
    let rec = null;
    function terminar(yo, cancelar) {
      clearTimeout(yo.tope); if (rec === yo) rec = null;
      Promise.resolve(gp.pararGrabacion(cancelar)).catch(() => {});
      gp.soltarMicrofono(5000);
      if (cancelar) gp.aviso('Tocá una vez para empezar a grabar y otra vez para terminar.', 2600);
    }
    [1, 2].forEach((n) => boton({ id: 'grabar' + n, nombre: '● Grabar ' + n, fijo: true, color: ROJO,
      detalle: 'Tocá para empezar a grabar y otra vez para terminar (hasta 8 segundos). Suena con GRABACIONES ' + n,
      tocar() {
        if (rec) { gp.aviso('Ya estás grabando en el ' + rec.n + '. Tocalo para terminar.', 2400); return false; }
        const yo = rec = { n, t0: performance.now() };
        return Promise.resolve(gp.grabar(n)).then((ok) => {
          if (!ok || rec !== yo) { if (rec === yo) rec = null; return false; }
          gp.aviso('Grabando en ' + n + '. Tocá ● Grabar ' + n + ' otra vez para terminar.', 2200);
          yo.tope = setTimeout(() => { if (rec !== yo) return; terminar(yo, false); if (typeof gp.apagarBoton === 'function') gp.apagarBoton('grabar' + n); }, 8150);  // a los 8 segundos se guarda sola
          return true;
        }, () => { if (rec === yo) rec = null; gp.aviso('No pude usar el micrófono. Revisá el permiso del navegador.', 3600); return false; });
      },
      soltar() { const yo = rec; if (!yo || yo.n !== n) return; terminar(yo, performance.now() - yo.t0 < 450); } }));   // dos toques seguidos: no pisa nada

    // ---------- SOLTAR: apaga de una todo lo que quedó prendido con un toque (cortes, freno, scratch, filtros, eco) ----------
    boton({ id: 'soltar', nombre: 'Soltar', detalle: 'Apaga todo lo de En vivo que quedó prendido', color: GRIS,
      tocar(ctx) {
        const t = ctx.currentTime;
        for (const id of [...activos]) { activos.delete(id); if (typeof gp.apagarBoton === 'function') gp.apagarBoton(id); const f = SOLTAR[id]; if (f) try { f(ctx, t); } catch (e) {} }
      } });

    // ---------- perillas del plugin: MIC (volumen de las voces) y REBOTE (cuánto dura el eco de ATRAPA y de VOZ ECO) ----------
    if (typeof gp.perilla === 'function') {
      gp.perilla({ id: 'mic', nombre: 'Mic', color: ROJO, valor: .5, cambiar(v) { CFG.mic = v; if (voz && voz.ent) voz.ent.gain.setTargetAtTime(nivelMic(), voz.ent.context.currentTime, .03); } });
      gp.perilla({ id: 'rebote', nombre: 'Rebote', color: NARANJA, valor: .55, cambiar(v) {
        CFG.rebote = v;
        if (U) U.vuelve.gain.setTargetAtTime(rebote(), U.ctx.currentTime, .05);
        if (U) { const e = ecos.get(U.ctx); if (e) e.fb.gain.setTargetAtTime(rebote() * .85, U.ctx.currentTime, .05); }
      } });
    }
    if (typeof gp.ayuda === 'function') gp.ayuda([
      'Botones sobre toda la mezcla (cortes, freno, scratch, cierra, subida y atrapa): si los mantenés apretados, suenan hasta que los soltás. Si los tocás rápido, quedan prendidos (con un borde blanco) hasta que los volvés a tocar. SOLTAR apaga de una todo lo que quedó prendido.',
      'CORTE 1/8 y 1/16 cortan la música a tiempo. FRENO la frena como un tocadiscos. SCRATCH lleva y trae lo que suena, como un disco con la mano. CIERRA saca los agudos. SUBIDA saca los graves y sube un soplido: soltala en el uno y vuelve todo el peso. ATRAPA deja rebotando lo que suena.',
      'VOZ, VOZ ECO y ROBOT: mantenelos apretados mientras hablás al micrófono; la voz suena por los parlantes solo mientras los tenés apretados y no se graba. La primera vez el navegador pide permiso para usar el micrófono.',
      '● GRABAR 1 y 2: un toque empieza a grabar y otro termina (hasta 8 segundos). Lo grabado suena con GRABACIONES 1 y 2 de la consola.',
      'Perillas: MIC es el volumen de las voces y REBOTE cuánto dura el eco de ATRAPA y de VOZ ECO. BOMBEO, JET y RADIO son efectos sobre toda la mezcla.',
    ].join('\n'));

    // ================= PERILLAS =================
    // ---------- BOMBEO: toda la mezcla se agacha en cada pulso y vuelve, como en la radio ----------
    gp.efecto({
      id: 'bombeo', nombre: 'Bombeo', color: LILA,
      crear(ctx) {
        const paso = ctx.createGain(), prof = ctx.createGain(); prof.gain.value = 0; prof.connect(paso.gain);
        const N = 4096, buf = ctx.createBuffer(1, N, ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < N; i++) { const x = i / N; d[i] = -Math.pow(1 - x, 2.6) * Math.min(1, x * 60); }   // un pulso: arranca abajo y vuelve. Uno por negra
        let src = null, clave = '';
        function sincronizar(info) {
          const k = info.bpm + ':' + info.inicio; if (k === clave) return; clave = k;
          if (src) try { src.stop(); } catch (e) {}
          const negra = 60 / info.bpm;
          src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.playbackRate.value = (N / ctx.sampleRate) / negra; src.connect(prof);
          let t0 = info.ahora + .02;
          if (info.inicio != null) t0 = info.inicio + Math.max(0, Math.ceil((info.ahora + .02 - info.inicio) / negra)) * negra;
          src.start(t0);
        }
        return { entrada: paso, salida: paso, ajustar(valor, info) { prof.gain.value = valor * .85; sincronizar(info); } };
      },
    });

    // ---------- JET: el barrido de avión (una copia atrasada apenas, que va y viene) ----------
    gp.efecto({
      id: 'jet', nombre: 'Jet', color: LILA,
      crear(ctx) {
        const ent = ctx.createGain(), sal = ctx.createGain(), d = ctx.createDelay(.05), fb = ctx.createGain(), wet = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
        d.delayTime.value = .0042; lfo.frequency.value = .18; lg.gain.value = .0034; lfo.connect(lg); lg.connect(d.delayTime); lfo.start();
        ent.connect(sal); cadena(ent, d, wet, sal); d.connect(fb); fb.connect(d);
        return { entrada: ent, salida: sal, ajustar(valor, info) { wet.gain.value = valor * .9; fb.gain.value = .25 + valor * .55; lfo.frequency.value = info.bpm / 60 / 8; sal.gain.value = 1 - valor * .25; } }; // una vuelta cada dos compases
      },
    });

    // ---------- RADIO: saca graves y agudos, como una radio chica o un teléfono ----------
    gp.efecto({
      id: 'radio', nombre: 'Radio', color: LILA,
      crear(ctx) {
        const hp = filtro(ctx, 'highpass', 20, .9), lp = filtro(ctx, 'lowpass', 20000, .9), ds = gp.distorsion(ctx, 2), vol = ctx.createGain();
        cadena(hp, lp, ds, vol);
        return { entrada: hp, salida: vol, ajustar(valor) { hp.frequency.value = 20 * Math.pow(600 / 20, valor); lp.frequency.value = 20000 * Math.pow(2600 / 20000, valor); vol.gain.value = 1 + valor * .5; } };
      },
    });
  },
});
