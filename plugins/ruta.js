// RUTA DE NOCHE: un visual para el video, estilo synthwave, hecho con un shader (WebGL2).
// - Una ruta de neón que corre sobre una grilla hacia el horizonte: una línea de la grilla y una del medio por tiempo.
// - El sol retro late con el bombo y sus franjas se abren con los graves.
// - Las montañas del fondo crecen y bajan con el sonido: cada lado sigue una franja de frecuencias.
// - El cielo tiene una nebulosa que se enciende con los medios y estrellas que titilan con el hi-hat.
// - La grilla destella con la caja y el piso a los costados de la ruta ondula con el bajo.
// - Palmeras a los dos lados de la ruta que pasan al ritmo (con la misma perspectiva que la grilla), así se siente
//   que la cámara va andando. Las hojas se mueven con el tema.
// - Encima, el título en letras cromadas de los 80.
// Toma los dos colores del tema y los mezcla con el rosa y el violeta del synthwave.
GREENPAD.plugin({
  id: 'ruta',
  nombre: 'Ruta de noche',
  autor: 'PAMPAD',
  version: '2.1',
  tipo: 'visual',
  descripcion: 'Synthwave: una ruta de neón sobre una grilla, un sol retro que late con el bombo, montañas que crecen con el sonido, cielo con nebulosa y estrellas, palmeras y el título en letras cromadas.',
  setup(gp) {
    const W = 720, H = 1280, GW = 432, GH = 768, TAU = Math.PI * 2, GRUESA = '"Arial Black","Helvetica Neue",Impact,system-ui,sans-serif';

    const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
    const FS = `#version 300 es
precision highp float;
uniform vec2 R; uniform float T, P, BO, CA, GR, ME, AG; uniform float B[16]; uniform vec3 C1, C2;
out vec4 o;
float h1(float x){ return fract(sin(x * 127.1) * 43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a * n2(p); p *= 2.03; a *= .5; } return s; }
float band(float x){ float f = clamp(x, 0., 1.) * 15.; int i = int(floor(f)); return mix(B[i], B[min(i + 1, 15)], fract(f)); }
void main(){
  vec2 uv = gl_FragCoord.xy / R;
  uv.y += BO * .006;                                   // el bombo sacude la cámara
  float asp = R.x / R.y, x = (uv.x - .5) * asp, hz = .42;
  vec3 rosa = mix(vec3(1., .22, .6), C2, .3), cian = mix(vec3(.2, .85, 1.), C1, .35), sol1 = vec3(1., .86, .3);
  vec3 col;
  if (uv.y > hz) {
    float y = uv.y - hz;
    // cielo
    vec3 hor = mix(vec3(1., .3, .5), rosa, .5), mid = vec3(.3, .04, .38), top = vec3(.02, .01, .07);
    col = mix(hor, mid, smoothstep(0., .16, y)); col = mix(col, top, smoothstep(.14, .55, y));
    // nebulosa que se enciende con los medios
    float neb = fbm(vec2(x * 2.2 + P * .015, y * 2.6 - P * .01) + fbm(vec2(x, y) * 3. + T * .05));
    col += mix(vec3(.5, .05, .7), cian, .4) * pow(neb, 3.2) * (.45 + ME * 1.6) * smoothstep(.06, .45, y);
    // estrellas
    vec2 sp = vec2(x, y) * 110., si = floor(sp); float sh = h2(si);
    vec2 so = fract(sp) - .5 - (vec2(h2(si + 3.), h2(si + 7.)) - .5) * .6;
    float st = step(.982, sh) * smoothstep(.16, 0., length(so));
    col += vec3(1., .9, 1.) * st * (.35 + (.5 + .5 * sin(T * 4. + sh * 80.)) * (.3 + AG * 1.4)) * smoothstep(.04, .3, y);
    // el sol: late con el bombo, franjas que bajan y se abren con los graves
    vec2 d = vec2(x, y) - vec2(0., .12); float r = .145 * (1. + BO * .07), dist = length(d);
    vec3 sc = mix(mix(rosa, vec3(1., .45, .2), .35) * 1.5, sol1 * 1.2, smoothstep(-r * .7, r, d.y));
    float sy = (d.y + r) / (2. * r), gap = clamp((.62 - sy) / .62, 0., 1.) * (.45 + GR * .55);
    float fr = step(gap, fract(sy * 11. + P * .25));
    float sun = smoothstep(r, r - .0035, dist) * fr;
    col += rosa * exp(-max(dist - r, 0.) * 7.) * (.32 + BO * .55);  // resplandor
    col = mix(col, sc, sun);
    // montañas: dos capas, cada lado sigue una franja de frecuencias; en el centro quedan bajas para ver el sol
    float ax = abs(x) / (asp * .5), e = smoothstep(.12, .6, ax);
    float hf = (.025 + .12 * fbm(vec2(x * 4. + 3., 1.7))) * (.45 + 1.1 * band(ax)) * e;
    if (y < hf) { col = mix(vec3(.12, .03, .2), vec3(.25, .05, .3), y / max(hf, .001)); col += rosa * .08 * step(.85, fract((hf - y) * 140.)); }
    col += rosa * smoothstep(.004, 0., abs(y - hf)) * .7 * e;
    float hn = (.015 + .08 * fbm(vec2(x * 7. + 41., 4.1))) * (.35 + 1.3 * band(1. - ax)) * smoothstep(.25, .85, ax);
    if (y < hn) { col = vec3(.04, .01, .08); col += cian * .35 * step(.88, fract((hn - y) * 190. + x * 30.)) * (y / max(hn, .001)); }
    col += cian * smoothstep(.004, 0., abs(y - hn)) * (.6 + band(1. - ax)) * step(.001, hn);
    col += rosa * .25 * exp(-y * 30.);                 // bruma en el horizonte
  } else {
    // el piso: una grilla que corre hacia la cámara, una línea por tiempo
    float yy = hz - uv.y, z = .35 / yy, wx = x * z * 6.;
    float lado = smoothstep(1., 2.4, abs(wx));
    float wz = z + P - lado * GR * .7 * sin(z * 1.2 - T * 2.5) * sin(wx * .7);   // a los costados ondula con el bajo
    vec2 g = vec2(wx, wz), gw = fwidth(g) * 1.2;
    vec2 gd = abs(fract(g - .5) - .5);
    float lin = 1. - smoothstep(0., 1., min(gd.x / gw.x, gd.y / gw.y));
    float halo = exp(-min(gd.x, gd.y) * 14.) * .25;
    float lejos = exp(-z * .05), ruta = 1. - smoothstep(.74, .8, abs(wx));
    col = mix(vec3(.05, .0, .09), vec3(.02, .0, .04), ruta);
    col += mix(cian, rosa, .25) * (lin * 1.3 + halo) * (1. - ruta) * (.7 + CA * 1.3) * lejos;
    // la ruta: bordes de neón rosa y la línea del medio, una por tiempo
    float eb = abs(abs(wx) - .78), borde = 1. - smoothstep(0., max(fwidth(wx) * 1.5, .02), eb);
    col += rosa * (borde * 1.4 + exp(-eb * 9.) * .25) * (.7 + BO * .6) * lejos;
    float medio = (1. - smoothstep(0., max(fwidth(wx) * 1.2, .025), abs(wx))) * step(.5, fract(wz * .5));
    col += sol1 * medio * 1.2 * lejos;
    // el sol se refleja en la ruta
    col += mix(rosa, sol1, .4) * exp(-abs(x) * 18.) * exp(-yy * 9.) * (.3 + BO * .4) * ruta;
    col = mix(col, mix(vec3(1., .3, .5), rosa, .5) * .55, exp(-yy * 26.));   // el horizonte se funde
  }
  // terminación: líneas de pantalla, viñeta y grano
  col *= .9 + .1 * sin(gl_FragCoord.y * 3.14159);
  vec2 q = uv - .5; col *= 1. - dot(q, q) * .9;
  col += (h2(gl_FragCoord.xy + T * 60.) - .5) * .035;
  col = col / (1. + max(col - .85, 0.) * 1.5);
  o = vec4(clamp(col, 0., 1.), 1.);
}`;

    let GL = null, MAL = false;
    function armar() {
      const cv = document.createElement('canvas'); cv.width = GW; cv.height = GH;
      const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
      if (!gl) throw new Error('sin WebGL2');
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); GL = null; });
      const pr = gl.createProgram();
      for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
        const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(s));
        gl.attachShader(pr, s);
      }
      gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      const u = {}; for (const k of ['R', 'T', 'P', 'BO', 'CA', 'GR', 'ME', 'AG', 'B', 'C1', 'C2']) u[k] = gl.getUniformLocation(pr, k);
      gl.viewport(0, 0, GW, GH);
      return { cv, gl, u };
    }
    // un color de la app (hex, rgb() o nombre) a [r, g, b] de 0 a 1
    const colores = new Map(); let pinta = null;
    function rgb(c) {
      if (colores.has(c)) return colores.get(c);
      if (!pinta) pinta = document.createElement('canvas').getContext('2d');
      pinta.fillStyle = '#ff3c8c'; pinta.fillStyle = String(c || ''); const h = pinta.fillStyle;
      let out = [1, .24, .55];
      if (h[0] === '#') out = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
      else { const m = h.match(/[\d.]+/g); if (m) out = m.slice(0, 3).map(x => +x / 255); }
      colores.set(c, out); return out;
    }
    function dibujarGL(v, m) {
      const { gl, u } = GL;
      const b = v.bandas(16);
      gl.uniform2f(u.R, GW, GH); gl.uniform1f(u.T, v.ahora); gl.uniform1f(u.P, v.pulsos);
      gl.uniform1f(u.BO, v.bombo); gl.uniform1f(u.CA, v.caja); gl.uniform1f(u.GR, m.gr); gl.uniform1f(u.ME, m.me); gl.uniform1f(u.AG, m.ag);
      gl.uniform1fv(u.B, m.b); gl.uniform3fv(u.C1, rgb(v.color)); gl.uniform3fv(u.C2, rgb(v.color2));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // ---------- palmeras que pasan al costado de la ruta ----------
    // Siguen la misma perspectiva que el shader (horizonte, cámara y escala), así se mueven con la grilla:
    // una de cada lado cada cuatro tiempos, alternadas, salen del horizonte y pasan al lado de la cámara.
    const HZ = .42, CZ = .35, XS = 6, ASP = GW / GH;
    const proyectar = (wx, z) => [W * (.5 + wx / (z * XS * ASP)), H * (1 - HZ + CZ / z)];
    const porUnidad = (z) => W / (z * XS * ASP);                              // píxeles por unidad del mundo a esa distancia
    const azar = (k) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    // las hojas como en las ilustraciones synthwave: una media luna que se arquea y cae, borde de arriba liso
    // y el de abajo con unos pocos cortes en V hacia la punta. El contorno lleva una línea de neón
    function hoja(g, tx, ty, ang, L, cae, sx) {
      const ex = tx + Math.cos(ang) * L, ey = ty + Math.sin(ang) * L * .55 + L * cae;
      const cx = (tx + ex) / 2 + Math.cos(ang - Math.PI / 2 * sx) * L * .08, cy = (ty + ey) / 2 - L * .3;
      const P = (t) => [(1 - t) * (1 - t) * tx + 2 * (1 - t) * t * cx + t * t * ex, (1 - t) * (1 - t) * ty + 2 * (1 - t) * t * cy + t * t * ey];
      const N = 40, arr = [], aba = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N, [px, py] = P(t), [qx, qy] = P(Math.min(1, t + .02)), [rx, ry] = P(Math.max(0, t - .02));
        let dx = qx - rx, dy = qy - ry; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
        const nx = dy, ny = -dx;                                              // la normal que apunta hacia arriba del arco
        const w = L * .085 * Math.pow(Math.sin(Math.PI * Math.min(1, t)), .7) * (1 - t * .35);
        const corte = t > .3 ? (.25 + .75 * (((t - .3) / .7 * 5) % 1)) : 1;     // cinco dientes hacia la punta
        arr.push([px + nx * w, py + ny * w]); aba.push([px - nx * w * corte, py - ny * w * corte]);
      }
      g.moveTo(tx, ty); arr.forEach(([x, y]) => g.lineTo(x, y)); for (let i = aba.length - 1; i >= 0; i--) g.lineTo(aba[i][0], aba[i][1]); g.closePath();
    }
    function palmera(g, x, y, alto, lado, mueve, sem, luz) {
      const k = alto, lean = lado * (.12 + azar(sem) * .12), tx = x + lean * k + mueve * k * .02, ty = y - k;
      const cx = x + lean * k * .15, cy = y - k * .55, Q = (t) => [(1 - t) * (1 - t) * x + 2 * (1 - t) * t * cx + t * t * tx, (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * ty];
      g.beginPath();                                                          // tronco: curvo, más ancho abajo
      for (let i = 0; i <= 16; i++) { const t = i / 16, [px, py] = Q(t); g.lineTo(px - k * (.026 - t * .011), py); }
      for (let i = 16; i >= 0; i--) { const t = i / 16, [px, py] = Q(t); g.lineTo(px + k * (.026 - t * .011), py); }
      g.closePath();
      // la copa: siete hojas en abanico, las de los costados más largas y caídas
      const hojas = [[200, .44, .5], [160, .4, .55], [235, .36, .3], [270, .26, .12], [305, .36, .3], [340, .4, .55], [20, .44, .5]];
      for (const [deg, l, cae] of hojas) {
        const a = deg * Math.PI / 180 + mueve * .06 * Math.sin(deg), L = k * l * (.9 + azar(sem + deg) * .2);
        hoja(g, tx, ty, a, L, cae * (1 + mueve * .08), Math.cos(a) >= 0 ? 1 : -1);
      }
      g.fillStyle = '#0b0216'; g.fill();
      g.strokeStyle = luz; g.lineWidth = Math.max(1, k * .004); g.lineJoin = 'round'; g.stroke();
    }
    function palmeras(g, v, m) {
      const P = v.pulsos, desde = Math.floor(P) - 1;
      const lista = [];
      for (let n = desde; n < desde + 40; n++) {
        if (n % 2) continue;                                                 // cada dos tiempos, una; alternan de lado
        const z = n - P + 1.2; if (z < .3 || z > 26) continue;
        const lado = (n / 2) % 2 ? 1 : -1;
        lista.push({ z, lado, sem: n, wx: lado * (1.55 + azar(n) * .5) });
      }
      lista.sort((a, b) => b.z - a.z);                                       // de lejos a cerca
      for (const p of lista) {
        const [x, y] = proyectar(p.wx, p.z), alto = porUnidad(p.z) * (4.2 + azar(p.sem + 9) * 1.4);
        const vis = Math.min(1, (26 - p.z) / 8);
        g.globalAlpha = vis;
        palmera(g, x, y, alto, p.lado, m.pal, p.sem, `rgba(255,79,163,${.35 + v.bombo * .35})`);
      }
      g.globalAlpha = 1;
    }
    // el título en letras cromadas y la línea de abajo en neón
    function titulo(g, v, m) {
      const txt = (v.titulo || 'PAMPAD').toUpperCase(), s = 1 + v.bombo * .025;
      g.save(); g.translate(360, 250); g.scale(s, s); g.transform(1, 0, -.16, 1, 0, 0);
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      let fs = 84; g.font = `900 ${fs}px ${GRUESA}`; const ancho = g.measureText(txt).width; if (ancho > 620) { fs = Math.floor(fs * 620 / ancho); g.font = `900 ${fs}px ${GRUESA}`; }
      const cr = g.createLinearGradient(0, -fs * .8, 0, fs * .1);
      cr.addColorStop(0, '#f4fbff'); cr.addColorStop(.42, '#8fd5ff'); cr.addColorStop(.5, '#1a0f38'); cr.addColorStop(.62, '#6b3d8f'); cr.addColorStop(1, '#ffc6ef');
      g.shadowColor = '#ff3c8c'; g.shadowBlur = 24 + v.bombo * 20; g.lineWidth = 6; g.strokeStyle = '#2a0b3a'; g.strokeText(txt, 0, 0);
      g.shadowBlur = 0; g.fillStyle = cr; g.fillText(txt, 0, 0);
      g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,.75)'; g.strokeText(txt, 0, 0);
      g.font = `italic 700 30px system-ui,sans-serif`; g.fillStyle = '#fff'; g.shadowColor = v.color; g.shadowBlur = 18 + v.caja * 14;
      g.fillText(`TRACK ${v.track}  ·  ${v.bpm} BPM`, 0, 58);
      g.restore();
    }
    // sin WebGL2: una versión simple con lo mismo (cielo, sol, grilla)
    function dibujar2D(g, v) {
      const c = g.createLinearGradient(0, 0, 0, 740); c.addColorStop(0, '#05020f'); c.addColorStop(.7, '#3a0a4a'); c.addColorStop(1, '#ff4d8d');
      g.fillStyle = c; g.fillRect(0, 0, W, 742);
      const r = 170 * (1 + v.bombo * .06), s = g.createLinearGradient(0, 560 - r, 0, 560 + r); s.addColorStop(0, '#ffd94d'); s.addColorStop(1, '#ff3c8c');
      g.fillStyle = s; g.beginPath(); g.arc(360, 560, r, 0, TAU); g.fill();
      g.fillStyle = '#0b0216'; g.fillRect(0, 742, W, H - 742);
      g.strokeStyle = 'rgba(80,220,255,' + (.4 + v.caja * .5) + ')'; g.lineWidth = 2;
      for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(360 + i * 12, 742); g.lineTo(360 + i * 160, H); g.stroke(); }
      for (let k = 0; k < 14; k++) { const z = k + 1 - (v.pulsos % 1), y = 742 + 520 / z; if (y > H) continue; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    }

    gp.visual({
      id: 'ruta',
      nombre: 'Ruta de noche',
      detalle: 'Synthwave: una ruta de neón que corre sobre una grilla al tempo, un sol retro que late con el bombo, montañas que crecen con el sonido, cielo con nebulosa que se enciende con los medios, estrellas con el hi-hat, palmeras y el título en letras cromadas.',
      dibujar(g, v) {
        const m = v.memoria;
        if (!m.b) { m.b = new Float32Array(16); m.gr = 0; m.me = 0; m.ag = 0; m.pal = 0; }
        const b = v.bandas(16);
        for (let i = 0; i < 16; i++) m.b[i] += (b[i] - m.b[i]) * (b[i] > m.b[i] ? .55 : .12);   // suben rápido y bajan despacio
        const ag = Math.max(v.niveles[2], v.niveles[3] * .7);
        m.gr += (v.graves - m.gr) * .3; m.me += (v.medios - m.me) * .15; m.ag += (ag - m.ag) * .4;
        m.pal += (Math.sin(v.pulsos * Math.PI / 2) * (.3 + m.me) - m.pal) * .1;
        if (!MAL && !GL) { try { GL = armar(); } catch (e) { MAL = true; console.warn('Ruta de noche:', e); } }
        if (GL) { dibujarGL(v, m); g.drawImage(GL.cv, 0, 0, W, H); } else dibujar2D(g, v);
        palmeras(g, v, m);
        titulo(g, v, m);
      },
    });
  },
});
