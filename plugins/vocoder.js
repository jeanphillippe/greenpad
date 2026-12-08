// VOCODER: para las bandejas. Hablás o rapeás al micrófono y la voz sale cantando los acordes del tema, en su
// nota base y su ambiente, sin saber de escalas. Sigue a ACORDES del track que suena (si está vacío, al BAJO o a la
// GUITARRA): cuando cambia el acorde, la voz cambia con él. Con la música quieta canta el acorde de la nota base.
// - VOCODER: mantené apretado y hablá, o tocalo una vez para dejarlo prendido (otro toque lo apaga).
// - GRAVE: lo mismo, una octava abajo y más grueso.
// Cómo funciona: la voz se parte en 16 franjas, de graves a agudos. De cada franja se mide cuánto suena y eso abre la
// misma franja de un sonido de teclado que toca el acorde. Lo agudo de la voz (las eses y las tes) pasa directo, así se entiende.
GREENPAD.plugin({
  id: 'vocoder',
  nombre: 'Vocoder',
  autor: 'PAMPAD',
  version: '1.2',
  tipo: 'bandeja',
  descripcion: 'La voz del micrófono canta los acordes del tema, en su nota y su ambiente: VOCODER y GRAVE suenan mientras los mantenés, o quedan prendidos con un toque.',
  setup(gp) {
    const LILA = '#b49cff', AZUL = '#6f8cff', BANDAS = 16, DESDE = 160, HASTA = 6000;
    const ACORDES = 6, BAJO = 4, GUITARRA = 5;
    let rect = null;                                                        // la curva que da vuelta lo negativo (para medir cuánto suena)
    function curvaAbs() { if (!rect) { rect = new Float32Array(1025); for (let i = 0; i < 1025; i++) rect[i] = Math.abs(i / 512 - 1); } return rect; }
    function filtro(ctx, tipo, f, q, gan) { const b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; if (q) b.Q.value = q; if (gan) b.gain.value = gan; return b; }

    // qué acorde suena ahora: lo último que tocó ACORDES en el track (o el bajo, o la guitarra), desde este paso para atrás
    function alturaEn(letra, paso) {
      try {
        const notas = gp.notas(), i = 'ABCDEFGH'.indexOf(letra); if (i < 0) return 1;
        for (const pista of [ACORDES, BAJO, GUITARRA]) {
          const fila = notas[i][pista] || []; const n = fila.length; if (!n || !fila.some(Boolean)) continue;
          for (let k = 0; k < n; k++) { const v = fila[((paso - k) % n + n) % n]; if (v) return v; }
        }
      } catch (e) {}
      return 1;
    }
    function notasDe(altura, letra, grave) {
      let f = typeof gp.acorde === 'function' ? gp.acorde(altura, letra) : null;   // tres notas, de grave a agudo
      if (!f || f.length < 3 || !f.every(x => x > 20)) { const b = 220 * Math.pow(2, (((gp.estado() || {}).notaBase || 0) - 9) / 12); f = [b, b * 1.26, b * 1.5]; }
      return grave ? [f[0] / 2, f[1] / 2, f[2] / 2, f[0] / 4] : [f[0], f[1], f[2], f[0] / 2];
    }

    const CFG = { voz: 0, eco: 0, brillo: .5 };                              // las perillas VOZ, ECO y BRILLO (de 0 a 1)
    const ecos = new WeakMap();
    function ecoDe(ctx, salida) {                                           // eco a tiempo que sigue sonando aunque se apague el vocoder
      let e = ecos.get(ctx);
      if (!e) {
        const ent = ctx.createGain(), d = ctx.createDelay(2), fb = ctx.createGain(), lp = filtro(ctx, 'lowpass', 3000), hp = filtro(ctx, 'highpass', 250);
        fb.gain.value = .5; ent.connect(d); d.connect(lp); lp.connect(hp); hp.connect(fb); fb.connect(d); hp.connect(salida);
        ecos.set(ctx, e = { ent, d });
      }
      const bpm = (gp.estado() || {}).bpm || 100; e.d.delayTime.value = Math.min(1.9, 60 / bpm * .75);   // tres semicorcheas
      return e.ent;
    }
    const tonoDb = () => (CFG.brillo - .5) * 24;
    let activo = null;
    function cambiarAcorde(frec) {
      const a = activo; if (!a || !a.oscs) return;
      const t = a.ctx.currentTime;
      a.oscs.forEach((o, i) => o.frequency.setTargetAtTime(frec[i % frec.length] * (o.__det || 1), t, .012));
    }
    gp.cuando('paso', (ev) => {
      const a = activo; if (!a || !a.oscs) return;
      const h = alturaEn(ev.track, ev.paso), k = ev.track + h;
      if (k !== a.clave) { a.clave = k; cambiarAcorde(notasDe(h, ev.track, a.grave)); }
    });

    function armar(ctx, mic, salida, grave) {
      const est = gp.estado() || {}, letra = est.track || 'A', h = est.tocando ? alturaEn(letra, est.paso || 0) : 1;
      const frec = notasDe(h, letra, grave);
      // la voz: un poco más de agudos para que se entienda, y bien fuerte para medirla
      const ent = ctx.createGain(); ent.gain.value = 5;
      const brillo = filtro(ctx, 'highshelf', 2000, 0, 6); mic.connect(ent); ent.connect(brillo);
      // el teclado que canta: cuatro notas con dos sierras cada una, apenas desafinadas entre sí
      const tec = ctx.createGain(); tec.gain.value = .11; const oscs = [];
      frec.forEach((f) => [0.996, 1.004].forEach((det) => {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.__det = det; o.frequency.value = f * det; o.connect(tec); o.start(); oscs.push(o);
      }));
      const sal = ctx.createGain(), comp = ctx.createDynamicsCompressor(), vol = ctx.createGain();
      comp.threshold.value = -20; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .12;
      const tono = filtro(ctx, 'highshelf', 2800, 0, tonoDb());
      sal.gain.value = 3.2; sal.connect(comp); comp.connect(tono); tono.connect(vol);
      const directa = ctx.createGain(); directa.gain.value = CFG.voz * .7; brillo.connect(directa); directa.connect(vol);   // tu voz natural, sumada
      const manda = ctx.createGain(); manda.gain.value = CFG.eco * .9; vol.connect(manda); manda.connect(ecoDe(ctx, salida));
      const t = ctx.currentTime; vol.gain.setValueAtTime(0, t); vol.gain.linearRampToValueAtTime(grave ? 1.15 : 1, t + .03); vol.connect(salida);
      // las 16 franjas
      const paso = Math.pow(HASTA / DESDE, 1 / (BANDAS - 1));
      for (let b = 0; b < BANDAS; b++) {
        const f = DESDE * Math.pow(paso, b);
        const mide = filtro(ctx, 'bandpass', f, 5), abs = ctx.createWaveShaper(), suave = filtro(ctx, 'lowpass', 38), cuanto = ctx.createGain();
        abs.curve = curvaAbs(); cuanto.gain.value = 5;
        brillo.connect(mide); mide.connect(abs); abs.connect(suave); suave.connect(cuanto);
        const toca = filtro(ctx, 'bandpass', f, 5), puerta = ctx.createGain(); puerta.gain.value = 0;
        tec.connect(toca); toca.connect(puerta); cuanto.connect(puerta.gain); puerta.connect(sal);
      }
      // lo agudo de la voz pasa directo
      const eses = filtro(ctx, 'highpass', 5200), eg = ctx.createGain(); eg.gain.value = .35; brillo.connect(eses); eses.connect(eg); eg.connect(vol);
      return { ctx, oscs, vol, ent, mic, grave, clave: letra + h, tono, directa, manda };
    }

    function prender(grave, id) {
      return function (ctx, salida) {
        if (activo) { if (typeof gp.apagarBoton === 'function') gp.apagarBoton(activo.boton); apagar(ctx, ctx.currentTime); }
        const yo = activo = { vivo: true, grave, boton: id };
        return gp.microfono().then((mic) => {
          if (activo !== yo || !yo.vivo) return false;                     // soltaron antes de que llegara el permiso
          try { Object.assign(yo, armar(ctx, mic, salida, grave)); }
          catch (e) { if (activo === yo) activo = null; gp.aviso('El vocoder no pudo arrancar: ' + (e && e.message ? e.message : e), 4200); return false; }
          return true;
        }, () => { if (activo === yo) activo = null; gp.aviso('No pude usar el micrófono. Revisá el permiso del navegador.', 3600); return false; });
      };
    }
    function apagar(ctx, t) {
      const a = activo; if (!a) return; activo = null; a.vivo = false;
      if (!a.vol) { gp.soltarMicrofono(45000); return; }
      a.vol.gain.cancelScheduledValues(t); a.vol.gain.setTargetAtTime(0, t, .03);
      setTimeout(() => {
        try { a.mic.disconnect(a.ent); } catch (e) {}
        a.oscs.forEach(o => { try { o.stop(); } catch (e) {} });
        try { a.vol.disconnect(); } catch (e) {}
      }, 400);
      gp.soltarMicrofono(5000);                                             // el micrófono se cierra a los pocos segundos
    }

    // perillas: VOZ (tu voz natural sumada), ECO (rebote a tiempo) y BRILLO (más o menos agudos)
    const vivo = (f) => { const a = activo; if (a && a.tono) try { f(a, a.ctx.currentTime); } catch (e) {} };
    if (typeof gp.perilla === 'function') {
      gp.perilla({ id: 'voz', nombre: 'Voz', color: '#ff8fb1', valor: 0, cambiar(v) { CFG.voz = v; vivo((a, t) => a.directa.gain.setTargetAtTime(v * .7, t, .03)); } });
      gp.perilla({ id: 'eco', nombre: 'Eco', color: AZUL, valor: 0, cambiar(v) { CFG.eco = v; vivo((a, t) => a.manda.gain.setTargetAtTime(v * .9, t, .03)); } });
      gp.perilla({ id: 'brillo', nombre: 'Brillo', color: LILA, valor: .5, cambiar(v) { CFG.brillo = v; vivo((a, t) => a.tono.gain.setTargetAtTime(tonoDb(), t, .03)); } });
    }
    if (typeof gp.ayuda === 'function') gp.ayuda([
      'Hablás o rapeás al micrófono y la voz sale cantando los acordes del tema, en su tono y su ambiente. No hace falta saber de notas.',
      'VOCODER: mantenelo apretado mientras hablás, o tocalo una vez para dejarlo prendido (con un borde blanco) y otra vez para apagarlo. GRAVE es lo mismo, una octava abajo y más grueso.',
      'Qué acorde canta: el que toca ACORDES en el track que está sonando. Si ACORDES está vacío, sigue al BAJO o a la GUITARRA. Con la música quieta canta el acorde de la nota base. Para que cambie de acorde, poné notas en ACORDES.',
      'Para que suene mejor: hablá cerca del micrófono marcando bien las palabras. Con auriculares se entiende más y no se acopla con los parlantes. La primera vez el navegador pide permiso para usar el micrófono; lo que decís no se graba.',
      'Perillas: VOZ suma tu voz natural, para que se entienda más. ECO la deja rebotando a tiempo. BRILLO da más o menos agudos.',
    ].join('\n'));
    const soltar = (id) => (ctx, t) => { if (activo && activo.boton === id) apagar(ctx, t); };   // cada botón apaga solo lo suyo
    gp.boton({ id: 'vocoder', nombre: 'Vocoder', detalle: 'Mantené apretado y hablá (o tocá para dejarlo prendido): la voz canta los acordes del tema', color: LILA, tocar: prender(false, 'vocoder'), soltar: soltar('vocoder') });
    gp.boton({ id: 'grave', nombre: 'Grave', detalle: 'Mantené apretado y hablá: el vocoder una octava abajo', color: AZUL, tocar: prender(true, 'grave'), soltar: soltar('grave') });
  },
});
