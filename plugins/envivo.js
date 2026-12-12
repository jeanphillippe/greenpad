// EN VIVO: todo lo de las bandejas para tocar en vivo, en un solo plugin (antes estaba repartido con DJ Kit).
// Se abre con su botón en la bandeja izquierda (EN VIVO). Todo es sobre la mezcla, sin micrófono:
// - Corte en 1/8 y 1/16, freno de cinta, scratch de lo que está sonando, filtro que cierra, subida (se van los graves y
//   sube un soplido; al soltar vuelve todo el peso) y un eco que atrapa lo que suena.
// - NUBE (la mezcla se lava en una reverb enorme), 8 BITS (suena como una consola vieja), OLA (un filtro que va y viene
//   a tiempo) y HUECO (silencio total mientras lo tenés; al soltar entra de golpe, la cola de NUBE y ATRAPA sigue).
// - Como GRABACIONES: mantenido suena hasta que lo soltás; un toque corto lo deja prendido y otro toque lo apaga.
//   SOLTAR apaga todo lo que quedó prendido.
// - Perillas: REBOTE, bombeo, jet y radio.
GREENPAD.plugin({
  id: 'envivo',
  nombre: 'En vivo',
  autor: 'PAMPAD',
  version: '3.0',
  tipo: 'bandeja',
  descripcion: 'Para tocar en vivo con las bandejas, desde su botón en la bandeja: cortes a tiempo, freno, scratch, filtro, subida, eco que atrapa, nube, 8 bits, ola y hueco (mantenidos o prendidos con un toque), SOLTAR y las perillas rebote, bombeo, jet y radio.',
  setup(gp) {
    if (typeof gp.panel === 'function') gp.panel({ nombre: 'En vivo' });   // se abre con un botón en la bandeja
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
    const CFG = { rebote: .55 };   // la perilla REBOTE (de 0 a 1)
    const rebote = () => .3 + CFG.rebote * .55;
    function curva8(ctx) { const n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.round(x * 7) / 7; } return c; }   // pocos escalones: sonido de 8 bits
    function nubeIR(ctx) {                                                  // una reverb larga hecha con ruido que se apaga de a poco
      const sr = ctx.sampleRate, n = Math.floor(sr * 4.5), b = ctx.createBuffer(2, n, sr);
      for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.4); }
      return b;
    }

    // Un efecto "oculto" no tiene perilla: queda siempre enchufado y lo manejan los botones.
    // Con todo suelto no cambia nada: volumen 1, filtros abiertos, sin atraso.
    gp.efecto({
      id: 'cadena', nombre: 'En vivo', oculto: true,
      crear(ctx) {
        const ent = ctx.createGain(), corte = ctx.createGain(), lp = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter(), cinta = ctx.createDelay(4), mudo = ctx.createGain(), sal = ctx.createGain();
        lp.type = 'lowpass'; lp.frequency.value = 20000; lp.Q.value = .7; hp.type = 'highpass'; hp.frequency.value = 10; hp.Q.value = .7; cinta.delayTime.value = 0;
        // después del freno: 8 BITS y OLA (cada uno con su parte seca y su parte con efecto) y HUECO al final
        const bSeco = ctx.createGain(), bMoj = ctx.createGain(), bits = ctx.createWaveShaper(), bLp = filtro(ctx, 'lowpass', 3600, 1.2), bSal = ctx.createGain();
        bMoj.gain.value = 0; bits.curve = curva8(ctx);
        const oSeco = ctx.createGain(), oMoj = ctx.createGain(), ola = filtro(ctx, 'bandpass', 900, 3.5), oLfo = ctx.createOscillator(), oProf = ctx.createGain(), oSal = ctx.createGain(), hueco = ctx.createGain();
        oMoj.gain.value = 0; oLfo.frequency.value = 2; oProf.gain.value = 700; oLfo.connect(oProf); oProf.connect(ola.frequency); oLfo.start();
        [ent, corte, lp, hp, cinta, mudo].reduce((a, b) => (a.connect(b), b));
        mudo.connect(bSeco); bSeco.connect(bSal); mudo.connect(bits); bits.connect(bLp); bLp.connect(bMoj); bMoj.connect(bSal);
        bSal.connect(oSeco); oSeco.connect(oSal); bSal.connect(ola); ola.connect(oMoj); oMoj.connect(oSal);
        oSal.connect(hueco); hueco.connect(sal);
        // NUBE: una parte de la mezcla entra a una reverb enorme; la cola sale directo (sigue aunque haya HUECO)
        const nManda = ctx.createGain(), nube = ctx.createConvolver(), nVuelve = ctx.createGain(); nManda.gain.value = 0; nVuelve.gain.value = .9;
        try { nube.buffer = nubeIR(ctx); } catch (e) {}
        mudo.connect(nManda); nManda.connect(nube); nube.connect(nVuelve); nVuelve.connect(sal);
        // eco: lo que entra mientras el botón está apretado queda dando vueltas. Cada vuelta pierde graves y agudos, así no se embarra
        const manda = ctx.createGain(), eco = ctx.createDelay(2), vuelve = ctx.createGain(), opaco = filtro(ctx, 'lowpass', 2800), limpio = filtro(ctx, 'highpass', 220);
        manda.gain.value = 0; vuelve.gain.value = rebote();
        hp.connect(manda); manda.connect(eco); eco.connect(opaco); opaco.connect(limpio); limpio.connect(vuelve); vuelve.connect(eco); limpio.connect(sal);
        // la forma del corte: medio paso suena, medio paso calla
        const N = 2048, forma = ctx.createBuffer(1, N, ctx.sampleRate), d = forma.getChannelData(0);
        for (let i = 0; i < N; i++) { const x = i / N; d[i] = x < .5 ? 0 : -Math.min(1, (x - .5) * 80, (1 - x) * 80); }   // se suma al volumen (que vale 1): 0 deja pasar, -1 calla
        const u = { ctx, corte, lp, hp, cinta, mudo, manda, eco, vuelve, forma, N, bSeco, bMoj, oSeco, oMoj, oLfo, ola, hueco, nManda, info: { bpm: 120, inicio: null }, gate: null };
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

    // ---------- NUBE: la mezcla se va lavando en una reverb enorme; al soltar queda la cola ----------
    boton({ id: 'nube', nombre: 'Nube', detalle: 'La mezcla se lava en una reverb enorme; al soltar queda la cola', color: CELESTE,
      tocar(ctx, salida, t) { const u = U; if (!u) return false; u.nManda.gain.cancelScheduledValues(t); u.nManda.gain.setTargetAtTime(.9, t, .25); },
      soltar(ctx, t) { const u = U; if (u) { u.nManda.gain.cancelScheduledValues(t); u.nManda.gain.setTargetAtTime(0, t, .05); } } });

    // ---------- 8 BITS: suena como una consola vieja ----------
    boton({ id: 'bits', nombre: '8 bits', detalle: 'Toda la mezcla suena como una consola vieja', color: VERDE,
      tocar(ctx, salida, t) { const u = U; if (!u) return false; u.bSeco.gain.setTargetAtTime(0, t, .01); u.bMoj.gain.setTargetAtTime(.9, t, .01); },
      soltar(ctx, t) { const u = U; if (u) { u.bSeco.gain.setTargetAtTime(1, t, .01); u.bMoj.gain.setTargetAtTime(0, t, .01); } } });

    // ---------- OLA: un filtro que va y viene a tiempo (dos vueltas por tiempo) ----------
    boton({ id: 'ola', nombre: 'Ola', detalle: 'Un filtro que va y viene a tiempo', color: ROSA,
      tocar(ctx, salida, t, info) {
        const u = U; if (!u) return false;
        u.oLfo.frequency.setValueAtTime(info.bpm / 60 * 2, t); u.ola.frequency.setValueAtTime(900, t);
        u.oSeco.gain.setTargetAtTime(.15, t, .02); u.oMoj.gain.setTargetAtTime(2.2, t, .02);
      },
      soltar(ctx, t) { const u = U; if (u) { u.oSeco.gain.setTargetAtTime(1, t, .02); u.oMoj.gain.setTargetAtTime(0, t, .02); } } });

    // ---------- HUECO: silencio total mientras lo tenés; al soltar entra de golpe ----------
    boton({ id: 'hueco', nombre: 'Hueco', detalle: 'Silencio total mientras lo tenés; al soltar entra de golpe (la cola de NUBE y ATRAPA sigue)', color: GRIS,
      tocar(ctx, salida, t) { const u = U; if (!u) return false; u.hueco.gain.cancelScheduledValues(t); u.hueco.gain.setTargetAtTime(0, t, .006); },
      soltar(ctx, t) { const u = U; if (u) { u.hueco.gain.cancelScheduledValues(t); u.hueco.gain.setTargetAtTime(1, t, .004); } } });

    // ---------- SOLTAR: apaga de una todo lo que quedó prendido con un toque (cortes, freno, scratch, filtros, eco) ----------
    boton({ id: 'soltar', nombre: 'Soltar', detalle: 'Apaga todo lo de En vivo que quedó prendido', color: GRIS,
      tocar(ctx) {
        const t = ctx.currentTime;
        for (const id of [...activos]) { activos.delete(id); if (typeof gp.apagarBoton === 'function') gp.apagarBoton(id); const f = SOLTAR[id]; if (f) try { f(ctx, t); } catch (e) {} }
      } });

    // ---------- perilla del plugin: REBOTE (cuánto dura el eco de ATRAPA) ----------
    if (typeof gp.perilla === 'function') {
      gp.perilla({ id: 'rebote', nombre: 'Rebote', color: NARANJA, valor: .55, cambiar(v) { CFG.rebote = v; if (U) U.vuelve.gain.setTargetAtTime(rebote(), U.ctx.currentTime, .05); } });
    }
    if (typeof gp.ayuda === 'function') gp.ayuda([
      'Todo es sobre la mezcla que suena. Si mantenés un botón apretado, suena hasta que lo soltás. Si lo tocás rápido, queda prendido (con un borde blanco) hasta que lo volvés a tocar. SOLTAR apaga de una todo lo que quedó prendido.',
      'CORTE 1/8 y 1/16 cortan la música a tiempo. FRENO la frena como un tocadiscos. SCRATCH lleva y trae lo que suena, como un disco con la mano. CIERRA saca los agudos. SUBIDA saca los graves y sube un soplido: soltala en el uno y vuelve todo el peso. ATRAPA deja rebotando lo que suena.',
      'NUBE lava la mezcla en una reverb enorme y al soltar queda la cola. 8 BITS la hace sonar como una consola vieja. OLA es un filtro que va y viene a tiempo. HUECO es silencio total mientras lo tenés: al soltar entra todo de golpe (la cola de NUBE y de ATRAPA sigue sonando).',
      'Perillas: REBOTE es cuánto dura el eco de ATRAPA. BOMBEO, JET y RADIO son efectos sobre toda la mezcla.',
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
