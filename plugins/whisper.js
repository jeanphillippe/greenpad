// WHISPER (te lo digo): mantené apretado el botón grande, tarareá una melodía o hacé el ritmo con la boca, y al
// soltar queda escrito en la grilla, tocado por los instrumentos de PAMPAD (o por los de los plugins).
// - No guarda tu audio como sample: lo escucha, entiende qué notas y golpes son y los escribe como notas.
// - AUTO decide solo: si cantaste va a MELODY, si fue ritmo va a la batería. DRUMS fuerza la batería (bombo, caja y
//   hi-hat según cómo suena cada golpe). Tocando un instrumento de la fila, lo que digas va ahí.
// - Después de una toma, tocar otro instrumento vacío lo suma usando la misma toma: el bajo sigue los acordes, los
//   acordes acompañan la melodía, la guitarra contesta en los huecos. BAND los suma todos de una vez.
// - Volver a tocar un instrumento elegido saca lo que Whisper puso ahí (y otra vez lo devuelve). Lo que armaste a mano no lo toca.
// - ‹ › cambia el sonido del último instrumento, incluidos los de los plugins. SPEED la toca al doble o a la mitad.
// - Con el tema vacío, el tempo, el tono y el ambiente salen de lo que tarareaste. Si ya hay algo armado, la toma se
//   acomoda a eso. Con la música sonando, cada golpe cae en el momento en que lo dijiste.
// - Una toma larga (hasta 10 segundos) sigue en los tracks vacíos que vienen después, y quedan encadenados con CHAIN.
// - No hace falta cantar afinado: la melodía entera se corre junta hasta que calza en la escala del tema.

(window.PAMPAD || window.GREENPAD).plugin({
  id: 'whisper',
  nombre: 'Whisper',
  autor: 'PAMPAD',
  version: '1.1',
  tipo: 'herramienta',
  descripcion: 'Te lo digo y lo toca: hold el botón grande, tarareá una melodía o hacé el ritmo con la boca, y queda escrito en la grilla con los instrumentos que elijas. BAND le suma bajo, acordes, guitarra y batería.',

  setup(gp) {
    const KEY = 'pampad.whisper.v1', LETS = 'ABCDEFGH', PIS = gp.pistas, MAX = 10;
    const NOMBRES = ['KICK', 'SNARE', 'HI-HAT', 'PERC', 'BASS', 'GUITAR', 'CHORDS', 'MELODY'], BS = 4, GT = 5, CH = 6, LD = 7;
    const NECESITA = ['tempo', 'compases', 'ambiente', 'encadenar', 'microfono', 'notas', 'ponerNotas', 'estilos', 'elegirEstilo', 'marcarDeshacer'];
    // una boca abierta con dos ondas de sonido
    const BOCA = '<svg viewBox="0 0 30 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1.6 11.2C4 7.6 6.3 5 8.2 5c1.1 0 1.7.9 2.8.9S12.700 5 13.800 5c1.900 0 4.200 2.600 6.600 6.200-2.400 4.200-5.500 6.600-9.400 6.600S4 15.400 1.600 11.200z"/><path d="M5.200 11c3.600-1.500 8-1.500 11.600 0-1.600 2.500-3.500 3.600-5.800 3.600S6.800 13.500 5.200 11z" fill="currentColor" stroke="none"/><path d="M22.800 7.800c1.200 2 1.200 4.800 0 6.800M26 5.200c2.200 3.600 2.200 8.400 0 12"/></svg>';
    // juegos de batería: los de PAMPAD y los de los plugins que vienen prendidos (bombo, caja, hi-hat)
    const KITS = [['Band', 'Banda', 'Banda', 'Banda'], ['Acoustic', 'Acústico', 'Acústico', 'Acústico'], ['90s', 'Noventa', 'Noventa', 'Noventa'], ['808', '808', 'Caja 808', 'Hat 808'],
      ['Boom Bap', 'Boom Bap', 'Boom Bap', 'Boom Bap'], ['Trap', 'Trap', 'Clap trap', 'Trap'], ['Tu Cha Cha', 'Tum', 'Cha', 'Chocalho']];

    // ================= el oído: de un audio a notas y golpes =================
    const med = (a) => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const HOP = .01;                                             // todo se mira cada 10 milésimas de segundo

    // baja la frecuencia de muestreo a unos 16 kHz (promedia, alcanza para buscar la nota)
    function bajar(x, sr) {
      const D = Math.max(1, Math.round(sr / 16000)), n = Math.floor(x.length / D), y = new Float32Array(n);
      for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < D; k++) s += x[i * D + k]; y[i] = s / D; }
      return { y, sr: sr / D };
    }
    // la nota que suena en un pedacito: { m: nota (69 = La 440), c: confianza de 0 a 1 }. Compara la onda con ella misma corrida
    function nota(y, i0, sr) {
      const W = Math.round(sr * .036), tMin = Math.max(4, Math.floor(sr / 1500)), tMax = Math.ceil(sr / 62);
      if (i0 < 0 || i0 + W + tMax + 1 >= y.length) return { m: 0, c: 0 };
      const d = new Float32Array(tMax + 2); let ac = 0, mejor = -1, piso = 9, tp = tMin;
      for (let t = 1; t <= tMax + 1; t++) {
        let s = 0; for (let i = 0; i < W; i += 2) { const q = y[i0 + i] - y[i0 + i + t]; s += q * q; }
        ac += s; d[t] = ac > 0 ? s * t / ac : 1;
        if (t > tMin && t <= tMax) { if (d[t] < piso) { piso = d[t]; tp = t; } if (mejor < 0 && d[t - 1] < .16 && d[t] > d[t - 1]) { mejor = t - 1; break; } }
      }
      const t = mejor > 0 ? mejor : tp, a = d[t - 1], b = d[t], c = d[t + 1] || b, q = a + c - 2 * b, f = q > 1e-9 && t > tMin ? clamp((a - c) / (2 * q), -.5, .5) : 0;
      return { m: 69 + 12 * Math.log2(sr / (t + f) / 440), c: clamp(1 - b / .4, 0, 1) };
    }

    // escucha una toma entera: volumen, nota y color del sonido a lo largo del tiempo, y de ahí las notas y los golpes
    function escuchar(x, sr) {
      const F = Math.floor(x.length / sr / HOP), h = sr * HOP, env = new Float32Array(F), lo = new Float32Array(F), hi = new Float32Array(F);
      // tres bandas con filtros simples: graves (menos de 250 Hz), todo, y agudos (más de 4500 Hz)
      const kl = 1 - Math.exp(-2 * Math.PI * 250 / sr), kh = 1 - Math.exp(-2 * Math.PI * 4500 / sr); let l1 = 0, l2 = 0, h1 = 0, h2 = 0;
      for (let f = 0; f < F; f++) {
        let e = 0, el = 0, eh = 0; const a = Math.floor(f * h), b = Math.floor((f + 1) * h);
        for (let i = a; i < b; i++) { const v = x[i]; l1 += (v - l1) * kl; l2 += (l1 - l2) * kl; h1 += (v - h1) * kh; const p = v - h1; h2 += (p - h2) * kh; const q = p - h2; e += v * v; el += l2 * l2; eh += q * q; }
        const n = b - a; env[f] = Math.sqrt(e / n); lo[f] = el / n; hi[f] = eh / n;
      }
      const liso = new Float32Array(F); for (let f = 0; f < F; f++) { let s = 0, n = 0; for (let k = -2; k <= 2; k++) if (env[f + k] != null) { const w = 3 - Math.abs(k); s += env[f + k] * w; n += w; } liso[f] = s / n; }
      const ord = Array.from(liso).sort((a, b) => a - b), pico = ord[Math.floor(F * .98)] || 0, fondo = ord[Math.floor(F * .08)] || 0;
      const puerta = Math.max(.006, pico * .13, Math.min(fondo * 2.5, pico * .3));
      if (!F || pico < .008) return { notas: [], golpes: [], pico, F };
      const { y, sr: s2 } = bajar(x, sr), m = new Float32Array(F), c = new Float32Array(F);
      for (let f = 0; f < F; f++) { if (liso[f] < puerta) continue; const r = nota(y, Math.round((f * HOP - .014) * s2), s2); m[f] = r.m; c[f] = r.c; }
      const golpes = buscarGolpes(env, liso, lo, hi, c, puerta, F), notas = buscarNotas(liso, m, c, puerta, F);
      let act = 0, voz = 0; for (let f = 0; f < F; f++) if (liso[f] >= puerta) { act++; if (c[f] > .55) voz++; }
      return { notas, golpes, pico, F, cantado: act ? voz / act : 0 };
    }

    // los golpes: cada vez que el volumen salta, con su fuerza y su color
    function buscarGolpes(env, liso, lo, hi, c, puerta, F) {
      const out = [], sube = new Float32Array(F);
      for (let f = 2; f < F; f++) { const a = Math.min(liso[f - 2], liso[f - 3] == null ? 9 : liso[f - 3], liso[f - 4] == null ? 9 : liso[f - 4]); sube[f] = Math.log((liso[f] + puerta * .5) / (a + puerta * .5)); }
      let ult = -99;
      for (let f = 2; f < F - 1; f++) {
        if (sube[f] < .42 || sube[f] < sube[f - 1] || sube[f] < sube[f + 1] || f - ult < 7) continue;
        let pk = 0; for (let k = 0; k < 9 && f + k < F; k++) pk = Math.max(pk, liso[f + k]);
        if (pk < puerta * 1.15) continue;
        let i = f; while (i > 0 && f - i < 5 && sube[i - 1] > .2) i--;                 // el arranque de la subida
        let e = 0, g = 0, a = 0, v = 0, n = 0; for (let k = 0; k < 8 && i + k < F; k++) { e += env[i + k] * env[i + k]; g += lo[i + k]; a += hi[i + k]; v += c[i + k]; n++; }
        out.push({ t: (i + 1) * HOP, fza: pk, grave: g / (e || 1), agudo: a / (e || 1), voz: v / n }); ult = f;
      }
      return out;
    }

    // las notas: el mejor camino de semitonos a lo largo de la toma (cambiar de nota cuesta, así un resbalón no cuenta como nota)
    function buscarNotas(liso, m, c, puerta, F) {
      let mn = 999, mx = -999; for (let f = 0; f < F; f++) if (c[f] > .5) { mn = Math.min(mn, m[f]); mx = Math.max(mx, m[f]); }
      if (mn > mx) return [];
      mn = Math.floor(mn) - 1; const K = Math.min(60, Math.ceil(mx) + 2 - mn) * 2;       // medio semitono por estado: no hace falta estar afinado
      const segs = []; let f0 = -1;
      const cerrar = (a, b) => { if (b - a >= 5) camino(a, b); };
      for (let f = 0; f <= F; f++) { const on = f < F && liso[f] >= puerta; if (on && f0 < 0) f0 = f; else if (!on && f0 >= 0) { cerrar(f0, f); f0 = -1; } }
      function camino(a, b) {
        const n = b - a, cost = new Float32Array(K), de = new Int16Array(n * K);
        for (let f = a; f < b; f++) {
          let mi = 0; for (let k = 1; k < K; k++) if (cost[k] < cost[mi]) mi = k;
          // donde el volumen viene de un pozo, cambiar de nota sale más barato
          const p = Math.max(liso[Math.max(a, f - 6)], 1e-5), q = liso[f], salto = cost[mi] + (q > p * 1.35 ? 2.2 : 4.6);
          for (let k = 0; k < K; k++) {
            const i = (f - a) * K + k; if (f > a && salto < cost[k]) { cost[k] = salto; de[i] = mi; } else de[i] = k;
            if (c[f] > .25) { const d = Math.abs(m[f] - (mn + k / 2)); cost[k] += c[f] * Math.min(2.2, d * d * .9); }
          }
        }
        let k = 0; for (let i = 1; i < K; i++) if (cost[i] < cost[k]) k = i;
        const st = new Int16Array(n); for (let f = n - 1; f >= 0; f--) { st[f] = k; k = de[f * K + k]; }
        // cortar también donde la misma nota se vuelve a atacar (un pozo de volumen en el medio)
        const cortes = new Set([0]); for (let f = 1; f < n; f++) if (st[f] !== st[f - 1]) cortes.add(f);
        for (let f = 4; f < n - 4; f++) {
          const v = liso[a + f]; if (v > liso[a + f - 1] || v > liso[a + f + 1]) continue;
          let iz = 0, dr = 0; for (let j = 1; j <= 14; j++) { if (f - j >= 0) iz = Math.max(iz, liso[a + f - j]); if (f + j < n) dr = Math.max(dr, liso[a + f + j]); }
          if (v < .6 * Math.min(iz, dr)) cortes.add(f);
        }
        const l = [...cortes].sort((p, q) => p - q); l.push(n);
        for (let i = 0; i + 1 < l.length; i++) segs.push([a + l[i], a + l[i + 1], i > 0]);
      }
      let out = [];
      for (const [a, b, pegada] of segs) {
        const v = [], w = Math.max(1, b - a); let pk = 0, cf = 0;
        for (let f = a; f < b; f++) { pk = Math.max(pk, liso[f]); cf += c[f]; if (c[f] > .45 && f - a >= w * .25) v.push(m[f]); }
        if (!v.length) for (let f = a; f < b; f++) if (c[f] > .3) v.push(m[f]);
        let i = a; while (i < b - 1 && liso[i] < pk * .35) i++;                          // arranca cuando ya se escucha
        out.push({ t: (pegada ? Math.min(i, a + 4) : i) * HOP, fin: b * HOP, m: med(v), fza: pk, voz: cf / w, n: v.length });
      }
      // las muy cortas son resbalones: se las come la vecina
      for (let ch = true; ch;) {
        ch = false;
        for (let i = 0; i < out.length; i++) {
          const x = out[i], d = x.fin - x.t; if (d >= .075 && x.n >= 3 && x.voz > .25) continue;
          const A = out[i - 1], B = out[i + 1], pa = A && x.t - A.fin < .03, pb = B && B.t - x.fin < .03;
          if (pb && (!pa || Math.abs(B.m - x.m) <= Math.abs(A.m - x.m))) B.t = Math.min(B.t, x.t + .02); else if (pa) A.fin = x.fin;
          else if (d >= .05 && x.n >= 3) continue;
          out.splice(i, 1); ch = true; break;
        }
      }
      // una nota de paso corta entre dos que siguen la misma dirección es el camino, no una nota
      for (let i = 1; i + 1 < out.length; i++) {
        const A = out[i - 1], x = out[i], B = out[i + 1];
        if (x.fin - x.t < .145 && x.t - A.fin < .03 && B.t - x.fin < .03 && (x.m - A.m) * (B.m - x.m) > 0) { const md = (x.t + x.fin) / 2; A.fin = md; B.t = md; out.splice(i, 1); i--; }
      }
      // un pedacito pegado a otra nota, cerca de ella y sin ataque propio, es la misma nota que se movió
      for (let i = 0; i < out.length; i++) {
        const x = out[i], d = x.fin - x.t; if (d >= .16) continue;
        const A = out[i - 1], B = out[i + 1], f = Math.round(x.t / HOP), ataque = liso[f] > 1.3 * Math.min(...liso.slice(Math.max(0, f - 6), f + 1));
        const da = A && x.t - A.fin < .03 && !ataque ? Math.abs(A.m - x.m) : 99, g = B ? Math.round(B.t / HOP) : 0, atB = B && liso[Math.min(F - 1, g + 4)] > 1.25 * Math.min(...liso.slice(Math.max(0, g - 5), g + 2));
        const db = B && B.t - x.fin < .03 && !atB ? Math.abs(B.m - x.m) : 99;
        if (Math.min(da, db) > 2.6) continue;
        if (da <= db) A.fin = x.fin; else { B.t = x.t; B.fza = Math.max(B.fza, x.fza); }
        out.splice(i, 1); i--;
      }
      for (let i = 0; i + 1 < out.length; i++) { const A = out[i], B = out[i + 1]; if (B.t - A.fin < .03 && Math.abs(A.m - B.m) < .6 && B.fza < A.fza * 1.05 && B.fin - B.t < .16) { A.fin = B.fin; out.splice(i + 1, 1); i--; } }
      return out;
    }

    // ---------- el tiempo: en qué paso de la grilla cae cada cosa ----------
    // sin música: busca qué paso (en segundos) explica mejor los arranques. guia: el paso del tema, si ya hay uno
    function medirPaso(ts, guia, tope) { tope = tope || 31;
      const o = ts.map(t => t - ts[0]), n = o.length; if (n < 2) return { d: guia || .125, p: [0] };
      let best = null;
      for (let d0 = .068; d0 < .36; d0 *= 1.008) {
        // se acomoda de a poco: cada arranque corrige apenas la velocidad, porque nadie tararea como un reloj
        let d = d0, ref = 0, r0 = 0, err = 0; const p = [0];
        for (let i = 1; i < n; i++) {
          const k = Math.max(1, Math.round((o[i] - ref) / d)), e = (o[i] - ref) / d - k; p.push(r0 + k); { const sg = .02 + .05 * (o[i] - ref), z = e * d / sg; err += Math.min(3, z * z / 2); }
          ref += k * d + e * d * .55; d *= 1 + clamp(e / k, -.2, .2) * .18; r0 += k;
        }
        if (p[n - 1] > tope) continue;
        const prom = (o[n - 1] - 0) / p[n - 1];
        // lo que se corre cada arranque, en segundos (a mano se erra unas 30 milésimas), contra lo fina que es la grilla: en una
        // muy fina todo calza siempre, en una muy ancha todo cae pegado
        let mal = err / (n - 1) + .7 * Math.log(.3 / prom) + .4 * Math.abs(Math.log2(prom / (guia || .135))) * (guia ? 2 : 1);
        for (let i = 1; i < n; i++) if (o[i] - o[i - 1] < prom * .62) mal += .5;
        mal += .2 * p.filter(q => q % 2).length / n + .2 * p.filter(q => q % 4 === 1 || q % 4 === 3).length / n;
        if (p[n - 1] > 31) mal += .3;                                                  // si entra en un solo track, mejor
        if (!best || mal < best.mal) best = { mal, d: prom, p };
      }
      return best || { d: guia || .125, p: o.map(t => Math.round(t / (o[n - 1] / (tope - 1)))) };
    }
    // con música: la grilla ya está. Solo falta saber cuánto llega tarde el micrófono (lat: lo esperable)
    function encajar(ts, b0, d, lat) {
      let best = null;
      for (let q = -.04; q < .3; q += .005) {
        let e = 0; for (const t of ts) { const z = (t - q - b0) / d; e += Math.abs(z - Math.round(z)); }
        e = e / ts.length + Math.pow((q - lat) / .075, 2) * .06; if (!best || e < best.e) best = { e, q };
      }
      return ts.map(t => Math.round((t - best.q - b0) / d));
    }

    // ---------- la altura: de notas cantadas a los números 1 a 8 de la grilla ----------
    const gr = (esc, v) => { const d = v - 1, L = esc.length; return esc[((d % L) + L) % L] + 12 * Math.floor(d / L); };
    // lleva la melodía entera a la escala moviéndola junta, para que siga siendo la misma. Cada nota se mira por su altura y
    // por el salto desde la anterior: al tararear, la nota base se corre de a poco, pero los saltos salen bastante bien
    function aEscala(ns, esc) {
      const pos = []; for (let v = 1; v <= 8; v++) for (const oc of [0, 12, -12]) pos.push({ v, p: gr(esc, v) - oc, c: oc ? .5 : 0, u: ((gr(esc, v) % 12) + 12) % 12 });
      const n = ns.length, K = pos.length, w = ns.map(x => Math.min(.5, x.fin - x.t) + .1), W = w.reduce((a, b) => a + b, 0), md = med(ns.map(x => x.m)); let best = null;
      const e13 = (x) => { x = Math.abs(x); return x < .25 ? x * .5 : Math.pow(Math.min(4, x), 1.4); };
      for (let T = -md - 8; T <= -md + 22; T += .25) {
        let C = new Float64Array(K); const de = [];
        for (let i = 0; i < n; i++) {
          const D = new Float64Array(K), q = new Int8Array(K), dm = i ? ns[i].m - ns[i - 1].m : 0, junto = i ? (ns[i].t - ns[i - 1].fin > .7 ? .25 : .6) : 0;
          for (let k = 0; k < K; k++) {
            const x = pos[k], alt = (.45 * e13(ns[i].m + T - x.p) + x.c + (x.u === 0 ? -.10 : x.u === 7 ? -.05 : 0)) * w[i] / W; let b = 1e9, bj = 0;
            if (!i) b = 0; else for (let j = 0; j < K; j++) {
              const dp = x.p - pos[j].p; let z = C[j] + junto * e13(dm - dp) * w[i] / W;
              if (Math.abs(dm) > .95 ? dp * dm <= 0 : Math.abs(dm) < .6 && dp !== 0) z += .55 / n; if (z < b) { b = z; bj = j; }
            }
            D[k] = b + alt; q[k] = bj;
          }
          C = D; de.push(q);
        }
        let k = 0; for (let j = 1; j < K; j++) if (C[j] + (pos[j].u === 0 ? -.03 : 0) < C[k] + (pos[k].u === 0 ? -.03 : 0)) k = j;
        if (best && C[k] >= best.mal - 1e-9) continue;
        const mal = C[k], vs = []; for (let i = n - 1; i >= 0; i--) { vs.unshift(pos[k].v); k = de[i][k]; }
        best = { mal, vs, T };
      }
      return best;
    }

    // ---------- la batería: qué es cada golpe ----------
    // grave y cerrado = bombo, siseo finito = hi-hat, ruido en el medio = caja. Si todos suenan igual, los reparte el lugar en el compás
    function repartir(gs, ps) {
      const tipo = gs.map(g => g.grave > .30 && g.agudo < .10 ? 0 : g.agudo > .02 || g.voz < .45 ? 1 : 0);
      // entre los de ruido (caja y hi-hat): si hay dos colores bien distintos se separan por el medio; si no, decide qué tan agudo es
      const r = gs.map((g, i) => tipo[i] === 1 ? i : -1).filter(i => i >= 0), ag = r.map(i => Math.max(.005, gs[i].agudo));
      if (r.length) { const mn = Math.min(...ag), mx = Math.max(...ag), corte = mx / mn > 2.4 ? Math.sqrt(mx * mn) : .15; r.forEach((i, k) => { if (ag[k] > corte) tipo[i] = 2; }); }
      if (tipo.includes(0) && tipo.includes(2) && !tipo.includes(1)) ps.forEach((p, i) => { if (tipo[i] === 2 && ((p % 8) + 8) % 8 === 4) tipo[i] = 1; });   // "bum tss bum tss": el del contratiempo hace de caja
      const n = [0, 1, 2].map(k => tipo.filter(t => t === k).length), tot = gs.length;
      if (tot >= 3 && Math.max(...n) / tot > .88 && med(gs.map(g => g.voz)) > .55) {             // solo si es voz ("ta ta ta"): una fila de "ts ts ts" es hi-hat
        const F = med(gs.map(g => g.fza)); return ps.map((p, i) => { const q = ((p % 16) + 16) % 16; return q % 8 === 4 ? 1 : q % 8 === 0 || (gs[i].fza >= F && q % 4 !== 2 && q % 2 === 0) || i === 0 ? 0 : q % 2 === 0 || gs[i].fza < F ? 2 : 0; });
      }
      return tipo;
    }

    // ---------- el acompañamiento ----------
    // qué acorde (1 a 7) va en cada medio compás: el que comparte más notas con la melodía
    function armonizar(fila, esc, acc, N) {
      const out = []; let ant = 0;
      for (let b = 0; b < N; b += 8) {
        const peso = new Map(); let hay = 0;
        for (let s = b; s < b + 8; s++) { let k = s; while (k >= 0 && !fila[k]) k--; if (k < 0 || s - k > 5) continue; const pc = ((gr(esc, fila[k]) % 12) + 12) % 12, w = s === k ? 1.6 : 1; peso.set(pc, (peso.get(pc) || 0) + w); hay += w; }
        if (!hay) { out.push(ant || 1); continue; }
        let best = 1, bp = -9;
        for (let c = 1; c <= 7; c++) {
          const t = [0, 2, 4].map(k => ((gr(acc, c + k) % 12) + 12) % 12), dis = (gr(acc, c + 4) - gr(acc, c)) !== 7; let p = 0;
          t.forEach((pc, i) => { p += (peso.get(pc) || 0) * (i === 0 ? 1.15 : 1); });
          p = p / hay + (c === 1 ? .12 : c === 4 || c === 5 || c === 6 ? .07 : 0) - (dis ? .5 : 0) - (c === ant ? .05 : 0) + (b === 0 && c === 1 ? .08 : 0);
          if (p > bp) { bp = p; best = c; }
        }
        out.push(best); ant = best;
      }
      return out;
    }

    // ================= pantalla =================
    gp.estilo(`
.whs{position:fixed;z-index:6;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));max-width:460px;margin:0 auto;display:grid;gap:7px;padding:8px;border-radius:18px;background:color-mix(in srgb,var(--drawer) 95%,transparent);box-shadow:var(--shadow),inset 0 0 0 1px var(--line);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-family:var(--font);color:var(--ink2);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.whs[hidden],.whs-dot[hidden],.whs [hidden]{display:none!important}
.whs button{font-family:var(--font);border:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.whs button:focus-visible{outline:2px solid var(--cy);outline-offset:2px}
.whs-h,.whs-s{display:flex;align-items:center;gap:6px;min-width:0}
.whs-t{flex:1;min-width:0;font-size:11px;font-weight:800;letter-spacing:.12em;color:var(--ink);white-space:nowrap;overflow:hidden}
.whs-t b{color:var(--ink2);font-size:13px;letter-spacing:.04em;margin-left:4px}
.whs-h button,.whs-s button{height:32px;padding:0 11px;border-radius:999px;background:var(--chip);color:var(--ink2);font-size:11.5px;font-weight:800;letter-spacing:.05em;flex:none}
.whs-h .whs-ic,.whs-s .whs-ic{width:32px;padding:0;font-size:16px;letter-spacing:0}
.whs button.on{background:var(--cy);color:var(--acc-ink)}
.whs-i{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}
.whs-p{position:relative;height:40px;border-radius:11px;background:var(--chip);color:var(--ink);display:flex;align-items:center;justify-content:center;padding:0}
.whs-p svg{width:24px;height:24px;max-width:72%;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.whs-p.usa{color:var(--cy)}
.whs-p.usa::after{content:"";position:absolute;right:5px;top:5px;width:6px;height:6px;border-radius:50%;background:currentColor}
.whs-p.mas::after{content:"+";position:absolute;right:4px;top:0;font-size:13px;line-height:15px;font-weight:800;color:var(--ink2);opacity:.7}
.whs-son{flex:1;min-width:0;text-align:center;font-size:12.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.whs-son small{display:block;font-size:9.5px;letter-spacing:.1em;color:var(--ink);font-weight:800;line-height:1.1}
.whs .whs-pad{position:relative;width:100%;height:clamp(96px,19vh,150px);padding:0;border-radius:16px;overflow:hidden;background:var(--chip);color:var(--ink2);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--red) 60%,transparent);touch-action:none;cursor:pointer}
.whs-pad canvas{position:absolute;inset:0;width:100%;height:100%}
.whs-pad .whs-c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;pointer-events:none}
.whs-pad .whs-c svg{width:74px;height:54px;color:var(--red)}
.whs-pad.pide .whs-c svg{opacity:.45}
.whs-pad .whs-c b{font-size:17px;font-weight:800;letter-spacing:.08em}
.whs-pad.lista .whs-c{justify-content:flex-end;padding-bottom:7px}
.whs-pad.lista .whs-c svg,.whs-pad .whs-c b:empty{display:none}
.whs-pad.lista .whs-c b{font-size:11px;color:var(--ink)}
.whs .whs-pad.pide{box-shadow:inset 0 0 0 2px var(--red);transform:scale(.985)}
.whs .whs-pad.rec{background:var(--red);color:#fff;box-shadow:0 0 0 5px color-mix(in srgb,var(--red) 28%,transparent);transform:scale(.985)}
.whs-pad.rec .whs-c{justify-content:flex-start;align-items:flex-end;padding:8px 12px}
.whs-pad.rec .whs-c svg{display:none}
.whs-pad.rec .whs-c b{font-size:14px;font-variant-numeric:tabular-nums;color:#fff}
.whs-msg{margin:0;min-height:17px;font-size:12px;line-height:17px;font-weight:600;color:var(--ink);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.whs-msg b{color:var(--ink2)}
.whs-dot{position:fixed;z-index:6;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));width:50px;height:50px;border:0;border-radius:50%;background:var(--drawer);color:var(--red);box-shadow:var(--shadow),inset 0 0 0 1px var(--line);display:flex;align-items:center;justify-content:center;padding:0;-webkit-tap-highlight-color:transparent}
.whs-dot svg{width:32px;height:24px}
html.whs-pad-on #app #stage{padding-bottom:calc(var(--whs-h,290px) + 20px)}
@media (max-height:520px){
.whs{max-width:none;left:calc(8px + env(safe-area-inset-left));right:calc(8px + env(safe-area-inset-right));grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:6px 10px}
.whs .whs-pad{grid-column:1;grid-row:1 / span 4;height:100%;min-height:120px}
.whs-h,.whs-i,.whs-s,.whs-msg{grid-column:2}
}
@media (prefers-reduced-motion:reduce){.whs .whs-pad.rec,.whs .whs-pad.pide{transform:none}}
`);
    const pref = Object.assign({ abierta: false, min: false, dest: 'auto' }, (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } })());
    const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch {} };

    const ui = gp.zona('pantalla'), dock = document.createElement('div');
    dock.className = 'whs'; dock.hidden = true; dock.setAttribute('role', 'region'); dock.setAttribute('aria-label', 'Whisper');
    dock.innerHTML = `<div class="whs-h"><span class="whs-t">WHISPER<b>A</b></span>
      <button class="whs-auto" title="Melodía o ritmo, decide solo">AUTO</button><button class="whs-kit" title="Todo a la batería">DRUMS</button>
      <button class="whs-ic whs-min" aria-label="Minimize">–</button><button class="whs-ic whs-x" aria-label="Close">×</button></div>
      <div class="whs-i"></div>
      <button class="whs-pad" aria-label="Hold ●"><canvas></canvas><span class="whs-c">${BOCA}<b></b></span></button>
      <div class="whs-s"><button class="whs-ic whs-a" aria-label="Previous sound">‹</button><span class="whs-son"></span><button class="whs-ic whs-d" aria-label="Next sound">›</button>
      <button class="whs-band" title="Suma bajo, acordes, guitarra y batería a tu toma">BAND</button><button class="whs-vel" title="La misma toma, al doble o a la mitad">×1</button><button class="whs-ic whs-un" aria-label="Undo">↶</button></div>
      <p class="whs-msg" aria-live="polite"></p>`;
    const dot = document.createElement('button'); dot.className = 'whs-dot'; dot.hidden = true; dot.setAttribute('aria-label', 'Whisper'); dot.innerHTML = BOCA;
    ui.appendChild(dock); ui.appendChild(dot);
    const $ = (s) => dock.querySelector(s), pad = $('.whs-pad'), cv = $('canvas'), elB = $('.whs-c b'), elMsg = $('.whs-msg'), insts = [];
    for (let p = 0; p < 8; p++) { const b = document.createElement('button'); b.className = 'whs-p'; b.addEventListener('click', () => tocarInst(p)); $('.whs-i').appendChild(b); insts.push(b); }
    dock.addEventListener('contextmenu', (e) => e.preventDefault());

    // ================= estado =================
    let rec = null, toma = null, ult = -1, aviso = '', avisoT = 0, track = 'A', reloj0 = null, pensando = false;
    const est = () => gp.estado() || {}, etiqueta = (n) => { try { return (window.PAMPAD.etiqueta && window.PAMPAD.etiqueta(n)) || n; } catch { return n; } };
    const iT = () => Math.max(0, LETS.indexOf(est().track || track)), tiene = (f) => !!f && f.some(Boolean);
    const FILAS = { kit: [0, 1, 2] }, filasDe = (d) => d === 'kit' ? FILAS.kit : [d];
    const nombre = (d) => d === 'kit' ? 'DRUMS' : NOMBRES[d];
    // una toma larga ocupa varios tracks seguidos (T.tracks). base: el primero
    const base = () => { const k = iT(); return toma && toma.tracks && toma.tracks.includes(k) ? toma.tracks[0] : k; };
    let ocupado = false;
    const callado = (f) => { const a = ocupado; ocupado = true; try { return f(); } finally { ocupado = a; } };
    // hasta 2 tracks más, pegados al de base: vacíos, o los que ya usaba la toma
    function lugar(k, mios) { const n = gp.notas(), o = []; for (let i = k + 1; i < 8 && o.length < 2; i++) { if (n[i].some(tiene) && !(mios && mios.includes(i))) break; o.push(i); } return o; }
    // ¿queda algo en el tema si se sacan estas filas del track? (soloMel: mirando solo lo melódico)
    function queda(filas, soloMel) { const n = gp.notas(), k = base(), ks = toma && toma.tracks && toma.tracks[0] === k ? toma.tracks : [k]; return n.some((p, i) => p.some((f, t) => !(ks.includes(i) && filas.includes(t)) && !(soloMel && t < 4) && tiene(f))); }

    // cada cambio guarda cómo estaba la toma junto con la grilla de ese momento: al deshacer (acá o con el botón de PAMPAD)
    // se busca esa misma grilla y vuelve la toma que le corresponde
    const hist = [], foto = () => JSON.stringify(gp.notas());
    function marcar() {
      hist.push({ g: foto(), toma, ult, p: toma && new Map(toma.puestos), s: toma && new Set(toma.sin), vel: toma && toma.vel, tr: toma && toma.tracks, ca: toma && toma.cadena });
      if (hist.length > 30) hist.shift(); gp.marcarDeshacer();
    }
    function sincronizar() {
      if (!hist.length) return; const g = foto(); let i = hist.length - 1; while (i >= 0 && hist[i].g !== g) i--; if (i < 0) return;
      const h = hist[i], ca = !!(toma && toma.cadena); hist.length = i; toma = h.toma; ult = h.ult; if (toma) Object.assign(toma, { puestos: new Map(h.p), sin: new Set(h.s), vel: h.vel, tracks: h.tr, cadena: h.ca });
      if (ca && !(toma && toma.cadena)) gp.encadenar(false);
    }

    // ================= de la toma a la grilla =================
    const pasosDe = (T) => T.pasos.map(p => Math.round(p * T.vel));
    const largoDe = (T) => { const fin = Math.max(...pasosDe(T)), n = fin < 16 ? 16 : Math.ceil((fin + 1) / 32) * 32; return T.vuelta ? Math.max(n, T.vuelta) : n; };
    function fila(T, f) { const o = Array(largoDe(T)).fill(0); pasosDe(T).forEach((p, i) => { if (p < 0 || p >= o.length) return; const v = f(i, p); if (v && !o[p]) o[p] = v; }); return o; }
    const bloques = (T) => largoDe(T) / 8;
    // los acordes que acompañan la toma: salen de la melodía; si fue ritmo, una vuelta de las de siempre
    function acordesDe(T) {
      const n = bloques(T); if (!T.alturas) return n === 2 ? [1, 4] : Array.from({ length: n }, (_, i) => [1, 6, 4, 5][i % 4]);
      const a = gp.ambiente(); return armonizar(fila(T, i => T.alturas[i]), T.escMel ? a.melodia : a.acompana, a.acompana, largoDe(T));
    }
    // lo que toca cada instrumento con esta toma. directo: la toma se grabó para ese instrumento
    function partes(T, d, directo) {
      const N = largoDe(T), ps = pasosDe(T).filter(p => p >= 0 && p < N), r = new Map();
      if (d === 'kit') {
        const tp = T.percu ? T.tipos : null, gs = T.percu ? T.eventos : T.eventos.map(x => ({ fza: x.fza, grave: 0, agudo: 0, voz: 1 }));
        const tipo = tp || repartir(gs, pasosDe(T)), o = [0, 1, 2].map(() => Array(N).fill(0));
        pasosDe(T).forEach((p, i) => { if (p >= 0 && p < N) o[tipo[i]][p] = 1; });
        if (!T.percu) { // de una melodía: bombo y caja marcan el compás, y el hi-hat rellena
          for (let b = 0; b < N; b += 16) { o[0][b] = 1; o[1][b + 4] = o[1][b + 12] = 1; o[0][b + 4] = o[0][b + 12] = 0; } for (let s = 0; s < N; s += 2) o[2][s] = 1;
        }
        o.forEach((f, i) => { if (!T.sin.has(i)) r.set(i, f); });                                                // DRUMS es la batería entera; para sumar solo un hi-hat, se toca HI-HAT
      } else if (d < 4) r.set(d, fila(T, () => 1));
      else if (directo && d !== CH && T.alturas) r.set(d, fila(T, i => T.alturas[i]));
      else {
        const ac = acordesDe(T), o = Array(N).fill(0), en = (s) => ac[Math.floor(s / 8)] || 1, dob = (v) => v > 8 ? v - 7 : v;
        if (d === CH) ac.forEach((c, b) => { o[b * 8] = c; });
        else if (d === BS) { let u = -9; const base = T.percu ? ps.filter(p => { const i = pasosDe(T).indexOf(p); return T.tipos[i] === 0; }) : ps; for (const s of [...new Set(base.concat(ac.map((_, b) => b * 8)))].sort((a, b) => a - b)) if (s - u >= 3 || s % 8 === 0) { if (s - u < 3 && u >= 0) o[u] = 0; o[s] = en(s); u = s; } }
        else if (d === GT && !directo) { let k = 0; for (let s = 0; s < N; s += 2) { if (ps.includes(s) || ps.includes(s + 1)) continue; o[s] = dob(en(s) + [0, 2, 4, 2][k++ % 4]); } if (!tiene(o)) for (let s = 4; s < N; s += 8) o[s] = en(s); }
        else if (T.alturas) pasosDe(T).forEach((p, i) => { if (p >= 0 && p < N && !o[p]) o[p] = T.alturas[i]; });
        else ps.forEach((s, k) => { o[s] = dob(en(s) + [0, 2, 4, 2, 1][k % 5]); });       // dicho sin nota (un susurro): el ritmo es tuyo, las notas las pone el acorde
        r.set(d, o);
      }
      return r;
    }
    // escribe en la grilla todos los instrumentos que usan la toma
    function escribir(T) {
      const N = largoDe(T); let ks = T.tracks || (T.tracks = [iT()]); const sonaba = est().tocando, filas = [...T.puestos.keys()].flatMap(filasDe);
      const hacen = Math.ceil(N / 32), otros = lugar(ks[0], ks), nuevos = [ks[0], ...otros].slice(0, hacen);
      callado(() => {
        if (nuevos.length > ks.length || iT() !== ks[0] && !T.sonando) { if (sonaba) gp.parar(); gp.irATrack(LETS[ks[0]]); }
        if (iT() === ks[0]) { if (N > gp.compases() * 16 && N > 16) gp.compases(2); else if (N === 16 && T.libre && gp.compases() === 2 && !queda(filas)) gp.compases(1); }
        if (nuevos.length > ks.length) { for (const k of nuevos.slice(ks.length)) gp.siguiente(LETS[k], true); gp.irATrack(LETS[ks[0]]); }   // los tracks que siguen, con los mismos sonidos
      });
      const n = gp.notas(), L0 = iT() === ks[0] ? est().pasos || 16 : 32, usa = nuevos.length > ks.length ? nuevos : ks;
      const ps = [...T.puestos].map(([d, dir]) => partes(T, d, dir));
      usa.forEach((k, j) => {
        const L = j || usa.length > 1 ? 32 : L0; for (const f of n[k]) while (f.length < L) f.push(0);
        for (const p of ps) for (const [t, f] of p) n[k][t] = Array.from({ length: L }, (_, s) => j * 32 >= N ? 0 : N <= 32 ? f[s % N] || 0 : f[j * 32 + s] || 0);
      });
      gp.ponerNotas(n); T.tracks = T.sonando ? usa : usa.slice(0, Math.max(1, hacen));
      if (T.tracks.length > 1) { gp.encadenar(true); T.cadena = true; } else if (T.cadena && T.libre) { gp.encadenar(false); T.cadena = false; }
      if (sonaba && !est().tocando) gp.play();
    }
    function poner(T, ds) { marcar(); ds.forEach(d => { if (d === 'kit') T.sin.clear(); if (!T.puestos.has(d)) T.puestos.set(d, d === T.directo); }); ult = ds[ds.length - 1]; escribir(T); }

    // ¿lo que hay en este instrumento lo puso la toma?
    const puso = (T, p) => !!T && (T.puestos.has(p) || (p < 3 && T.puestos.has('kit') && !T.sin.has(p)));
    // saca de la grilla lo que puso la toma en un instrumento (o en toda la batería). Volver a tocarlo lo devuelve
    function quitar(T, d) {
      marcar(); const filas = filasDe(d).filter(t => puso(T, t)), n = gp.notas();
      if (d !== 'kit' && !T.puestos.has(d)) { T.sin.add(d); if (T.sin.size === 3) T.puestos.delete('kit'); } else T.puestos.delete(d);
      (T.tracks || [iT()]).forEach(k => filas.forEach(t => { n[k][t] = n[k][t].map(() => 0); })); gp.ponerNotas(n);
      if (!T.puestos.size && T.cadena) { gp.encadenar(false); T.cadena = false; }
    }
    // recién grabada: decide a dónde va, y si el tema está vacío le da su tempo, su tono y su ambiente
    function usar(T, dest, pisa) {
      const aKit = dest === 'kit' || (dest === 'auto' && T.percu), d = aKit ? 'kit' : dest === 'auto' ? LD : dest, F = filasDe(d);
      if (!pisa) marcar();
      const mios = F.concat(pisa || []), k0 = base(), ant = toma && toma.tracks && toma.tracks[0] === k0 ? toma.tracks : [k0];
      if (!T.sonando) { // la toma anterior se va de todos los tracks que ocupaba
        callado(() => gp.irATrack(LETS[k0])); const n = gp.notas(); ant.forEach(k => F.forEach(t => { n[k][t] = n[k][t].map(() => 0); })); gp.ponerNotas(n);
      }
      T.tracks = ant; T.cadena = !!(toma && toma.cadena);
      T.libre = !T.sonando && !queda(mios); const tonoLibre = !queda(mios, true);
      const fuente = (aKit || (typeof d === 'number' && d < 4)) && T.golpes.length >= 2 && (T.percu || aKit && T.notas.length < 2) ? 'golpes' : T.percu ? 'golpes' : 'notas';
      T.eventos = T[fuente]; T.percu = fuente === 'golpes';
      const ts = T.eventos.map(e => e.t);
      if (T.sonando) {
        const q = T.sonando, p = encajar(ts.map(t => t + q.t0), q.b0, q.d, q.lat), ini = Math.floor(p[0] / 16) * 16, L = est().pasos || 16, j = ant.indexOf(iT()), V = ant.length * 32;
        const span = Math.max(...p) - p[0];
        if (ant.length > 1 && j >= 0) { T.vuelta = V; T.pasos = p.map(x => (((x + j * 32) % V) + V) % V); }
        else T.pasos = p.map(x => span < L ? ((x % L) + L) % L : Math.min(31, x - ini));
      } else {
        const m = medirPaso(ts, T.libre ? 0 : 15 / (est().bpm || 100), 31 + 32 * lugar(k0, ant).length); T.pasos = m.p;
        if (T.libre) gp.tempo(clamp(Math.round(15 / m.d), 50, 200));
      }
      if (T.percu) T.tipos = repartir(T.eventos, T.pasos);
      else {
        let a = gp.ambiente(); T.escMel = d === LD || typeof d !== 'number' || d < 4;
        const esc = (x) => T.escMel ? x.melodia : x.acompana; let r;
        if (tonoLibre) { // el tema todavía no tiene notas: se queda con el tono y el ambiente de lo que cantaste
          let best = null; for (const x of a.modos) { const e = aEscala(T.notas, esc(x)), mal = e.mal + (x.nombre === 'Blues' ? .04 : 0); if (!best || mal < best.mal) best = { mal, e, x }; }
          r = best.e; const am = { nota: ((Math.round(-r.T) % 12) + 12) % 12, modo: best.x.nombre }; a = gp.ambiente(am);
          if (ant.length > 1 && !T.sonando) callado(() => { ant.slice(1).forEach(k => { gp.irATrack(LETS[k]); gp.ambiente(am); }); gp.irATrack(LETS[k0]); });
        } else r = aEscala(T.notas, esc(a));
        T.alturas = r.vs;
      }
      if (d === GT && !T.alturas) T.escMel = false;
      T.puestos = new Map([[d, true]]); T.directo = d; ult = d; toma = T; escribir(T);
      return d;
    }

    // ================= grabar =================
    function empezar() {
      if (rec || pensando) return;
      gp.modoCancion(false);                                                               // se repite el track que estás armando, así escuchás lo que decís
      const st = est(), prop = toma && toma.puestos ? [...toma.puestos.keys()] : [], d = pref.dest;
      // lo que se va a reemplazar no tiene que sonar mientras grabás
      const F = d === 'auto' ? (prop.length ? filasDe(prop[0]) : [LD]) : filasDe(d), n = gp.notas(), ks = toma && toma.tracks && toma.tracks.includes(iT()) ? toma.tracks : [iT()], habia = ks.some(k => F.some(t => tiene(n[k][t])));
      const r = rec = { on: false, chunks: [], n: 0, pisa: null, tr: [], t0: Infinity };
      if (st.tocando && !queda(F)) { gp.parar(); }
      else if (st.tocando && habia && (d !== 'auto' || toma)) { marcar(); ks.forEach(k => F.forEach(t => { n[k][t] = n[k][t].map(() => 0); })); gp.ponerNotas(n); r.pisa = F; }
      aviso = ''; pintar();
      Promise.resolve().then(() => gp.microfono()).then((mic) => {
        if (rec !== r) { soltarMic(); return; }                                          // soltaron antes de que llegara el permiso
        const c = r.c = mic.context; r.sr = c.sampleRate; r.mic = mic; r.proc = c.createScriptProcessor(2048, 1, 1); r.mudo = c.createGain(); r.mudo.gain.value = 0;
        r.proc.onaudioprocess = (ev) => {
          if (rec !== r) return; const x = new Float32Array(ev.inputBuffer.getChannelData(0)); r.chunks.push(x); r.n += x.length; r.t0 = Math.min(r.t0, c.currentTime - r.n / r.sr);
          let e = 0; for (let i = 0; i < x.length; i += 4) e += x[i] * x[i]; e = Math.sqrt(e / (x.length / 4)); r.ult = x; r.tr.push(e);
        };
        mic.connect(r.proc); r.proc.connect(r.mudo); r.mudo.connect(c.destination); r.on = true; r.p0 = performance.now();
        if (navigator.vibrate) try { navigator.vibrate(12); } catch {}
        pintar(); cuadro(r);
      }).catch((e) => { if (rec === r) { rec = null; if (r.pisa) gp.deshacer(); } decir(e && e.message && /deja/.test(e.message) ? e.message : 'Sin micrófono: revisá el permiso del navegador', 4200); });
    }
    function cuadro(r) {
      if (rec !== r) return; const s = (performance.now() - r.p0) / 1000; elB.textContent = s.toFixed(1) + ' s'; dibujar();
      if (s >= MAX) return soltar(); r.raf = requestAnimationFrame(() => cuadro(r));
    }
    const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const soltarMic = () => gp.soltarMicrofono(IOS ? 0 : 8000);                             // en iPhone, con el micrófono abierto la música suena bajita
    function soltar() {
      const r = rec; if (!r) return; rec = null; cancelAnimationFrame(r.raf);
      const volver = (m) => { if (r.pisa) gp.deshacer(); decir(m, 3000); };
      if (!r.on) { volver('Micrófono listo. <b>Hold</b>, y dale cuando está rojo'); return; }
      try { r.mic.disconnect(r.proc); r.proc.disconnect(); r.mudo.disconnect(); } catch {} soltarMic();
      if (performance.now() - r.p0 < 350) { volver('<b>Hold</b> mientras tarareás, y soltá al terminar'); return; }
      const x = new Float32Array(r.n); let o = 0; for (const ch of r.chunks) { x.set(ch, o); o += ch.length; }
      // el dedo al apoyar y al soltar también hace ruido
      const a = Math.round(r.sr * .04), b = Math.round(r.sr * .05); for (let i = 0; i < a && i < x.length; i++) x[i] *= i / a * (i / a); for (let i = 0; i < b && i < x.length; i++) x[x.length - 1 - i] *= i / b;
      const q = reloj0, st = est(); let son = null;
      if (st.tocando && q) son = { t0: r.t0, b0: q.b0, d: 15 / st.bpm, lat: clamp((r.c.outputLatency || r.c.baseLatency || .02) + .05, .04, .22) };
      pensando = true; pintar();
      setTimeout(() => {
        pensando = false; let ok = null;
        try { ok = entender(x, r.sr, son, r.pisa); } catch (e) { console.warn('[Whisper]', e); }
        if (!ok) { volver('No te escuché bien. Más cerca, con sílabas: <b>ta ta</b>'); return; }
        const st2 = est(); if (!st2.tocando) gp.play();
        decir(ok, 5200); dibujar();
      }, 30);
    }
    function entender(x, sr, son, pisa) {
      const e = escuchar(x, sr), largas = e.notas.filter(n => n.fin - n.t > .13 && n.voz > .4).length;
      const canta = e.cantado > .56 && e.notas.length > 0 && (largas >= e.notas.length * .4 || e.cantado > .8);
      let percu = pref.dest === 'kit' ? e.golpes.length > 0 && !(e.cantado > .8 && largas > 2) : !canta;
      if (percu && !e.golpes.length) percu = false; if (!percu && !e.notas.length) { if (!e.golpes.length) return null; percu = true; }
      const T = { notas: e.notas, golpes: e.golpes, percu, sonando: son, vel: 1, puestos: new Map(), sin: new Set() };
      const d = usar(T, pref.dest, pisa), n = T.eventos.length, st = est();
      return `<b>${n}</b> ${T.percu ? (n === 1 ? 'hit' : 'hits') : (n === 1 ? 'note' : 'notes')} → <b>${nombre(d)}</b> · ${st.bpm} BPM${T.tracks.length > 1 ? ' · ' + T.tracks.map(k => LETS[k]).join('+') : ''}`;
    }
    pad.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button) return; e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch {} pad._id = e.pointerId; empezar(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => pad.addEventListener(ev, (e) => { if (e.pointerId === pad._id) { pad._id = null; soltar(); } }));
    pad.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) empezar(); } });
    pad.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); soltar(); } });
    addEventListener('blur', () => { if (rec) soltar(); });

    // ================= botones =================
    function elegir(d) { pref.dest = d; guardar(); aviso = ''; pintar(); }
    // un toque lo elige (o, si está vacío, le pone la toma). Otro toque estando elegido saca lo que Whisper puso
    function tocarInst(p) {
      if (rec || pensando) return; const n = gp.notas(), k = base(), elegido = ult === p && (pref.dest === p || pref.dest === 'auto');
      pref.dest = p; guardar(); ult = p;
      if (puso(toma, p) && elegido) { quitar(toma, p); decir(`<b>${NOMBRES[p]}</b> ✕`, 1800); return; }
      if (toma && !tiene(n[k][p])) {
        if (p < 3 && toma.puestos.has('kit')) { marcar(); toma.sin.delete(p); escribir(toma); } else poner(toma, [p]);
        if (!est().tocando) gp.play(); decir(`Tu toma → <b>${NOMBRES[p]}</b>`, 2600); return;
      }
      if (!est().tocando) gp.tocar(PIS[p]);
      if (puso(toma, p)) decir('<b>‹ ›</b> sonido · otro toque lo saca', 2600); else { aviso = ''; pintar(); }
    }
    $('.whs-auto').addEventListener('click', () => elegir('auto'));
    $('.whs-kit').addEventListener('click', () => {
      if (rec || pensando) return; const n = gp.notas()[base()], elegido = ult === 'kit', esta = !!toma && toma.puestos.has('kit');
      elegir('kit'); ult = 'kit';
      if (esta && elegido) { quitar(toma, 'kit'); decir('<b>DRUMS</b> ✕', 1800); return; }
      if (toma && !esta && ![0, 1, 2].some(t => tiene(n[t]))) { poner(toma, ['kit']); if (!est().tocando) gp.play(); decir('Tu toma → <b>DRUMS</b>', 2600); return; }
      if (esta) decir('<b>‹ ›</b> sonido · otro toque la saca', 2600); else pintar();
    });
    $('.whs-band').addEventListener('click', () => {
      if (rec || pensando) return; if (!toma) { decir('Primero <b>hold</b> y tarareá algo', 2400); return; }
      const n = gp.notas()[base()], f = []; if (![0, 1, 2].some(t => tiene(n[t]))) f.push('kit');
      for (const t of [GT, CH, BS]) if (!tiene(n[t])) f.push(t);
      if (toma.percu && !tiene(n[LD])) f.push(LD);
      if (!f.length) { decir('Ya están todos: vaciá uno para rehacerlo', 2800); return; }
      poner(toma, f); if (!est().tocando) gp.play(); decir('+ <b>' + f.map(nombre).join(', ') + '</b>', 3600);
    });
    $('.whs-vel').addEventListener('click', () => {
      if (!toma || rec) return; const V = [1, 2, .5]; let v = V[(V.indexOf(toma.vel) + 1) % 3];
      if (v === 2 && (toma.sonando || Math.max(...toma.pasos) * 2 > 31 + 32 * lugar((toma.tracks || [iT()])[0], toma.tracks).length)) v = .5;   // al doble de pasos no entra
      toma.vel = v; marcar(); escribir(toma); decir(v === 1 ? 'Como la dijiste' : v === 2 ? 'A la mitad de velocidad' : 'Al doble de velocidad', 2200);
    });
    $('.whs-un').addEventListener('click', () => { if (rec || pensando) return; gp.deshacer(); sincronizar(); decir('↶', 900); });
    const kitsHay = () => KITS.map(k => ({ n: k[0], i: [0, 1, 2].map(t => { const e = gp.estilos(PIS[t]).find(x => x.nombre === k[t + 1]); return e ? e.indice : -1; }) })).filter(k => k.i.every(i => i >= 0));
    const sonDe = () => ult === -1 ? (pref.dest === 'auto' ? LD : pref.dest) : ult;
    function cambiarSon(dir) {
      const d = sonDe(), en = (p, i) => (toma && toma.tracks && toma.tracks.includes(iT()) ? toma.tracks : [iT()]).forEach(k => gp.elegirEstilo(p, i, LETS[k])); if (rec) return;
      if (d === 'kit') { const ks = kitsHay(); if (!ks.length) return; const a = ks.findIndex(k => k.i.every((x, t) => gp.estiloDe(PIS[t]) === x)), k = ks[a < 0 ? 0 : (a + dir + ks.length) % ks.length]; k.i.forEach((x, t) => en(PIS[t], x)); if (!est().tocando) { gp.tocar(PIS[0]); setTimeout(() => gp.tocar(PIS[1]), 220); } }
      else { const l = gp.estilos(PIS[d]), a = l.findIndex(x => x.indice === gp.estiloDe(PIS[d])); en(PIS[d], l[(a + dir + l.length) % l.length].indice); if (!est().tocando) gp.tocar(PIS[d]); }
      pintar();
    }
    $('.whs-a').addEventListener('click', () => cambiarSon(-1)); $('.whs-d').addEventListener('click', () => cambiarSon(1));

    // ================= dibujo =================
    function decir(h, ms) { aviso = h; clearTimeout(avisoT); if (ms) avisoT = setTimeout(() => { aviso = ''; pintar(); }, ms); pintar(); }
    function dibujar() {
      const w = pad.clientWidth, h = pad.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (!w) return;
      if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
      const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
      if (rec && rec.on) { // el volumen de lo que va entrando, de derecha a izquierda
        const l = rec.tr, bw = 4, n = Math.floor(w / (bw + 2)); g.fillStyle = 'rgba(255,255,255,.9)';
        for (let i = 0; i < n && i < l.length; i++) { const v = Math.min(1, Math.sqrt(l[l.length - 1 - i]) * 2), hh = Math.max(3, v * (h - 34)); g.fillRect(w - 10 - (i + 1) * (bw + 2), h / 2 + 6 - hh / 2, bw, hh); }
        return;
      }
      if (!toma || pensando) return;
      // lo que entendió: cada nota a su altura, o cada golpe en su fila
      const N = largoDe(toma), ps = pasosDe(toma), x0 = 12, W = w - 24, y0 = 12, H = h - 40, cs = getComputedStyle(dock), tinta = cs.getPropertyValue('--cy').trim() || '#3ee08a', linea = cs.getPropertyValue('--line').trim() || '#8884';
      g.fillStyle = linea; for (let s = 0; s <= N; s += 4) g.fillRect(x0 + W * s / N, y0, s % 16 ? 1 : 2, H);
      g.fillStyle = tinta;
      ps.forEach((p, i) => {
        if (p < 0 || p >= N) return; const sig = Math.min(N, ...ps.filter(q => q > p), p + 4), bw = W / N;
        if (toma.percu) { const f = [2, 1, 0][toma.tipos[i]]; g.fillRect(x0 + p * bw + 1, y0 + f * H / 3 + 2, Math.max(4, bw - 2), H / 3 - 4); }
        else { const v = toma.alturas[i], bh = Math.max(5, H / 8 - 1); g.fillRect(x0 + p * bw + 1, y0 + (8 - v) * H / 8, Math.max(4, (sig - p) * bw - 2), bh); }
      });
    }
    function iconos() {
      const trk = document.querySelectorAll('#board .trk');
      insts.forEach((b, p) => { if (b.querySelector('svg')) return; const sv = trk[p] && trk[p].querySelector('svg'); if (sv) b.appendChild(sv.cloneNode(true)); else b.textContent = p + 1; });
    }
    function pintar() {
      if (dock.hidden) return; const n = gp.notas()[base()], d = pref.dest;
      $('.whs-t b').textContent = est().track || track;
      $('.whs-auto').classList.toggle('on', d === 'auto'); $('.whs-kit').classList.toggle('on', d === 'kit');
      $('.whs-auto').setAttribute('aria-pressed', d === 'auto'); $('.whs-kit').setAttribute('aria-pressed', d === 'kit');
      insts.forEach((b, p) => {
        const t = tiene(n[p]); b.classList.toggle('on', d === p); b.classList.toggle('usa', t && d !== p); b.classList.toggle('mas', !t && !!toma && d !== p);
        b.setAttribute('aria-pressed', d === p); b.setAttribute('aria-label', NOMBRES[p] + (!t && toma ? ' +' : ''));
      });
      const R = !!(rec && rec.on), lista = !rec && !!toma && !pensando;
      pad.classList.toggle('rec', R); pad.classList.toggle('pide', !!rec && !R); pad.classList.toggle('lista', lista);
      if (!R) { elB.textContent = pensando ? '…' : lista ? 'HOLD ●' : ''; }
      const s = sonDe(); let sn = '';
      if (s === 'kit') { const k = kitsHay().find(q => q.i.every((x, t) => gp.estiloDe(PIS[t]) === x)); sn = k ? k.n : 'Mixed'; } else { const x = gp.estilos(PIS[s]).find(q => q.indice === gp.estiloDe(PIS[s])); sn = x ? etiqueta(x.nombre) : ''; }
      $('.whs-son').innerHTML = `<small>${nombre(s)}</small>`; $('.whs-son').appendChild(document.createTextNode(sn));
      $('.whs-vel').textContent = toma ? (toma.vel === 2 ? '×½' : toma.vel === .5 ? '×2' : '×1') : '×1'; $('.whs-vel').disabled = !toma; $('.whs-vel').style.opacity = $('.whs-band').style.opacity = toma ? 1 : .45;
      dot.classList.toggle('rec', !!rec);
      elMsg.innerHTML = aviso || (R ? 'Soltá para terminar' : rec ? '🎤 …' : toma ? 'Tocá <b>+</b> para sumar un instrumento, o <b>BAND</b>' : '');
      dibujar();
    }

    // ================= mostrar, achicar, cerrar =================
    function medir() {
      const h = dock.hidden ? 0 : dock.offsetHeight, on = h > 0 && innerHeight > 520, R = document.documentElement;
      R.style.setProperty('--whs-h', h + 'px'); if (R.classList.contains('whs-pad-on') !== on) { R.classList.toggle('whs-pad-on', on); dispatchEvent(new Event('resize')); }
    }
    function ver() {
      const b = document.getElementById('board'), q = pref.abierta && !!b && !b.hidden, d = !(q && !pref.min), o = !(q && pref.min);
      if (dock.hidden === d && dot.hidden === o) return; dock.hidden = d; dot.hidden = o;
      if (!d) { iconos(); pintar(); requestAnimationFrame(() => { medir(); dibujar(); }); } else { if (rec) soltar(); medir(); }
    }
    function abrir() {
      const f = NECESITA.filter(k => typeof gp[k] !== 'function'); if (f.length) { gp.aviso('Whisper necesita la versión nueva de PAMPAD. Recargá la página.', 3600); return; }
      const g = document.querySelector('.grd:not([hidden]) .grd-min'); if (g) g.click();      // las dos herramientas van abajo: la otra se achica
      pref.abierta = true; pref.min = false; guardar(); ver(); if (dock.hidden) gp.aviso('Whisper aparece en la grilla (B)', 2400);
    }
    function cerrar() { pref.abierta = false; guardar(); ver(); gp.aviso('Whisper ✕ · Menu > Tools', 2000); }
    $('.whs-min').addEventListener('click', () => { pref.min = true; guardar(); ver(); }); $('.whs-x').addEventListener('click', cerrar);
    dot.addEventListener('click', () => { pref.min = false; guardar(); ver(); });
    gp.cuando('paso', (e) => { const d = 15 / (est().bpm || 100); reloj0 = { b0: e.t - e.paso * d }; });
    gp.cuando('stop', () => { reloj0 = null; });
    gp.cuando('track', (e) => { track = e.track; if (ocupado) return; if (!rec && !pensando && toma && toma.tracks && !toma.tracks.includes(LETS.indexOf(track))) { toma.tracks = null; toma.puestos = new Map(); toma.sin = new Set(); toma.sonando = null; toma.vuelta = 0; toma.cadena = false; } pintar(); });
    gp.cuando('cambio', () => { if (!rec && !pensando && !ocupado) { sincronizar(); pintar(); } }); gp.cuando('toque', () => pintar());
    addEventListener('resize', () => { if (!dock.hidden) requestAnimationFrame(() => { medir(); dibujar(); }); });
    setInterval(() => { if (pref.abierta) ver(); }, 400);
    gp.herramienta({ id: 'whisper', nombre: 'Whisper', detalle: 'Tarareá o hacé el ritmo con la boca y queda tocado por los instrumentos', abrir() { if (pref.abierta && !pref.min && !dock.hidden) cerrar(); else abrir(); } });
    if (pref.abierta) setTimeout(() => { if (NECESITA.every(k => typeof gp[k] === 'function')) ver(); }, 300);
  },
});
