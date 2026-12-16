// LIQUID A: un visual en WebGL para el video. Un parlante acostado con tinta negra y brillante encima.
// - La tinta es un montón de partículas que se empujan cuando están muy juntas, se atraen cuando se separan un poco y
//   se frenan entre vecinas. Por la pendiente del cono vuelve sola al centro.
// - Reacciona a los golpes del tema en el mismo cuadro en que suenan (v.niveles), no al volumen, que llega tarde. Cada
//   instrumento hace lo suyo: BOMBO levanta una corona, CAJA revienta en un punto, HI-HAT suelta gotas, PERCU salpica
//   en dos lados, BAJO manda una ola que se vuelca por un lado y GUITARRA, ACORDES y MELODÍA levantan columnas en el
//   ángulo del paso que suena. La altura de la corona sale del tempo: lo que sube con un golpe ya cayó para el siguiente.
// - Con cada bombo y cada bajo salen chorros que pasan el borde: caen en la caja, rebotan, resbalan, salen de cuadro o
//   vienen hacia la cámara. Lo que queda afuera se achica y vuelve a caer desde arriba. Cuanta más tinta hay afuera,
//   menos sale, así el parlante nunca se vacía.
// - Los graves se miden en la onda del sonido (debajo de ~140 Hz), contra lo más fuerte del tema: mueven el cono, hacen
//   hervir el charco y suben la luz azul. Un grave grabado con el micrófono también cuenta como nota de bajo.
// - Para dibujarla, cada partícula escribe su profundidad en una imagen a media resolución (las de adelante pesan más),
//   se suaviza, y de ahí sale la superficie en 3D, que refleja el cuarto: un panel azul, uno rojo y una tira blanca.
//   Las gotas se estiran según su velocidad. Sobre el charco corren ondas finas que siguen graves, medios y agudos.
// - Dos luces bajas desde esquinas opuestas: azul abajo a la izquierda (sube con el bombo) y roja arriba a la derecha
//   (sube con la caja). Cada partícula tira una sombra larga por luz: una cápsula en pantalla que oscurece lo de abajo.
// - La cámara cambia de plano cada 2 compases (casi siempre un primer plano) y tiembla más cuanto más fuerte suena.
// - Alrededor del parlante, sobre la caja: el espectro en rayitas, los 16 pasos y un círculo que se completa con el
//   tema. Arriba, el título en tipografía suiza. Si el equipo no tiene WebGL, se dibuja una versión simple en 2D.
GREENPAD.plugin({
  id: 'liquida',
  nombre: 'Liquid A',
  autor: 'PAMPAD',
  version: '5.1',
  tipo: 'visual',
  descripcion: 'Tinta negra y brillante sobre un parlante, en 3D. Cada instrumento la mueve a su manera en el momento exacto en que suena: los graves la hacen hervir y derramarse por el borde, la caja la revienta, la melodía levanta columnas. Luz azul y roja desde esquinas opuestas, el espectro alrededor y la cámara cambiando de plano.',
  setup(gp) {
    const TAU = Math.PI * 2, N = 1200, W = 720, H = 1280, FOV = 50 * Math.PI / 180, NB = 64;
    const LB = [-2.4, 0.6, 2.8], LR = [2.6, 0.7, -2.6];                    // luz azul (abajo a la izquierda) y roja (arriba a la derecha)
    const CB = [0.2, 0.42, 1.0], CR = [1.0, 0.14, 0.08];
    const TB = [0.92, 0.5, 0.22], TR = [0.22, 0.55, 0.95];                  // lo que deja pasar la sombra de cada luz
    const SUIZA = '"Helvetica Neue",Helvetica,Arial,sans-serif', MONO = 'ui-monospace,Menlo,Consolas,monospace';
    // el líquido: radio de vecindad, cuánto quiere estar de junto, presión, presión de cerca, espesor, gravedad, distancia al piso
    const KH = 0.075, KH2 = KH * KH, RHO0 = 2.6, KP = 14, KN = 34, VISC = 0.5, GR = 17, RP = 0.03, FL = 8, VEC = 160;
    const GOFF = 3.3, GN = Math.ceil(GOFF * 2 / KH);                        // la grilla para encontrar vecinas

    // ---------- shaders ----------
    const ALTURA = `
precision highp float;
uniform float uE; uniform vec4 uRR, uRA, uRX, uRZ;
float prof(float r) {
  if (r < 0.22) { float q = r / 0.22; return -0.158 + 0.052 * sqrt(max(0.0, 1.0 - q * q)); }   // tapa del centro
  if (r < 0.80) { float q = (r - 0.22) / 0.58; return mix(-0.17, -0.004, pow(q, 0.8)); }      // cono
  if (r < 0.92) { float q = (r - 0.80) / 0.12; return -0.004 + 0.046 * sin(3.14159 * q); }    // borde de goma
  if (r < 1.04) return 0.014 * (1.0 - smoothstep(1.025, 1.04, r));                           // aro de metal
  return 0.0;                                                                                // la caja
}
float mov(vec2 p, float r) {
  float cm = 1.0 - smoothstep(0.80, 0.92, r), cono = 1.0 - smoothstep(0.74, 0.80, r);
  float d = uE * cm;
  for (int i = 0; i < 4; i++) { float x = length(p - vec2(uRX[i], uRZ[i])) - uRR[i]; d += uRA[i] * sin(x * 42.0) * exp(-x * x * 90.0) * cono; }
  return d;
}
float altura(vec2 p) { float r = length(p); return prof(r) + (r < 0.95 ? mov(p, r) : 0.0); }
`;
    const VS_SUP = ALTURA + `
attribute vec2 aXZ; uniform mat4 uVP; varying vec3 vP;
void main() { vec3 P = vec3(aXZ.x, altura(aXZ), aXZ.y); vP = P; gl_Position = uVP * vec4(P, 1.0); }
`;
    const FS_SUP = ALTURA + `
varying vec3 vP;
uniform vec3 uCam, uLB, uLR, uCB, uCR, uLedC; uniform sampler2D uSpec; uniform float uPaso, uProg, uBrillo;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
float tornillo(vec2 p, out float m) {
  float a = atan(p.y, p.x) - 0.3927, k = floor(a / 0.7854 + 0.5), ang = k * 0.7854 + 0.3927;
  vec2 c = 0.985 * vec2(cos(ang), sin(ang)), q = p - c; float d = length(q); m = 0.0;
  if (d > 0.022) return 0.0;
  m = 1.0; vec2 u = vec2(cos(ang + 0.7), sin(ang + 0.7));
  float h = 0.010 * sqrt(1.0 - d * d / 0.000484);
  if (abs(dot(q, u)) < 0.0028 || abs(dot(q, vec2(-u.y, u.x))) < 0.0028) h -= 0.006;     // la cruz
  return h;
}
float detalle(vec2 p, float lejos) {
  float r = length(p), h = altura(p), m;
  if (r > 0.22 && r < 0.80) h += 0.0006 * sin(r * 150.0) + 0.0003 * sin(r * 410.0) + 0.0005 * ruido(p * 70.0);   // cono de papel
  if (r > 0.92 && r < 1.04) h += tornillo(p, m);
  if (r > 1.04) h += (0.0008 * ruido(p * 90.0) + 0.0003 * ruido(p * 150.0)) * lejos;                         // la caja, con textura
  return h;
}
vec3 luz(vec3 P, vec3 Nn, vec3 V, vec3 Lp, vec3 Lc, float alb, float sh, float sk) {
  vec3 L = Lp - P; float d2 = dot(L, L); L *= inversesqrt(d2);
  float at = 1.0 / (1.0 + 0.5 * d2), df = max(dot(Nn, L), 0.0);
  float sp = pow(max(dot(Nn, normalize(L + V)), 0.0), sh) * sk * (sh + 8.0) / 25.0;
  float fr = 0.04 + 0.96 * pow(1.0 - max(dot(Nn, V), 0.0), 5.0);
  return Lc * at * df * (alb + sp * (0.5 + fr));
}
float linea(float d, float w) { return 1.0 - smoothstep(w, w + 0.0022, d); }
void main() {
  vec2 p = vP.xz; float r = length(p);
  vec3 V = uCam - vP; float dist = length(V); V /= dist;
  float lejos = 1.0 - smoothstep(3.5, 6.0, dist), e = 0.0016, h0 = detalle(p, lejos);
  vec3 Nn = normalize(vec3(h0 - detalle(p + vec2(e, 0.0), lejos), e, h0 - detalle(p + vec2(0.0, e), lejos)));
  float alb, sh, sk, moja = 0.0, tm;
  if (r < 0.22) { alb = 0.026; sh = 70.0; sk = 0.7; moja = 0.4; }
  else if (r < 0.80) { alb = 0.028; sh = 16.0; sk = 0.22; moja = 1.0; }
  else if (r < 0.92) { alb = 0.018; sh = 28.0; sk = 0.35; }
  else if (r < 1.04) { tornillo(p, tm); alb = 0.04; sh = 46.0 + tm * 40.0; sk = 1.1; }
  else { alb = 0.008; sh = 18.0; sk = 0.12; }
  vec3 col = vec3(0.0008, 0.0009, 0.0014) * (0.6 + 0.4 * Nn.y);
  col += luz(vP, Nn, V, uLB, uCB, alb, sh, sk) + luz(vP, Nn, V, uLR, uCR, alb, sh, sk);
  if (moja > 0.0) {                                       // capa de líquido: un brillo fino y fuerte encima
    vec3 Nw = normalize(mix(vec3(0.0, 1.0, 0.0), Nn, 0.55));
    col += (luz(vP, Nw, V, uLB, uCB, 0.0, 260.0, 0.6) + luz(vP, Nw, V, uLR, uCR, 0.0, 260.0, 0.6)) * moja;
  }
  // ---- lo dibujado sobre la caja: líneas finas que se mueven con el sonido ----
  if (r > 1.06 && r < 1.47) {
    float a = atan(p.y, p.x);
    // los 16 pasos: rayitas cortas justo afuera del aro; la que suena, encendida
    float sp = 6.28318 / 16.0, ks = floor((a + 1.5708) / sp + 0.5), as = ks * sp - 1.5708;
    float on = abs(mod(ks, 16.0) - uPaso) < 0.5 ? 1.0 : 0.0;
    float dS = abs(sin(a - as)) * r;
    col += mix(vec3(0.02) * (mod(ks, 4.0) < 0.5 ? 2.5 : 1.0), uLedC * 2.4, on) * linea(dS, on > 0.5 ? 0.006 : 0.0025) * step(1.065, r) * step(r, 1.095);
    // el espectro: 96 rayitas; los graves del lado de la luz azul y los agudos del lado de la roja, igual de los dos lados
    float sg = 6.28318 / 96.0, k = floor(a / sg + 0.5), ang = k * sg;
    float u = abs(mod(ang - 2.35619 + 3.14159, 6.28318) - 3.14159) / 3.14159;
    float b = texture2D(uSpec, vec2(0.01 + u * 0.98, 0.5)).r;
    float r0 = 1.125, len = 0.01 + 0.34 * b;
    float tick = linea(abs(sin(a - ang)) * r, 0.0018) * step(r0, r) * (1.0 - smoothstep(r0 + len - 0.003, r0 + len, r));
    vec3 tc = mix(mix(vec3(0.3, 0.52, 1.0), vec3(0.85), smoothstep(0.12, 0.42, u)), vec3(1.0, 0.28, 0.2), smoothstep(0.58, 0.88, u));
    col += tc * tick * (0.1 + 1.9 * b) * uBrillo;
    // un círculo fino que se va completando con el tema (desde arriba, en el sentido del reloj)
    float dc = abs(r - 1.43), pr = fract((a + 1.5708) / 6.28318);
    col += vec3(1.0) * linea(dc, 0.0012) * (pr < uProg ? 0.55 : 0.05);
    col += vec3(1.0) * linea(length(p - 1.43 * vec2(cos(uProg * 6.28318 - 1.5708), sin(uProg * 6.28318 - 1.5708))), 0.008) * 0.9;
  }
  col *= 1.0 - smoothstep(3.6, 6.2, dist);                // a lo lejos se pierde en lo oscuro
  col = vec3(1.0) - exp(-col * 1.7);
  gl_FragColor = vec4(pow(col, vec3(0.4545)), 1.0);
}
`;
    // solo la profundidad del parlante, para que el líquido quede detrás del borde cuando corresponde
    const FS_NADA = `precision mediump float; void main() { gl_FragColor = vec4(0.0); }`;
    // cada partícula escribe su profundidad (media resolución, en media precisión). Pesa más lo que está adelante.
    const VS_MANCHA = `
precision highp float;
attribute vec4 aP; attribute vec3 aV; uniform mat4 uVP; uniform vec3 uCam; uniform float uPS, uMax, uT, uAsp, uFoco;
varying vec2 vDir; varying float vEst, vZ, vR;
void main() {
  vec4 c = uVP * vec4(aP.xyz, 1.0), c2 = uVP * vec4(aP.xyz + aV * 0.022, 1.0);
  vec2 d = c2.xy / c2.w - c.xy / c.w; d.x *= uAsp; float l = length(d);
  vDir = l > 1e-5 ? d / l : vec2(1.0, 0.0);
  vEst = 1.0 + min(l * c.w / (aP.w * uT) * 0.5, 0.9) * mix(1.0, 0.3, smoothstep(0.05, 0.085, aP.w));                        // se estira según la velocidad en pantalla
  vec4 cz = uVP * vec4(aP.xyz + normalize(uCam - aP.xyz) * 0.17, 1.0);        // la tapa solo lo que está claramente adelante (el borde), nunca el cono donde se apoya
  gl_Position = vec4(c.xy, cz.z / cz.w * c.w, c.w);
  gl_PointSize = min(2.0 * aP.w * vEst * uPS / c.w * smoothstep(0.2, 0.5, c.w / uFoco), uMax);   // pegada a la cámara se achica: si no, desde arriba la lluvia tapa todo
  vZ = c.w; vR = aP.w;
}
`;
    const FS_MANCHA = `
precision highp float;
varying vec2 vDir; varying float vEst, vZ, vR; uniform float uFoco;
void main() {
  vec2 q = (gl_PointCoord * 2.0 - 1.0) * vEst; q.y = -q.y;
  vec2 e = vec2(dot(q, vDir) / vEst, dot(q, vec2(-vDir.y, vDir.x)) * sqrt(vEst));
  float d = dot(e, e); if (d > 1.0) discard;
  float k = (1.0 - d) * (1.0 - d), z = vZ - vR * 0.8 * (1.0 - d) - uFoco, w = (1.0 - d) * exp(clamp(-z * 15.0, -6.5, 7.0)) * 0.05;   // 0.05: la suma de cientos de partículas tiene que entrar en 16 bits (tope 65504); si se pasa, la tinta desaparece
  gl_FragColor = vec4(w, w * z, k, 1.0);
}
`;
    const VS_PANT = `attribute vec2 aQ; varying vec2 vU; void main() { vU = aQ * 0.5 + 0.5; gl_Position = vec4(aQ, 0.0, 1.0); }`;
    // suavizar: una pasada de costado y otra de arriba abajo. Así la superficie queda lisa, sin los bultos de cada partícula.
    // Solo mezcla lo que está a una profundidad parecida: una gota delante del charco conserva su borde.
    // La profundidad sale partida en dos (gruesa + lo que sobra): en 16 bits sola no alcanza y los brillos salen granulados.
    const FS_SUAVE = `
precision highp float;
uniform sampler2D uF; uniform vec2 uTx, uDir; uniform float uPaso, uIni; varying vec2 vU;
float sz, sw, sk, z0, hay;
vec2 lee(vec4 t) { return uIni > 0.5 ? vec2(t.r > 1e-6 ? t.g / t.r : 0.0, t.r > 1e-6 ? t.b : 0.0) : vec2(t.r + t.g, t.b); }
void toma(float d, float p) {
  vec2 t = lee(texture2D(uF, vU + uDir * uTx * floor(d * uPaso + 0.5))); sk += t.y * p;
  if (t.y <= 0.0) return;
  float k = 1.0; if (hay > 0.5) { float dz = (t.x - z0) * 14.0; k = exp(-dz * dz); }
  k *= p * min(t.y, 1.0); sz += t.x * k; sw += k;
}
void main() {
  vec2 t = lee(texture2D(uF, vU)); hay = t.y > 0.0 ? 1.0 : 0.0; z0 = t.x;
  float k0 = 0.2 * min(t.y, 1.0); sz = t.x * k0; sw = k0; sk = t.y * 0.2;
  toma(1.0, 0.13); toma(-1.0, 0.13); toma(2.0, 0.11); toma(-2.0, 0.11); toma(3.0, 0.08); toma(-3.0, 0.08); toma(4.2, 0.05); toma(-4.2, 0.05); toma(5.4, 0.03); toma(-5.4, 0.03);
  if (sw <= 0.0) { gl_FragColor = vec4(0.0); return; }
  float z = sz / sw, g = floor(z * 32.0 + 0.5) / 32.0;
  gl_FragColor = vec4(g, z - g, sk, 1.0);
}
`;
    // de la profundidad sale hacia dónde mira la superficie (en el espacio de la cámara). Va aparte, a media resolución, y
    // después se agranda suave: así los bordes entre una gota y otra no salen escalonados.
    const FS_NORMAL = `
precision highp float;
uniform sampler2D uF; uniform vec2 uTx, uS; uniform float uFoco; varying vec2 vU;
vec4 m; float z;
float prof(vec2 u) { vec4 t = texture2D(uF, u); return t.b > 0.0 ? t.r + t.g : z; }
vec3 punto(vec2 u, float q) { return vec3((u * 2.0 - 1.0) * uS, -1.0) * (q + uFoco); }
void main() {
  m = texture2D(uF, vU); if (m.b <= 0.0) { gl_FragColor = vec4(0.0); return; }
  z = m.r + m.g; vec3 P = punto(vU, z); vec2 ex = vec2(uTx.x * 2.0, 0.0), ey = vec2(0.0, uTx.y * 2.0);
  float xa = prof(vU + ex), xb = prof(vU - ex), ya = prof(vU + ey), yb = prof(vU - ey);
  // de cada lado, pesa más el que cambia menos: así no se ensucia donde una gota pasa por delante del charco
  float wa = 1.0 / (abs(xa - z) + 0.004), wb = 1.0 / (abs(xb - z) + 0.004), ha = 1.0 / (abs(ya - z) + 0.004), hb = 1.0 / (abs(yb - z) + 0.004);
  vec3 dx = ((punto(vU + ex, xa) - P) * wa + (P - punto(vU - ex, xb)) * wb) / (wa + wb);
  vec3 dy = ((punto(vU + ey, ya) - P) * ha + (P - punto(vU - ey, yb)) * hb) / (ha + hb);
  vec3 Nn = normalize(cross(dx, dy));
  // el borde se redondea hacia afuera, como una gota apoyada
  vec2 g = vec2(texture2D(uF, vU + ex).b - texture2D(uF, vU - ex).b, texture2D(uF, vU + ey).b - texture2D(uF, vU - ey).b);
  float gl = length(g); if (gl > 1e-4) Nn = normalize(Nn - vec3(g / gl, 0.0) * (1.0 - smoothstep(0.3, 1.2, m.b)) * 0.8);
  gl_FragColor = vec4(Nn.xy, z, min(m.b, 4.0));
}
`;
    // la tinta: con el punto en 3D y hacia dónde mira, lo que refleja
    const FS_LIQ = `
precision highp float;
uniform sampler2D uF; uniform vec2 uTx; uniform vec3 uCam, uSx, uUy, uAd, uDB, uDR, uCB, uCR; uniform float uFoco, uFase, uPuntas; uniform vec3 uOnda;
varying vec2 vU;
// ondas finas sobre el charco: anillos con los graves, puntas con los medios y un temblor fino con los agudos
float ondas(vec2 p) {
  float r = length(p), a = atan(p.y, p.x);
  return uOnda.x * 0.0085 * sin(r * 27.0 - uFase) + uOnda.y * 0.0055 * sin(r * 36.0 + uFase * 0.5) * cos(uPuntas * a) * min(1.0, r * 4.0)
       + uOnda.z * 0.0016 * sin(r * 78.0 - uFase * 2.0);
}
float panel(vec3 R, vec3 D, vec2 m, float s) {                                 // un panel de luz rectangular, lejos, en la dirección D
  float t = dot(R, D); if (t <= 0.02) return 0.0;
  vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), D)), Y = cross(D, X); vec2 q = abs(vec2(dot(R, X), dot(R, Y)) / t);
  return (1.0 - smoothstep(m.x, m.x + s, q.x)) * (1.0 - smoothstep(m.y, m.y + s, q.y));
}
float brillo(vec3 R, vec3 D, float a) {                                        // panel con degradado: fuerte en el medio de abajo, se apaga hacia los bordes
  float t = dot(R, D); if (t <= 0.02) return 0.0;
  vec3 X = normalize(cross(vec3(0.0, 1.0, 0.0), D)), Y = cross(D, X); vec2 q = vec2(dot(R, X), dot(R, Y)) / t;
  float caja = (1.0 - smoothstep(a * 0.72, a, abs(q.x))) * (1.0 - smoothstep(0.50, 0.72, abs(q.y)));
  return caja * mix(1.0, 0.10, smoothstep(-0.6, 0.55, q.y)) + 0.07 * pow(t, 4.0);
}
vec3 cuarto(vec3 R) {
  float alto = clamp(R.y, 0.0, 1.0);
  vec3 c = vec3(0.020, 0.024, 0.036) * (0.25 + alto * alto);                   // el techo, apenas
  c += uCB * brillo(R, uDB, 0.42) + uCR * brillo(R, uDR, 0.42);
  c += vec3(0.80, 0.88, 1.0) * 1.9 * panel(R, normalize(vec3(-0.25, 0.80, -0.55)), vec2(0.8, 0.012), 0.07);   // la tira blanca
  return c * smoothstep(-0.5, 0.1, R.y) + (uCB * pow(max(dot(R, vec3(-0.80, -0.20, 0.56)), 0.0), 3.0) + uCR * pow(max(dot(R, vec3(0.70, -0.20, -0.68)), 0.0), 3.0)) * 0.022;                                     // hacia abajo refleja el parlante, que es oscuro
}
void main() {
  vec4 f = texture2D(uF, vU); float z = f.z + uFoco, cerca = clamp((uFoco * 0.6 - z) / (uFoco * 0.35), 0.0, 1.0);
  float al = mix(smoothstep(0.30, 0.38, f.w), smoothstep(0.05, 0.6, f.w) * 0.85, cerca);
  if (al < 0.004) discard;
  vec2 n = vU * 2.0 - 1.0; vec3 P = uCam + (uSx * n.x + uUy * n.y + uAd) * z, V = normalize(uCam - P);
  vec2 nn = f.xy * 0.36 + 0.16 * (texture2D(uF, vU + vec2(uTx.x, 0.0)).xy + texture2D(uF, vU - vec2(uTx.x, 0.0)).xy + texture2D(uF, vU + vec2(0.0, uTx.y)).xy + texture2D(uF, vU - vec2(0.0, uTx.y)).xy);   // con las de al lado: sin puntitos donde una gota pasa por delante de otra
  vec3 Nn = normalize(normalize(uSx) * nn.x + normalize(uUy) * nn.y - uAd * sqrt(max(0.0, 1.0 - dot(nn, nn))));
  // ondas, solo donde la tinta está apoyada en el cono
  float r = length(P.xz), apoyo = (1.0 - smoothstep(0.02, 0.16, P.y)) * (1.0 - smoothstep(0.66, 0.84, r)); const float E = 0.004;
  if (apoyo > 0.01) {
    float o = ondas(P.xz); vec2 go = vec2(ondas(P.xz + vec2(E, 0.0)) - o, ondas(P.xz + vec2(0.0, E)) - o) / E;
    Nn = normalize(Nn - vec3(go.x, 0.0, go.y) * apoyo);
  }
  float nv = max(dot(Nn, V), 0.0), fr = 0.13 + 0.87 * pow(1.0 - nv, 5.0);
  vec3 col = vec3(0.0006, 0.0007, 0.0012) + cuarto(reflect(-V, Nn)) * fr;
  col += (uCB * (1.0 - vU.x) * (1.0 - vU.y) + uCR * vU.x * vU.y) * cerca * 0.02;   // desenfocadas: toman el color de la luz de su lado
  col = vec3(1.0) - exp(-col * 1.7);
  gl_FragColor = vec4(pow(col, vec3(0.4545)), al);
}
`;
    // sombras: un punto por partícula y por luz. Adentro del punto se dibuja una cápsula que va desde donde cae la sombra de la
    // parte de abajo de la gota hasta donde cae la de arriba (las dos proyectadas desde la luz sobre el piso que tiene abajo).
    const VS_SOMBRA = `
precision highp float;
attribute vec4 aP; attribute float aB;
uniform mat4 uVP; uniform vec3 uL; uniform vec2 uRes; uniform float uPS, uMax;
varying vec2 vA, vB; varying float vRad, vI, vSz;
vec3 piso(vec3 Q, float y) { float t = (uL.y - y) / max(uL.y - Q.y, 0.05); vec3 T = uL + (Q - uL) * t; T.y = y; return T; }
void main() {
  vec3 P = aP.xyz; float rad = aP.w * 0.4, h = max(P.y - aB - rad, 0.0);
  vec3 S0 = piso(P - vec3(0.0, rad * 0.8, 0.0), aB), S1 = piso(P + vec3(0.0, rad * 0.8, 0.0), aB);
  vec3 d = S1 - S0; float l = length(d); if (l > 0.24) S1 = S0 + d / l * 0.24;   // sombras largas, pero con tope
  vec4 a = uVP * vec4(S0, 1.0), b = uVP * vec4(S1, 1.0);
  vec2 sa = a.xy / a.w * 0.5 * uRes, sb = b.xy / b.w * 0.5 * uRes, m = (sa + sb) * 0.5;
  float rpx = rad * uPS / a.w * (1.1 + h * 3.0);                            // más grande y suave cuanto más alto va la gota
  float sz = min(length(sb - sa) + 2.0 * rpx + 4.0, uMax);
  gl_Position = vec4(m / (0.5 * uRes), 0.0, 1.0);
  gl_PointSize = sz;
  vA = sa - m; vB = sb - m; vRad = rpx; vSz = sz; vI = 0.55 / (1.0 + h * 14.0) * mix(1.0, 0.3, smoothstep(0.055, 0.09, aP.w));   // en el charco se suman muchas: cada una pesa menos
}
`;
    const FS_SOMBRA = `
precision highp float;
uniform vec3 uTinte; varying vec2 vA, vB; varying float vRad, vI, vSz;
void main() {
  vec2 p = (gl_PointCoord - 0.5) * vSz; p.y = -p.y;
  vec2 ab = vB - vA; float k = clamp(dot(p - vA, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
  float d = length(p - vA - ab * k), r = vRad * mix(1.0, 0.6, k);
  float a = (1.0 - smoothstep(r * 0.5, r * 1.3, d)) * vI * mix(1.0, 0.45, k);
  if (a < 0.004) discard;
  gl_FragColor = vec4(mix(vec3(1.0), uTinte, a), 1.0);
}
`;
    // la luz en el aire, desde las dos esquinas, y la viñeta, en una sola pasada: color + fondo * alfa
    const FS_PANT = `
precision highp float;
uniform vec3 uGB, uGR; uniform float uT; varying vec2 vU;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 p = vU * vec2(0.5625, 1.0);
  vec2 b = p - vec2(-0.04, -0.03), r = p - vec2(0.6025, 1.03);
  vec3 c = uGB * (exp(-dot(b, b) * 14.0) * 0.22 + exp(-dot(b, b) * 3.0) * 0.035)
         + uGR * (exp(-dot(r, r) * 14.0) * 0.22 + exp(-dot(r, r) * 3.0) * 0.035);
  c += (hash(vU * 913.0 + uT) - 0.5) * 0.01 + 0.002;
  vec2 v = vU - 0.5; float vin = 1.0 - smoothstep(0.3, 0.8, length(v * vec2(1.0, 0.72))) * 0.7;
  gl_FragColor = vec4(max(c, 0.0), vin);
}
`;

    // ---------- matrices ----------
    function persp(f, a, n, fa) { const t = 1 / Math.tan(f / 2), nf = 1 / (n - fa); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) * nf, -1, 0, 0, 2 * fa * n * nf, 0]; }
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    function mirar(ojo, obj) {
      const f = nrm(sub(obj, ojo)), s = nrm(cruz(f, [0, 1, 0])), u = cruz(s, f);
      return { m: [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -punto(s, ojo), -punto(u, ojo), punto(f, ojo), 1], s, u, b: [-f[0], -f[1], -f[2]] };
    }
    function mult(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let x = 0; for (let k = 0; k < 4; k++) x += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = x; } return o; }

    // ---------- planos de cámara: cambian cada 2 compases (el primer plano sale más seguido) ----------
    // el: altura en grados, D: distancia, az: giro, t: adónde mira, p: cuántas chances tiene de salir
    const PLANOS = [
      { el: 48, D: 2.75, az: 0.0, t: [0, 0.0, 0.05], p: 3 },               // primer plano
      { el: 42, D: 2.45, az: 0.45, t: [0.18, 0.02, 0.1], p: 1.6 },         // primer plano de costado
      { el: 42, D: 2.45, az: -0.45, t: [-0.18, 0.02, 0.1], p: 1.6 },
      { el: 21, D: 2.25, az: 0.12, t: [0, 0.1, -0.05], p: 1.3 },           // rasante: las gotas pasan por delante
      { el: 78, D: 2.9, az: 0.3, t: [0, 0, 0], p: 1 },                     // desde arriba
      { el: 54, D: 4.3, az: 0.0, t: [0, 0.05, -0.12], p: 1 },              // abierto, con el espectro entero
    ];
    function elegirPlano(m) {
      let tot = 0; PLANOS.forEach((x, i) => { if (i !== m.plano) tot += x.p; });
      let r = Math.random() * tot;
      for (let i = 0; i < PLANOS.length; i++) { if (i === m.plano) continue; r -= PLANOS[i].p; if (r <= 0) return i; }
      return 0;
    }

    // ---------- WebGL: se arma una sola vez ----------
    let GL = null, MAL = false;
    function armar() {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const op = { antialias: true, alpha: false, preserveDrawingBuffer: true }, g2 = cv.getContext('webgl2', op), gl = g2 || cv.getContext('webgl', op);
      if (!gl) throw new Error('sin WebGL');
      // la profundidad se guarda en media precisión (16 bits): con 8 bits la superficie sale granulada
      const exM = g2 ? null : gl.getExtension('OES_texture_half_float');
      gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_half_float_linear');
      if (!g2 && !exM) throw new Error('sin texturas de 16 bits');
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); GL = null; });
      function prog(vs, fs) {
        const p = gl.createProgram();
        for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
          const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(s));
          gl.attachShader(p, s);
        }
        gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p));
        const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, nm); }
        return { p, u, a: (nm) => gl.getAttribLocation(p, nm) };
      }
      const sup = prog(VS_SUP, FS_SUP), hondo = prog(VS_SUP, FS_NADA), mancha = prog(VS_MANCHA, FS_MANCHA), suave = prog(VS_PANT, FS_SUAVE), normal = prog(VS_PANT, FS_NORMAL), liq = prog(VS_PANT, FS_LIQ), som = prog(VS_SOMBRA, FS_SOMBRA), pant = prog(VS_PANT, FS_PANT);
      // la superficie: una malla en anillos, apretada en el parlante y suelta en la caja
      const NR = 150, NA = 192, xz = new Float32Array((NR + 1) * (NA + 1) * 2), idx = new Uint16Array(NR * NA * 6);
      let k = 0;
      for (let i = 0; i <= NR; i++) {
        const t = i / NR, r = t < 0.8 ? (t / 0.8) * 1.06 : 1.06 + Math.pow((t - 0.8) / 0.2, 2) * 5;
        for (let j = 0; j <= NA; j++) { const a = j / NA * TAU; xz[k++] = Math.cos(a) * r; xz[k++] = Math.sin(a) * r; }
      }
      k = 0;
      for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6; }
      const bSup = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bSup); gl.bufferData(gl.ARRAY_BUFFER, xz, gl.STATIC_DRAW);
      const bIdx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      const bGota = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bGota); gl.bufferData(gl.ARRAY_BUFFER, N * FL * 4, gl.DYNAMIC_DRAW);
      const bPant = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bPant); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const tex = (w, h, fmt, filt, medio) => {
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, medio && g2 ? gl.RGBA16F : fmt, w, h, 0, fmt, medio ? (g2 ? gl.HALF_FLOAT : exM.HALF_FLOAT_OES) : gl.UNSIGNED_BYTE, null);
        for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, filt], [gl.TEXTURE_MAG_FILTER, filt], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
        return t;
      };
      const tx = tex(NB, 1, gl.LUMINANCE, gl.LINEAR);                       // el espectro, en una fila
      const txF = tex(W / 2, H / 2, gl.RGBA, gl.LINEAR, true), txS = tex(W / 2, H / 2, gl.RGBA, gl.LINEAR, true), txN = tex(W / 2, H / 2, gl.RGBA, gl.LINEAR, true);   // la profundidad de la tinta, a media resolución, una copia para suavizar y hacia dónde mira
      const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, W / 2, H / 2);
      const marco = (t, hondura) => {
        const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        if (hondura) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('framebuffer');
        return fb;
      };
      const fb = marco(txF, true), fbS = marco(txS, false), fbN = marco(txN, false);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const maxPS = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1] || 64;
      return { cv, gl, sup, hondo, mancha, suave, normal, liq, som, pant, bSup, bIdx, bGota, bPant, nIdx: idx.length, tx, txF, txS, txN, fb, fbS, fbN, maxPS, datos: new Float32Array(N * FL), espectro: new Uint8Array(NB) };
    }

    // ---------- el piso debajo de cada partícula (lo mismo que el shader) ----------
    function prof(r) {
      if (r < 0.22) { const q = r / 0.22; return -0.158 + 0.052 * Math.sqrt(Math.max(0, 1 - q * q)); }
      if (r < 0.80) return -0.17 + 0.166 * Math.pow((r - 0.22) / 0.58, 0.8);
      if (r < 0.92) return -0.004 + 0.046 * Math.sin(Math.PI * (r - 0.80) / 0.12);
      if (r < 1.04) return r < 1.025 ? 0.014 : 0.014 * (1 - (r - 1.025) / 0.015);
      return 0;
    }
    const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    function suelo(x, z, r, U) {
      let h = prof(r);
      if (r >= 0.92) return h;
      h += U.E * (1 - suave(0.80, 0.92, r));
      const cono = 1 - suave(0.74, 0.80, r); if (!cono) return h;
      for (let i = 0; i < 4; i++) { if (!U.RA[i]) continue; const q = Math.hypot(x - U.RX[i], z - U.RZ[i]) - U.RR[i]; h += U.RA[i] * Math.sin(q * 42) * Math.exp(-q * q * 90) * cono; }
      return h;
    }

    // ---------- el líquido ----------
    function nueva(m, i, alto) {                                              // tinta nueva que cae desde arriba, hacia el centro
      const r = Math.sqrt(Math.random()) * 0.42, a = Math.random() * TAU;
      m.x[i] = Math.cos(a) * r; m.z[i] = Math.sin(a) * r; m.y[i] = alto;
      m.vx[i] = (Math.random() - 0.5) * 0.15; m.vz[i] = (Math.random() - 0.5) * 0.15; m.vy[i] = -1.5 - Math.random() * 1.5;
      m.t[i] = 0; m.tv[i] = 0.45 + Math.random() * 1.15; m.toca[i] = 0; m.rho[i] = 0; m.rad[i] = 0.05;
    }
    function iniciar(m) {
      for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz', 'px', 'py', 'pz', 't', 'tv', 'rho', 'rad', 'tam']) m[k] = new Float32Array(N);
      m.toca = new Uint8Array(N); m.cel = new Int32Array(N); m.sig = new Int32Array(N); m.cab = new Int32Array(GN * GN);
      m.nb = new Int32Array(VEC); for (const k of ['na', 'ux', 'uy', 'uz']) m[k] = new Float32Array(VEC);
      m.tAnt = null; m.lvA = new Float32Array(8); m.E = 0; m.en = 0; m.flB = 0; m.flR = 0; m.flA = 0; m.flM = 0; m.gx = 0; m.gz = 0; m.lluvia = 0; m.giro = 1; m.fx = 0; m.fz = 1;
      m.fase = 0; m.puntas = 5; m.vol = 0; m.volL = 0; m.sub = 0; m.subL = 0; m.subM = 0.12; m.sinGrave = 9; m.flG = 0; m.adentro = 1; m.sinGolpe = 9;
      m.RR = [9, 9, 9, 9]; m.RA = [0, 0, 0, 0]; m.RX = [0, 0, 0, 0]; m.RZ = [0, 0, 0, 0];
      m.U = { E: 0, RR: m.RR, RA: m.RA, RX: m.RX, RZ: m.RZ };
      m.esp = new Float32Array(NB); m.prom = new Float32Array(NB).fill(0.3); m.pico = new Float32Array(NB).fill(0.5);
      m.plano = 5; m.tramo = -1; const p0 = PLANOS[5]; m.cam = { el: p0.el, D: p0.D, az: p0.az, t: p0.t.slice() }; m.sx = 0; m.sy = 0;
      // la tinta arranca ya juntada en el cono: el primer golpe del tema la encuentra lista
      for (let i = 0; i < N; i++) {
        nueva(m, i, 0); m.tam[i] = 0.7 + Math.pow(Math.random(), 2) * 0.75;
        const r = 0.12 + Math.sqrt(Math.random()) * 0.36, a = Math.random() * TAU; m.x[i] = Math.cos(a) * r; m.z[i] = Math.sin(a) * r; m.vy[i] = 0;
        m.y[i] = prof(r) + RP + Math.random() * 0.12;
      }
      simular(m, 0.6, 36, 0);
      for (let i = 0; i < N; i += 9) nueva(m, i, 0.8 + Math.random() * 2);      // y un hilo que sigue cayendo
    }

    // empujar y atraer a las vecinas (así el líquido tiene volumen, se pega y es espeso)
    function vecinas(m, dt) {
      const X = m.x, Y = m.y, Z = m.z, VX = m.vx, VY = m.vy, VZ = m.vz, cab = m.cab, sig = m.sig, cel = m.cel, dt2 = dt * dt;
      const nb = m.nb, na = m.na, ux = m.ux, uy = m.uy, uz = m.uz;
      cab.fill(-1);
      for (let i = 0; i < N; i++) {
        const cx = ((X[i] + GOFF) / KH) | 0, cz = ((Z[i] + GOFF) / KH) | 0;
        if (cx < 0 || cz < 0 || cx >= GN || cz >= GN) { cel[i] = -1; continue; }
        const c = cz * GN + cx; cel[i] = c; sig[i] = cab[c]; cab[c] = i;
      }
      for (let i = 0; i < N; i++) {
        const c = cel[i]; if (c < 0) continue;
        const cx = c % GN, cz = (c / GN) | 0, xi = X[i], yi = Y[i], zi = Z[i];
        let rho = 0, rhoN = 0, k = 0, vxs = 0, vys = 0, vzs = 0, ws = 0;
        for (let dz = -1; dz <= 1; dz++) {
          const zz = cz + dz; if (zz < 0 || zz >= GN) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = cx + dx; if (xx < 0 || xx >= GN) continue;
            for (let j = cab[zz * GN + xx]; j >= 0; j = sig[j]) {
              if (j === i) continue;
              const ex = X[j] - xi, ey = Y[j] - yi, ez = Z[j] - zi, d2 = ex * ex + ey * ey + ez * ez;
              if (d2 >= KH2 || d2 < 1e-12) continue;
              const d = Math.sqrt(d2), a = 1 - d / KH;
              rho += a * a; rhoN += a * a * a;
              vxs += (VX[j] - VX[i]) * a; vys += (VY[j] - VY[i]) * a; vzs += (VZ[j] - VZ[i]) * a; ws += a;
              if (k < VEC) { nb[k] = j; na[k] = a; ux[k] = ex / d; uy[k] = ey / d; uz[k] = ez / d; k++; }
            }
          }
        }
        let P = KP * (rho - RHO0); if (P < -KP * RHO0 * 0.45) P = -KP * RHO0 * 0.45;   // si faltan vecinas, atrae (sin pasarse)
        const PN = KN * rhoN; m.rho[i] = rho;
        let sx = 0, sy = 0, sz = 0;
        for (let n = 0; n < k; n++) {
          const a = na[n], D = dt2 * (P * a + PN * a * a) * 0.5, j = nb[n];
          X[j] += D * ux[n]; Y[j] += D * uy[n]; Z[j] += D * uz[n]; sx -= D * ux[n]; sy -= D * uy[n]; sz -= D * uz[n];
        }
        if (ws > 0) { const f = dt * VISC / ws * Math.min(1, ws); sx += vxs * f; sy += vys * f; sz += vzs * f; }   // espesor: se mueve parecido a sus vecinas
        X[i] += sx; Y[i] += sy; Z[i] += sz;
      }
    }

    // la simulación: n pasos que suman dt. remo: cuánto hace girar el charco
    function simular(m, dt, n, remo) {
      const X = m.x, Y = m.y, Z = m.z, VX = m.vx, VY = m.vy, VZ = m.vz, PX = m.px, PY = m.py, PZ = m.pz, T = m.toca, U = m.U, ds = dt / n;
      for (let p = 0; p < n; p++) {
        for (let i = 0; i < N; i++) {
          let ax = 0, az = 0;
          if (T[i]) { const x = X[i], z = Z[i], r = Math.hypot(x, z); if (r < 0.86) { ax = -z * remo + m.gx; az = x * remo + m.gz; } }
          VY[i] -= GR * ds; VX[i] += ax * ds; VZ[i] += az * ds;
          PX[i] = X[i]; PY[i] = Y[i]; PZ[i] = Z[i];
          X[i] += VX[i] * ds; Y[i] += VY[i] * ds; Z[i] += VZ[i] * ds;
        }
        vecinas(m, ds);
        for (let i = 0; i < N; i++) {
          let x = X[i], z = Z[i], r = Math.hypot(x, z);
          const piso = suelo(x, z, r, U) + RP;
          T[i] = 0;
          if (Y[i] < piso) {                                                 // choca con el piso: sale por la normal (así resbala cuesta abajo)
            const sl = r > 0.001 ? (prof(r + 0.004) - prof(r - 0.004)) / 0.008 : 0, nx = -sl * x / (r || 1), nz = -sl * z / (r || 1), ln = Math.hypot(nx, 1, nz);
            const pen = piso - Y[i], ny = 1 / ln;
            X[i] += nx / ln * pen * ny; Z[i] += nz / ln * pen * ny; Y[i] += pen * ny * ny;
            r = Math.hypot(X[i], Z[i]); const p2 = suelo(X[i], Z[i], r, U) + RP; if (Y[i] < p2) Y[i] = p2;
            T[i] = 1;
          }
        }
        for (let i = 0; i < N; i++) {
          let vx = (X[i] - PX[i]) / ds, vy = (Y[i] - PY[i]) / ds, vz = (Z[i] - PZ[i]) / ds;
          if (T[i]) {
            vx *= 0.985; vz *= 0.985; if (vy < 0) vy = 0;
            if (VY[i] < -2 && X[i] * X[i] + Z[i] * Z[i] > 0.72) { vy = -VY[i] * (0.18 + Math.random() * 0.24); vx *= 0.8; vz *= 0.8; }   // afuera del cono cae sobre algo duro: rebota
          }
          const s = Math.hypot(vx, vy, vz); if (s > 9) { vx *= 9 / s; vy *= 9 / s; vz *= 9 / s; }
          VX[i] = vx; VY[i] = vy; VZ[i] = vz;
        }
      }
    }

    function mover(m, v, dt) {
      const X = m.x, Y = m.y, Z = m.z, VX = m.vx, VY = m.vy, VZ = m.vz;
      // ---- golpes: cada instrumento que arranca en este cuadro (su nivel salta a 1) ----
      const lv = v.niveles || [v.bombo, v.caja], da = [0, 0, 0, 0, 0, 0, 0, 0]; let alguno = false;
      for (let t = 0; t < 8; t++) { const x = lv[t] || 0; if (x > 0.97 && m.lvA[t] <= 0.97) { da[t] = 1; alguno = true; } m.lvA[t] = x; }
      // el volumen de este instante, sacado de la onda (sin el retraso del espectro)
      let pk = 0; if (v.onda) for (let i = 0; i < v.onda.length; i += 4) { const x = Math.abs(v.onda[i] - 128) / 128; if (x > pk) pk = x; }
      // grabaciones y sonidos sueltos no tienen golpe en la grilla: si el volumen salta solo, también cuenta
      m.sinGolpe = alguno ? 0 : m.sinGolpe + dt;
      if (m.sinGolpe > 0.2 && pk > 0.2 && pk > m.volL * 1.7) { da[pk > 0.5 ? 0 : 5] = 0.75; m.sinGolpe = 0; }
      m.vol = Math.max(pk, m.vol * Math.exp(-dt * 12)); m.volL += (pk - m.volL) * Math.min(1, dt * 6);
      // los graves de este instante: la onda pasada por un filtro que deja solo lo de abajo de ~140 Hz, medida contra lo más fuerte del tema
      let sub = 0;
      if (v.onda && v.onda.length) {
        const o = v.onda, L = o.length, q = 0.02; let a = 0; for (let i = 0; i < L; i++) a += o[i]; a = (a / L - 128) / 128; let b = a;
        for (let i = 0; i < L; i++) { a += ((o[i] - 128) / 128 - a) * q; b += (a - b) * q; const x = Math.abs(b); if (x > sub) sub = x; }
      }
      m.subM = Math.max(sub, m.subM * Math.exp(-dt * 0.12), 0.06); sub /= m.subM;
      const salto = sub - m.sub; m.sub = Math.max(sub, m.sub * Math.exp(-dt * 9)); m.subL += (sub - m.subL) * Math.min(1, dt * 5); m.sinGrave += dt;
      // un grave que entra de golpe sin nada en la grilla (una grabación, un bajo largo) cuenta como nota de bajo
      if (da[0] || da[4]) m.sinGrave = 0; else if (m.sinGrave > 0.16 && sub > 0.5 && salto > 0.2 && sub > m.subL * 1.5) { da[4] = 0.8; m.sinGrave = 0; }
      const bombo = da[0], caja = da[1], bajo = da[4], b8 = v.bandas(8);
      let suma = 0; for (let k = 0; k < 8; k++) suma += b8[k]; m.en += (Math.min(1, suma / 8 * 1.4) - m.en) * Math.min(1, dt * 8);
      m.flB = Math.max(bombo, m.flB * Math.exp(-dt * 8)); m.flG = Math.max(bajo, m.flG * Math.exp(-dt * 4)); m.flR = Math.max(caja, m.flR * Math.exp(-dt * 8));
      m.flA = Math.max(da[2], da[3], m.flA * Math.exp(-dt * 10)); m.flM = Math.max(da[5], da[6], da[7], m.flM * Math.exp(-dt * 5));
      m.fase += dt * (9 + 10 * m.vol); if (bombo) m.fase += 1.2;
      // ondas del cono: el bombo desde el centro, la caja desde un punto al azar
      const onda = (x, z, r0, a) => { const i = m.RA.indexOf(Math.min(...m.RA)); m.RX[i] = x; m.RZ[i] = z; m.RR[i] = r0; m.RA[i] = a; };
      for (let i = 0; i < 4; i++) { m.RR[i] += dt * 1.6; m.RA[i] *= Math.exp(-dt * 3.4); if (m.RR[i] > 1.3) m.RA[i] = 0; }
      if (bombo) onda(0, 0, 0.2, 0.02 * bombo); else if (bajo) onda(0, 0, 0.2, 0.016 * bajo);
      // el cono acompaña sin retraso: sube en el mismo cuadro del golpe y baja rápido
      m.E = 0.05 * m.flB + 0.06 * m.sub + 0.025 * m.flG;
      const U = m.U; U.E = m.E;
      for (let i = 0; i < N; i++) { if (Y[i] > 0.2) continue; const x = X[i], z = Z[i], p = suelo(x, z, Math.hypot(x, z), U) + RP; if (Y[i] < p) Y[i] = p; }   // el cono sube: la tinta va encima, nunca adentro

      // ---- empujones ----
      // cuánto dura el salto: casi un tiempo del tema, así lo que sube con un golpe ya cayó para el siguiente
      const vuelo = Math.max(0.26, Math.min(0.46, 60 / (v.bpm || 100) * 0.75)), V0 = GR * vuelo / 2;
      const cuanto = (i) => { const h = Y[i] - prof(Math.min(0.9, Math.hypot(X[i], Z[i]))); return h < 0.12 ? 1 : h > 0.34 ? 0 : 1 - (h - 0.12) / 0.22; };   // apoyada, todo; en el aire, menos
      const sube = (i, vy) => { VY[i] = Math.max(VY[i], 0) * 0.3 + vy; };
      // una columna: sube en el centro y arrima lo de alrededor (junta > 0) o lo abre (junta < 0)
      const columna = (cx, cz, ancho, vy, junta) => {
        for (let i = 0; i < N; i++) {
          const dx = cx - X[i], dz = cz - Z[i], d2 = (dx * dx + dz * dz) / (ancho * ancho); if (d2 > 5) continue;
          const c = cuanto(i), f = Math.exp(-d2) * c; if (f < 0.03) continue;
          sube(i, vy * f * (0.95 + Math.random() * 0.12)); VX[i] += dx * junta * c; VZ[i] += dz * junta * c;
        }
      };
      const charco = () => { for (let k = 0; k < 14; k++) { const i = Math.random() * N | 0; if (Y[i] < 0.1 && Math.hypot(X[i], Z[i]) < 0.75) return i; } return 0; };
      const paso = (v.paso || 0) / 16 * TAU - Math.PI / 2;                     // el ángulo del paso que suena (el mismo de las rayitas de la caja)
      // un chorro: un pedazo del charco sale entero para un lado, pasa por arriba del borde y cae afuera. El medio va más
      // rápido que los costados, así se estira en el aire y se corta en gotas.
      const chorro = (a, vr, vy) => {
        const r0 = 0.2 + Math.random() * 0.3, w = 0.085 + Math.random() * 0.06, ca = Math.cos(a), sa = Math.sin(a), cx = ca * r0, cz = sa * r0;
        for (let i = 0; i < N; i++) {
          const dx = X[i] - cx, dz = Z[i] - cz, d2 = (dx * dx + dz * dz) / (w * w); if (d2 > 1.7 || cuanto(i) < 0.4) continue;
          const f = Math.exp(-d2 * 0.9), q = f * (0.82 + Math.random() * 0.3);
          VY[i] = vy * (0.45 + 0.55 * q); VX[i] = ca * vr * q + dx * 1.5; VZ[i] = sa * vr * q + dz * 1.5;
        }
      };
      const derrame = (n, fz) => {
        n = Math.min(n, Math.round((m.adentro - 0.42) * 14)); if (n < 1) return;   // si ya hay mucha tinta afuera, sale menos: el parlante nunca se vacía                                             // varios chorros repartidos; uno de cada tres, hacia la cámara
        const a0 = Math.random() * TAU, ac = Math.atan2(m.fz, m.fx);
        for (let k = 0; k < n; k++) {
          const cam = Math.random() < 0.3, a = cam ? ac + (Math.random() - 0.5) * 1.1 : a0 + (k + Math.random() * 0.7) * TAU / n;
          chorro(a, (cam ? 2.0 + Math.random() * 1.2 : 1.5 + Math.random() * 1.5) * fz, (cam ? 3.9 + Math.random() * 1.5 : 3.1 + Math.random() * 1.7) * fz);
        }
      };
      if (bombo) {                                                             // BOMBO: una corona despareja, y chorros que saltan el borde
        m.puntas = 5 + (Math.random() * 4 | 0); const fi = Math.random() * TAU, f2 = Math.random() * TAU, fz = bombo * (0.95 + 0.4 * m.sub);
        for (let i = 0; i < N; i++) {
          const x = X[i], z = Z[i], r = Math.hypot(x, z), c = cuanto(i); if (!c || r > 0.95) continue;
          const a = Math.atan2(z, x), pun = (0.5 + 0.5 * Math.cos(m.puntas * (a - fi))) * (0.65 + 0.35 * Math.cos(2 * a - f2)), an = Math.exp(-Math.pow((r - 0.32) / 0.3, 2));
          sube(i, V0 * fz * c * an * (0.3 + 1.5 * pun * pun) * (0.94 + Math.random() * 0.12));
          const o = 0.55 * fz * c * an * (0.4 + pun) / (r || 1); VX[i] += x * o; VZ[i] += z * o;
        }
        derrame(3 + Math.round(3 * m.sub * Math.random()), 0.85 + 0.2 * m.sub);
      }
      if (bajo) {                                                              // BAJO: una ola que sube por el cono hacia un lado y se vuelca por el borde
        const a0 = Math.random() * TAU, fz = bajo * (0.8 + 0.4 * m.sub), va = Math.min(1, m.adentro / 0.65);
        for (let i = 0; i < N; i++) {
          const x = X[i], z = Z[i], r = Math.hypot(x, z), c = cuanto(i); if (!c || r > 0.95) continue;
          const lado = 0.5 + 0.5 * Math.cos(Math.atan2(z, x) - a0), o = fz * c * va * (0.3 + 1.1 * lado * lado);
          sube(i, V0 * 0.75 * fz * c * (0.35 + 0.65 * lado) * (0.75 + 0.25 * Math.cos(r * 14))); VX[i] += Math.cos(a0) * o; VZ[i] += Math.sin(a0) * o;
        }
        if (!bombo) derrame(2, 0.85 * fz);
      }
      // mientras dura un grave, el charco hierve: picos parados que suben y bajan con su fuerza
      if (m.sub > 0.25) {
        const q = (m.sub - 0.25) * 52 * dt;
        for (let i = 0; i < N; i++) {
          if (!m.toca[i] && Y[i] > 0.12) continue; const x = X[i], z = Z[i]; if (x * x + z * z > 0.6) continue;
          const p = Math.sin(x * 14 + m.fase * 0.7) * Math.sin(z * 14 - m.fase * 0.5); if (p > 0) VY[i] += q * p;
        }
      }
      if (caja) { const j = charco(); onda(X[j], Z[j], 0, 0.011); columna(X[j], Z[j], 0.15, V0 * 1.3, -4); m.giro = -m.giro; }   // CAJA: revienta en un punto
      if (da[2]) for (let k = 0; k < 2; k++) { const j = charco(); columna(X[j], Z[j], 0.035, V0 * (0.5 + Math.random() * 0.5), 2); }   // HI-HAT: gotas sueltas
      if (da[3]) for (let k = 0; k < 2; k++) { const j = charco(); columna(X[j], Z[j], 0.06, V0 * 0.8, 1); }                            // PERCU: dos salpicaduras
      if (da[5]) columna(Math.cos(paso) * 0.34, Math.sin(paso) * 0.34, 0.09, V0 * 0.8 * da[5], 4);                                       // GUITARRA: una columna
      if (da[6]) for (let k = 0; k < 3; k++) columna(Math.cos(paso + k * TAU / 3) * 0.3, Math.sin(paso + k * TAU / 3) * 0.3, 0.08, V0 * 0.6, 3);   // ACORDES: tres
      if (da[7]) columna(Math.cos(paso) * 0.26, Math.sin(paso) * 0.26, 0.065, V0 * 1.0, 6);                                               // MELODÍA: una fina y alta
      // el espectro: cuánto se pasa cada banda de lo que venía sonando
      const bs = v.bandas(NB), kp = 1 - Math.exp(-dt * 0.8), kc = Math.exp(-dt * 0.25);
      for (let k = 0; k < NB; k++) {
        const x = bs[k]; m.prom[k] += (x - m.prom[k]) * kp; m.pico[k] = Math.max(x, m.pico[k] * kc, m.prom[k] + 0.06);
        let y = Math.max(0, (x - m.prom[k] * 0.8) / (m.pico[k] - m.prom[k] * 0.8)); y = Math.min(1, y * 0.85 + x * 0.25);
        if (k < 14) y = Math.min(1, y + Math.max(m.flB * 0.45, m.sub * 0.6) * (1 - k / 14)); else if (k > 44) y = Math.min(1, y + m.flR * 0.3);
        m.esp[k] = y > m.esp[k] ? y : m.esp[k] * Math.exp(-dt * 6);
        GL.espectro[k] = Math.min(255, m.esp[k] * 255) | 0;
      }
      // el charco gira con los medios (la caja lo da vuelta) y cada bombo lo empuja para un lado al azar
      if (v.track !== m.trk) { if (m.trk !== undefined) m.lluvia += N * 0.07; m.trk = v.track; }
      if (bombo) { const a = Math.random() * TAU; m.gx += Math.cos(a) * 0.3; m.gz += Math.sin(a) * 0.3; }
      m.gx *= Math.exp(-dt * 4); m.gz *= Math.exp(-dt * 4);
      // siempre cae un poco de tinta nueva desde arriba, más cuando suena más
      m.lluvia += dt * N * (0.006 + 0.02 * m.en);
      while (m.lluvia >= 1) { m.lluvia--; const i = Math.random() * N | 0; if (m.toca[i]) nueva(m, i, 1.3 + Math.random() * 1.4); }
      // si el equipo viene lento, más pasos por cuadro: la tinta no se atrasa con respecto a la música
      simular(m, dt, Math.max(2, Math.min(4, Math.ceil(dt / 0.018))), m.giro * (0.2 + 1.1 * v.medios + 1.4 * m.flR));
      // lo que quedó afuera vuelve a caer desde arriba; armar los datos para dibujar
      const out = GL.datos, T = m.toca; let adentro = 0;
      for (let i = 0; i < N; i++) {
        const r = Math.hypot(X[i], Z[i]);
        if (r < 0.9 && Y[i] < 0.6) adentro++;
        if (T[i] && r > 0.9) { m.t[i] += m.adentro < 0.5 ? dt * 1.8 : dt; if (m.t[i] > m.tv[i]) nueva(m, i, 1.2 + Math.random() * 2); }
        if (!(r <= 3.1 && Y[i] >= -1 && Y[i] <= 7)) nueva(m, i, 1.2 + Math.random() * 1.2);
        // sola, la gota es chica y cada una de su tamaño; en el charco crece, y así la superficie queda lisa
        const junta = Math.min(1, m.rho[i] / 2.2), fin = r > 0.9 ? Math.min(1, Math.max(0, (m.tv[i] - m.t[i]) / 0.3)) : 1, rq = (0.05 * m.tam[i] * (1 - junta) + 0.092 * junta) * fin;   // la que está por irse se achica m.rad[i] += (rq - m.rad[i]) * Math.min(1, dt * 14);
        const x = X[i], z = Z[i], o = i * FL, rr = Math.hypot(x, z);
        out[o] = x; out[o + 1] = Y[i]; out[o + 2] = z; out[o + 3] = m.rad[i]; out[o + 4] = Y[i] > 0.6 ? prof(rr) : suelo(x, z, rr, U);
        out[o + 5] = VX[i]; out[o + 6] = VY[i]; out[o + 7] = VZ[i];
      }
      m.adentro = adentro / N;
    }

    // la cámara: se calcula en cada cuadro
    function camara(m, v, dt) {
      const prog = v.dur > 0 ? Math.min(1, v.ahora / v.dur) : 0;
      // un plano nuevo cada 2 compases (y al cambiar de track); el primero es abierto, para ver la lluvia
      const tramo = Math.floor(v.pulsos / 8);
      if (tramo !== m.tramo || v.track !== m.trkCam) { if (m.tramo >= 0) m.plano = elegirPlano(m); m.tramo = tramo; m.trkCam = v.track; }
      const P0 = PLANOS[m.plano], c = m.cam, kc = 1 - Math.exp(-dt * 4.5);
      c.el += (P0.el - c.el) * kc; c.D += (P0.D - c.D) * kc; c.az += (P0.az - c.az) * kc; for (let k = 0; k < 3; k++) c.t[k] += (P0.t[k] - c.t[k]) * kc;
      // temblor de cámara en mano: más fuerte cuanto más suena
      const tiem = 0.004 + 0.02 * v.bombo + 0.01 * v.graves;
      m.sx += ((Math.random() - 0.5) * tiem - m.sx) * 0.35; m.sy += ((Math.random() - 0.5) * tiem - m.sy) * 0.35;
      const az = c.az + Math.sin(v.pulsos * Math.PI / 16) * 0.06, el = (c.el + Math.sin(v.pulsos * Math.PI / 23) * 1.4) * Math.PI / 180, D = c.D * (1 - prog * 0.06);
      const ojo = [Math.sin(az) * Math.cos(el) * D + m.sx, Math.sin(el) * D - v.bombo * 0.02 + m.sy, Math.cos(az) * Math.cos(el) * D];
      m.fx = Math.sin(az); m.fz = Math.cos(az);
      const obj = [c.t[0] + m.sx * 0.5, c.t[1] + m.sy * 0.5, c.t[2]];
      const cam = mirar(ojo, obj), VP = mult(persp(FOV, W / H, 0.2, 20), cam.m), PS = H / (2 * Math.tan(FOV / 2)), foco = Math.hypot(ojo[0] - obj[0], ojo[1] - obj[1], ojo[2] - obj[2]);
      m.vista = { ojo, cam, VP, PS, foco, prog };
    }

    function dibujarGL(v, m) {
      const { gl, sup, hondo, mancha, suave, normal, liq, som, pant } = GL, U = m.U;
      const { ojo, cam, VP, PS, prog, foco } = m.vista;
      const iB = 16 * (0.5 + 0.55 * m.sub + 0.7 * m.flB), iR = 16 * (0.55 + 0.25 * v.medios + 0.8 * m.flR);
      const cB = CB.map(c => c * iB), cR = CR.map(c => c * iR);
      gl.bindBuffer(gl.ARRAY_BUFFER, GL.bGota); gl.bufferSubData(gl.ARRAY_BUFFER, 0, GL.datos);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, GL.tx);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NB, 1, gl.LUMINANCE, gl.UNSIGNED_BYTE, GL.espectro);
      const gotas = (pr) => {
        const at = [[pr.a('aP'), 4, 0], [pr.a('aB'), 1, 16], [pr.a('aV'), 3, 20]].filter(x => x[0] >= 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, GL.bGota);
        for (const [a, n, o] of at) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, FL * 4, o); }
        return () => { for (const [a] of at) gl.disableVertexAttribArray(a); };
      };
      const pon = (pr) => {
        const u = pr.u;
        if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, VP); if (u.uCam) gl.uniform3fv(u.uCam, ojo);
        if (u.uLB) gl.uniform3fv(u.uLB, LB); if (u.uLR) gl.uniform3fv(u.uLR, LR); if (u.uCB) gl.uniform3fv(u.uCB, cB); if (u.uCR) gl.uniform3fv(u.uCR, cR);
        if (u.uE) { gl.uniform1f(u.uE, U.E); gl.uniform4fv(u.uRR, U.RR); gl.uniform4fv(u.uRA, U.RA); gl.uniform4fv(u.uRX, U.RX); gl.uniform4fv(u.uRZ, U.RZ); }
        if (u.uPS) gl.uniform1f(u.uPS, PS);
      };
      const malla = (pr) => {
        const a = pr.a('aXZ'); gl.bindBuffer(gl.ARRAY_BUFFER, GL.bSup); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, GL.bIdx); gl.drawElements(gl.TRIANGLES, GL.nIdx, gl.UNSIGNED_SHORT, 0); gl.disableVertexAttribArray(a);
      };
      const pantalla = (pr) => {
        const a = pr.a('aQ'); gl.bindBuffer(gl.ARRAY_BUFFER, GL.bPant); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(a);
      };
      // 1. el parlante y la caja
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      gl.useProgram(sup.p); pon(sup);
      const lc = /^#[0-9a-f]{6}$/i.test(v.color) ? [1, 3, 5].map(i => parseInt(v.color.slice(i, i + 2), 16) / 255) : [0.24, 0.88, 0.54];
      gl.uniform3fv(sup.u.uLedC, lc); gl.uniform1f(sup.u.uPaso, v.paso); gl.uniform1f(sup.u.uProg, prog); gl.uniform1f(sup.u.uBrillo, 0.8 + 0.5 * Math.max(m.flB, m.flR));
      gl.uniform1i(sup.u.uSpec, 0);
      malla(sup);
      // 2. las sombras: oscurecen lo dibujado (mezcla multiplicativa), una pasada por luz
      gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO);
      gl.useProgram(som.p); pon(som); gl.uniform2f(som.u.uRes, W, H); gl.uniform1f(som.u.uMax, Math.min(GL.maxPS, 280));
      let suelta = gotas(som);
      gl.uniform3fv(som.u.uL, LB); gl.uniform3fv(som.u.uTinte, TB); gl.drawArrays(gl.POINTS, 0, N);
      gl.uniform3fv(som.u.uL, LR); gl.uniform3fv(som.u.uTinte, TR); gl.drawArrays(gl.POINTS, 0, N);
      suelta();
      // 3. las manchas del líquido, a media resolución, detrás del borde del parlante cuando corresponde
      gl.bindFramebuffer(gl.FRAMEBUFFER, GL.fb); gl.viewport(0, 0, W / 2, H / 2);
      gl.depthMask(true);                                                      // antes de borrar: con la escritura apagada la profundidad no se borra, queda la del plano anterior y tapa la tinta
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.colorMask(false, false, false, false);
      gl.useProgram(hondo.p); pon(hondo); malla(hondo);
      gl.colorMask(true, true, true, true); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(mancha.p); pon(mancha); gl.uniform1f(mancha.u.uPS, PS / 2); gl.uniform1f(mancha.u.uMax, Math.min(GL.maxPS, 260)); gl.uniform1f(mancha.u.uFoco, foco); gl.uniform1f(mancha.u.uT, 1 / Math.tan(FOV / 2)); gl.uniform1f(mancha.u.uAsp, W / H);
      suelta = gotas(mancha); gl.drawArrays(gl.POINTS, 0, N); suelta();
      // 4. suavizar: de costado y de arriba abajo
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.activeTexture(gl.TEXTURE1); gl.useProgram(suave.p); gl.uniform1i(suave.u.uF, 1);
      const cp = Math.max(1, 2.9 / foco);                                      // en los primeros planos, más ancho
      gl.uniform2f(suave.u.uTx, 2 / W, 2 / H);
      [[GL.txF, GL.fbS, 1, 0, 1], [GL.txS, GL.fb, 0, 1, 1], [GL.txF, GL.fbS, 1, 0, 1.6 * cp], [GL.txS, GL.fb, 0, 1, 1.6 * cp]].forEach(([de, a, x, y, p], k) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, a); gl.bindTexture(gl.TEXTURE_2D, de); gl.uniform2f(suave.u.uDir, x, y); gl.uniform1f(suave.u.uPaso, p); gl.uniform1f(suave.u.uIni, k ? 0 : 1); pantalla(suave);
      });
      const tg = Math.tan(FOV / 2);
      gl.useProgram(normal.p); gl.bindFramebuffer(gl.FRAMEBUFFER, GL.fbN); gl.bindTexture(gl.TEXTURE_2D, GL.txF); gl.uniform1i(normal.u.uF, 1);
      gl.uniform2f(normal.u.uTx, 2 / W, 2 / H); gl.uniform2f(normal.u.uS, tg * W / H, tg); gl.uniform1f(normal.u.uFoco, foco); pantalla(normal);
      // la tinta sobre la imagen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(liq.p); gl.bindTexture(gl.TEXTURE_2D, GL.txN); gl.uniform1i(liq.u.uF, 1); gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(liq.u.uTx, 2 / W, 2 / H); gl.uniform3fv(liq.u.uCam, ojo); gl.uniform3fv(liq.u.uSx, cam.s.map(x => x * tg * W / H)); gl.uniform3fv(liq.u.uUy, cam.u.map(x => x * tg)); gl.uniform3fv(liq.u.uAd, cam.b.map(x => -x));
      gl.uniform3fv(liq.u.uDB, nrm([-2.4, 1.5, 1.9])); gl.uniform3fv(liq.u.uDR, nrm([2.2, 1.7, -2.6]));
      gl.uniform3fv(liq.u.uCB, cB.map((c, k) => c * [0.16, 0.28, 0.42][k])); gl.uniform3fv(liq.u.uCR, cR.map((c, k) => c * [0.36, 0.2, 0.14][k]));
      gl.uniform1f(liq.u.uFoco, foco); gl.uniform1f(liq.u.uFase, m.fase % (TAU * 2)); gl.uniform1f(liq.u.uPuntas, m.puntas);
      gl.uniform3f(liq.u.uOnda, Math.min(1.5, 0.7 * m.flB + 1.1 * m.sub), Math.min(1.2, m.flM + 0.5 * v.medios), Math.min(1.2, m.flA + 0.3 * m.flR));
      pantalla(liq);
      // 5. la luz en el aire y la viñeta
      gl.blendFunc(gl.ONE, gl.SRC_ALPHA);
      gl.useProgram(pant.p);
      gl.uniform3fv(pant.u.uGB, cB.map(c => c / 16)); gl.uniform3fv(pant.u.uGR, cR.map(c => c / 16)); gl.uniform1f(pant.u.uT, (v.ahora * 30 | 0) % 97);
      pantalla(pant);
      gl.disable(gl.BLEND); gl.depthMask(true);
    }

    // arriba: tipografía suiza, alineada a la izquierda, con una línea fina que avanza con el tema
    function textos(g, v, m) {
      const prog = v.dur > 0 ? Math.min(1, v.ahora / v.dur) : 0, X0 = 48, X1 = 672, flB = m.flB || 0, flR = m.flR || 0;
      const min = (s) => (s / 60 | 0) + ':' + String(s % 60 | 0).padStart(2, '0');
      g.textBaseline = 'alphabetic';
      // una franja oscura arriba, para que el texto se lea en cualquier plano
      const sc = g.createLinearGradient(0, 0, 0, 270); sc.addColorStop(0, 'rgba(0,0,0,.72)'); sc.addColorStop(0.6, 'rgba(0,0,0,.4)'); sc.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = sc; g.fillRect(0, 0, W, 270);
      // la letra del track, grande y solo de contorno, a la derecha
      g.textAlign = 'right'; g.font = '700 170px ' + SUIZA;
      g.lineWidth = 1.5; g.strokeStyle = `rgba(242,240,244,${0.16 + flB * 0.3})`; g.strokeText(String(v.track), X1 + 6, 150);
      // título y datos
      g.textAlign = 'left'; g.fillStyle = '#f2f0f4'; g.font = '700 44px ' + SUIZA;
      const tit = String(v.titulo || '').toUpperCase(); g.fillText(tit, X0, 112, 470);
      g.font = '600 15px ' + SUIZA; g.fillStyle = 'rgba(242,240,244,.55)';
      g.fillStyle = `rgba(80,130,255,${0.7 + flB * 0.3})`; g.fillRect(X0, 135, 8, 8);
      g.fillStyle = 'rgba(242,240,244,.6)'; g.fillText(v.bpm + ' BPM', X0 + 16, 144);
      const w1 = g.measureText(v.bpm + ' BPM').width;
      g.fillStyle = `rgba(255,60,40,${0.7 + flR * 0.3})`; g.fillRect(X0 + 36 + w1, 135, 8, 8);
      g.fillStyle = 'rgba(242,240,244,.6)'; g.fillText('TRACK ' + v.track, X0 + 52 + w1, 144);
      g.textAlign = 'right'; g.font = '500 14px ' + MONO; g.fillStyle = 'rgba(242,240,244,.45)';
      g.fillText(min(v.ahora) + (v.dur > 0 ? ' / ' + min(v.dur) : ''), X1, 192);
      // la línea: fina de punta a punta, y gruesa hasta donde va el tema
      g.fillStyle = 'rgba(242,240,244,.14)'; g.fillRect(X0, 166, X1 - X0, 1);
      g.fillStyle = 'rgba(242,240,244,.85)'; g.fillRect(X0, 165, (X1 - X0) * prog, 3);
      // a los costados: dos líneas verticales finas que suben con los graves (izquierda, azul) y los medios (derecha, roja)
      const y0 = 1060, alto = 760, gb = Math.min(1, v.graves * 1.1 + flB * 0.2), md = Math.min(1, v.medios * 1.4 + flR * 0.2);
      g.fillStyle = 'rgba(242,240,244,.08)'; g.fillRect(22, y0 - alto, 1, alto); g.fillRect(W - 23, y0 - alto, 1, alto);
      g.fillStyle = 'rgba(90,140,255,.9)'; g.fillRect(21, y0 - alto * gb, 3, alto * gb);
      g.fillStyle = 'rgba(255,70,50,.9)'; g.fillRect(W - 24, y0 - alto * md, 3, alto * md);
    }

    // sin WebGL: las dos luces y un parlante plano que late
    function dibujar2D(g, v) {
      g.fillStyle = '#030304'; g.fillRect(0, 0, W, H);
      const az = g.createRadialGradient(0, H, 0, 0, H, 700); az.addColorStop(0, 'rgba(56,107,255,.4)'); az.addColorStop(1, 'rgba(56,107,255,0)');
      const ro = g.createRadialGradient(W, 0, 0, W, 0, 700); ro.addColorStop(0, 'rgba(255,38,23,.4)'); ro.addColorStop(1, 'rgba(255,38,23,0)');
      g.fillStyle = az; g.fillRect(0, 0, W, H); g.fillStyle = ro; g.fillRect(0, 0, W, H);
      const R = 290 * (1 + v.bombo * 0.04);
      for (const [r, c] of [[R + 30, '#121215'], [R, '#09090b'], [R * 0.75, '#101013'], [R * 0.28, '#19191d']]) { g.fillStyle = c; g.beginPath(); g.arc(360, 680, r, 0, TAU); g.fill(); }
      g.strokeStyle = 'rgba(80,130,255,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(360, 680, R * 0.75, Math.PI * 0.6, Math.PI * 1.15); g.stroke();
      g.strokeStyle = 'rgba(255,60,40,.6)'; g.beginPath(); g.arc(360, 680, R * 0.75, Math.PI * 1.6, Math.PI * 2.15); g.stroke();
    }

    gp.visual({
      id: 'liquida',
      nombre: 'Liquid A',
      detalle: 'Tinta negra y brillante sobre un parlante, en 3D. Cada instrumento la mueve a su manera, justo cuando suena: corona y derrame con los graves, estallido con la caja, columnas con la melodía. El plano cambia cada 2 compases.',
      dibujar(g, v) {
        const m = v.memoria;
        if (!MAL && !GL) { try { GL = armar(); } catch (e) { MAL = true; console.warn('Liquid A:', e); } }
        if (GL) {
          if (!m.x) iniciar(m);
          // el tiempo puede no avanzar entre dos cuadros (antes de que arranque la música se dibuja varias veces el segundo 0):
          // ahí el líquido se queda quieto, porque la simulación divide por dt. Si el tema vuelve atrás, sigue con un paso normal.
          let dt = m.tAnt == null || v.ahora < m.tAnt ? 1 / 30 : Math.min(0.1, v.ahora - m.tAnt);
          if (dt >= 0.004) { m.tAnt = v.ahora; mover(m, v, dt); } else dt = 0;
          camara(m, v, dt);
          dibujarGL(v, m);
          g.drawImage(GL.cv, 0, 0, W, H);
        } else dibujar2D(g, v);
        textos(g, v, m);
      },
    });
  },
});
