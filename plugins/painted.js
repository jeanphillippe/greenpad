// PAINTED WORLDS: una ventana flotante con un mundo pintado a pinceladas que se recorre caminando al ritmo del tema.
// - Siete lugares (park, city, coast, pampa, forest, snow, desert), cinco luces (dawn, day, dusk, night, cosmos),
//   cuatro pinceles (dabs, swirl, dots, wash) y el clima (rain, snow, leaves, petals, fireflies, mist).
//   Cada 8 compases (o cada 20 segundos sin música) el mundo se vuelve a pintar con otra mezcla, pincelada por pincelada.
// - Gente que camina y baila, perros, pájaros, barcos, autos, vacas, molinos, mariposas y plantas rodadoras.
// - El sonido lo mueve todo: el bombo hace latir las pinceladas, el sol y los saltos de la gente; la caja tira pétalos,
//   papelitos o semillas y espanta a los pájaros; el hi-hat hace titilar faroles, ventanas, estrellas y luciérnagas;
//   el bajo sopla el viento sobre el pasto y los árboles y levanta las olas; la melodía corre el tono de los colores.
//   Se camina un paso por tiempo. Sin música puede escuchar el micrófono.
// - ☆ guarda la vista en un álbum en el equipo (▦), para bajarla como imagen.
// - En el teléfono ocupa media pantalla y se mueve desde la barra; en la compu es una ventana que se mueve y se agranda.
// - También suma el visual Painted Worlds para el video, con los mismos ajustes (lugar, luz, pincel y clima).
GREENPAD.plugin({
  id: 'painted',
  nombre: 'Painted Worlds',
  autor: 'PAMPAD',
  version: '1.0',
  tipo: 'herramienta',
  descripcion: 'Una ventana flotante con un mundo pintado a pinceladas que se recorre al ritmo del tema: lugares, luces, pinceles y clima que cambian, gente y animales que se mueven con el sonido.',

  setup(gp) {
    'use strict';
    const TAU = Math.PI * 2, NF = 15, MAXS = 150000, MAXD = 7000, LZ = 150, PASO_Z = .55;
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const mixC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const mulC = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
    const gris = (c, k) => { const l = c[0] * .3 + c[1] * .55 + c[2] * .15; return mixC(c, [l, l, l], k); };
    const dir = (az, el) => [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
    function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    const pick = (r, l) => l[(r() * l.length) | 0];
    const pickW = (r, o) => { let s = 0; for (const k in o) s += o[k]; let v = r() * s; for (const k in o) { v -= o[k]; if (v <= 0) return k; } return Object.keys(o)[0]; };
    const hash = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
    function ruido(seed) {
      const r = mulberry(seed), p = new Uint8Array(512), g = new Float32Array(256);
      for (let i = 0; i < 256; i++) { p[i] = i; g[i] = r(); }
      for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0, t = p[i]; p[i] = p[j]; p[j] = t; }
      for (let i = 0; i < 256; i++) p[i + 256] = p[i];
      const n2 = (x, y) => {
        const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
        const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        const a = g[p[p[X] + Y]], b = g[p[p[X + 1] + Y]], c = g[p[p[X] + Y + 1]], d = g[p[p[X + 1] + Y + 1]];
        return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
      };
      const fbm = (x, y) => (n2(x, y) * .5 + n2(x * 2.03 + 17, y * 2.03 + 9) * .25 + n2(x * 4.1 + 5, y * 4.1 + 31) * .125) / .875;
      return { n2, fbm };
    }
    // el camino serpentea siempre igual, así un mundo nuevo sigue justo donde estaba el anterior
    const pathX = (z) => 7 * Math.sin(z * .017 + 1.3) + 3 * Math.sin(z * .043 + .4) + 1.1 * Math.sin(z * .09 + 2.1);
    const pathD = (z) => .119 * Math.cos(z * .017 + 1.3) + .129 * Math.cos(z * .043 + .4) + .099 * Math.cos(z * .09 + 2.1);

    // ---------------------------------------------------------------- el mundo: qué se pinta
    const LUGARES = ['park', 'city', 'coast', 'pampa', 'forest', 'snow', 'desert'];
    const LUCES = ['dawn', 'day', 'dusk', 'night', 'cosmos'];
    const PINCELES = ['dabs', 'swirl', 'dots', 'wash'];
    const CLIMAS = ['clear', 'rain', 'snow', 'leaves', 'petals', 'fireflies', 'mist'];
    const CLIMA_DE = {
      park: ['clear', 'clear', 'rain', 'leaves', 'petals', 'fireflies', 'mist'],
      city: ['clear', 'clear', 'rain', 'snow', 'leaves', 'mist'],
      coast: ['clear', 'clear', 'clear', 'rain', 'mist', 'petals'],
      pampa: ['clear', 'clear', 'rain', 'fireflies', 'mist', 'petals'],
      forest: ['clear', 'rain', 'fireflies', 'mist', 'leaves'],
      snow: ['snow', 'snow', 'clear', 'mist'],
      desert: ['clear', 'clear', 'mist', 'fireflies'],
    };
    const LUZ = {
      dawn:   { zen: '#6d7fbd', hor: '#ffbd9c', sol: '#ffc794', amb: [.5, .48, .6], az: -.45, el: .13, disco: 'sol', dens: .011, faroles: false, estrellas: 0, nube: '#ffd6c8', snube: '#9c8cb4' },
      day:    { zen: '#4a86d6', hor: '#c4e0f2', sol: '#fff2d8', amb: [.6, .64, .74], az: .5, el: .62, disco: 'sol', dens: .0072, faroles: false, estrellas: 0, nube: '#fffdf8', snube: '#b4c2dc' },
      dusk:   { zen: '#3b3478', hor: '#ff8a4a', sol: '#ff9a55', amb: [.44, .37, .52], az: .32, el: .06, disco: 'sol', dens: .0095, faroles: true, estrellas: .2, nube: '#ffa070', snube: '#6c4a7c' },
      night:  { zen: '#060b1f', hor: '#1d2a52', sol: '#9fb0ea', amb: [.17, .19, .32], az: -.3, el: .5, disco: 'luna', dens: .0125, faroles: true, estrellas: 1, nube: '#4a5478', snube: '#161c36' },
      cosmos: { zen: '#12052a', hor: '#5a1f6e', sol: '#c8a8ff', amb: [.26, .19, .38], az: .25, el: .45, disco: 'luna', dens: .0115, faroles: true, estrellas: 2, nube: '#7a4c94', snube: '#2c1640', galaxia: true },
    };
    const LUG = {
      park:   { pw: 3.4, cerro: .9, camino: ['#e6bc76', '#d8a364', '#cfae83', '#b9a3c8', '#e8c89a'], lejos: '#6f8f5a' },
      city:   { pw: 6, cerro: 0, camino: ['#77768a', '#666678', '#8a8794', '#6e6a7a'], lejos: '#5d6070' },
      coast:  { pw: 3, cerro: 1.1, camino: ['#a57a55', '#8f6646', '#b38a62'], lejos: '#3f7f9a' },
      pampa:  { pw: 4, cerro: .45, camino: ['#a8694a', '#955a40', '#b67c56'], lejos: '#b9a060' },
      forest: { pw: 2.4, cerro: 1.6, camino: ['#7d5e3f', '#6c5337', '#8a734a'], lejos: '#3e5a3a' },
      snow:   { pw: 3, cerro: 1.4, camino: ['#dde5f3', '#cdd7ea', '#ecf0f8'], lejos: '#c9d3e8' },
      desert: { pw: 4, cerro: 1.6, camino: ['#e6c48d', '#dbb07a', '#efd4a1'], lejos: '#d2935e' },
    };
    const FOLLAJE = {
      summer: ['#3d6b2a', '#4f7f2f', '#2e5426', '#6a8f38', '#3f6233'],
      autumn: ['#c46a22', '#d99a2b', '#a8442a', '#8a7a2a', '#e0b040'],
      spring: ['#6aa04a', '#f2b8c8', '#f6e3ea', '#88b85a', '#e89ab4'],
      winter: ['#3a5a48', '#2d4a3c', '#4a6a58', '#36523f', '#5a7464'],
    };
    const PASTO = {
      summer: ['#5f8f36', '#7aa043', '#4c7a2e', '#8cad4c'],
      autumn: ['#8f9440', '#a39a4a', '#7a7a38', '#b4a050'],
      spring: ['#6fa244', '#88b84e', '#5a9038', '#9cc45c'],
      winter: ['#7c8a62', '#8f9670', '#6a7a58', '#9aa07a'],
    };

    function luzDe(cfg) {
      const b = LUZ[cfg.luz], M = { estrellas: b.estrellas, faroles: b.faroles, disco: b.disco, galaxia: !!b.galaxia, az: b.az, el: b.el };
      M.zen = hex(b.zen); M.hor = hex(b.hor); M.sol = hex(b.sol); M.amb = b.amb.slice(); M.nube = hex(b.nube); M.snube = hex(b.snube);
      M.L = dir(b.az, Math.max(.12, b.el)); M.dens = b.dens;
      const gr = cfg.clima === 'rain' || cfg.clima === 'mist' || cfg.clima === 'snow';
      if (gr) {
        M.zen = gris(M.zen, .55); M.hor = gris(M.hor, .45); M.sol = mulC(gris(M.sol, .4), .5); M.amb = mulC(M.amb, 1.08);
        M.nube = gris(M.nube, .5); M.snube = gris(M.snube, .4); M.estrellas *= .25;
        M.dens *= cfg.clima === 'mist' ? 2.8 : 1.6;
      }
      M.nubes = cfg.clima === 'rain' || cfg.clima === 'snow' ? .95 : cfg.clima === 'mist' ? .7 : cfg.luz === 'cosmos' ? .15 : .45;
      if (cfg.lugar === 'desert') M.dens *= .55;
      M.niebla = mixC(M.hor, M.zen, .2);
      const lj = hex(LUG[cfg.lugar].lejos);
      M.lejos = mixC([lj[0] * M.amb[0] * 1.4, lj[1] * M.amb[1] * 1.4, lj[2] * M.amb[2] * 1.4], M.niebla, .55);
      M.noche = cfg.luz === 'night' || cfg.luz === 'cosmos';
      return M;
    }
    // elige la mezcla de un mundo: lo que no esté fijo en las opciones sale al azar
    function elegirCfg(semilla, prev, pr) {
      const r = mulberry(semilla);
      const lugar = pr.lugar !== 'auto' ? pr.lugar : pick(r, LUGARES.filter(l => !prev || l !== prev.lugar));
      const luz = pr.luz !== 'auto' ? pr.luz : pickW(r, { dawn: 1.1, day: 1.6, dusk: 1.6, night: 1.3, cosmos: .7 });
      const pincel = pr.pincel !== 'auto' ? pr.pincel : pickW(r, { dabs: 1.5, swirl: 1.2, dots: .8, wash: .8 });
      let clima = pr.clima;
      if (clima === 'auto') { let l = CLIMA_DE[lugar]; if (luz !== 'dusk' && luz !== 'night' && luz !== 'cosmos') l = l.filter(c => c !== 'fireflies'); clima = pick(r, l); }
      const temporada = lugar === 'snow' ? 'winter' : clima === 'leaves' ? 'autumn' : clima === 'petals' ? 'spring' : clima === 'snow' ? 'winter' : pickW(r, { summer: 2, autumn: 1, spring: 1 });
      return { semilla, lugar, luz, pincel, clima, temporada };
    }

    // ---------------------------------------------------------------- el constructor: arma las pinceladas de un mundo
    // Es un generador: se va armando de a pedacitos (unos milisegundos por cuadro) para no trabar la música.
    function* construir(o, cfg, z0, xc) {
      const r = mulberry(cfg.semilla), N = ruido(cfg.semilla ^ 0x5bd1e995), M = luzDe(cfg), P = LUG[cfg.lugar], pw = P.pw, lugar = cfg.lugar;
      const est = cfg.pincel, JIT = est === 'dots' ? .34 : est === 'wash' ? .12 : .22, L = M.L, f = o.f, MAX = o.max;
      const fol = FOLLAJE[cfg.temporada].map(hex), pas = PASTO[cfg.temporada].map(hex), cam = P.camino.map(hex);
      const mar = r() < .5 ? -1 : 1;
      let cuenta = 0; const tick = () => (++cuenta & 2047) === 0;
      o.n = 0;
      const pin = (x, y, z, tx, ty, tz, len, wid, c, kind, sway) => {
        if (o.n >= MAX) return;
        const k = o.n++ * NF, J = kind === 1 ? JIT * .45 : JIT, b = 1 + (r() - .5) * J;
        let cr = c[0], cg = c[1], cb = c[2];
        if (kind !== 5 && kind !== 8 && kind !== 6 && r() < .08) { const t = r() < .5 ? M.hor : M.sol; cr += (t[0] - cr) * .22; cg += (t[1] - cg) * .22; cb += (t[2] - cb) * .22; }
        f[k] = x; f[k + 1] = y; f[k + 2] = z; f[k + 3] = tx; f[k + 4] = ty; f[k + 5] = tz; f[k + 6] = len; f[k + 7] = wid;
        f[k + 8] = clamp(cr * b * (1 + (r() - .5) * J * .5), 0, 2); f[k + 9] = clamp(cg * b * (1 + (r() - .5) * J * .5), 0, 2); f[k + 10] = clamp(cb * b * (1 + (r() - .5) * J * .5), 0, 2);
        f[k + 11] = r() * 100; f[k + 12] = kind;
        const rel = kind === 1 || kind === 6 || kind === 8;
        f[k + 13] = rel ? r() * .45 : Math.min(1, (Math.abs(z - z0) + Math.abs(x - xc) * .6) / 170) * .78 + r() * .22;
        f[k + 14] = sway || 0;
      };
      const shade = (c, nx, ny, nz) => {
        const d = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]) * .85, a = M.amb, s = M.sol;
        return [c[0] * (a[0] + s[0] * d), c[1] * (a[1] + s[1] * d), c[2] * (a[2] + s[2] * d)];
      };
      const lodK = () => o.n > MAX * .8 ? 1.7 : o.n > MAX * .62 ? 1.25 : 1;
      const lod = (ad) => (1 + Math.max(0, ad - 7) / 20) * lodK();

      // ---- plan: agua y faroles (el suelo tiene que saber dónde están)
      const lagos = [], faroles = [], din = { lugar, mar, molinos: [], fuentes: [], lagos };
      const enLago = (x, z) => { for (const l of lagos) { const a = (x - l.x) / l.rx, b = (z - l.z) / l.rz, d = a * a + b * b; if (d < 1) return l; } return null; };
      const cercaLago = (x, z) => { let m = 9; for (const l of lagos) { const a = (x - l.x) / l.rx, b = (z - l.z) / l.rz; m = Math.min(m, Math.sqrt(a * a + b * b)); } return m; };
      if ((lugar === 'park' && r() < .85) || (lugar === 'snow' && r() < .8) || (lugar === 'forest' && r() < .35)) {
        const zc = z0 + 40 + r() * 60, s = r() < .5 ? -1 : 1, rx = 7 + r() * 5;
        lagos.push({ x: pathX(zc) + s * (pw * .5 + rx + 3 + r() * 4), z: zc, rx, rz: 12 + r() * 9, hielo: lugar === 'snow', y: -.15 });
      }
      const esMar = (x, z) => lugar === 'coast' && (x - pathX(z)) * mar > 7 + N.n2(z * .05, 3) * 1.6;
      const alto = (x, z) => {
        const d = x - pathX(z), ad = Math.abs(d);
        let h = 0;
        if (P.cerro) h = sm(pw * .5 + 1, pw * .5 + 14, ad) * P.cerro * (N.fbm(x * .035 + 11, z * .035) * 2.4 - .7);
        if (lugar === 'desert') h += sm(pw * .5 + 2, pw * .5 + 20, ad) * Math.max(0, Math.sin(x * .09 + N.n2(x * .02, z * .02) * 4)) * 2;
        if (lugar === 'coast' && d * mar > 0) h = -.45 * sm(4.5, 7.5, ad) + h * (1 - sm(2.5, 5, ad));
        if (lagos.length) { const e = cercaLago(x, z); if (e < 1.6) h += (lagos[0].y + .08 - h) * (1 - sm(1, 1.6, e)); }
        return h;
      };
      if (lugar === 'park') { let k = 0; for (let z = z0 + 3; z < z0 + LZ; z += 13) faroles.push({ x: pathX(z) + (k++ % 2 ? 1 : -1) * (pw * .5 + .5), z }); }
      if (lugar === 'city') for (let z = z0 + 2; z < z0 + LZ; z += 11) for (const s of [-1, 1]) { faroles.push({ x: pathX(z) + s * 2.7, z }); faroles.push({ x: pathX(z + 5.5) + s * 9.1, z: z + 5.5 }); }
      if (lugar === 'coast') for (let z = z0 + 5; z < z0 + LZ; z += 15) faroles.push({ x: pathX(z) - mar * (pw * .5 + .4), z });
      if (lugar === 'snow' && r() < .5) for (let z = z0 + 8; z < z0 + LZ; z += 24) faroles.push({ x: pathX(z) + (r() < .5 ? -1 : 1) * (pw * .5 + .6), z });
      const charco = (x, z) => {
        if (!M.faroles || !faroles.length) return 0;
        let s = 0; for (const fa of faroles) { const dz = z - fa.z; if (dz > 7 || dz < -7) continue; const dx = x - fa.x, d = Math.sqrt(dx * dx + dz * dz); if (d < 6) s += (1 - d / 6) * (1 - d / 6); }
        return Math.min(1.3, s);
      };
      const agua = (x, z, s, ad) => {
        const dz = z - z0, cx = x - xc, dist = Math.sqrt(dz * dz + cx * cx), fr = sm(8, 120, dist);
        const hondo = mixC(hex('#0f3b52'), M.zen, .3), refl = mixC(M.hor, M.zen, .35);
        let c = mixC(hondo, refl, .3 + .55 * fr); c = mulC(c, M.noche ? .7 : 1);
        // el reflejo del sol o la luna: una columna de brillos hacia la cámara
        const a = Math.atan2(cx, Math.max(1, dz)), dif = Math.abs(a - M.az);
        if (M.disco && dif < .05 + .1 * N.n2(x * .3, z * .3) && r() < .55) c = mixC(c, M.sol, .75);
        else if (r() < .05) c = mixC(c, [1, 1, 1], .35);
        if (M.faroles) { const ch = charco(x, z); if (ch > 0) c = mixC(c, [1, .78, .45], ch * .5); }
        pin(x, -.3, z, 1, 0, (r() - .5) * .25, s * 2.5, s * .75, c, 3, 0);
      };

      // ---- el suelo: franjas a los costados del camino, las pinceladas se agrandan lejos del camino
      const cesp = (x, z, ad) => {
        const n = N.fbm(x * .07, z * .07), luzP = N.n2(x * .02 + 40, z * .02);
        let c = mixC(pas[(n * 3.99) | 0], pas[(r() * 4) | 0], .35);
        c = mulC(c, .85 + luzP * .35);
        return c;
      };
      function* suelo() {
        for (const side of [-1, 1]) {
          for (let dx = 0; dx < 130;) {
            const s = dx < 50 ? .26 + .034 * dx : 1.96 + (dx - 50) * .05;
            for (let z = z0 - 8; z < z0 + LZ; z += s) {
              const zz = z + r() * s, px = pathX(zz), ad = dx + r() * s, x = px + side * ad;
              if (esMar(x, zz)) { agua(x, zz, s, ad); if (ad < 8.6 && N.n2(zz * .25, ad * 1.2) > .55) pin(x, -.24, zz, 0, 0, 1, s * 3, s * .5, mulC([.95, .97, 1], M.noche ? .5 : 1), 3, 0); if (tick()) yield; continue; }
              const lg = lagos.length ? enLago(x, zz) : null;
              if (lg) {
                if (lg.hielo) { const c = mixC(hex('#cfe2ee'), M.zen, .2); pin(x, lg.y, zz, 1, 0, (r() - .5) * .2, s * 2.6, s * .8, shade(c, 0, 1, 0), 0, 0); }
                else { const c0 = o.n; agua(x, zz, s, ad); if (o.n > c0) f[(o.n - 1) * NF + 1] = lg.y; }
                if (tick()) yield; continue;
              }
              const y = alto(x, zz);
              let c, tx = 1, tz = (r() - .5) * .5, kind = 0;
              if (ad < pw * .5) {
                c = cam[(N.n2(x * .9, zz * .9) * cam.length) | 0];
                if (lugar === 'city') c = mixC(c, hex('#9c98a6'), N.n2(x * .4 + 3, zz * .4) * .3);
                if (lugar === 'coast') { tx = 1; tz = 0; c = mulC(c, (Math.floor(zz * 3.2) % 2) ? .9 : 1.05); }
                if (est === 'swirl') { const d = pathD(zz), k = Math.hypot(1, d); tx = d / k; tz = 1 / k; }
              } else if (lugar === 'city') {
                if (ad < 8.6) { c = mixC(hex('#3c3b46'), hex('#4a4855'), N.n2(x * .5, zz * .5)); if (Math.abs(ad - 5.8) < .14 && (zz % 4 + 4) % 4 < 2) c = hex('#e8e2d0'); }
                else if (ad < 11.4) c = mixC(hex('#a9a4ae'), hex('#8e8a96'), r());
                else c = hex('#3a3842');
              } else if (lugar === 'coast') {
                c = ad < 9 || (x - pathX(zz)) * mar > 0 ? mixC(hex('#e8d2a2'), hex('#d8b984'), N.n2(x * .2, zz * .2)) : mixC(hex('#d8c390'), cesp(x, zz, ad), sm(10, 22, ad));
              } else if (lugar === 'pampa') { c = mixC(hex('#c8a85a'), hex('#a89048'), N.fbm(x * .05, zz * .05)); if (N.n2(x * .03 + 9, zz * .03) > .62) c = mixC(c, pas[0], .5); }
              else if (lugar === 'forest') { c = mixC(hex('#4e3e2a'), hex('#3d5a2e'), N.fbm(x * .08, zz * .08)); }
              else if (lugar === 'snow') { c = mixC(hex('#f2f5fb'), hex('#c6d2ea'), N.n2(x * .1, zz * .1) * .7); }
              else if (lugar === 'desert') { c = mixC(hex('#e0a870'), hex('#c98a58'), N.fbm(x * .04, zz * .04)); const ang = .6 + N.n2(x * .02, zz * .02); tx = Math.cos(ang); tz = Math.sin(ang) * .4; }
              else c = cesp(x, zz, ad);
              if (lugar === 'park' && ad > pw * .5 && ad < pw * .5 + .35) c = hex('#bdb5cc');
              let nx = 0, ny = 1, nz = 0;
              if (ad > pw * .5 + 1) { const e = .6, hx = alto(x + e, zz) - alto(x - e, zz), hz = alto(x, zz + e) - alto(x, zz - e), k = Math.hypot(hx, 2 * e, hz); nx = -hx / k; ny = 2 * e / k; nz = -hz / k; }
              c = shade(c, nx, ny, nz);
              const ch = charco(x, zz); if (ch > 0) c = mixC(c, [1, .8, .52], ch * .55);
              if (est === 'swirl' && ad >= pw * .5) { const a = N.n2(x * .05 + 2, zz * .05) * TAU * 1.5; tx = Math.cos(a); tz = Math.sin(a); }
              pin(x, y, zz, tx, 0, tz, s * 2, s * 1.35, c, kind, 0);
              if (tick()) yield;
            }
            dx += s;
          }
        }
      }

      // ---- pasto, flores y matas
      function* pasto() {
        const alto2 = lugar === 'pampa' ? 1 : lugar === 'coast' ? .8 : .45, dens = { park: 5, pampa: 9, forest: 4, coast: 2, snow: 1, desert: 1, city: 0 }[lugar];
        if (!dens) return;
        for (let z = z0 - 4; z < z0 + LZ; z += .5) for (const side of [-1, 1]) for (let i = 0; i < dens; i++) {
          const ad = pw * .5 + .45 + Math.pow(r(), 1.7) * (lugar === 'pampa' ? 40 : 20), x = pathX(z) + side * ad, zz = z + r() * .5;
          if (esMar(x, zz) || (lugar === 'coast' && (x - pathX(zz)) * mar > 0) || (lagos.length && enLago(x, zz))) continue;
          if (lugar === 'park' && ad < pw * .5 + .4) continue;
          const y = alto(x, zz), h = (.25 + r() * .4) * alto2 * (lugar === 'desert' ? .6 : 1);
          let c;
          if (lugar === 'pampa') c = r() < .75 ? mixC(hex('#d8bc6a'), hex('#e8d48a'), r()) : pas[(r() * 4) | 0];
          else if (lugar === 'forest') c = r() < .5 ? hex('#4a7a34') : hex('#2f5a2a');
          else if (lugar === 'snow') c = hex('#8a7a5a');
          else if (lugar === 'desert') c = mixC(hex('#8a8a4a'), hex('#9a7a4a'), r());
          else if (lugar === 'coast') c = mixC(hex('#b8b070'), hex('#8aa050'), r());
          else c = mixC(pas[(r() * 4) | 0], [1, 1, .8], r() * .15);
          c = shade(c, 0, 1, 0);
          const n = lugar === 'desert' || lugar === 'snow' ? 4 : 2 + (r() * 2 | 0);
          for (let k = 0; k < n; k++) {
            const tx = (r() - .5) * .7, tz = (r() - .5) * .4;
            pin(x + (r() - .5) * .2, y + h * .5, zz + (r() - .5) * .2, tx, 1, tz, h, .045 + h * .09, mulC(c, .85 + r() * .3), 2, h * 1.6);
          }
          // flores
          const flor = lugar === 'park' ? .07 : lugar === 'pampa' ? .03 : lugar === 'forest' ? .02 : 0;
          if (r() < flor * (cfg.temporada === 'spring' ? 2.5 : 1)) {
            const fc = lugar === 'pampa' ? pick(r, ['#fff4c8', '#f2d24a', '#ffffff']) : pick(r, ['#ff5a6e', '#ffd23f', '#ffffff', '#c86bff', '#ff8fc2', '#ff7a2f']);
            pin(x, y + h, zz, 1, 0, 0, .16, .14, shade(hex(fc), 0, 1, 0), lugar === 'forest' ? 0 : 2, h * 1.6);
          }
          if (tick()) yield;
        }
      }

      // ---- formas
      function* palo(x0, y0, z0p, x1, y1, z1, w, c, kind, sway) {
        const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0p, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || .01, n = Math.max(1, Math.ceil(l / (w * 2.4)));
        for (let i = 0; i < n; i++) {
          const t = (i + .5) / n, x = x0 + dx * t, y = y0 + dy * t, z = z0p + dz * t;
          for (const s of [-1, 1]) pin(x + s * w * .2, y, z + s * w * .1, dx, dy, dz, l / n * 1.5, w * .75, shade(c, s * .7, .3, -.6), kind, sway ? sway * t : 0);
        }
        if (tick()) yield;
      }
      function* bola(cx, cy, cz, rx, ry, rz, paso, cfn, kind, sway) {
        const area = 4 * Math.PI * (rx * ry + ry * rz + rx * rz) / 3, n = Math.max(6, Math.round(area / (paso * paso) * 1.1)), side = pathX(cz) > cx ? 1 : -1;
        for (let i = 0; i < n; i++) {
          const u = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - u * u), nx = s * Math.cos(a), ny = u, nz = s * Math.sin(a);
          if (nx * side * .7 - nz * .55 < -.5 && r() < .8) continue;           // la cara que nunca se ve
          const k = r() < .25 ? .82 : 1;                                            // algunas hundidas, más oscuras, dan volumen
          const x = cx + nx * rx * k, y = cy + ny * ry * k, z = cz + nz * rz * k;
          let gx = nx / rx, gy = ny / ry, gz = nz / rz; const gl = Math.hypot(gx, gy, gz); gx /= gl; gy /= gl; gz /= gl;
          let tx, ty, tz;
          if (est === 'swirl') { tx = -gz; ty = .25 * (r() - .5); tz = gx; }
          else { const vx = r() - .5, vy = r() - .5, vz = r() - .5; tx = gy * vz - gz * vy; ty = gz * vx - gx * vz; tz = gx * vy - gy * vx; }
          let c = cfn(gx, gy, gz, ny); if (k < 1) c = mulC(c, .72);
          pin(x, y, z, tx, ty, tz, paso * 1.9, paso * 1.25, c, c.k != null ? c.k : kind, sway ? sway * (ny + 1.2) * .5 : 0);
          if (tick()) yield;
        }
      }
      function* cono(cx, y0, cz, h, rad, paso, cfn, kind, sway) {
        const area = Math.PI * rad * Math.sqrt(rad * rad + h * h), n = Math.max(8, Math.round(area / (paso * paso))), side = pathX(cz) > cx ? 1 : -1;
        for (let i = 0; i < n; i++) {
          const t = Math.sqrt(r()), a = r() * TAU, ca = Math.cos(a), sa = Math.sin(a);
          if (ca * side * .7 - sa * .55 < -.5 && r() < .8) continue;
          const rr = rad * t, x = cx + ca * rr, y = y0 + h * (1 - t), z = cz + sa * rr;
          const nl = Math.hypot(h, rad), nx = ca * h / nl, ny = rad / nl, nz = sa * h / nl;
          const c = cfn(nx, ny, nz, 1 - t);
          pin(x, y, z, ca * rad + (r() - .5) * rad * .6, -h, sa * rad + (r() - .5) * rad * .6, paso * 2, paso * 1.15, c, c.k != null ? c.k : kind, sway ? sway * (1 - t) : 0);
          if (tick()) yield;
        }
      }
      // un plano vertical: u horizontal, v vertical
      function* cara(ox, oy, oz, ux, uz, lu, lv, nx, nz, paso, cfn, kind) {
        for (let b = 0; b < lv; b += paso) for (let a = 0; a < lu; a += paso) {
          const aa = a + r() * paso, bb = b + r() * paso; if (aa > lu || bb > lv) continue;
          const c = cfn(aa, bb); if (!c) continue;
          const vert = r() < .3;
          pin(ox + ux * aa + nx * .03, oy + bb, oz + uz * aa + nz * .03, vert ? 0 : ux, vert ? 1 : 0, vert ? 0 : uz, paso * 1.9, paso * 1.05, c, c.k != null ? c.k : kind, 0);
          if (tick()) yield;
        }
      }
      const luzC = (c) => { const v = c.slice(); v.k = 5; return v; };

      function* arbol(x, z, h, a, ad) {
        const y = alto(x, z), p = .42 * lod(ad), lx = (r() - .5) * .5;
        yield* palo(x, y, z, x + lx, y + h * .55, z, .26 * a, hex('#5a4230'), 4, 0);
        const n = 3 + (r() * 2 | 0), base = fol[(r() * fol.length) | 0];
        for (let i = 0; i < n; i++) {
          const rr = a * (.55 + r() * .35), cx = x + lx + (r() - .5) * a * .9, cy = y + h * .62 + r() * h * .28, cz = z + (r() - .5) * a * .9;
          yield* bola(cx, cy, cz, rr, rr * .85, rr, p, (gx, gy, gz, ny) => { const c = mixC(base, fol[(r() * fol.length) | 0], .35); return mulC(shade(c, gx, gy, gz), ny < -.2 ? .75 : 1); }, 2, .14);
        }
      }
      function* pino(x, z, h, a, ad, nieve) {
        const y = alto(x, z), p = .42 * lod(ad), base = mixC(hex('#1f3d2b'), hex('#33573a'), r()), nc = hex('#f4f7ff');
        yield* palo(x, y, z, x, y + h * .32, z, .2 * a, hex('#4a3524'), 4, 0);
        const tiers = 3 + (r() < .4 ? 1 : 0);
        for (let i = 0; i < tiers; i++) {
          const b = y + h * (.15 + i * .2), th = h * (.42 - i * .045), rad = a * (1 - i * .23);
          yield* cono(x, b, z, th, rad, p, (nx, ny, nz, up) => (nieve && (ny > .35 || up > .55) && r() < .6) ? shade(nc, nx, ny + .4, nz) : shade(mixC(base, [.1, .2, .12], r() * .3), nx, ny, nz), 2, .1);
        }
      }
      function* palmera(x, z, h, ad) {
        const y = alto(x, z), bx = (r() - .5) * 2.2, bz = (r() - .5) * 1.2, p = .36 * lod(ad), tc = hex('#8a6a48');
        let px = x, py = y, pz = z;
        const segs = 9;
        for (let i = 1; i <= segs; i++) {
          const t = i / segs, nx = x + bx * t * t, ny = y + h * t, nz = z + bz * t * t;
          yield* palo(px, py, pz, nx, ny, nz, .32 - t * .1, mulC(tc, i % 2 ? 1 : .82), 4, 0);
          px = nx; py = ny; pz = nz;
        }
        const nfr = 8 + (r() * 3 | 0), verde = mixC(hex('#3f7a32'), hex('#6a9a3a'), r());
        for (let k = 0; k < nfr; k++) {
          const a = k / nfr * TAU + r() * .3, la = 2.2 + r() * 1.2, ca = Math.cos(a), sa = Math.sin(a);
          let qx = px, qy = py, qz = pz;
          for (let i = 1; i <= 7; i++) {
            const t = i / 7, x2 = px + ca * la * t, y2 = py + .35 * t - t * t * la * .6, z2 = pz + sa * la * t;
            const dx = x2 - qx, dy = y2 - qy, dz = z2 - qz;
            pin((qx + x2) / 2, (qy + y2) / 2, (qz + z2) / 2, dx, dy, dz, .5, .12, shade(verde, 0, 1, 0), 2, .3 * t);
            for (const s of [-1, 1]) pin(x2 + s * -sa * .18, y2 - .06, z2 + s * ca * .18, -sa * s, -.5, ca * s, .45 * (1 - t * .5), .1, shade(mulC(verde, .85 + r() * .3), 0, 1, 0), 2, .3 * t);
            qx = x2; qy = y2; qz = z2;
          }
        }
      }
      function* calden(x, z, ad) {
        const y = alto(x, z), p = .5 * lod(ad), tc = hex('#3e3024'), h = 2.4 + r() * 1.4, w = 3.2 + r() * 2;
        for (let i = 0; i < 4; i++) { const a = r() * TAU; yield* palo(x, y, z, x + Math.cos(a) * w * .45, y + h, z + Math.sin(a) * w * .45, .2, tc, 4, 0); }
        const base = mixC(hex('#4a5a2a'), hex('#5f6a30'), r());
        for (let i = 0; i < 4; i++) yield* bola(x + (r() - .5) * w, y + h + .4 + r() * .5, z + (r() - .5) * w * .8, w * (.45 + r() * .2), .9 + r() * .3, w * (.4 + r() * .2), p, (gx, gy, gz, ny) => mulC(shade(base, gx, gy, gz), ny < 0 ? .7 : 1), 2, .1);
      }
      function* cactus(x, z, ad) {
        const y = alto(x, z), h = 2 + r() * 2.6, c = hex('#4f7a4a'), p = .3 * lod(ad);
        yield* bola(x, y + h * .5, z, .32, h * .5, .32, p, (gx, gy, gz) => shade(mixC(c, hex('#6a9a5a'), r() * .4), gx, gy, gz), 4, 0);
        for (const s of [-1, 1]) if (r() < .7) {
          const ay = y + h * (.35 + r() * .25), ax = x + s * .55;
          yield* bola(ax, ay + .45, z, .22, .55, .22, p, (gx, gy, gz) => shade(c, gx, gy, gz), 4, 0);
          yield* palo(x, ay, z, ax, ay, z, .3, c, 4, 0);
        }
      }
      function* roca(x, z, s, ad, col) {
        const y = alto(x, z), c = hex(col || '#8a7a70');
        yield* bola(x, y + s * .3, z, s, s * .6, s * .8, .3 * lod(ad) * Math.max(1, s * .5), (gx, gy, gz) => shade(mixC(c, hex('#5a4a48'), r() * .4), gx, gy, gz), 4, 0);
      }
      function* farol(x, z) {
        const y = alto(x, z), on = M.faroles;
        yield* palo(x, y, z, x, y + 3.3, z, .11, hex('#2b2a30'), 4, 0);
        const c = on ? luzC([1.25, 1, .65]) : hex('#e4e0d2');
        yield* bola(x, y + 3.45, z, .24, .28, .24, .14, () => c, on ? 5 : 4, 0);
        if (on) for (let i = 0; i < 14; i++) { const a = r() * TAU, d = .3 + r() * .22; pin(x + Math.cos(a) * d, y + 3.45 + (r() - .5) * .4, z + Math.sin(a) * d, -Math.sin(a), r() - .5, Math.cos(a), .32, .16, [1, .86, .58], 5, 0); }
      }
      function* banco(x, z, s) {
        const y = alto(x, z), c = hex('#7a5232'), d = pathD(z), k = Math.hypot(1, d), tx = d / k, tz = 1 / k;
        yield* cara(x - tx * .8, y + .45, z - tz * .8, tx, tz, 1.6, .12, 0, 0, .12, () => shade(c, 0, 1, 0), 4);
        yield* cara(x - tx * .8 + s * .18, y + .5, z - tz * .8, tx, tz, 1.6, .45, -s, 0, .15, () => shade(c, -s, .2, 0), 4);
      }
      function* cantero(x, z) {
        const y = alto(x, z), n = 70 + (r() * 50 | 0), fc = [pick(r, ['#ff4a5e', '#ffcf3a', '#c55bff', '#ff8fc2']), pick(r, ['#ffffff', '#ff7a2f', '#6a5aff'])].map(hex);
        for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()); pin(x + Math.cos(a) * d * 1.6, y + .2 + r() * .15, z + Math.sin(a) * d * 2.8, 1, 0, 0, .2, .17, shade(r() < .75 ? fc[i % 2] : pas[1], 0, 1, 0), 2, .15); }
        if (tick()) yield;
      }
      function* monte(x, z, h, rad, nieve, col) {
        const c = hex(col), n2 = hex('#f2f4fb');
        yield* cono(x, -3, z, h, rad, 3.4, (nx, ny, nz, up) => {
          const v = mixC(c, mulC(c, .7), N.n2(nx * 3 + x, up * 6));
          return (nieve && up > .55 + N.n2(nx * 4, nz * 4) * .15) ? shade(n2, nx, ny + .3, nz) : shade(v, nx, ny, nz);
        }, 4, 0);
      }
      function* meseta(x, z, w, h, d) {
        // tres bloques escalonados hacia atrás, con el borde de arriba roto, vetas y un talud abajo
        const bandas = ['#b5562f', '#c96f3e', '#9c4a2c', '#d8925a', '#a85a36'].map(hex), side = x > pathX(z) ? 1 : -1;
        for (let k = 0; k < 3; k++) {
          const wk = w * (1 - k * .22), hk = h * (.62 + k * .2), xk = x + (r() - .5) * w * .3, zk = z + k * (6 + r() * 6), sd = r() * 50;
          const tope = (a) => hk - 1 - Math.max(0, N.n2(a * .12 + sd, zk * .01) - .35) * 9 - (a < 4 || a > wk - 4 ? 3 : 0);
          const fn = (nx, nz) => (a, b) => {
            if (b > tope(a)) return null;
            const veta = N.n2(a * .7 + sd, b * .06) > .66 ? .72 : 1, cueva = N.n2(a * .2 + sd, b * .2) > .78 ? .6 : 1;
            const base = b < 4 ? mixC(bandas[3], hex('#e0b080'), .4) : mixC(bandas[(Math.floor(b / 2.2 + N.n2(a * .1, b * .2) * 1.5) % 5 + 5) % 5], [.8, .5, .3], .1);
            return shade(mulC(base, veta * cueva * (.85 + N.n2(a * .05 + sd, 1) * .3)), nx + (a / wk - .5) * .6, .15, nz);
          };
          yield* cara(xk - wk / 2, -1, zk, 1, 0, wk, hk, 0, -1, 2.1, fn(0, -1), 4);
          yield* cara(xk - side * wk / 2, -1, zk, 0, 1, d, hk, -side, 0, 2.1, fn(-side, 0), 4);
          for (let a = 0; a < wk; a += 2.1) pin(xk - wk / 2 + a, tope(a), zk + .5, 1, 0, 0, 4, 1.1, shade(hex('#d9a26a'), 0, 1, 0), 4, 0);
        }
        for (let i = 0; i < 50; i++) { const a = r() * w; pin(x - w / 2 + a, -1 + r() * 3, z - 1 - r() * 5, 1, (r() - .5) * .4, 0, 3, 1.6, shade(hex('#c98a58'), 0, .7, -.7), 4, 0); }
      }
      function* edificio(zc, s, ancho, altoE, fondo, col, ofs, paso0) {
        const px = pathX(zc), dd = pathD(zc), k = Math.hypot(1, dd), tx = dd / k, tz = 1 / k, ppx = tz, ppz = -tx;
        const fx = px + s * ofs * ppx - tx * ancho / 2, fz = zc + s * ofs * ppz - tz * ancho / 2, c = hex(col), paso = paso0 * lodK();
        const noche = M.noche || cfg.luz === 'dusk', seed = (r() * 1e6) | 0, neon = hex(pick(r, ['#ff4fa8', '#3fe0ff', '#ffb43a', '#8a6bff', '#5aff9a']));
        const ventana = (a, b) => {
          const piso = Math.floor(b / 3.1), col = Math.floor(a / 2.3), fa = b - piso * 3.1, fb = a - col * 2.3;
          if (b > 3.4 && fa > 1 && fa < 2.3 && fb > .55 && fb < 1.65 && a > .5 && a < ancho - .5) {
            const hsh = ((Math.sin((piso * 31 + col * 17 + seed) * 12.9898) * 43758.5453) % 1 + 1) % 1;
            if (noche && hsh < (cfg.luz === 'dusk' ? .35 : .62)) return luzC(mixC([1.2, .85, .45], [1.1, .95, .7], hsh * 1.6));
            return mixC(hex('#2a3448'), M.hor, .25 + hsh * .2);
          }
          if (b < 3.2 && a > 1 && a < ancho - 1) {
            if (noche && b > 2.35 && b < 2.95 && (seed % 3)) return luzC(mulC(neon, 1.25));
            if (b > .5 && b < 2.2) return noche && (seed % 2) ? luzC([1.05, .8, .5]) : hex('#2c2f3c');
          }
          return null;
        };
        const muro = (nx, nz) => (a, b) => { const w = ventana(a, b); if (w) return w; let v = mulC(c, .86 + .14 * N.n2(a * .3 + seed, b * .3)); if (b < 1.4) v = mulC(v, .82); return shade(v, nx, .1, nz); };
        yield* cara(fx, 0, fz, tx, tz, ancho, altoE, -s * ppx, -s * ppz, paso, muro(-s * ppx, -s * ppz), 4);
        yield* cara(fx, 0, fz, s * ppx, s * ppz, fondo, altoE, -tx, -tz, paso, muro(-tx, -tz), 4);
        const tc = mulC(c, .55);
        for (let a = 0; a < ancho; a += paso) pin(fx + tx * a, altoE, fz + tz * a, tx, 0, tz, paso * 2.2, .5, shade(tc, 0, 1, 0), 4, 0);
      }
      function* casita(x, z, ad, nieve) {
        const y = alto(x, z), w = 4 + r() * 2, h = 2.8, d = 4, side = x > pathX(z) ? 1 : -1;
        const pared = nieve ? hex('#7a5236') : hex('#f2ece0'), techo = nieve ? hex('#f0f4fb') : hex(pick(r, ['#c0583a', '#a84a3a', '#3a6a8a']));
        const vent = (a, b) => (b > .9 && b < 1.9 && ((a % 2.2) > .7 && (a % 2.2) < 1.5)) ? (M.noche || cfg.luz === 'dusk' ? luzC([1.2, .85, .45]) : hex('#2f3a4c')) : null;
        yield* cara(x - w / 2, y, z, 1, 0, w, h, 0, -1, .35, (a, b) => vent(a, b) || shade(pared, 0, .1, -1), 4);
        yield* cara(x - side * w / 2, y, z, 0, 1, d, h, -side, 0, .35, (a, b) => vent(a, b) || shade(pared, -side, .1, 0), 4);
        for (let a = -.3; a < w + .3; a += .3) for (let b = 0; b < 1.8; b += .3) pin(x - w / 2 + a, y + h + b, z - .3 + b * .2 - (1.8 - b) * .4, 1, 0, 0, .55, .32, shade(techo, 0, .7, -.7), 4, 0);
        if (tick()) yield;
      }
      function* cerca(side) {
        for (let z = z0; z < z0 + LZ; z += 3.2) {
          const x = pathX(z) + side * 6.6, y = alto(x, z), x2 = pathX(z + 3.2) + side * 6.6, y2 = alto(x2, z + 3.2);
          yield* palo(x, y, z, x, y + 1.15, z, .1, hex('#6a4e36'), 4, 0);
          for (const hy of [.45, .75, 1.02]) pin((x + x2) / 2, (y + y2) / 2 + hy, z + 1.6, x2 - x, y2 - y, 3.2, 3.3, .035, shade(hex('#4a4a50'), 0, 1, 0), 4, 0);
        }
      }
      function* molino(x, z) {
        const y = alto(x, z), H = 9, tc = hex('#6c6a70');
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) yield* palo(x + a * 1.2, y, z + b * 1.2, x + a * .25, y + H, z + b * .25, .12, tc, 4, 0);
        for (let i = 1; i < 4; i++) { const t = i / 4, w = 1.2 - .95 * t; for (const s of [-1, 1]) yield* palo(x - w, y + H * t, z + s * w, x + w, y + H * t, z + s * w, .07, tc, 4, 0); }
        yield* palo(x, y + H + .2, z - .4, x, y + H + .2, z + 1.8, .14, tc, 4, 0);
        for (let b = 0; b < 1.2; b += .25) pin(x, y + H + .2 + b - .6, z + 2, 0, 0, 1, .6, .26, shade(hex('#c4c0c8'), -1, 0, 0), 4, 0);
        din.molinos.push({ x, y: y + H + .2, z: z - .5, r: 2.1 });
        const tx = x + 3.2, tz = z + 1;
        yield* bola(tx, y + .8, tz, 1.4, .8, 1.4, .3, (gx, gy, gz) => shade(hex('#8a8e96'), gx, gy, gz), 4, 0);
      }
      function* faro(x, z) {
        const y = 0;
        yield* roca(x, z, 5, 60, '#6a6058');
        for (let b = 0; b < 16; b += .7) yield* bola(x, y + 2 + b, z, 1.5 - b * .03, .4, 1.5 - b * .03, .6, (gx, gy, gz) => shade(Math.floor(b / 2.8) % 2 ? hex('#c8463a') : hex('#f4efe6'), gx, gy, gz), 4, 0);
        const c = M.noche || cfg.luz === 'dusk' ? luzC([1.4, 1.2, .8]) : hex('#d8e0e8');
        yield* bola(x, y + 18.6, z, .9, .9, .9, .35, () => c, M.noche ? 5 : 4, 0);
      }
      function* muelle(zc) {
        const px = pathX(zc), x0 = px + mar * 7, w = 2.6;
        for (let a = 0; a < 34; a += .35) {
          const x = x0 + mar * a;
          for (let b = 0; b < w; b += .5) pin(x, .5, zc + b - w / 2, 0, 0, 1, .7, .34, shade(mulC(hex('#8a6a4a'), .85 + r() * .3), 0, 1, 0), 4, 0);
          if ((a % 3.5) < .35) for (const s of [-1, 1]) yield* palo(x, -.6, zc + s * w / 2, x, 1.2, zc + s * w / 2, .14, hex('#4a3828'), 4, 0);
        }
      }
      function* fuente(x, z) {
        const y = alto(x, z), pc = hex('#c8c0d2');
        yield* bola(x, y + .35, z, 2.4, .35, 2.4, .26, (gx, gy, gz) => shade(pc, gx, gy, gz), 4, 0);
        yield* palo(x, y, z, x, y + 1.6, z, .35, pc, 4, 0);
        yield* bola(x, y + 1.7, z, 1.1, .2, 1.1, .2, (gx, gy, gz) => shade(pc, gx, gy, gz), 4, 0);
        yield* palo(x, y + 1.7, z, x, y + 2.5, z, .18, pc, 4, 0);
        for (let i = 0; i < 160; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 2.2; pin(x + Math.cos(a) * d, y + .62, z + Math.sin(a) * d, 1, 0, 0, .3, .2, mixC(hex('#5a9ab8'), M.hor, .4), 3, 0); }
        din.fuentes.push({ x, y: y + 2.5, z });
      }
      function* helecho(x, z) {
        const y = alto(x, z), c = mixC(hex('#3f7a2e'), hex('#5f9a3a'), r());
        for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI + (r() - .5) * .3, ca = Math.cos(a); pin(x + ca * .35, y + .3 + Math.sin(a) * .15, z + (r() - .5) * .3, ca, .5, (r() - .5) * .5, .7, .14, shade(c, 0, 1, 0), 2, .3); }
        if (r() < .3) pin(x + .4, y + .12, z, 1, 0, 0, .18, .16, shade(hex('#d0342a'), 0, 1, 0), 0, 0);
        if (tick()) yield;
      }

      // ---- los objetos de cada lugar
      function* objetos() {
        if (lugar === 'park') {
          for (const fa of faroles) yield* farol(fa.x, fa.z);
          for (const side of [-1, 1]) {
            for (let z = z0 + r() * 6; z < z0 + LZ; z += 8 + r() * 6) { const ad = 5 + r() * 3.5, x = pathX(z) + side * ad; if (cercaLago(x, z) > 1.3) yield* arbol(x, z, 5 + r() * 2.5, 2 + r() * .8, ad); }
            for (let z = z0 + 10 + r() * 10; z < z0 + LZ; z += 22 + r() * 10) { const x = pathX(z) + side * (pw * .5 + 2.8 + r() * 1.5); if (cercaLago(x, z) > 1.5) yield* cantero(x, z); }
            for (let z = z0 + 6 + r() * 20; z < z0 + LZ; z += 26) yield* banco(pathX(z) + side * (pw * .5 + .9), z, side);
          }
          for (let i = 0; i < 70; i++) { const side = r() < .5 ? -1 : 1, ad = 12 + Math.pow(r(), 1.3) * 60, z = z0 + r() * (LZ + 30), x = pathX(z) + side * ad; if (cercaLago(x, z) > 1.2) yield* arbol(x, z, 6 + r() * 3, 2.4 + r(), ad); }
          for (const l of lagos) if (r() < .8) yield* fuente(l.x, l.z);
          for (let i = 0; i < 6; i++) yield* monte(pathX(z0 + LZ) + (r() - .5) * 260, z0 + LZ + 30 + r() * 70, 18 + r() * 18, 50 + r() * 40, false, '#6f8a74');
        } else if (lugar === 'city') {
          for (const fa of faroles) yield* farol(fa.x, fa.z);
          const fach = ['#d9b08c', '#c98b6b', '#b9c1c9', '#e3d2b4', '#a88fb8', '#8fa9b8', '#d4a5a5', '#c4b28a', '#9a8478'];
          for (const side of [-1, 1]) {
            for (let z = z0 - 6; z < z0 + LZ; ) { const w = 6 + r() * 7, d = z - z0; yield* edificio(z + w / 2, side, w, 9 + r() * 16 + Math.max(0, d) * .12, 12, pick(r, fach), 11.4, .62); z += w + .2; }
            for (let z = z0 + 7; z < z0 + LZ; z += 14 + r() * 4) yield* arbol(pathX(z) + side * 9.9, z, 4.8, 1.6, 9.9);
          }
          for (let i = 0; i < 18; i++) { const zc = z0 + LZ + 10 + r() * 60; yield* edificio(zc, r() < .5 ? -1 : 1, 10 + r() * 8, 28 + r() * 50, 10, pick(r, fach), 14 + r() * 50, 1.6); }
        } else if (lugar === 'coast') {
          for (const fa of faroles) yield* farol(fa.x, fa.z);
          for (let z = z0 + r() * 5; z < z0 + LZ; z += 9 + r() * 5) { const ad = 3 + r() * 3; yield* palmera(pathX(z) - mar * ad, z, 5 + r() * 3, ad); }
          for (let z = z0 + 12; z < z0 + LZ; z += 28 + r() * 10) yield* palmera(pathX(z) + mar * (2.5 + r() * 2), z, 4.5 + r() * 2, 4);
          for (let i = 0; i < 20; i++) { const z = z0 + r() * LZ, ad = 10 + r() * 25; yield* palmera(pathX(z) - mar * ad, z, 5 + r() * 4, ad); }
          for (let z = z0 + 10 + r() * 10; z < z0 + LZ; z += 13 + r() * 9) { const ad = 15 + r() * 18; yield* casita(pathX(z) - mar * ad, z, ad, false); }
          for (let i = 0; i < 10; i++) { const z = z0 + r() * LZ; yield* roca(pathX(z) + mar * (7 + r() * 2), z, .6 + r() * 1.2, 8, '#7a6a5e'); }
          yield* muelle(z0 + 45 + r() * 50);
          yield* faro(pathX(z0 + LZ) + mar * (55 + r() * 25), z0 + LZ + 20);
          for (let i = 0; i < 4; i++) yield* monte(pathX(z0 + LZ) - mar * (40 + r() * 120), z0 + LZ + 30 + r() * 70, 14 + r() * 16, 45 + r() * 30, false, '#5f7f6a');
        } else if (lugar === 'pampa') {
          yield* cerca(-1); yield* cerca(1);
          for (let i = 0; i < 26; i++) { const side = r() < .5 ? -1 : 1, ad = 9 + Math.pow(r(), 1.2) * 55, z = z0 + r() * LZ; yield* calden(pathX(z) + side * ad, z, ad); }
          const nm = 1 + (r() < .6 ? 1 : 0);
          for (let i = 0; i < nm; i++) { const z = z0 + 25 + r() * 80, side = r() < .5 ? -1 : 1; yield* molino(pathX(z) + side * (14 + r() * 10), z); }
          if (r() < .7) { const z = z0 + 60 + r() * 60, ad = 30 + r() * 20; yield* casita(pathX(z) + (r() < .5 ? -1 : 1) * ad, z, ad, false); }
        } else if (lugar === 'forest') {
          for (let z = z0 - 4; z < z0 + LZ; z += 4.6) for (const side of [-1, 1]) {
            for (let ad = 3.4 + r() * 1.5; ad < 62; ad += 3.6 * (1 + ad / 24) * (.7 + r() * .6)) {
              const zz = z + r() * 4, x = pathX(zz) + side * ad;
              if (lagos.length && cercaLago(x, zz) < 1.25) continue;
              if (r() < .82) yield* pino(x, zz, 7 + r() * 6, 2 + r() * 1, ad, false); else yield* arbol(x, zz, 6 + r() * 2, 2.2, ad);
            }
          }
          for (let z = z0; z < z0 + LZ; z += 1.6) yield* helecho(pathX(z) + (r() < .5 ? -1 : 1) * (pw * .5 + .5 + r() * 2.5), z);
          for (let i = 0; i < 5; i++) yield* monte(pathX(z0 + LZ) + (r() - .5) * 240, z0 + LZ + 40 + r() * 60, 30 + r() * 25, 55 + r() * 30, r() < .4, '#4f6a5e');
        } else if (lugar === 'snow') {
          for (const fa of faroles) yield* farol(fa.x, fa.z);
          for (let z = z0 - 4; z < z0 + LZ; z += 6) for (const side of [-1, 1]) {
            for (let ad = 5 + r() * 3; ad < 60; ad += 5 * (1 + ad / 22) * (.6 + r() * .8)) { const zz = z + r() * 5, x = pathX(zz) + side * ad; if (lagos.length && cercaLago(x, zz) < 1.25) continue; yield* pino(x, zz, 6 + r() * 6, 1.8 + r(), ad, true); }
          }
          if (r() < .85) { const z = z0 + 30 + r() * 50, ad = 11 + r() * 6; yield* casita(pathX(z) + (r() < .5 ? -1 : 1) * ad, z, ad, true); }
          for (let i = 0; i < 7; i++) yield* monte(pathX(z0 + LZ) + (r() - .5) * 280, z0 + LZ + 30 + r() * 70, 45 + r() * 40, 55 + r() * 35, true, '#7a86a8');
        } else if (lugar === 'desert') {
          for (let i = 0; i < 34; i++) { const side = r() < .5 ? -1 : 1, ad = pw * .5 + 1.5 + Math.pow(r(), 1.3) * 38, z = z0 + r() * LZ; yield* cactus(pathX(z) + side * ad, z, ad); }
          for (let i = 0; i < 26; i++) { const side = r() < .5 ? -1 : 1, ad = pw * .5 + 2 + r() * 40, z = z0 + r() * LZ; yield* roca(pathX(z) + side * ad, z, .4 + r() * 1.4, ad, pick(r, ['#9a6a50', '#8a7a70', '#b07a58'])); }
          for (let i = 0; i < 7; i++) { const z = z0 + 90 + r() * 160, side = r() < .5 ? -1 : 1; yield* meseta(pathX(z) + side * (25 + r() * 90), z, 30 + r() * 40, 18 + r() * 22, 20 + r() * 20); }
        }
      }

      // ---- el cielo: va pegado a la cámara (siempre lejos)
      function* cielo() {
        const R0 = 400, AZ = 2.25, dsc = dir(M.az, Math.min(M.el, .42));
        for (let capa = 0; capa < 2; capa++) for (let el = -.18; el < 1.45;) {
          const st = el < .3 ? .03 : .044, n = Math.ceil(2 * AZ * Math.cos(Math.max(0, el)) / st);
          for (let i = 0; i < n; i++) {
            const az = -AZ + (i + r()) * 2 * AZ / n, e = el + r() * st, ce = Math.cos(e), se = Math.sin(e), sa = Math.sin(az), ca = Math.cos(az);
            const dx = sa * ce, dy = se, dz = ca * ce;
            let c;
            if (e < 0) c = lugar === 'coast' && (sa * mar > .15) ? mixC(mixC(hex('#1f5a72'), M.hor, .45), M.niebla, .3) : mixC(M.lejos, M.niebla, .25 + r() * .15);
            else {
              c = mixC(M.hor, M.zen, Math.pow(Math.min(1, e / 1.15), .6));
              const k = Math.max(0, dx * dsc[0] + dy * dsc[1] + dz * dsc[2]);
              c = mixC(c, M.sol, Math.pow(k, 9) * .5 + Math.pow(k, 60) * .4);
              c = mulC(c, .93 + N.n2(az * 3 + capa * 7, e * 6) * .14);
            }
            let tx = ca, ty = (r() - .5) * .15, tz = -sa;
            if (est === 'swirl' || M.galaxia) { const a = (N.fbm(az * 1.6 + 5, e * 2.4) - .5) * TAU * 1.4, cA = Math.cos(a), sA = Math.sin(a); tx = ca * cA - se * sa * sA; ty = ce * sA; tz = -sa * cA - se * ca * sA; }
            const sz = R0 * st;
            pin(dx * R0, dy * R0, dz * R0, tx, ty, tz, sz * 2.2, sz * 1.15, c, 1, 0);
            if (tick()) yield;
          }
          el += st;
        }
        // nubes, un poco más cerca
        const nub = M.nubes, RN = 380;
        for (let i = 0; i < 4200 * nub + 500; i++) {
          const az = -AZ + r() * 2 * AZ, e = .025 + Math.pow(r(), 1.7) * .8, v = N.fbm(az * 1.7 + 20, e * 4.5 + 3) + nub * .42 - .76;
          if (v < 0) continue;
          const d = dir(az, e), k = Math.max(0, d[0] * dsc[0] + d[1] * dsc[1] + d[2] * dsc[2]);
          const c = mixC(M.snube, M.nube, clamp(.25 + v * 2.2 + k * .35 + (e - .1) * .6, 0, 1));
          const ca = Math.cos(az), sa = Math.sin(az), sz = RN * .045 * (1 + v * 1.5);
          let tx = ca, ty = (r() - .5) * .3, tz = -sa;
          if (est === 'swirl') { const a = N.n2(az * 4, e * 8) * TAU; tx = ca * Math.cos(a); ty = Math.sin(a) * .8; tz = -sa * Math.cos(a); }
          pin(d[0] * RN, d[1] * RN, d[2] * RN, tx, ty, tz, sz * 2.1, sz * 1.2, c, 1, 0);
          if (tick()) yield;
        }
        // sol o luna, con su halo
        if (M.disco) {
          const RR = 390, Rd = M.disco === 'sol' ? 15 : 11, cx = dsc[0] * RR, cy = dsc[1] * RR, cz = dsc[2] * RR;
          let e1 = [dsc[2], 0, -dsc[0]]; const l1 = Math.hypot(e1[0], e1[2]) || 1; e1 = [e1[0] / l1, 0, e1[2] / l1];
          const e2 = [dsc[1] * e1[2] - dsc[2] * e1[1], dsc[2] * e1[0] - dsc[0] * e1[2], dsc[0] * e1[1] - dsc[1] * e1[0]];
          const core = M.disco === 'sol' ? [1.25, 1.15, .95] : [1.1, 1.1, 1.2], borde = M.disco === 'sol' ? mulC(M.sol, 1.15) : [.85, .88, 1];
          for (let k = 0; k <= 5; k++) {
            const rad = Rd * k / 5, n = Math.max(3, Math.round(TAU * rad / 2.3));
            for (let j = 0; j < n; j++) { const a = j / n * TAU + r() * .3, ca = Math.cos(a), sa = Math.sin(a); pin(cx + (e1[0] * ca + e2[0] * sa) * rad, cy + (e1[1] * ca + e2[1] * sa) * rad, cz + (e1[2] * ca + e2[2] * sa) * rad, -e1[0] * sa + e2[0] * ca, -e1[1] * sa + e2[1] * ca, -e1[2] * sa + e2[2] * ca, 6.5, 4, mixC(core, borde, k / 5), 6, 0); }
          }
          const cielo0 = mixC(M.hor, M.zen, .3);
          for (let k = 1; k <= 6; k++) {
            const rad = Rd * (1.15 + k * .55), n = Math.round(TAU * rad / 4.2), q = 1.012;
            for (let j = 0; j < n; j++) { const a = j / n * TAU + r() * .2, ca = Math.cos(a), sa = Math.sin(a); pin((cx + (e1[0] * ca + e2[0] * sa) * rad) * q, (cy + (e1[1] * ca + e2[1] * sa) * rad) * q, (cz + (e1[2] * ca + e2[2] * sa) * rad) * q, -e1[0] * sa + e2[0] * ca, -e1[1] * sa + e2[1] * ca, -e1[2] * sa + e2[2] * ca, 9.5, 4.8, mixC(cielo0, M.sol, .62 - k * .08), 1, 0); }
          }
        }
        // estrellas
        if (M.estrellas) for (let i = 0; i < 650 * M.estrellas; i++) {
          const az = -AZ + r() * 2 * AZ, e = .05 + Math.pow(r(), .8) * 1.3, d = dir(az, e), b = r() < .08;
          pin(d[0] * 397, d[1] * 397, d[2] * 397, r() - .5, r() - .5, r() - .5, b ? 3.4 : 2, b ? 2.9 : 1.6, pick(r, [[1.2, 1.2, 1.2], [.9, .95, 1.3], [1.3, 1.15, .8]]), 8, 0);
          if (tick()) yield;
        }
        // cosmos: una banda de galaxia y una nebulosa en espiral
        if (M.galaxia) {
          const nr = [.35, .8, -.48], nl = Math.hypot(...nr), N0 = nr.map(v => v / nl);
          let e1 = [N0[1] * 0 - N0[2] * 1, N0[2] * 0 - N0[0] * 0, N0[0] * 1 - N0[1] * 0]; const l1 = Math.hypot(...e1); e1 = e1.map(v => v / l1);
          const e2 = [N0[1] * e1[2] - N0[2] * e1[1], N0[2] * e1[0] - N0[0] * e1[2], N0[0] * e1[1] - N0[1] * e1[0]];
          const cols = ['#b48cff', '#ff8ad8', '#7fb8ff', '#ffffff', '#ffd0a0'].map(hex);
          for (let i = 0; i < 5200; i++) {
            const s = r() * TAU, g = ((r() + r() + r()) / 3 - .5) * .32, ca = Math.cos(s), sa = Math.sin(s);
            let d = [e1[0] * ca + e2[0] * sa + N0[0] * g, e1[1] * ca + e2[1] * sa + N0[1] * g, e1[2] * ca + e2[2] * sa + N0[2] * g]; const dl = Math.hypot(...d); d = d.map(v => v / dl);
            if (d[1] < .03 || d[2] < -.6) continue;
            const core = 1 - Math.abs(g) * 5, star = r() < .3, c = mulC(pick(r, cols), .55 + core * .6);
            pin(d[0] * 393, d[1] * 393, d[2] * 393, -e1[0] * sa + e2[0] * ca, -e1[1] * sa + e2[1] * ca, -e1[2] * sa + e2[2] * ca, star ? 2.1 : 8, star ? 1.7 : 3.5, star ? [1.2, 1.2, 1.25] : c, star ? 8 : 1, 0);
            if (tick()) yield;
          }
          const ce = dir(.75, .5);
          for (let i = 0; i < 900; i++) {
            const arm = i % 2, t = r(), a = t * 7 + arm * Math.PI, rad = t * 22, ca = Math.cos(a), sa = Math.sin(a);
            const p = [ce[0] * 391 + ca * rad * 1.3, ce[1] * 391 + sa * rad * 1.05, ce[2] * 391 - ca * rad * .5];
            pin(p[0] + (r() - .5) * 4, p[1] + (r() - .5) * 4, p[2], -sa, ca * .8, sa * .4, 6, 2.7, mixC([1.3, 1.1, 1.2], hex('#c87aff'), t), t < .2 ? 6 : 1, 0);
          }
        }
        // aurora en la nieve de noche
        if (lugar === 'snow' && M.noche) for (let az = -1.7; az < 1.7; az += .018) {
          const b = .1 + .06 * Math.sin(az * 3 + 1) + .03 * Math.sin(az * 9), hgt = .2 + .1 * Math.sin(az * 2.3);
          for (let k = 0; k < 7; k++) { const e = b + hgt * k / 7, d = dir(az, e); pin(d[0] * 394, d[1] * 394, d[2] * 394, 0, 1, 0, 12, 4.5, mixC(hex('#4affa8'), hex('#b05aff'), k / 7), 1, 0); }
          if (tick()) yield;
        }
      }

      yield* suelo();
      yield* pasto();
      yield* objetos();
      yield* cielo();
      // mezcla el orden: así, si hay que dibujar menos para ir rápido, se sacan pinceladas parejo en todo el cuadro
      const tmp = new Float32Array(NF);
      for (let i = o.n - 1; i > 0; i--) {
        const j = (r() * (i + 1)) | 0, a = i * NF, b = j * NF;
        tmp.set(f.subarray(a, a + NF)); f.copyWithin(a, b, b + NF); f.set(tmp, b);
        if ((i & 8191) === 0) yield;
      }
      o.din = din; o.M = M;
    }

    // ---------------------------------------------------------------- el motor (WebGL2): pinceladas instanciadas
    const VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 q;
layout(location=1) in vec3 aP;
layout(location=2) in vec3 aT;
layout(location=3) in vec2 aS;
layout(location=4) in vec3 aC;
layout(location=5) in vec4 aX;
uniform mat4 uVP; uniform vec3 uCam; uniform vec2 uRes;
uniform float uFocal, uT, uGrow, uDie, uDens, uKick, uSnare, uHat, uBass, uWind, uFogD, uStyle;
uniform vec3 uFog;
out vec2 vUv; out vec3 vC; flat out float vSeed; flat out float vDot;
float hs(float n){ return fract(sin(n * 91.7) * 43758.5453); }
void main(){
  float kind = aX.y, seed = aX.x;
  bool rel = (kind > .5 && kind < 1.5) || (kind > 5.5 && kind < 6.5) || kind > 7.5;
  vec3 P = aP;
  if (rel) P += uCam;
  float g = clamp((uGrow - aX.z * 1.7) / .55, 0., 1.), sc = g * g * (3. - 2. * g);
  if (uDie >= 0.) { float d = clamp((uDie - .45 - aX.z * 1.7) / .5, 0., 1.); sc *= 1. - d * d * (3. - 2. * d); }   // el viejo se va cuando el nuevo ya lo tapa
  if (sc < .01) { gl_Position = vec4(2., 2., 2., 1.); return; }
  if (aX.w > 0.) {
    float w = sin(uT * 1.6 + aP.z * .35 + aP.x * .21) * (.05 + uWind * .32) + sin(uT * 3.7 + aP.x * 1.3) * .025 * (1. + uWind * 2.);
    P.x += w * aX.w; P.z += w * aX.w * .4;
  }
  if (kind > 2.5 && kind < 3.5) P.y += sin(uT * 1.4 + aP.x * .5 + aP.z * .33) * (.035 + uBass * .13);
  vec3 C = aC;
  float bump = 1.;
  if (kind > 4.5 && kind < 5.5) { float tw = hs(seed + floor(uT * 9.)); C *= .85 + .55 * uHat * tw + .1 * sin(uT * 2. + seed * 40.); bump += uKick * .18; }
  else if (kind > 7.5) { float tw = hs(seed + floor(uT * 7.)); C *= .6 + .25 * sin(uT * (1.5 + hs(seed) * 3.) + seed * 70.) + uHat * tw; bump += uHat * tw * .5; }
  else if (kind > 5.5 && kind < 6.5) { bump += uKick * .22; C *= 1. + uKick * .22; }
  else if (kind > .5 && kind < 1.5) { C *= 1. + uSnare * .12 * hs(seed * 3.1); }
  else bump += uKick * .07;
  vec4 c0 = uVP * vec4(P, 1.);
  if (c0.w < .15) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec3 T = normalize(aT + vec3(1e-5));
  vec4 c1 = uVP * vec4(P + T * max(aS.x, .05) * .5, 1.);
  vec2 s0 = c0.xy / c0.w;
  vec2 dd = c1.w > .05 ? (c1.xy / c1.w - s0) * uRes : vec2(1., 0.);
  vec2 d = length(dd) > 1e-4 ? normalize(dd) : vec2(1., 0.), n = vec2(-d.y, d.x);
  float k = sc * bump * uDens, px = uFocal * uRes.y * .5 / c0.w * k;
  float W = aS.y * px, L = max(length(dd) * k * (aS.x / max(aS.x, .05)), aS.x * px * .4);   // largo con su escorzo
  vDot = 0.;
  if (uStyle > .5 && uStyle < 1.5) { L *= 1.5; W *= .72; }
  else if (uStyle > 1.5 && uStyle < 2.5) { if (L < W * 5.) { float m = (L + W) * .42; L = m; W = m; vDot = 1.; } }
  else if (uStyle > 2.5) { L *= 1.25; W *= 1.35; }
  W = clamp(W, 1.2, uRes.y * .35); L = clamp(L, W, uRes.y * .6);
  vec2 off = d * q.x * L * .5 + n * q.y * W * .5;
  gl_Position = vec4((s0 + off * 2. / uRes) * c0.w, c0.z, c0.w);
  float fk = rel ? 0. : ((kind > 4.5 && kind < 5.5) ? .35 : 1.);
  float f = (1. - exp(-length(P - uCam) * uFogD)) * fk;
  vC = mix(C, uFog, f); vUv = q; vSeed = seed;
}`;
    const FS = `#version 300 es
precision mediump float;
in vec2 vUv; in vec3 vC; flat in float vSeed; flat in float vDot;
uniform highp float uStyle; uniform float uSat, uHue;
out vec4 o;
float hs(float n){ return fract(sin(n * 91.7) * 43758.5453); }
void main(){
  vec2 u = vUv; float s = vSeed;
  if (uStyle > .5 && uStyle < 1.5) u.y += (u.x * u.x - .35) * (hs(s) - .5) * 1.4;
  float r;
  if (vDot > .5) r = length(u);
  else { float tp = 1. - .35 * u.x * u.x; r = length(vec2(u.x, u.y / max(tp, .3))); }
  float edge = uStyle > 2.5 ? .8 + .2 * sin(atan(u.y, u.x) * 5. + s * 13.) * sin(u.x * 3. + s) : .86 + .14 * sin(u.x * 6.3 + s * 17.) * sin(u.y * 4.1 + s * 9.);
  float m = edge - r;
  if (m < 0.) discard;
  float br = .95 + .05 * sin(u.y * 11. + s * 31. + sin(u.x * 2.3 + s) * 2.5) + .03 * sin(u.y * 27. + s * 7.);
  if (uStyle > 2.5) br = .98 + .02 * br;
  br *= 1. + u.x * (hs(s * 2.3) - .5) * .12;
  vec3 c = vC * br * (.94 + .12 * hs(s * 1.7));
  c *= mix(.8, 1., smoothstep(0., .2, m));
  float l = dot(c, vec3(.299, .587, .114));
  c = mix(vec3(l), c, uSat);
  if (abs(uHue) > .001) {
    float yv = dot(c, vec3(.299, .587, .114)), iv = dot(c, vec3(.596, -.274, -.322)), qv = dot(c, vec3(.211, -.523, .312));
    float ch = cos(uHue), sh = sin(uHue), i2 = iv * ch - qv * sh, q2 = iv * sh + qv * ch;
    c = vec3(yv + .956 * i2 + .621 * q2, yv - .272 * i2 - .647 * q2, yv - 1.106 * i2 + 1.703 * q2);
  }
  o = vec4(clamp(c, 0., 1.), 1.);
}`;
    function programa(gl) {
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      return p;
    }
    function persp(fy, asp, n, f) { const t = 1 / Math.tan(fy / 2), m = new Float32Array(16); m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m; }
    function mirar(e, fw) {
      const f = fw, up = [0, 1, 0];
      let s = [f[1] * up[2] - f[2] * up[1], f[2] * up[0] - f[0] * up[2], f[0] * up[1] - f[1] * up[0]]; const sl = Math.hypot(...s); s = s.map(v => v / sl);
      const u = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]];
      return new Float32Array([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -(s[0] * e[0] + s[1] * e[1] + s[2] * e[2]), -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]), f[0] * e[0] + f[1] * e[1] + f[2] * e[2], 1]);
    }
    function mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
    const ESTILO = { dabs: 0, swirl: 1, dots: 2, wash: 3 };

    function motor(cv) {
      const gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: true, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
      if (!gl) return null;
      const prog = programa(gl), U = {};
      for (const n of ['uVP', 'uCam', 'uRes', 'uFocal', 'uT', 'uGrow', 'uDie', 'uDens', 'uKick', 'uSnare', 'uHat', 'uBass', 'uWind', 'uFogD', 'uFog', 'uStyle', 'uSat', 'uHue']) U[n] = gl.getUniformLocation(prog, n);
      const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const vaoDe = (buf) => {
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf); let off = 0;
        for (const [loc, n] of [[1, 3], [2, 3], [3, 2], [4, 3], [5, 4]]) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, NF * 4, off); gl.vertexAttribDivisor(loc, 1); off += n * 4; }
        gl.bindVertexArray(null); return vao;
      };
      const slots = [0, 1].map(() => { const buf = gl.createBuffer(); return { buf, vao: vaoDe(buf), n: 0, born: -1, died: -1, cfg: null, M: null, din: null, z0: 0 }; });
      const dyn = { buf: gl.createBuffer(), f: new Float32Array(MAXD * NF), n: 0 };
      dyn.vao = vaoDe(dyn.buf); gl.bindBuffer(gl.ARRAY_BUFFER, dyn.buf); gl.bufferData(gl.ARRAY_BUFFER, dyn.f.byteLength, gl.DYNAMIC_DRAW);
      let cpu = { f: new Float32Array(MAXS * NF), n: 0, max: MAXS };
      const S = { t: 0, z: 0, vel: .5, yawP: 0, yawU: 0, pitU: 0, fase: 0, obra: null, pedido: null, frac: 1, nuevo: null, hue: 0, sat: 1, ents: [], parts: [], clima: [], rot: 0, cuenta: {} };
      const r = Math.random;

      function pedir(cfg) { if (S.obra) { S.pedido = cfg; return; } empezar(cfg); }
      function empezar(cfg) { cpu.n = 0; S.obra = { cfg, gen: construir(cpu, cfg, S.z - 6, pathX(S.z)), listo: false, z0: S.z }; }
      function avanzarObra(ms) {
        const o = S.obra; if (!o) return;
        const t0 = performance.now();
        if (!o.listo) { while (performance.now() - t0 < ms) { if (o.gen.next().done) { o.listo = true; break; } } }
        if (!o.listo) return;
        // sube el mundo a la placa en el lugar libre (si el anterior todavía se está despintando, espera)
        const sl = slots.find(s => s !== S.nuevo && (s.died < 0 ? s.n === 0 : S.t - s.died > 3.2)) || null;
        if (!sl) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, sl.buf); gl.bufferData(gl.ARRAY_BUFFER, cpu.f.subarray(0, cpu.n * NF), gl.STATIC_DRAW);
        if (S.nuevo) S.nuevo.died = S.t;
        Object.assign(sl, { n: cpu.n, born: S.t, died: -1, cfg: o.cfg, M: cpu.M, din: cpu.din, z0: o.z0 });
        S.nuevo = sl; S.obra = null; S.cuenta = {};
        for (const e of S.ents) if (e.sl !== sl && e.muere == null) e.muere = S.t;
        for (const p of S.clima) if (p.muere == null) p.muere = S.t + r() * 1.2;
        if (S.pedido) { const c = S.pedido; S.pedido = null; empezar(c); }
      }

      // ---- lo que se mueve: gente, animales, vehículos y clima. Se arma de nuevo en cada cuadro
      let dn = 0; const df = dyn.f;
      const dpin = (x, y, z, tx, ty, tz, len, wid, c, kind, seed) => {
        if (dn >= MAXD) return; const k = dn++ * NF;
        df[k] = x; df[k + 1] = y; df[k + 2] = z; df[k + 3] = tx; df[k + 4] = ty; df[k + 5] = tz; df[k + 6] = len; df[k + 7] = wid;
        df[k + 8] = c[0]; df[k + 9] = c[1]; df[k + 10] = c[2]; df[k + 11] = seed; df[k + 12] = kind; df[k + 13] = 0; df[k + 14] = 0;
      };
      const iluminar = (M, c) => [c[0] * (M.amb[0] + M.sol[0] * .5), c[1] * (M.amb[1] + M.sol[1] * .5), c[2] * (M.amb[2] + M.sol[2] * .5)];
      const ROPA = ['#c8463a', '#3a6ac8', '#e8c040', '#2a2a30', '#f2ece0', '#5a9a4a', '#c86ab4', '#e07a3a', '#3ab0b0', '#7a4a8a'].map(hex);
      const PIEL = ['#f0c8a0', '#d8a070', '#a86a48', '#6a4430', '#e8b890'].map(hex);
      const PELO = ['#2a1e18', '#5a3a22', '#c89a5a', '#1a1a1e', '#8a8a8a', '#a84a2a'].map(hex);
      function nuevoEnte(tipo, sl, extra) { const e = Object.assign({ tipo, sl, t0: S.t, muere: null, seed: r() * 100, fase: r() * TAU }, extra); S.ents.push(e); return e; }
      function poblar(inp) {
        const sl = S.nuevo; if (!sl || S.t - sl.born < .5) return;
        const lug = sl.cfg.lugar, noche = sl.M.noche, din = sl.din, cnt = {};
        for (const e of S.ents) if (e.sl === sl && e.muere == null) cnt[e.tipo] = (cnt[e.tipo] || 0) + 1;
        const meta = {
          gente: { park: 8, city: 11, coast: 6, pampa: 1, forest: 2, snow: 3, desert: 1 }[lug] * (noche ? .5 : 1),
          perro: { park: 3, city: 1, coast: 2, pampa: 1, forest: 1, snow: 1, desert: 0 }[lug],
          pajaros: noche ? (lug === 'coast' ? 1 : 0) : (lug === 'city' ? 1 : 3),
          barco: lug === 'coast' ? 5 : 0, auto: lug === 'city' ? 8 : 0, vaca: lug === 'pampa' ? 7 : 0,
          rodadora: lug === 'desert' ? 4 : 0, mariposa: (lug === 'park' || lug === 'pampa') && !noche ? 7 : 0,
        };
        const primera = !S.cuenta.listo; S.cuenta.listo = true;
        for (const tipo in meta) {
          let falta = Math.round(meta[tipo]) - (cnt[tipo] || 0);
          if (!primera) falta = Math.min(falta, 1);
          for (let i = 0; i < falta; i++) crear(tipo, sl, primera, din);
        }
      }
      function crear(tipo, sl, primera, din) {
        const lug = sl.cfg.lugar, pw = LUG[lug].pw, z = S.z + (primera ? 6 + r() * 70 : 45 + r() * 40);
        if (tipo === 'gente') {
          const city = lug === 'city', acera = city && r() < .5, off = acera ? 9.4 + r() * 1.2 : (pw * .5 - .5) * (.45 + r() * .55), side = r() < .5 ? -1 : 1, va = r() < .5;
          return nuevoEnte('gente', sl, { z: va ? z - (primera ? 0 : 30) : z, off: side * off, v: va ? .55 + r() * .5 : -(.7 + r() * .5), h: 1.55 + r() * .3, ropa: [ROPA[(r() * 10) | 0], ROPA[(r() * 10) | 0]], piel: PIEL[(r() * 5) | 0], pelo: PELO[(r() * 6) | 0], baila: r() < .35, gorro: lug === 'snow' || (lug === 'pampa' && r() < .7) });
        }
        if (tipo === 'perro') {
          const dueno = S.ents.find(e => e.tipo === 'gente' && e.sl === sl && !e.perro && e.muere == null);
          const e = nuevoEnte('perro', sl, { z, off: (r() - .5) * pw * .6, v: .9, col: pick(r, ['#c89a5a', '#2a2420', '#f2ece0', '#8a5a3a', '#6a6a70'].map(hex)), dueno });
          if (dueno) dueno.perro = e; return e;
        }
        if (tipo === 'pajaros') { const dirx = r() < .5 ? -1 : 1; return nuevoEnte('pajaros', sl, { x: pathX(z) - dirx * (30 + r() * 20), y: 9 + r() * 16, z: z + 10, vx: dirx * (3 + r() * 2), vz: (r() - .5) * 2, n: 5 + (r() * 5 | 0), gav: lug === 'coast', susto: 0 }); }
        if (tipo === 'barco') return nuevoEnte('barco', sl, { off: din.mar * (16 + r() * 60), z: z + r() * 40, v: (r() - .5) * 1.2, vela: pick(r, ['#f4efe6', '#e8c8a0', '#c8463a', '#f4efe6']), casco: pick(r, ['#3a4a6a', '#8a3a2a', '#f2ece0', '#2a2a30']) });
        if (tipo === 'auto') { const side = r() < .5 ? -1 : 1; return nuevoEnte('auto', sl, { off: side * (r() < .5 ? 4.4 : 7.1), z: side > 0 ? S.z - 12 - r() * 12 : z + 30, v: side > 0 ? 7 + r() * 4 : -(7 + r() * 4), col: pick(r, ['#c8463a', '#3a6ac8', '#e8c040', '#f2ece0', '#2a2a30', '#5a9a4a', '#8a8a92']) }); }
        if (tipo === 'vaca') { const side = r() < .5 ? -1 : 1; return nuevoEnte('vaca', sl, { off: side * (9 + r() * 25), z, rot: r() * TAU, col: r() < .5 ? hex('#2a2420') : hex('#8a4a2a'), manchas: r() < .5 }); }
        if (tipo === 'rodadora') { const s = r() < .5 ? -1 : 1; return nuevoEnte('rodadora', sl, { x: pathX(z) - s * 25, z, vx: s * (2 + r() * 2), y: 0, vy: 0, rad: .45 + r() * .3, giro: 0 }); }
        if (tipo === 'mariposa') return nuevoEnte('mariposa', sl, { x: pathX(z) + (r() - .5) * 14, y: .6 + r(), z, col: pick(r, ['#ffd23f', '#ff8fc2', '#ffffff', '#ff7a2f', '#7fb8ff']) });
      }
      function escalaEnte(e) {
        let s = sm(0, .9, S.t - e.t0);
        if (e.muere != null) s *= 1 - sm(0, 1.1, S.t - e.muere);
        return s;
      }
      function persona(e, M, inp, sc) {
        const x0 = pathX(e.z) + e.off, h = e.h * sc, fw = e.v >= 0 ? 1 : -1, bailando = e.baila && inp.tocando && inp.level > .08;
        let hop = inp.kick * .045 * (e.baila ? 2.4 : 1), x = x0, sw = Math.sin(e.fase), arms = 0;
        if (bailando) { const b = inp.beats * Math.PI; hop += Math.abs(Math.sin(b)) * .09; x += Math.sin(b) * .06; sw = Math.sin(b) * .5; arms = inp.snare > .3 ? 1 : (Math.floor(inp.beats) % 2 ? .6 : 0); }
        const L = (c) => iluminar(M, c), top = L(e.ropa[0]), bot = L(e.ropa[1]), piel = L(e.piel), pelo = L(e.pelo), sd = e.seed, z = e.z;
        const hipY = .5 * h + hop;
        for (const s of [-1, 1]) {
          const fz = z + fw * sw * s * .16 * h, fy = hop + Math.max(0, Math.sin(e.fase + (s > 0 ? 0 : Math.PI))) * .05;
          dpin(x + s * .055 * h, (hipY + fy) / 2, (z + fz) / 2, 0, hipY - fy, fz - z, .55 * h, .085 * h, bot, 7, sd + s);
        }
        dpin(x, hipY + .17 * h, z, 0, 1, fw * .06, .36 * h, .2 * h, top, 7, sd + 3);
        dpin(x + .04 * h, hipY + .15 * h, z - fw * .01, 0, 1, 0, .3 * h, .14 * h, mulC(top, .85), 7, sd + 4);
        for (const s of [-1, 1]) {
          const shY = hipY + .31 * h, up = arms > 0 && (arms > .9 || s > 0);
          const hx = x + s * (up ? .2 : .14) * h, hy = up ? shY + .28 * h : shY - .27 * h, hz = z - (up ? 0 : fw * sw * s * .1 * h);
          dpin((x + s * .12 * h + hx) / 2, (shY + hy) / 2, (z + hz) / 2, hx - x - s * .12 * h, hy - shY, hz - z, .32 * h, .06 * h, top, 7, sd + 5 + s);
        }
        const hy = hipY + .43 * h;
        dpin(x, hy, z, 0, 1, 0, .13 * h, .11 * h, piel, 7, sd + 7);
        dpin(x, hy + .025 * h, z + fw * .02, 1, 0, 0, .12 * h, .09 * h, pelo, 7, sd + 8);
        if (e.gorro) dpin(x, hy + .065 * h, z, 1, 0, 0, .2 * h, .05 * h, L(e.ropa[1]), 7, sd + 9);
      }
      function perro(e, M, inp, sc) {
        const x = pathX(e.z) + e.off, fw = e.v >= 0 ? 1 : -1, c = iluminar(M, e.col), sd = e.seed, z = e.z, hop = inp.kick * .04;
        dpin(x, .38 * sc + hop, z, 0, 0, fw, .55 * sc, .22 * sc, c, 7, sd);
        dpin(x, .52 * sc + hop, z + fw * .32 * sc, 0, .3, fw, .2 * sc, .16 * sc, c, 7, sd + 1);
        dpin(x + .05, .6 * sc + hop, z + fw * .3 * sc, 0, 1, 0, .1 * sc, .05 * sc, mulC(c, .7), 7, sd + 2);
        for (let i = 0; i < 4; i++) { const sz = (i < 2 ? .2 : -.2) * fw * sc, s = Math.sin(e.fase * 1.6 + i * 1.7) * .08; dpin(x + (i % 2 ? .06 : -.06), .16 * sc + hop, z + sz + s, 0, 1, s, .26 * sc, .06 * sc, mulC(c, .85), 7, sd + 3 + i); }
        const wag = Math.sin(S.t * (12 + inp.hat * 14)) * .12;
        dpin(x + wag, .52 * sc + hop, z - fw * .32 * sc, wag, .7, -fw * .4, .24 * sc, .05 * sc, c, 7, sd + 8);
      }
      function pajaros(e, M, inp, sc) {
        const c = e.gav ? iluminar(M, [.95, .95, .95]) : mulC(M.amb, .35);
        for (let i = 0; i < e.n; i++) {
          const row = Math.ceil(i / 2), s = i % 2 ? 1 : -1, bx = e.x - Math.sign(e.vx) * row * 1.1, by = e.y + Math.sin(i * 2.1 + S.t * .7) * .4, bz = e.z + s * row * .9;
          const f = Math.sin(S.t * (7 + e.susto * 9) + i * 1.3) * .7, k = sc * (.9 + (i % 3) * .1);
          for (const w of [-1, 1]) dpin(bx, by + Math.sin(f) * .25 * k, bz + w * .32 * k, 0, Math.sin(f) * .8, w, .62 * k, .1 * k, c, 7, e.seed + i * 2 + w);
        }
      }
      function barco(e, M, inp, sc) {
        const x = pathX(e.z) + e.off, y = -.3 + Math.sin(S.t * 1.2 + e.seed) * (.06 + inp.bass * .18), z = e.z, roll = Math.sin(S.t * .9 + e.seed) * .08;
        const ca = iluminar(M, hex(e.casco)), ve = iluminar(M, hex(e.vela));
        for (let i = 0; i < 3; i++) dpin(x + (i - 1) * .35, y + .2, z, 0, 0, 1, 3 * sc, .45 * sc, mulC(ca, .9 + i * .08), 7, e.seed + i);
        dpin(x, y + 1.9 * sc, z, roll, 1, 0, 3.4 * sc, .07 * sc, mulC(ca, .6), 7, e.seed + 4);
        for (let k = 0; k < 6; k++) { const hgt = (3 - k * .45) * sc; dpin(x + roll * k * .3, y + .55 + k * .45 * sc, z + .25 + (6 - k) * .1, 0, 0, 1, Math.max(.3, 2 - k * .3) * sc, .5 * sc, ve, 7, e.seed + 5 + k); if (hgt < 0) break; }
        if (M.noche) dpin(x, y + 3.6 * sc, z, 1, 0, 0, .2, .2, [1.3, 1, .6], 5, e.seed + 12);
      }
      function auto(e, M, inp, sc) {
        const x = pathX(e.z) + e.off, z = e.z, fw = e.v >= 0 ? 1 : -1, c = iluminar(M, hex(e.col)), y = .1 + inp.kick * .07, sd = e.seed;
        for (const dx of [-.5, 0, .5]) dpin(x + dx, y + .45, z, 0, 0, 1, 3.6 * sc, .55 * sc, c, 7, sd + dx * 4);
        dpin(x, y + .95, z - fw * .2, 0, 0, 1, 2 * sc, .5 * sc, M.noche ? [.25, .25, .3] : mixC([.2, .26, .36], M.hor, .4), 7, sd + 3);
        for (const dx of [-.55, .55]) {
          dpin(x + dx, y + .45, z + fw * 1.8, 1, 0, 0, .3, .26, M.noche || M.faroles ? [1.4, 1.3, 1.05] : [.9, .9, .85], 5, sd + 5 + dx);
          dpin(x + dx, y + .5, z - fw * 1.8, 1, 0, 0, .3, .2, [1.3, .2, .15], 5, sd + 7 + dx);
        }
        for (const dz of [-1.2, 1.2]) dpin(x, y + .12, z + dz, 1, 0, 0, 1.7, .4, [.08, .08, .1], 7, sd + 9 + dz);
      }
      function vaca(e, M, inp, sc) {
        const x = pathX(e.z) + e.off, z = e.z, ca = Math.cos(e.rot), sa = Math.sin(e.rot), c = iluminar(M, e.col), bl = iluminar(M, [.95, .93, .88]), sd = e.seed;
        dpin(x, 1, z, ca, 0, sa, 1.7 * sc, .8 * sc, c, 7, sd);
        if (e.manchas) dpin(x + ca * .3, 1.08, z + sa * .3, ca, .2, sa, .7 * sc, .5 * sc, bl, 7, sd + 1);
        const grz = .5 + .5 * Math.sin(inp.beats * Math.PI * .5 + sd);
        dpin(x + ca * 1.05 * sc, (1.1 - grz * .55) * sc, z + sa * 1.05 * sc, ca, -grz, sa, .5 * sc, .32 * sc, c, 7, sd + 2);
        for (let i = 0; i < 4; i++) { const a = (i < 2 ? .6 : -.6), b = i % 2 ? .25 : -.25; dpin(x + ca * a - sa * b, .38, z + sa * a + ca * b, 0, 1, 0, .7 * sc, .12 * sc, mulC(c, .8), 7, sd + 3 + i); }
        const tail = Math.sin(S.t * 3 + sd) * .2;
        dpin(x - ca * .95, .85, z - sa * .95, -ca * .2 + tail, -1, -sa * .2, .6 * sc, .05, c, 7, sd + 8);
      }
      function rodadora(e, M, inp, sc) {
        const c = iluminar(M, hex('#9a7a4a')), rad = e.rad * sc;
        for (let i = 0; i < 9; i++) { const a = e.giro + i / 9 * TAU, b = i * 1.7; dpin(e.x + Math.cos(a) * rad * .5, e.y + rad + Math.sin(a) * rad * .6, e.z + Math.sin(b) * rad * .4, -Math.sin(a), Math.cos(a), Math.cos(b) * .5, rad * 1.4, .07, mulC(c, .8 + (i % 3) * .1), 7, e.seed + i); }
      }
      function mariposa(e, M, inp, sc) {
        const f = Math.sin(S.t * 18 + e.seed) * .9, c = iluminar(M, hex(e.col));
        for (const w of [-1, 1]) dpin(e.x + w * .06 * Math.cos(f), e.y + Math.abs(Math.sin(f)) * .05, e.z, w * Math.cos(f), Math.sin(f), 0, .16 * sc, .12 * sc, c, 7, e.seed + w);
      }
      function moverEntes(dt, inp) {
        const sl = S.nuevo;
        for (let i = S.ents.length - 1; i >= 0; i--) {
          const e = S.ents[i];
          const fuera = e.z < S.z - (e.tipo === 'auto' ? 30 : 4) || e.z > S.z + 130 || (e.muere != null && S.t - e.muere > 1.3) || (e.tipo === 'pajaros' && Math.abs(e.x - pathX(e.z)) > 70) || (e.tipo === 'rodadora' && Math.abs(e.x - pathX(e.z)) > 40);
          if (fuera) { if (e.dueno) e.dueno.perro = null; S.ents.splice(i, 1); continue; }
          const tocando = inp.tocando;
          if (e.tipo === 'gente') {
            const bailando = e.baila && tocando && inp.level > .08;
            if (!bailando) { e.z += e.v * dt; e.fase += dt * Math.abs(e.v) * 6.5; }
          } else if (e.tipo === 'perro') {
            if (e.dueno && S.ents.includes(e.dueno)) { const tz = e.dueno.z + Math.sign(e.dueno.v || 1) * 1.2, to = e.dueno.off + .6; e.v = (tz - e.z) * 1.5; e.z += e.v * dt; e.off += (to - e.off) * dt * 2; e.fase += dt * (4 + Math.abs(e.v) * 6); }
            else { e.z += e.v * dt; e.fase += dt * 8; }
          } else if (e.tipo === 'pajaros') { e.susto = Math.max(e.susto * Math.exp(-dt * 1.5), inp.ev.s ? 1 : 0); e.x += e.vx * dt * (1 + e.susto); e.z += e.vz * dt; e.y += e.susto * dt * 2.5; }
          else if (e.tipo === 'barco') e.z += e.v * dt;
          else if (e.tipo === 'auto') e.z += e.v * dt;
          else if (e.tipo === 'vaca') { if (r() < dt * .1) e.rot += (r() - .5) * .8; }
          else if (e.tipo === 'rodadora') { e.x += e.vx * dt * (1 + inp.bass); e.giro += e.vx * dt / e.rad; e.vy -= 9.8 * dt; e.y += e.vy * dt; if (e.y < 0) { e.y = 0; e.vy = inp.ev.k ? 2.8 : (Math.abs(e.vy) > 1 ? -e.vy * .35 : 0); } }
          else if (e.tipo === 'mariposa') { e.fase += dt; e.x += Math.sin(e.fase * 1.3 + e.seed) * dt * .9; e.z += Math.cos(e.fase * .9 + e.seed) * dt * .9; e.y = clamp(e.y + Math.sin(e.fase * 2.3) * dt * .5, .4, 2.2); }
        }
        if (sl) poblar(inp);
      }
      function dibujarEntes(inp) {
        for (const e of S.ents) {
          const sc = escalaEnte(e); if (sc < .02) continue;
          const M = e.sl.M; if (!M) continue;
          if (e.tipo === 'gente') persona(e, M, inp, sc);
          else if (e.tipo === 'perro') perro(e, M, inp, sc);
          else if (e.tipo === 'pajaros') pajaros(e, M, inp, sc);
          else if (e.tipo === 'barco') barco(e, M, inp, sc);
          else if (e.tipo === 'auto') auto(e, M, inp, sc);
          else if (e.tipo === 'vaca') vaca(e, M, inp, sc);
          else if (e.tipo === 'rodadora') rodadora(e, M, inp, sc);
          else if (e.tipo === 'mariposa') mariposa(e, M, inp, sc);
        }
        // molinos (las aspas giran con el tempo) y fuentes (el chorro sube con los graves)
        for (const sl of slots) {
          if (!sl.n || !sl.din) continue;
          const k = sl.died >= 0 ? 1 - sm(0, 1.2, S.t - sl.died) : sm(0, 1.5, S.t - sl.born); if (k < .02) continue;
          for (const m of sl.din.molinos) {
            const nb = 14, c = iluminar(sl.M, [.82, .82, .86]);
            for (let i = 0; i < nb; i++) { const a = S.rot + i / nb * TAU, ca = Math.cos(a), sa = Math.sin(a), rr = m.r * k; dpin(m.x + ca * rr * .55, m.y + sa * rr * .55, m.z, ca, sa, 0, rr * .9, .32 * k, mulC(c, .85 + (i % 2) * .15), 7, i * 3.1); }
          }
          for (const fu of sl.din.fuentes) {
            const hgt = (1.6 + inp.bass * 2.2 + inp.kick * 1.2) * k;
            for (let i = 0; i < 26; i++) {
              const a = i / 26 * TAU, ph = ((S.t * .9 + i * .37) % 1), rr = ph * 1.2, y = fu.y + Math.sin(ph * Math.PI) * hgt;
              dpin(fu.x + Math.cos(a) * rr, y, fu.z + Math.sin(a) * rr, Math.cos(a) * .4, Math.cos(ph * Math.PI), Math.sin(a) * .4, .45, .09, mixC([.8, .9, 1], sl.M.hor, .3), 7, i);
            }
            dpin(fu.x, fu.y + hgt * .5, fu.z, 0, 1, 0, hgt, .14, [.85, .93, 1], 7, 99);
          }
        }
      }
      // clima y estallidos
      function moverClima(dt, inp) {
        const sl = S.nuevo; if (!sl) return;
        const tipo = sl.cfg.clima, cam = S.cam;
        const meta = { rain: 900, snow: 700, leaves: 220, petals: 220, fireflies: 160, mist: 0, clear: 0 }[tipo] || 0;
        let vivos = 0; for (const p of S.clima) if (p.muere == null) vivos++;
        for (let i = vivos; i < meta; i++) S.clima.push(particula(tipo, cam, true));
        const viento = .4 + inp.wind * 2.5;
        for (let i = S.clima.length - 1; i >= 0; i--) {
          const p = S.clima[i];
          if (p.muere != null && S.t > p.muere + .6) { S.clima.splice(i, 1); continue; }
          if (p.tipo === 'rain') { p.y -= (13 + inp.hat * 6) * dt; p.x += viento * dt * .6; }
          else if (p.tipo === 'snow') { p.y -= .9 * dt; p.x += (Math.sin(S.t + p.s) * .5 + viento * .5) * dt; }
          else if (p.tipo === 'leaves' || p.tipo === 'petals') { p.y -= (p.tipo === 'leaves' ? 1.2 : .8) * dt; p.x += (Math.sin(S.t * 1.3 + p.s) + viento) * dt; p.a += dt * (2 + p.s % 2); }
          else if (p.tipo === 'fireflies') { p.x += Math.sin(S.t * .7 + p.s) * dt * .6; p.y += Math.cos(S.t * .9 + p.s * 2) * dt * .3; p.z += Math.sin(S.t * .5 + p.s * 3) * dt * .4; }
          const lejos = p.z < cam[2] - 2 || p.z > cam[2] + 40 || Math.abs(p.x - cam[0]) > 18;
          if ((p.y < -.1 || lejos) && p.muere == null) Object.assign(p, particula(p.tipo, cam, false));
        }
        // la caja tira papelitos, pétalos, semillas, hojas, espuma o nieve
        if (inp.ev.s) {
          const lug = sl.cfg.lugar, z = cam[2] + 7 + r() * 9, x = pathX(z) + (r() - .5) * 4;
          const col = { park: ['#ffb8d0', '#ffffff', '#ffd23f'], city: ['#ff4fa8', '#3fe0ff', '#ffd23f', '#8a6bff', '#5aff9a'], coast: ['#ffffff', '#cfe8f4'], pampa: ['#fff8e0', '#ffffff'], forest: ['#c46a22', '#d99a2b', '#6a8f38'], snow: ['#ffffff', '#e0eaff'], desert: ['#e0b080', '#c98a58'] }[lug];
          for (let i = 0; i < 26; i++) { const a = r() * TAU, v = 1 + r() * 2.2; S.parts.push({ x, y: .3, z, vx: Math.cos(a) * v, vy: 3 + r() * 3.5, vz: Math.sin(a) * v, vida: 2.4 + r(), t: 0, c: hex(pick(r, col)), s: r() * 100, a: r() * TAU }); }
          if (S.parts.length > 500) S.parts.splice(0, S.parts.length - 500);
        }
        for (let i = S.parts.length - 1; i >= 0; i--) {
          const p = S.parts[i]; p.t += dt; if (p.t > p.vida) { S.parts.splice(i, 1); continue; }
          p.vy -= 4.5 * dt; p.vx *= 1 - dt * 1.2; p.vz *= 1 - dt * 1.2; p.vy = Math.max(p.vy, -1.4);
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += dt * 6; if (p.y < .02) { p.y = .02; p.vy = 0; }
        }
      }
      function particula(tipo, cam, inicio) {
        const p = { tipo, s: r() * 100, a: r() * TAU, muere: null, x: cam[0] + (r() - .5) * 34, z: cam[2] + 1 + r() * 36, y: 0 };
        if (tipo === 'rain') p.y = inicio ? r() * 12 : 10 + r() * 3;
        else if (tipo === 'snow' || tipo === 'leaves' || tipo === 'petals') p.y = inicio ? r() * 9 : 7 + r() * 3;
        else if (tipo === 'fireflies') { p.y = .3 + r() * 2.5; p.z = cam[2] + 2 + r() * 30; }
        return p;
      }
      function dibujarClima(inp) {
        const sl = S.nuevo; if (!sl) return; const M = sl.M;
        for (const p of S.clima) {
          const k = p.muere != null ? 1 - sm(p.muere, p.muere + .6, S.t) : 1; if (k < .05) continue;
          if (p.tipo === 'rain') dpin(p.x, p.y, p.z, .05, -1, 0, .7 * k, .025, mixC(M.hor, [.85, .9, 1], .5), 7, p.s);
          else if (p.tipo === 'snow') dpin(p.x, p.y, p.z, 1, 0, 0, .09 * k, .08 * k, [1.05, 1.05, 1.1], 7, p.s);
          else if (p.tipo === 'leaves') dpin(p.x, p.y, p.z, Math.cos(p.a), Math.sin(p.a), .3, .16 * k, .09 * k, iluminar(M, hex(['#c46a22', '#d99a2b', '#a8442a', '#e0b040'][(p.s | 0) % 4])), 7, p.s);
          else if (p.tipo === 'petals') dpin(p.x, p.y, p.z, Math.cos(p.a), Math.sin(p.a), .3, .1 * k, .07 * k, iluminar(M, hex(['#ffc0d4', '#ffffff', '#ffd8e4'][(p.s | 0) % 3])), 7, p.s);
          else if (p.tipo === 'fireflies') { const on = .5 + .5 * Math.sin(S.t * 3 + p.s * 7); if (on + inp.hat > .45) dpin(p.x, p.y, p.z, 1, 0, 0, .1 * k, .1 * k, [1.4 * on + inp.hat * .4, 1.35 * on + inp.hat * .4, .4], 5, p.s); }
        }
        for (const p of S.parts) { const k = 1 - sm(p.vida - .5, p.vida, p.t); dpin(p.x, p.y, p.z, Math.cos(p.a), Math.sin(p.a), .4, .13 * k, .09 * k, iluminar(M, p.c), 7, p.s); }
      }

      // ---- un cuadro
      function paso(dt, inp) {
        S.t += dt;
        avanzarObra(inp.presupuesto || 6);
        // caminar: un paso por tiempo con música
        if (inp.z != null) S.z = inp.z; else { S.vel += ((inp.vel || .5) - S.vel) * Math.min(1, dt * 1.5); S.z += S.vel * dt; }
        if (S.nuevo && !S.obra && S.z > S.nuevo.z0 + LZ - 50) pedir(Object.assign({}, S.nuevo.cfg, { semilla: (S.nuevo.cfg.semilla * 31 + 7) >>> 0 }));
        S.fase += dt * S.vel * 5.2;
        const yawP = Math.atan(pathD(S.z + 4));
        S.yawP += (yawP - S.yawP) * Math.min(1, dt * 1.2);
        if (!inp.mirando) { S.yawU *= Math.exp(-dt * .5); S.pitU *= Math.exp(-dt * .5); }
        S.hue += ((inp.hue || 0) - S.hue) * Math.min(1, dt * 2);
        S.sat += ((inp.sat || 1) - S.sat) * Math.min(1, dt * 4);
        S.rot += dt * (.45 + (inp.tocando ? (inp.bpm || 100) / 60 * .9 : 0) + inp.bass * 2);
        const bob = Math.sin(S.fase) * .03 * Math.min(1, S.vel) + inp.kick * .035;
        S.cam = [pathX(S.z) + Math.sin(S.t * .21) * .25, 1.62 + bob, S.z];
        moverEntes(dt, inp); moverClima(dt, inp);
        // ajuste solo: si los cuadros tardan, dibuja menos pinceladas (y las agranda un poco)
        if (inp.auto) {
          S.ms = S.ms == null ? 16 : S.ms * .93 + dt * 1000 * .07;
          if (S.ms > 42 && S.frac > .3) S.frac *= .985; else if (S.ms < 24 && S.frac < 1) S.frac = Math.min(1, S.frac * 1.01);
        }
      }
      function dibujar(w, h, inp) {
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        gl.viewport(0, 0, w, h);
        const nu = S.nuevo, vi = slots.find(s => s !== nu && s.n && s.died >= 0);
        let fog = nu ? nu.M.niebla : [.5, .45, .5], dens = nu ? nu.M.dens : .01;
        if (nu && vi && vi.M) { const k = sm(0, 2.2, S.t - nu.born); fog = mixC(vi.M.niebla, fog, k); dens = vi.M.dens + (dens - vi.M.dens) * k; }
        const cl = nu ? mixC(nu.M.lejos, nu.M.hor, .25) : [.16, .14, .2];
        gl.clearColor(cl[0], cl[1], cl[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (!S.cam) return;
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
        gl.useProgram(prog);
        const asp = w / h, fy = clamp(2 * Math.atan(Math.tan(.55) / Math.min(1, asp)), 1.0, 1.55), pit = -.04 + S.pitU;
        const yaw = S.yawP * .85 + S.yawU + Math.sin(S.t * .13) * .05;
        const fw = [Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)];
        const vp = mul(persp(fy, asp, .1, 900), mirar(S.cam, fw));
        gl.uniformMatrix4fv(U.uVP, false, vp); gl.uniform3fv(U.uCam, S.cam); gl.uniform2f(U.uRes, w, h);
        gl.uniform1f(U.uFocal, 1 / Math.tan(fy / 2)); gl.uniform1f(U.uT, S.t);
        gl.uniform1f(U.uKick, inp.kick); gl.uniform1f(U.uSnare, inp.snare); gl.uniform1f(U.uHat, inp.hat); gl.uniform1f(U.uBass, inp.bass); gl.uniform1f(U.uWind, inp.wind);
        gl.uniform1f(U.uFogD, dens); gl.uniform3fv(U.uFog, fog); gl.uniform1f(U.uSat, S.sat); gl.uniform1f(U.uHue, S.hue);
        for (const sl of slots) {
          if (!sl.n) continue;
          if (sl.died >= 0 && S.t - sl.died > 3.2) { sl.n = 0; continue; }
          gl.uniform1f(U.uGrow, S.t - sl.born); gl.uniform1f(U.uDie, sl.died >= 0 ? S.t - sl.died : -1);
          gl.uniform1f(U.uDens, 1 / Math.sqrt(S.frac)); gl.uniform1f(U.uStyle, ESTILO[sl.cfg.pincel] || 0);
          gl.bindVertexArray(sl.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.max(1, Math.floor(sl.n * S.frac)));
        }
        dn = 0; dibujarEntes(inp); dibujarClima(inp);
        if (dn) {
          gl.bindBuffer(gl.ARRAY_BUFFER, dyn.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, df, 0, dn * NF);
          gl.uniform1f(U.uGrow, 99); gl.uniform1f(U.uDie, -1); gl.uniform1f(U.uDens, 1); gl.uniform1f(U.uStyle, nu && nu.cfg.pincel === 'wash' ? 3 : 0);
          gl.bindVertexArray(dyn.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, dn);
        }
        gl.bindVertexArray(null);
      }
      function mirar2(dx, dy) { S.yawU = clamp(S.yawU - dx, -.75, .75); S.pitU = clamp(S.pitU + dy, -.25, .3); }
      function destruir() {
        try { for (const s of slots) { gl.deleteBuffer(s.buf); gl.deleteVertexArray(s.vao); } gl.deleteBuffer(dyn.buf); gl.deleteBuffer(quad); gl.deleteProgram(prog); const lc = gl.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); } catch {}
        cpu = null;
      }
      return {
        paso, dibujar, pedir, mirar: mirar2, destruir, gl,
        get cfg() { return S.nuevo ? S.nuevo.cfg : S.obra ? S.obra.cfg : null; },
        get armando() { return !!S.obra; },
        get trazos() { return S.nuevo ? S.nuevo.n : 0; },
        get frac() { return S.frac; },
      };
    }

    // ---------------------------------------------------------------- lo que escucha: los pasos de la grilla y el analizador
    const PREF_K = 'greenpad.painted.v1';
    const pref = Object.assign({ abierta: false, min: false, pos: null, lugar: 'auto', luz: 'auto', pincel: 'auto', clima: 'auto', cada: 8, info: true, visto: false }, (() => { try { return JSON.parse(localStorage.getItem(PREF_K)) || {}; } catch { return {}; } })());
    const guardar = () => { try { localStorage.setItem(PREF_K, JSON.stringify(pref)); } catch {} };
    const oido = { kick: 0, snare: 0, hat: 0, perc: 0, bass: 0, mid: 0, high: 0, level: 0, mel: 0, nota: 0, pasos: 0, tPaso: 0, bpm: 100, tocando: false, ev: { k: 0, s: 0, h: 0 }, barras: 0, notas: null, mic: null, micAn: null, flux: [0, 0, 0], prev: null };
    const LET = 'ABCDEFGH';
    const leerNotas = () => { try { oido.notas = gp.notas(); } catch { oido.notas = null; } };
    gp.cuando('play', () => { oido.tocando = true; leerNotas(); });
    gp.cuando('stop', () => { oido.tocando = false; });
    gp.cuando('toque', () => { oido.notas = null; });
    gp.cuando('cambio', () => { oido.notas = null; });
    gp.cuando('paso', (e) => {
      if (!V) return;
      oido.tocando = true; oido.pasos++; oido.tPaso = performance.now();
      const st = gp.estado(); if (st) oido.bpm = st.bpm || oido.bpm;
      if (!oido.notas || e.paso === 0) leerNotas();
      const n = oido.notas && oido.notas[LET.indexOf(e.track)]; if (!n) return;
      const v = (t) => n[t] && n[t][e.paso] ? n[t][e.paso] : 0;
      if (v(0)) { oido.kick = 1; oido.ev.k = 1; }
      if (v(1)) { oido.snare = 1; oido.ev.s = 1; }
      if (v(2)) { oido.hat = 1; oido.ev.h = 1; }
      if (v(3)) oido.perc = 1;
      for (const t of [7, 6, 5, 4]) if (v(t)) { oido.nota = v(t); oido.mel = 1; break; }
      if (e.paso === 0) { oido.barras++; if (pref.cada && oido.barras >= pref.cada) { oido.barras = 0; nuevoMundo(); } }
    });
    let an = null, fb = null;
    function escuchar(dt) {
      const k = Math.exp(-dt * 7);
      oido.kick *= k; oido.snare *= Math.exp(-dt * 6); oido.hat *= Math.exp(-dt * 11); oido.perc *= Math.exp(-dt * 8); oido.mel *= Math.exp(-dt * 2);
      if (oido.tocando && performance.now() - oido.tPaso > 1500) oido.tocando = false;
      let a = null;
      if (oido.micAn) a = oido.micAn; else if (oido.tocando) { if (!an) an = gp.analizador(); a = an; }
      let lo = 0, mi = 0, hi = 0, lv = 0;
      if (a) {
        if (!fb || fb.length !== a.frequencyBinCount) fb = new Uint8Array(a.frequencyBinCount);
        a.getByteFrequencyData(fb);
        const hz = (a.context.sampleRate / 2) / fb.length, band = (f0, f1) => { let s = 0, n = 0; for (let i = Math.max(1, Math.floor(f0 / hz)); i <= Math.min(fb.length - 1, Math.ceil(f1 / hz)); i++) { s += fb[i]; n++; } return n ? s / n / 255 : 0; };
        lo = band(40, 160); mi = band(300, 2000); hi = band(5000, 11000); lv = (lo + mi + hi) / 3;
        // con el micrófono no hay grilla: los golpes salen de los saltos de energía
        if (oido.micAn) {
          const p = oido.prev || [lo, mi, hi]; oido.prev = [lo, mi, hi];
          if (lo - p[0] > .09 && lo > .35) { oido.kick = 1; oido.ev.k = 1; }
          if (mi - p[1] > .07 && mi > .28) { oido.snare = 1; oido.ev.s = 1; }
          if (hi - p[2] > .05 && hi > .12) { oido.hat = 1; oido.ev.h = 1; }
        }
      }
      const ap = (o, v, up, dn) => o + (v - o) * Math.min(1, dt * (v > o ? up : dn));
      oido.bass = ap(oido.bass, lo, 12, 3); oido.mid = ap(oido.mid, mi, 8, 2); oido.high = ap(oido.high, hi, 14, 4); oido.level = ap(oido.level, lv, 10, 2);
    }
    function entrada(dt) {
      escuchar(dt);
      const t = oido, vivo = t.tocando || !!t.micAn;
      const beats = t.tocando ? t.pasos / 4 + clamp((performance.now() - t.tPaso) / 1000 / (15 / t.bpm), 0, 1) / 4 : performance.now() / 1000 * .8;
      const ev = t.ev; t.ev = { k: 0, s: 0, h: 0 };
      return {
        kick: t.kick, snare: t.snare, hat: t.hat, bass: t.bass, mid: t.mid, level: t.level, tocando: vivo, beats, bpm: t.bpm, ev,
        wind: .12 + t.bass * .9 + t.level * .3, vel: t.tocando ? t.bpm / 60 * PASO_Z : .5,
        hue: t.nota ? (t.nota - 4.5) / 3.5 * .16 * Math.min(1, t.mel + .3) : 0, sat: 1 + t.level * .3 + t.snare * .12, auto: true, mirando: !!(V && V.mirando),
      };
    }

    // ---------------------------------------------------------------- la ventana
    const ui = gp.zona('pantalla');
    const RUIDO = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .45 0 0 0 0 .4 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
    gp.estilo(`
.pw{position:fixed;z-index:30;display:flex;flex-direction:column;background:#17120f;border-radius:14px;overflow:hidden;box-shadow:0 14px 44px rgba(0,0,0,.55),0 0 0 1px rgba(255,236,200,.12);color:#f5ecdb;font:600 12px/1.2 system-ui,-apple-system,sans-serif;user-select:none;-webkit-user-select:none}
.pw.pw-m{border-radius:14px 14px 0 0}.pw.pw-m.pw-arriba{border-radius:0 0 14px 14px}.pw.pw-l{border-radius:0}
.pw-bar{height:38px;flex:none;display:flex;align-items:center;gap:1px;padding:0 3px 0 8px;background:linear-gradient(#2c231c,#1a1512);cursor:grab;touch-action:none;border-bottom:1px solid rgba(255,236,200,.1)}
.pw-bar:active{cursor:grabbing}
.pw-g{width:14px;height:18px;flex:none;margin-right:6px;opacity:.5;background:radial-gradient(circle,#f5ecdb 1.2px,transparent 1.6px) 0 0/7px 6px}
.pw-t{flex:1;min-width:0;font:italic 600 15px/1 Georgia,"Times New Roman",serif;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#f8e7c4}
.pw-b{width:33px;height:32px;flex:none;border:0;border-radius:9px;background:transparent;color:inherit;font:500 17px/1 system-ui,sans-serif;display:grid;place-items:center;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent}
.pw-b svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.pw-b:hover{background:rgba(255,236,200,.08)}.pw-b:active{background:rgba(255,236,200,.16)}.pw-b.on{background:#c8463a;color:#fff}
.pw-v{position:relative;flex:1;min-height:0;background:#2b2630;overflow:hidden}
.pw.pw-min .pw-v,.pw.pw-min .pw-rs{display:none}
.pw-v canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.pw-grano{position:absolute;inset:0;pointer-events:none;background:${RUIDO},radial-gradient(ellipse at 50% 45%,transparent 58%,rgba(24,14,8,.42));mix-blend-mode:overlay;opacity:.6}
.pw-inf{position:absolute;left:10px;bottom:8px;right:10px;font:italic 500 12px/1.2 Georgia,serif;color:rgba(255,248,232,.92);text-shadow:0 1px 3px rgba(0,0,0,.7);pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pw-hint{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:9px 14px;border-radius:20px;background:rgba(20,14,10,.62);font:500 12px/1.3 system-ui,sans-serif;text-align:center;pointer-events:none;transition:opacity .8s;white-space:nowrap}
.pw-fl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .45s}
.pw-pane{position:absolute;inset:0;background:rgba(18,13,10,.9);overflow:auto;padding:10px 12px 14px;-webkit-overflow-scrolling:touch;touch-action:pan-y}
.pw-pane[hidden]{display:none}
.pw-row{margin:0 0 10px}.pw-row b{display:block;font:700 10px/1 system-ui,sans-serif;letter-spacing:.14em;color:#d9b77a;margin:0 0 6px}
.pw-chips{display:flex;flex-wrap:wrap;gap:5px}
.pw-c{border:1px solid rgba(255,236,200,.22);background:transparent;color:#f5ecdb;border-radius:14px;padding:5px 10px;font:600 12px/1 system-ui,sans-serif;cursor:pointer}
.pw-c.on{background:#f5ecdb;color:#1a1512;border-color:#f5ecdb}
.pw-hd{display:flex;align-items:center;gap:8px;margin:0 0 10px}.pw-hd b{flex:1;font:700 11px/1 system-ui,sans-serif;letter-spacing:.14em;color:#d9b77a}
.pw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:7px}
.pw-grid img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;display:block;cursor:pointer;box-shadow:0 0 0 1px rgba(255,236,200,.15)}
.pw-vacio{opacity:.8;font:italic 500 13px/1.4 Georgia,serif;text-align:center;padding:24px 8px}
.pw-ver{position:absolute;inset:0;background:#0f0c0a;display:flex;flex-direction:column}
.pw-ver img{flex:1;min-height:0;width:100%;object-fit:contain}
.pw-ver div{display:flex;gap:6px;justify-content:center;padding:8px}
.pw-rs{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,rgba(255,236,200,.35) 50%,rgba(255,236,200,.35) 58%,transparent 58%,transparent 70%,rgba(255,236,200,.35) 70%,rgba(255,236,200,.35) 78%,transparent 78%)}
.pw.pw-m .pw-rs,.pw.pw-l .pw-rs{display:none}
`);
    const ICO = {
      nuevo: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>',
      foto: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',
      album: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/></svg>',
      mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
      op: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
      min: '<svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg>',
      max: '<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>',
      x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    };
    let V = null;
    const esMovil = () => (window.matchMedia && matchMedia('(pointer:coarse)').matches) || innerWidth < 700;
    function colocar() {
      if (!V) return;
      const el = V.el, vw = innerWidth, vh = (window.visualViewport && visualViewport.height) || innerHeight, mov = esMovil(), acost = mov && vw > vh && vh < 560, BAR = 38;
      el.classList.toggle('pw-m', mov && !acost); el.classList.toggle('pw-l', acost); el.classList.toggle('pw-min', !!pref.min);
      const p = pref.pos || {};
      let w, h, x, y;
      if (mov && !acost) { w = vw; h = pref.min ? BAR : Math.round(vh / 2); x = 0; y = Math.round((p.my == null ? 1 : p.my) * (vh - h)); }
      else if (acost) { w = Math.round(vw / 2); h = pref.min ? BAR : vh; x = Math.round((p.lx == null ? 1 : p.lx) * (vw - w)); y = pref.min ? vh - BAR : 0; }
      else { w = clamp(p.w || 470, 260, vw - 16); h = pref.min ? BAR : clamp(p.h || 340, 190, vh - 16); x = clamp(p.x == null ? vw - w - 16 : p.x, 0, vw - w); y = clamp(p.y == null ? vh - h - 16 : p.y, 0, vh - h); }
      el.classList.toggle('pw-arriba', mov && !acost && y < 4);
      Object.assign(el.style, { width: w + 'px', height: h + 'px', left: x + 'px', top: y + 'px' });
      V.modo = acost ? 'l' : mov ? 'm' : 'd';
    }
    function abrirVentana() {
      if (V) return;
      const el = document.createElement('div');
      el.className = 'pw notranslate'; el.setAttribute('translate', 'no');
      el.innerHTML = `<div class="pw-bar"><i class="pw-g"></i><b class="pw-t">Painted Worlds</b>`
        + `<button class="pw-b" data-a="nuevo" title="New world">${ICO.nuevo}</button><button class="pw-b" data-a="foto" title="Keep this view">${ICO.foto}</button>`
        + `<button class="pw-b" data-a="album" title="My paintings">${ICO.album}</button><button class="pw-b" data-a="mic" title="Listen to the mic">${ICO.mic}</button>`
        + `<button class="pw-b" data-a="op" title="Options">${ICO.op}</button><button class="pw-b" data-a="min" title="Minimize">${ICO.min}</button><button class="pw-b" data-a="x" title="Close">${ICO.x}</button></div>`
        + `<div class="pw-v"><canvas></canvas><div class="pw-grano"></div><div class="pw-inf"></div><div class="pw-hint">drag to look around · double tap: new world</div><div class="pw-fl"></div><div class="pw-pane pw-op" hidden></div><div class="pw-pane pw-al" hidden></div></div><i class="pw-rs"></i>`;
      ui.appendChild(el);
      const cv = el.querySelector('canvas');
      let m = null;
      try { m = motor(cv); } catch (e) { console.warn('Painted Worlds:', e); }
      V = { el, cv, m, inf: el.querySelector('.pw-inf'), raf: 0, ult: performance.now(), mirando: false, modo: 'd' };
      if (!m) { el.querySelector('.pw-v').insertAdjacentHTML('beforeend', '<div class="pw-vacio" style="position:absolute;inset:0;display:grid;place-items:center">Este navegador no puede pintar en 3D (hace falta WebGL2).</div>'); }
      colocar();
      pref.abierta = true; guardar();
      if (m) nuevoMundo(true);
      const hint = el.querySelector('.pw-hint');
      if (pref.visto) hint.remove(); else setTimeout(() => { hint.style.opacity = '0'; setTimeout(() => hint.remove(), 900); pref.visto = true; guardar(); }, 4200);
      // botones
      el.querySelector('.pw-bar').addEventListener('click', (ev) => {
        const b = ev.target.closest('[data-a]'); if (!b) return;
        const a = b.dataset.a;
        if (a === 'nuevo') nuevoMundo();
        else if (a === 'foto') foto();
        else if (a === 'album') panel('al');
        else if (a === 'op') panel('op');
        else if (a === 'mic') microfono();
        else if (a === 'min') { pref.min = !pref.min; guardar(); b.innerHTML = pref.min ? ICO.max : ICO.min; colocar(); }
        else if (a === 'x') cerrarVentana();
      });
      if (pref.min) el.querySelector('[data-a="min"]').innerHTML = ICO.max;
      arrastrar(el); mirarCon(cv); agrandar(el.querySelector('.pw-rs'));
      V.onR = () => colocar(); addEventListener('resize', V.onR); if (window.visualViewport) visualViewport.addEventListener('resize', V.onR);
      V.raf = requestAnimationFrame(cuadro);
    }
    function cerrarVentana() {
      if (!V) return;
      cancelAnimationFrame(V.raf); removeEventListener('resize', V.onR); if (window.visualViewport) visualViewport.removeEventListener('resize', V.onR);
      if (oido.micAn) microfono();
      if (V.m) V.m.destruir();
      V.el.remove(); V = null; pref.abierta = false; guardar();
    }
    function nuevoMundo(primero) {
      if (!V || !V.m) return;
      oido.barras = 0; V.tMundo = performance.now();
      const prev = V.m.cfg, sem = (Math.random() * 4294967295) >>> 0;
      V.m.pedir(elegirCfg(sem, prev, pref));
      if (!primero) V.el.querySelector('[data-a="nuevo"]').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 600 });
    }
    function cuadro(now) {
      if (!V) return;
      V.raf = requestAnimationFrame(cuadro);
      const dt = Math.min(.1, (now - V.ult) / 1000); V.ult = now;
      if (!V.m || pref.min || document.hidden) return;
      // sin música, un mundo nuevo cada 20 segundos (salvo HOLD)
      if (!oido.tocando && !oido.micAn && pref.cada && now - (V.tMundo || now) > 20000 && !V.m.armando) nuevoMundo();
      if (oido.micAn && pref.cada && now - (V.tMundo || now) > 24000 && !V.m.armando) nuevoMundo();
      const inp = entrada(dt);
      V.m.paso(dt, inp);
      const dpr = Math.min(window.devicePixelRatio || 1, V.modo === 'd' ? 1.5 : 1.75), w = Math.max(2, Math.round(V.cv.clientWidth * dpr)), h = Math.max(2, Math.round(V.cv.clientHeight * dpr));
      V.m.dibujar(w, h, inp);
      if (V.pideFoto) { const f = V.pideFoto; V.pideFoto = null; f(); }
      const c = V.m.cfg, txt = pref.info && c ? `${c.lugar} · ${c.luz} · ${c.pincel} · ${c.clima}` : '';
      if (V.inf.textContent !== txt) V.inf.textContent = txt;
    }
    function arrastrar(el) {
      const bar = el.querySelector('.pw-bar');
      let d = null;
      bar.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; const rc = el.getBoundingClientRect(); d = { id: e.pointerId, dx: e.clientX - rc.left, dy: e.clientY - rc.top, w: rc.width, h: rc.height }; bar.setPointerCapture(e.pointerId); });
      bar.addEventListener('pointermove', (e) => {
        if (!d || e.pointerId !== d.id) return;
        const vw = innerWidth, vh = (window.visualViewport && visualViewport.height) || innerHeight, p = pref.pos = pref.pos || {};
        if (V.modo === 'm') { const y = clamp(e.clientY - d.dy, 0, vh - d.h); p.my = vh - d.h > 0 ? y / (vh - d.h) : 1; }
        else if (V.modo === 'l') { const x = clamp(e.clientX - d.dx, 0, vw - d.w); p.lx = vw - d.w > 0 ? x / (vw - d.w) : 1; }
        else { p.x = clamp(e.clientX - d.dx, 0, vw - d.w); p.y = clamp(e.clientY - d.dy, 0, vh - d.h); }
        colocar();
      });
      const fin = () => { if (d) { d = null; guardar(); } };
      bar.addEventListener('pointerup', fin); bar.addEventListener('pointercancel', fin);
      bar.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) { pref.min = !pref.min; guardar(); el.querySelector('[data-a="min"]').innerHTML = pref.min ? ICO.max : ICO.min; colocar(); } });
    }
    function agrandar(h) {
      let d = null;
      h.addEventListener('pointerdown', (e) => { const rc = V.el.getBoundingClientRect(); d = { x: e.clientX, y: e.clientY, w: rc.width, h: rc.height, id: e.pointerId }; h.setPointerCapture(e.pointerId); e.stopPropagation(); });
      h.addEventListener('pointermove', (e) => { if (!d || e.pointerId !== d.id) return; const p = pref.pos = pref.pos || {}, rc = V.el.getBoundingClientRect(); p.x = rc.left; p.y = rc.top; p.w = clamp(d.w + e.clientX - d.x, 260, innerWidth - rc.left); p.h = clamp(d.h + e.clientY - d.y, 190, innerHeight - rc.top); colocar(); });
      const fin = () => { if (d) { d = null; guardar(); } };
      h.addEventListener('pointerup', fin); h.addEventListener('pointercancel', fin);
    }
    function mirarCon(cv) {
      let d = null, ultTap = 0;
      cv.addEventListener('pointerdown', (e) => { d = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; cv.setPointerCapture(e.pointerId); V.mirando = true; });
      cv.addEventListener('pointermove', (e) => { if (!d || e.pointerId !== d.id || !V.m) return; const k = 2.4 / Math.max(200, cv.clientWidth); V.m.mirar((e.clientX - d.x) * k, (e.clientY - d.y) * k * .8); d.x = e.clientX; d.y = e.clientY; });
      const fin = (e) => {
        if (!d) return;
        const corto = performance.now() - d.t < 280 && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 10;
        d = null; V.mirando = false;
        if (corto) { const t = performance.now(); if (t - ultTap < 330) { ultTap = 0; nuevoMundo(); } else ultTap = t; }
      };
      cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
    }

    // opciones: qué lugar, luz, pincel y clima (AUTO los elige solos), cada cuánto cambia y el texto de abajo
    const FILAS = [['lugar', 'PLACE', ['auto', ...LUGARES]], ['luz', 'LIGHT', ['auto', ...LUCES]], ['pincel', 'BRUSH', ['auto', ...PINCELES]], ['clima', 'WEATHER', ['auto', ...CLIMAS]], ['cada', 'NEW WORLD EVERY', [4, 8, 16, 0]], ['info', 'NAMES', [true, false]]];
    const etq = (k, v) => k === 'cada' ? (v ? v + ' bars' : 'hold') : k === 'info' ? (v ? 'on' : 'off') : v;
    function panel(cual) {
      if (!V) return;
      const op = V.el.querySelector('.pw-op'), al = V.el.querySelector('.pw-al'), abrirOp = cual === 'op' && op.hidden, abrirAl = cual === 'al' && al.hidden;
      op.hidden = !abrirOp; al.hidden = !abrirAl;
      V.el.querySelector('[data-a="op"]').classList.toggle('on', abrirOp); V.el.querySelector('[data-a="album"]').classList.toggle('on', abrirAl);
      if (abrirOp) armarOpciones(op);
      if (abrirAl) armarAlbum(al);
    }
    function armarOpciones(op) {
      op.innerHTML = FILAS.map(([k, t, l]) => `<div class="pw-row"><b>${t}</b><div class="pw-chips">${l.map(v => `<button class="pw-c${pref[k] === v ? ' on' : ''}" data-k="${k}" data-v="${v}">${etq(k, v)}</button>`).join('')}</div></div>`).join('');
      op.onclick = (e) => {
        const b = e.target.closest('.pw-c'); if (!b) return;
        const k = b.dataset.k, raw = b.dataset.v, v = k === 'cada' ? +raw : k === 'info' ? raw === 'true' : raw;
        pref[k] = v; guardar(); armarOpciones(op);
        if (k === 'lugar' || k === 'luz' || k === 'pincel' || k === 'clima') nuevoMundo();
        if (k === 'cada') oido.barras = 0;
      };
    }

    // álbum: las vistas guardadas quedan en el equipo (IndexedDB), para verlas y bajarlas
    let dbP = null;
    const db = () => dbP || (dbP = new Promise((ok, mal) => { const q = indexedDB.open('pampad-painted', 1); q.onupgradeneeded = () => q.result.createObjectStore('cuadros', { keyPath: 'id', autoIncrement: true }); q.onsuccess = () => ok(q.result); q.onerror = () => mal(q.error); }));
    const tx = (modo, f) => db().then(d => new Promise((ok, mal) => { const t = d.transaction('cuadros', modo), s = t.objectStore('cuadros'), q = f(s); t.oncomplete = () => ok(q && q.result); t.onerror = () => mal(t.error); }));
    function foto() {
      if (!V || !V.m) return;
      V.pideFoto = () => {
        // una toma más grande que la ventana, para que quede linda como imagen
        const cv = V.cv, w0 = cv.width, h0 = cv.height, k = clamp(1600 / Math.max(w0, h0), 1, 3), w = Math.round(w0 * k), h = Math.round(h0 * k);
        const inp = entrada(0);
        V.m.dibujar(w, h, inp);
        let url = '';
        try { url = cv.toDataURL('image/jpeg', .9); } catch {}
        V.m.dibujar(w0, h0, inp);
        if (!url || url.length < 100) { gp.aviso('Could not keep this view', 1600); return; }
        const fl = V.el.querySelector('.pw-fl'); fl.style.transition = 'none'; fl.style.opacity = '.85'; requestAnimationFrame(() => { fl.style.transition = 'opacity .5s'; fl.style.opacity = '0'; });
        const bin = atob(url.split(',')[1]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const c = V.m.cfg || {}, blob = new Blob([u8], { type: 'image/jpeg' });
        tx('readwrite', s => s.add({ t: Date.now(), nombre: [c.lugar, c.luz, c.pincel, c.clima].filter(Boolean).join(' · '), blob }))
          .then(() => { gp.aviso('☆ Kept', 1200); const al = V && V.el.querySelector('.pw-al'); if (al && !al.hidden) armarAlbum(al); })
          .catch(() => gp.aviso('Could not keep this view', 1600));
      };
    }
    let urls = [];
    function armarAlbum(al) {
      urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
      tx('readonly', s => s.getAll()).then((lista) => {
        lista = (lista || []).sort((a, b) => b.t - a.t);
        al.innerHTML = `<div class="pw-hd"><b>MY PAINTINGS</b><button class="pw-c" data-x="1">‹ back</button></div>` + (lista.length ? `<div class="pw-grid">${lista.map(c => { const u = URL.createObjectURL(c.blob); urls.push(u); return `<img src="${u}" data-id="${c.id}" alt="${c.nombre || ''}">`; }).join('')}</div>` : `<div class="pw-vacio">No paintings yet.<br>☆ keeps what you see.</div>`);
        al.onclick = (e) => {
          if (e.target.closest('[data-x]')) { panel('al'); return; }
          const im = e.target.closest('img[data-id]'); if (!im) return;
          const id = +im.dataset.id, c = lista.find(x => x.id === id); if (!c) return;
          const ver = document.createElement('div'); ver.className = 'pw-ver';
          ver.innerHTML = `<img src="${im.src}"><div><button class="pw-c" data-a="bajar">⤓ save</button><button class="pw-c" data-a="borrar">delete</button><button class="pw-c" data-a="cerrar">close</button></div>`;
          al.appendChild(ver);
          ver.onclick = (ev) => {
            ev.stopPropagation();
            const b = ev.target.closest('[data-a]'); if (!b) return;
            if (b.dataset.a === 'cerrar') ver.remove();
            else if (b.dataset.a === 'bajar') { const a = document.createElement('a'); a.href = im.src; a.download = 'painted-world-' + new Date(c.t).toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.jpg'; document.body.appendChild(a); a.click(); a.remove(); }
            else if (b.dataset.a === 'borrar') {
              if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'delete?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = 'delete'; } }, 2500); return; }
              tx('readwrite', s => s.delete(id)).then(() => armarAlbum(al));
            }
          };
        };
      }).catch(() => { al.innerHTML = '<div class="pw-vacio">El álbum no está disponible en este navegador.</div>'; });
    }

    // micrófono: sin música, el mundo escucha lo que suena alrededor
    function microfono() {
      const b = V && V.el.querySelector('[data-a="mic"]');
      if (oido.micAn) {
        try { oido.mic.disconnect(oido.micAn); oido.micAn.disconnect(); oido.micZ.disconnect(); } catch {}
        oido.mic = oido.micAn = oido.micZ = null; oido.prev = null; gp.soltarMicrofono(0);
        if (b) b.classList.remove('on'); return;
      }
      gp.microfono().then((nodo) => {
        if (!V) { gp.soltarMicrofono(0); return; }
        const c = nodo.context, a = c.createAnalyser(), z = c.createGain(); a.fftSize = 1024; a.smoothingTimeConstant = .4; z.gain.value = 0;
        nodo.connect(a); a.connect(z); z.connect(c.destination);
        oido.mic = nodo; oido.micAn = a; oido.micZ = z;
        if (b) b.classList.add('on'); gp.aviso('🎙 Listening', 1200);
      }).catch(() => gp.aviso('No mic', 1400));
    }

    gp.herramienta({
      id: 'painted',
      nombre: 'Painted Worlds',
      detalle: 'Una ventana con un mundo pintado que se recorre al ritmo del tema',
      abrir() { if (V) { if (pref.min) { pref.min = false; guardar(); V.el.querySelector('[data-a="min"]').innerHTML = ICO.min; colocar(); } else cerrarVentana(); } else abrirVentana(); },
    });
    if (pref.abierta) setTimeout(() => { if (!V) abrirVentana(); }, 600);

    // ---------------------------------------------------------------- el visual para el video vertical
    let VM = null, VC = null, VMAL = false;
    gp.visual({
      id: 'painted',
      nombre: 'Painted Worlds',
      detalle: 'Un paseo por un mundo pintado a pinceladas: cada 8 compases cambia el lugar, la luz, el pincel o el clima. La gente camina y baila, los pájaros se espantan con la caja y todo late con el bombo.',
      dibujar(g, v) {
        const W = 720, H = 1280, m = v.memoria;
        if (!VM && !VMAL) { try { VC = document.createElement('canvas'); VC.width = W; VC.height = H; VM = motor(VC); if (!VM) VMAL = true; } catch (e) { VMAL = true; console.warn('Painted Worlds:', e); } }
        if (!VM) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3b3478'); gr.addColorStop(1, '#ff8a4a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); return; }
        let dt = m.tAnt == null || v.ahora < m.tAnt ? 1 / 30 : Math.min(.1, v.ahora - m.tAnt); m.tAnt = v.ahora;
        const idx = Math.floor((v.pulsos || 0) / 32);
        if (m.idx !== idx) { m.idx = idx; VM.pedir(elegirCfg((hash(v.titulo || 'pampad') + idx * 7919) >>> 0, VM.cfg, pref)); }
        const nv = v.niveles || [], sn = v.caja || 0;
        const ev = { k: 0, s: 0, h: 0 }; if (sn > .55 && (m.sn || 0) < .4) ev.s = 1; if ((v.bombo || 0) > .6 && (m.bo || 0) < .4) ev.k = 1; m.sn = sn; m.bo = v.bombo || 0;
        const inp = { kick: v.bombo || 0, snare: sn, hat: nv[2] || 0, bass: v.graves || 0, mid: v.medios || 0, level: ((v.graves || 0) + (v.medios || 0)) / 2, tocando: true, beats: v.pulsos || 0, bpm: v.bpm || 100, ev, wind: .15 + (v.graves || 0) * .9, z: (v.pulsos || 0) * PASO_Z, hue: ((nv[7] || 0) - (nv[6] || 0)) * .08, sat: 1.05 + (v.medios || 0) * .25, presupuesto: 14 };
        VM.paso(dt, inp); VM.dibujar(W, H, inp);
        g.drawImage(VC, 0, 0, W, H);
        // viñeta y un cartelito con el nombre del tema, como en un museo
        const vg = g.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .5, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,10,4,.45)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
        const t = String(v.titulo || '').slice(0, 40), c = VM.cfg;
        if (t) {
          g.save(); g.font = 'italic 600 34px Georgia,"Times New Roman",serif'; const tw = Math.min(600, g.measureText(t).width);
          const bw = tw + 70, bx = (W - bw) / 2, by = H - 200;
          g.fillStyle = 'rgba(245,236,219,.92)'; g.fillRect(bx, by, bw, 92); g.strokeStyle = 'rgba(120,90,50,.6)'; g.lineWidth = 2; g.strokeRect(bx + 6, by + 6, bw - 12, 80);
          g.fillStyle = '#2a1e14'; g.textAlign = 'center'; g.fillText(t, W / 2, by + 46, 600);
          g.font = '500 18px Georgia,serif'; g.fillStyle = '#6a5640'; g.fillText((c ? c.lugar + ' · ' + c.luz : '') + '  ·  ' + (v.bpm || '') + ' BPM', W / 2, by + 74);
          g.restore();
        }
      },
    });
  },
});
