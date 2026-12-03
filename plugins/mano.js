// MANO: una herramienta para tocar y grabar con la mano apoyada en la pantalla, como en un instrumento.
// - Los 8 instrumentos están siempre a mano, sin cambiar de grupo. Con la mano quieta, cada dedo tiene el suyo:
//   pulgar BOMBO (el más grande), índice CAJA, medio HI-HAT, anular PERCU y meñique BAJO. Moviendo un poco los dedos
//   se llega a los tres verdes: GUITARRA y ACORDES del lado de la palma, MELODÍA más allá de las puntas.
// - Los cambios están en el mismo lugar: mantené apretado cualquier almohadilla y deslizá el dedo a los costados para
//   elegir su sonido (estilo). Al soltar queda.
// - En los melódicos, la altura sale de dónde apoyás el dedo: arriba agudo, abajo grave. Si lo deslizás, va tocando
//   cada nota que cruza.
// - Al lado del pulgar: BORRAR, ↶ deshacer, LOOP (el grande), ■ parar y ⋯ más (corregir el loop, clic, acomodar la mano).
// - Arriba, al lado de GRILLA, el track que suena con el nombre de su parte (Estrofa, Estribillo...). Deslizarlo a los
//   costados pasa al track anterior o al siguiente (entra al terminar el compás); tocarlo abre los 8 tracks para elegir
//   uno y ponerle nombre a su parte.
// - Arriba de los dedos, una fila de perillas con los efectos de todo el tema: FILTRO (a la izquierda deja los graves,
//   a la derecha los agudos), REVERB, ECO, LO-FI y VINILO. Se giran arrastrando para arriba o para abajo; dos toques
//   las vuelven a cero. Quedan guardadas con el tema y salen en Descargar. Si los dedos quedan muy arriba, la fila va abajo.
// - Lo que tocás queda en la grilla en el paso más cercano, pero suena en el momento exacto en que lo tocaste.
// - LOOP: graba mientras lo mantenés apretado (si la música estaba quieta, arranca). Lo que toques en las almohadillas se
//   suma al loop y queda sonando; al soltarlo deja de grabar y la música sigue. Si lo mantenés más de un compás, sigue
//   grabando en el track siguiente (el próximo vacío, con los mismos instrumentos), y esos tracks después suenan seguidos,
//   como una frase larga. Alrededor de LOOP, un anillo marca por dónde va el compás.
// - Corregir sin ver la grilla: con BORRAR apretado, un toque en un instrumento lo vacía; si mantenés el instrumento, se
//   borra solo lo que va pasando (la parte que salió mal) y después lo grabás de nuevo con LOOP. Dos toques en BORRAR
//   vacían todo el loop. ↶ deshace (cada grabación y cada borrado), mantener ↶ rehace. En ⋯, AL TIEMPO acomoda lo
//   grabado justo en los pasos.
// - Las almohadillas que tienen ritmo en el track llevan un punto y se iluminan cuando suenan.
// - Micrófono: en el rincón libre, ● para grabar y abajo tres sonidos (1, 2 y 3). Grabar está aparte para no confundirse:
//   los sonidos suenan mientras los mantenés apretados (más tiempo apretado, más se escucha) y ● graba en el último que
//   tocaste (el número rojo): un toque empieza y otro termina, hasta 8 segundos. Después, mantené apretado cualquier
//   instrumento y elegí MIC 1, 2 o 3 entre sus sonidos.
// - Con LOOP grabando, tocar un sonido lo suma al loop como un instrumento más (en la fila que ya lo tenía o en una
//   libre), y ● graba con el micrófono en tiempo (hasta un compás): ese sonido queda en el loop en el momento justo.
// - GRILLA lleva a la grilla de PAMPAD sin cortar la música (ahí se ve todo lo grabado, cada nota corrida según cuándo
//   se tocó); el botón MANO de abajo vuelve.
// - "Acomodar" (en ⋯): cada almohadilla y cada botón se arrastra para moverlo y se agranda o achica con el punto amarillo
//   de su borde o pellizcando con dos dedos. "5 dedos" es un atajo: apoyás los 5 dedos y todo se acomoda a tu mano, y
//   después se ajusta a mano. Lo que acomodes queda guardado en el equipo.
// - ■ para la música. Si grabaste algo, te pide un nombre y queda en Mis beats (y si ocupa varios tracks, arma la canción).
// - En la compu: Espacio bombo, F caja, D hi-hat, S percu, A bajo, J guitarra, K acordes, L melodía; ← → cambian el
//   sonido del último que tocaste, R (mantenida) es LOOP, [ y ] cambian de track, Z deshace, X (mantenida) es BORRAR y Esc cierra.
GREENPAD.plugin({
  id: 'mano',
  nombre: 'Mano',
  autor: 'PAMPAD',
  version: '4.4',
  tipo: 'herramienta',
  descripcion: 'Tocá con la mano apoyada en la pantalla: los 8 instrumentos a mano, un solo botón LOOP que graba mientras lo mantenés (y pasa al track siguiente si dura más de un compás), los tracks con el nombre de su parte, BORRAR para corregir una parte sin ver la grilla, deshacer, 3 sonidos propios con el micrófono (grabar va aparte, con ●; los sonidos suenan mientras los mantenés) y perillas de efectos. Todo queda en la grilla, respetando el tiempo de lo que tocás.',
  setup(gp) {
    const NECESITA = ['ultimaGrabacion', 'usarGrabacion', 'tocarGrabacion', 'misGrabaciones', 'efectos', 'enVivo', 'grabarEnVivo', 'siguiente', 'estilos', 'elegirEstilo', 'estiloDe', 'ponerCancion', 'guardarComo', 'modoCancion', 'parar', 'marcarDeshacer', 'deshacer', 'rehacer', 'alTiempo', 'partes', 'nombrarParte', 'cancelarSiguiente'];
    // la distribución, en proporción de la pantalla (mano derecha), tal como se dibujó:
    // t: tipo (d: dedo, v: verde, p: punto) · r: radio en proporción del ancho
    const LUGARES = [
      { k: 'pul', t: 'd', p: 'BD', x: 0.426, y: 0.880, r: 0.185 },        // pulgar
      { k: 'ind', t: 'd', p: 'SN', x: 0.205, y: 0.622, r: 0.098 },        // índice
      { k: 'med', t: 'd', p: 'HH', x: 0.361, y: 0.355, r: 0.098 },        // medio
      { k: 'anu', t: 'd', p: 'PC', x: 0.630, y: 0.165, r: 0.098 },        // anular
      { k: 'men', t: 'd', p: 'BS', x: 0.875, y: 0.215, r: 0.092 },        // meñique
      { k: 'v1', t: 'v', p: 'LD', x: 0.208, y: 0.117, r: 0.148 },         // más allá de las puntas
      { k: 'v2', t: 'v', p: 'GT', x: 0.787, y: 0.375, r: 0.148 },         // del lado de la palma
      { k: 'v3', t: 'v', p: 'CH', x: 0.787, y: 0.640, r: 0.148 },
      { k: 'gom', t: 'p', x: 0.085, y: 0.600, r: 0.05 },                  // al lado del pulgar: borrar, deshacer, LOOP (el grande), parar y más
      { k: 'des', t: 'p', x: 0.085, y: 0.700, r: 0.036 },
      { k: 'rec', t: 'p', x: 0.085, y: 0.795, r: 0.062 },
      { k: 'fin', t: 'p', x: 0.088, y: 0.885, r: 0.036 },
      { k: 'mas', t: 'p', x: 0.083, y: 0.953, r: 0.036 },
      { k: 'grb', t: 'p', x: 0.915, y: 0.722, r: 0.04 },                  // ● grabar, arriba de los tres sonidos del micrófono
      { k: 'mic1', t: 'p', x: 0.915, y: 0.802, r: 0.036 },                // los tres sonidos del micrófono, en el rincón libre
      { k: 'mic2', t: 'p', x: 0.915, y: 0.880, r: 0.036 },
      { k: 'mic3', t: 'p', x: 0.915, y: 0.953, r: 0.036 },
    ];
    const DEDOS = LUGARES.slice(0, 5);
    const NOMBRE = { BD: 'BOMBO', SN: 'CAJA', HH: 'HI-HAT', PC: 'PERCU', BS: 'BAJO', GT: 'GUITARRA', CH: 'ACORDES', LD: 'MELODÍA' };
    const COLOR = { BD: '#3ee08a', SN: '#2ee6d6', HH: '#c6f43a', PC: '#ffae5c', BS: '#9be7c4', GT: '#6fc3ff', CH: '#ff8fb1', LD: '#b49cff' };
    const ORDEN = ['BD', 'SN', 'HH', 'PC', 'BS', 'GT', 'CH', 'LD'];
    const MEL = { BS: 1, GT: 1, CH: 1, LD: 1 }, LETRAS = 'ABCDEFGH';
    const TECLA = { ' ': 'BD', f: 'SN', d: 'HH', s: 'PC', a: 'BS', j: 'GT', k: 'CH', l: 'LD' };
    const CLAVE = 'greenpad.mano.v2';

    gp.estilo(`
.mano{position:fixed;inset:0;z-index:60;color:#eef6f1;font-family:inherit;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;opacity:0;transition:opacity .2s;
  /* tapete oscuro: goma mate con estrías finas en diagonal, grano y las esquinas en sombra */
  background-color:#0a0f0c;
  background-image:radial-gradient(130% 95% at 50% 45%,transparent 50%,rgba(0,0,0,.55)),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.07'/%3E%3C/svg%3E"),
    repeating-linear-gradient(45deg,rgba(255,255,255,.035) 0 1px,transparent 1px 6px),
    linear-gradient(135deg,#16231b,#080c0a 70%);
  background-size:100% 100%,180px 180px,auto,100% 100%}
.mano.on{opacity:1}
.mano *{box-sizing:border-box}
.mano button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mano .mano-x{flex:none;width:34px;height:34px;border-radius:17px;background:rgba(255,255,255,.07);font-size:18px;line-height:34px;text-align:center}
.mano .mano-gr{flex:none;height:34px;padding:0 10px;border-radius:17px;background:rgba(255,255,255,.07);font-size:10.5px;font-weight:800;letter-spacing:.08em;color:#cfe0d6;display:flex;align-items:center;gap:5px}
.mano .mano-gr svg{width:13px;height:13px;fill:currentColor}
.mano .mano-tk{flex:none;width:66px;height:38px;border-radius:12px;background:rgba(255,255,255,.07);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;touch-action:none;line-height:1.1}
.mano .mano-tk b{font-size:15px;font-weight:800;color:#dcff00;letter-spacing:.04em}
.mano .mano-tk small{font-size:9px;font-weight:700;color:#a7bbb0;max-width:62px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mano .mano-tk.pend b{animation:manoTk .5s steps(2) infinite}
@keyframes manoTk{50%{opacity:.35}}
.mano-tgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.mano .mano-tgrid button{height:58px;border-radius:12px;background:#18241e;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;position:relative}
.mano .mano-tgrid button b{font-size:18px;color:#cfe0d6}
.mano .mano-tgrid button small{font-size:10.5px;color:#8fa69a;max-width:92%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mano .mano-tgrid button.has b{color:#e8f2ec}
.mano .mano-tgrid button.has::after{content:"";position:absolute;top:7px;right:8px;width:6px;height:6px;border-radius:50%;background:#3ee08a}
.mano .mano-tgrid button.cur{background:#dcff00}
.mano .mano-tgrid button.cur b,.mano .mano-tgrid button.cur small{color:#0a120e}
.mano .mano-tgrid button.pend{box-shadow:inset 0 0 0 2px #dcff00}
.mano .mano-tgrid button.sel{outline:2px solid #3ee08a;outline-offset:2px}
.mano-partes{display:flex;flex-wrap:wrap;gap:6px}
.mano .mano-partes button{height:34px;padding:0 12px;border-radius:17px;background:#18241e;font-size:13px;font-weight:800;color:#b9cbc1}
.mano .mano-partes button.on{background:#3ee08a;color:#062012}
.mano-volver{position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom) + 14px);z-index:16;display:none;align-items:center;gap:6px;height:44px;padding:0 16px;border:0;border-radius:22px;
  background:#0f1813;color:#dcff00;font:inherit;font-size:12px;font-weight:800;letter-spacing:.1em;box-shadow:0 6px 20px rgba(0,0,0,.4),inset 0 0 0 1.5px rgba(220,255,0,.5);cursor:pointer}
.mano-volver.on{display:flex}
.mano-volver.grab{color:#fff;background:#ff4b4b;box-shadow:0 6px 20px rgba(0,0,0,.4)}
.mano-perillas{position:absolute;left:0;right:0;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:4px;padding:6px 10px}
.mano-perillas.arriba{top:env(safe-area-inset-top)}
.mano-perillas.abajo{bottom:env(safe-area-inset-bottom)}
.mano-per{flex:1;max-width:66px;display:flex;flex-direction:column;align-items:center;gap:1px;touch-action:none;cursor:ns-resize}
.mano-per{min-width:0}
.mano-per svg{width:100%;max-width:44px;height:auto;aspect-ratio:1;overflow:visible}
.mano-per .pista{fill:none;stroke:rgba(255,255,255,.1);stroke-width:3.5;stroke-linecap:round}
.mano-per .arco{fill:none;stroke:var(--c);stroke-width:3.5;stroke-linecap:round}
.mano-per .cuerpo{fill:#121a16;stroke:rgba(255,255,255,.08)}
.mano-per .marca{stroke:#e8f2ec;stroke-width:2.5;stroke-linecap:round}
.mano-per b{font-size:9.5px;font-weight:800;letter-spacing:.1em;color:rgba(238,246,241,.6)}
.mano-per.on b{color:var(--c)}
.mano-per.mueve .cuerpo{fill:#1b2620}
.mano-pad{position:absolute;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;text-align:center;z-index:2;
  background:radial-gradient(circle at 50% 35%,color-mix(in srgb,var(--c) 26%,#0c1410),#0a100d 75%);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c) 70%,transparent);
  transition:transform .08s,box-shadow .15s;transform:translate(-50%,-50%)}
.mano-pad.v{background:radial-gradient(circle at 50% 35%,color-mix(in srgb,var(--c) 18%,#0c1410),#0a100d 80%);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--c) 50%,transparent)}
.mano-pad.late{box-shadow:inset 0 0 0 2.5px var(--c),0 0 18px 0 color-mix(in srgb,var(--c) 40%,transparent)}
.mano-pad b{font-size:11.5px;font-weight:800;letter-spacing:.08em;color:var(--c)}
.mano-pad small{font-size:10px;color:#a7bbb0;max-width:84%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mano-pad.tq{transform:translate(-50%,-50%) scale(.93);box-shadow:inset 0 0 0 3px var(--c),0 0 26px 2px color-mix(in srgb,var(--c) 55%,transparent)}
.mano-pad.elige{box-shadow:inset 0 0 0 3px #fff,0 0 30px 4px color-mix(in srgb,var(--c) 50%,transparent)}
.mano-pad .al{position:absolute;inset:14% 24%;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none;opacity:.32}
.mano-pad .al i{height:1px;background:var(--c)}
.mano-pad .al i.on{height:3px;border-radius:2px}
.mano-pt{position:absolute;border-radius:50%;transform:translate(-50%,-50%);background:rgba(255,255,255,.07);transition:box-shadow .1s;display:grid;place-items:center;font-size:13px;font-weight:800;color:#cfe0d6;z-index:2}
.mano-pt.tq{background:rgba(255,255,255,.18)}
.mano-pt[data-k=rec]{color:#ff6b6b;box-shadow:inset 0 0 0 2px #ff4b4b;font-size:11px;letter-spacing:.08em;--rc:rgba(255,255,255,.4)}
.mano-pt[data-k=rec]::before{content:"";position:absolute;inset:-6px;border-radius:50%;pointer-events:none;background:conic-gradient(var(--rc) calc(var(--pr,0) * 360deg),transparent 0);
  -webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2.5px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2.5px))}
.mano.grab .mano-pt[data-k=rec]{background:#ff4b4b;color:#fff;--rc:#ff4b4b}
.mano.grab .mano-pt[data-k=rec].tic{box-shadow:0 0 0 7px rgba(255,75,75,.25)}
.mano-pt[data-k=des]{font-size:17px}
.mano-pt[data-k=gom]{font-size:8.5px;letter-spacing:.04em;color:#ff8f8f;box-shadow:inset 0 0 0 1.5px rgba(255,107,107,.55)}
.mano.goma .mano-pt[data-k=gom]{background:#ff4b4b;color:#fff;box-shadow:0 0 0 6px rgba(255,75,75,.22)}
.mano.goma .mano-pad{box-shadow:inset 0 0 0 2px rgba(255,90,90,.75)}
.mano.goma .mano-pad b{color:#ff9d9d}
.mano.goma .mano-pad.borra{background:radial-gradient(circle at 50% 40%,rgba(255,75,75,.42),#1a0d0d 78%);box-shadow:inset 0 0 0 3px #ff4b4b,0 0 22px 2px rgba(255,75,75,.4)}
.mano-pad.suena::after{content:"";position:absolute;top:8%;left:50%;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:var(--c);opacity:.85}
@keyframes manoLat{50%{box-shadow:0 0 0 7px rgba(255,75,75,.2)}}
.mano-pt.mic{font-size:0;color:#cfe0d6}
.mano-pt.mic svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
.mano-pt.mic i{position:absolute;right:-3px;top:-3px;min-width:15px;height:15px;border-radius:8px;background:#22302a;font-size:9.5px;font-style:normal;font-weight:800;line-height:15px;text-align:center;color:#cfe0d6}
.mano-pt.mic.lleno{box-shadow:inset 0 0 0 1.5px #dcff00;color:#dcff00}
.mano-pt.mic.sel i{background:#ff4b4b;color:#fff}
.mano-pt.mic.suena{background:rgba(220,255,0,.25);transform:translate(-50%,-50%) scale(.93)}
.mano-pt.grb{color:#ff6b6b;font-size:17px;box-shadow:inset 0 0 0 1.5px rgba(255,107,107,.6)}
.mano-pt.grb i{position:absolute;right:-3px;top:-3px;min-width:15px;height:15px;border-radius:8px;background:#ff4b4b;font-size:9.5px;font-style:normal;font-weight:800;line-height:15px;text-align:center;color:#fff}
.mano-pt.grb.grabando{background:#ff4b4b;color:#fff;animation:manoLat 1s infinite}
.mano-pt.grb.grabando i{background:#fff;color:#ff4b4b}
.mano-burb{position:absolute;z-index:4;transform:translate(-50%,-100%);padding:8px 12px;border-radius:14px;background:#f2f6f3;color:#0a120e;font-size:13px;font-weight:800;white-space:nowrap;
  display:none;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(0,0,0,.45);pointer-events:none}
.mano-burb.on{display:flex}
.mano-burb i{font-style:normal;font-size:18px;opacity:.45}
.mano-burb span{display:flex;flex-direction:column;align-items:center;line-height:1.15}
.mano-burb small{font-size:9.5px;letter-spacing:.1em;opacity:.55}
.mano.edita .mano-pad,.mano.edita .mano-pt{outline:1.5px dashed rgba(220,255,0,.6);outline-offset:3px;cursor:move}
.mano.edita .mano-pad.tq,.mano.edita .mano-pt.tq{outline-color:#dcff00}
.mano.edita .mano-perillas{visibility:hidden}
.mano-asa{display:none;position:absolute;right:0;bottom:0;width:24px;height:24px;transform:translate(28%,28%);border-radius:50%;background:#dcff00;box-shadow:0 2px 8px rgba(0,0,0,.45);z-index:3;cursor:nwse-resize}
.mano-asa::after{content:"";position:absolute;left:7px;top:7px;width:8px;height:8px;border-right:2px solid #0a120e;border-bottom:2px solid #0a120e}
.mano.edita .mano-asa{display:block}
.mano-edit{position:absolute;left:8px;right:8px;z-index:5;display:none;flex-direction:column;gap:7px;padding:9px 10px;border-radius:14px;background:rgba(15,24,19,.96);box-shadow:0 8px 24px rgba(0,0,0,.45)}
.mano-edit.arriba{top:calc(env(safe-area-inset-top) + 6px)}
.mano-edit.abajo{bottom:calc(env(safe-area-inset-bottom) + 6px)}
.mano.edita .mano-edit{display:flex}
.mano-edit p{margin:0;font-size:12px;line-height:1.35;color:#cfe0d6;text-align:center}
.mano-edit .bs{display:flex;gap:6px}
.mano .mano-edit button{flex:1;height:34px;border-radius:10px;background:#18241e;font-size:12px;font-weight:800;color:#cfe0d6}
.mano .mano-edit button.pri{background:#dcff00;color:#0a120e}
.mano-calib{position:absolute;inset:0;z-index:6;background:rgba(5,8,6,.95);display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:30px}
.mano-calib.on{display:flex}
.mano-calib b{font-size:20px}
.mano-calib p{margin:0;max-width:300px;font-size:14px;color:#9fb3a8;line-height:1.5}
.mano-calib .dot{position:absolute;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;box-shadow:inset 0 0 0 2px #dcff00;background:rgba(220,255,0,.14)}
.mano-hoja{position:absolute;left:0;right:0;bottom:0;z-index:5;padding:20px 18px calc(env(safe-area-inset-bottom) + 18px);background:#0f1813;border-radius:20px 20px 0 0;
  box-shadow:0 -10px 40px rgba(0,0,0,.5);transform:translateY(105%);transition:transform .25s;display:flex;flex-direction:column;gap:12px}
.mano-hoja.on{transform:none}
.mano-hoja b{font-size:17px}
.mano-hoja input[type=text]{width:100%;height:46px;border-radius:12px;border:0;padding:0 14px;font:inherit;font-size:16px;background:#18241e;color:#e8f2ec;outline:none;box-shadow:inset 0 0 0 1.5px #22302a}
.mano-hoja input[type=text]:focus{box-shadow:inset 0 0 0 2px #3ee08a}
.mano-hoja label{display:flex;gap:10px;align-items:center;font-size:13.5px;color:#a7bbb0}
.mano-hoja label input{width:20px;height:20px;accent-color:#3ee08a}
.mano-hoja .bs{display:flex;gap:10px}
.mano .mano-hoja .bs button{flex:1;height:46px;border-radius:12px;font-weight:800;font-size:14px;background:#18241e}
.mano .mano-hoja .bs button.pri{background:#3ee08a;color:#062012}
.mano-fila{display:flex;align-items:center;gap:8px;font-size:13.5px;color:#a7bbb0}
.mano-fila span{flex:1}
.mano .mano-op{height:34px;min-width:44px;padding:0 12px;border-radius:17px;background:#18241e;font-size:13px;font-weight:800;color:#b9cbc1}
.mano .mano-op.on{background:#3ee08a;color:#062012}
`);

    // ---------- estado ----------
    // mano: 'der' o 'izq' · pos: los 5 dedos apoyados (en proporción de la pantalla), o null para la distribución de la foto
    let G = { mano: 'der', pos: null, clic: true };
    try { const x = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (x) G = Object.assign(G, x); } catch {}
    const guardarPref = () => { try { localStorage.setItem(CLAVE, JSON.stringify(G)); } catch {} };
    const E = { abierta: false, ultima: 'BD', grab: false, ses: null, track: 'A', toques: new Map(), alturas: {}, marcado: false, hubo: false, goma: null, cadena: null, prox: null, volver: null, mics: [false, false, false], micDe: {}, sel: 1, rec: null };
    let raiz = null, el = {};
    const falta = () => NECESITA.filter(k => typeof gp[k] !== 'function');

    // ---------- armar la pantalla ----------
    function armar() {
      raiz = document.createElement('div'); raiz.className = 'mano'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-label', 'Mano');
      raiz.innerHTML = `
<div class="mano-perillas arriba"><button class="mano-tk" data-a="tracks" aria-label="Track y parte: deslizá para cambiar, tocá para ver todos"><b>A</b><small></small></button><button class="mano-gr" data-a="grilla" aria-label="Ver la grilla"><svg viewBox="0 0 16 16"><rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1.2"/><rect x="9" y="1.5" width="5.5" height="5.5" rx="1.2"/><rect x="1.5" y="9" width="5.5" height="5.5" rx="1.2"/><rect x="9" y="9" width="5.5" height="5.5" rx="1.2"/></svg></button><button class="mano-x" data-a="cerrar" aria-label="Cerrar">×</button></div>
<div class="mano-capa"></div>
<div class="mano-edit arriba"><p>Arrastrá para mover. El punto amarillo (o pellizcar) cambia el tamaño.</p><div class="bs"><button data-a="original">Como al principio</button><button data-a="dedos">5 dedos</button><button class="pri" data-a="listo">Listo</button></div></div>
<div class="mano-burb"><i>‹</i><span><small></small><b></b></span><i>›</i></div>
<div class="mano-calib"><b>Apoyá la mano</b><p>Poné los 5 dedos sobre la pantalla, cómodos, como si fueras a tocar. Los dedos van a quedar justo ahí y el resto se acomoda alrededor. Después lo podés ajustar a mano.</p><button class="mano-op" data-a="calibCancelar">Cancelar</button></div>
<div class="mano-hoja hoja-mas">
  <b>Más</b>
  <div class="mano-fila"><span>Corregir el loop</span><button class="mano-op" data-a="altiempo">Al tiempo</button><button class="mano-op" data-a="vaciar">Vaciar</button><button class="mano-op" data-a="rehacer">↷</button></div>
  <div class="mano-fila"><span>Clic en cada tiempo al grabar</span><button class="mano-op" data-a="clic">Sí</button></div>
  <div class="mano-fila"><span>Mano</span><button class="mano-op" data-a="der">Derecha</button><button class="mano-op" data-a="izq">Izquierda</button></div>
  <div class="bs"><button data-a="original">Como al principio</button><button class="pri" data-a="acomodar">Acomodar</button></div>
</div>
<div class="mano-hoja hoja-trk">
  <b>Tracks</b>
  <div class="mano-tgrid"></div>
  <div class="mano-fila"><span class="mano-tsel">Parte del track A</span></div>
  <div class="mano-partes"></div>
  <div class="bs"><button class="pri" data-a="trkListo">Listo</button></div>
</div>
<div class="mano-hoja hoja-nombre">
  <b>Ponele nombre</b>
  <input type="text" maxlength="60" placeholder="Nombre del tema" aria-label="Nombre del tema">
  <label><input type="checkbox" checked> <span class="mano-resumen">Armar la canción con lo grabado</span></label>
  <div class="bs"><button data-a="seguir">Seguir tocando</button><button class="pri" data-a="guardar">Guardar</button></div>
</div>`;
      gp.zona('pantalla').appendChild(raiz);
      const q = (s) => raiz.querySelector(s);
      el = { capa: q('.mano-capa'), fila: q('.mano-perillas'), edit: q('.mano-edit'),
        burb: q('.mano-burb'), calib: q('.mano-calib'), mas: q('.hoja-mas'), hoja: q('.hoja-nombre'), trk: q('.hoja-trk'), tk: q('.mano-tk'),
        nombre: q('.hoja-nombre input[type=text]'), armarCancion: q('.hoja-nombre input[type=checkbox]'), resumen: q('.mano-resumen') };
      armarPerillas();
      // el botón para volver a Mano desde la grilla
      el.volver = document.createElement('button'); el.volver.className = 'mano-volver'; el.volver.type = 'button';
      el.volver.innerHTML = '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 8V3.5a1 1 0 012 0V7M7 6.5V2.5a1 1 0 012 0V7M9 6.5V3.5a1 1 0 012 0v5.5c0 3-2 5-4.5 5S3 12 2.5 10.5L1.8 8.6a1 1 0 011.8-.8L5 9.5"/></svg>MANO';
      el.volver.addEventListener('click', volver);
      gp.zona('pantalla').appendChild(el.volver);
      raiz.addEventListener('click', alClic);
      el.capa.addEventListener('pointerdown', apoyar);
      el.fila.addEventListener('pointerdown', girarEmpieza);
      el.tk.addEventListener('pointerdown', tkAbajo);
      raiz.addEventListener('pointermove', mover);
      raiz.addEventListener('pointerup', soltar); raiz.addEventListener('pointercancel', soltar);
      el.calib.addEventListener('touchstart', calibrar, { passive: false });
      addEventListener('resize', () => { if (E.abierta) armarPads(); });
      addEventListener('keydown', teclas, true);
      addEventListener('keyup', (e) => {
        const k = e.key.toLowerCase();
        if (E.goma === 'tecla' && k === 'x') gomaArriba();
        if (k === 'r' && E.toques.has('teclaR')) { E.toques.delete('teclaR'); loopArriba(); }
      }, true);
    }

    // ---------- dónde va cada cosa ----------
    // sin acomodar: la distribución de la foto (espejada para la izquierda). Acomodada: los dedos donde se apoyaron y el
    // resto movido, girado y escalado igual que la mano (el mejor ajuste entre la mano de la foto y la apoyada)
    function lugares() {
      const W = innerWidth, H = innerHeight, esp = G.mano === 'izq';
      const base = LUGARES.map(L => ({ ...L, x: (esp ? 1 - L.x : L.x) * W, y: L.y * H, r: L.r * W }));
      if (G.custom) return base.map(L => { const c = G.custom[L.k]; return c ? { ...L, x: c[0] * W, y: c[1] * H, r: c[2] * W, fijo: true } : L; });   // acomodado a mano
      if (!G.pos) return base;
      const A = DEDOS.map((_, i) => [base[i].x, base[i].y]), B = G.pos.map(([x, y]) => [x * W, y * H]);
      const ca = A.reduce((s, p) => [s[0] + p[0] / 5, s[1] + p[1] / 5], [0, 0]), cb = B.reduce((s, p) => [s[0] + p[0] / 5, s[1] + p[1] / 5], [0, 0]);
      let re = 0, im = 0, nn = 0;                                            // k = Σ conj(a)·b / Σ|a|² (en números complejos)
      for (let i = 0; i < 5; i++) { const ax = A[i][0] - ca[0], ay = A[i][1] - ca[1], bx = B[i][0] - cb[0], by = B[i][1] - cb[1]; re += ax * bx + ay * by; im += ax * by - ay * bx; nn += ax * ax + ay * ay; }
      let kr = re / nn, ki = im / nn; const esc = Math.hypot(kr, ki), e2 = Math.min(1.5, Math.max(0.65, esc)); kr *= e2 / esc; ki *= e2 / esc;
      return base.map((L, i) => {
        if (i < 5) return { ...L, x: B[i][0], y: B[i][1], r: L.r * e2 };
        const ax = L.x - ca[0], ay = L.y - ca[1];
        return { ...L, x: cb[0] + kr * ax - ki * ay, y: cb[1] + ki * ax + kr * ay, r: L.r * e2 };
      });
    }
    function armarPads() {
      el.capa.innerHTML = '';
      const W = innerWidth, H = innerHeight;
      const P = lugares();
      P.forEach(L => { if (L.fijo) { L.r = Math.max(L.t === 'p' ? 16 : 24, Math.min(120, L.r)); return; } L.r = L.k === 'rec' ? Math.max(28, Math.min(38, L.r)) : L.k === 'gom' ? Math.max(23, Math.min(29, L.r)) : L.t === 'p' ? Math.max(19, Math.min(26, L.r)) : Math.max(L.k === 'pul' ? 44 : 30, Math.min(L.k === 'pul' ? 92 : 70, L.r)); });
      // la fila de perillas: arriba de los dedos, salvo que los dedos lleguen muy arriba y abajo haya más lugar
      const dd = P.filter(L => L.t === 'd'), alto = Math.min(...dd.map(L => L.y - L.r)), bajo = H - Math.max(...dd.map(L => L.y + L.r));
      const abajo = alto < 78 && bajo > alto;
      el.fila.classList.toggle('arriba', !abajo); el.fila.classList.toggle('abajo', abajo);
      const fh = el.fila.offsetHeight || 70, top = abajo ? 6 : fh + 4, fondo = abajo ? H - fh - 4 : H - 3;
      // que no se salgan ni se pisen: los dedos quedan quietos y lo demás se corre
      for (let it = 0; it < 30; it++) {
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
          const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = a.r + b.r + 6 - d;
          if (m <= 0) continue;
          if (a.fijo && b.fijo) continue;
          const fa = a.t === 'd' || a.fijo ? 0 : b.t === 'd' || b.fijo ? 1 : 0.5, fb = 1 - fa;
          a.x -= dx / d * m * fa; a.y -= dy / d * m * fa; b.x += dx / d * m * fb; b.y += dy / d * m * fb;
        }
        for (const L of P) { if (L.t === 'd' || L.fijo) continue; L.x = Math.min(W - L.r - 3, Math.max(L.r + 3, L.x)); L.y = Math.min(fondo - L.r, Math.max(top + L.r, L.y)); }   // los dedos (y lo acomodado a mano) quedan donde están
      }
      E.pads = {}; E.geo = P;
      for (const L of P) if (L.fijo) { L.x = Math.min(W - L.r * 0.3, Math.max(L.r * 0.3, L.x)); L.y = Math.min(H - L.r * 0.3, Math.max(L.r * 0.3, L.y)); }
      for (const L of P) {
        const b = document.createElement('div'); b.dataset.k = L.k;
        b.style.left = L.x + 'px'; b.style.top = L.y + 'px'; b.style.width = b.style.height = L.r * 2 + 'px';
        if (L.t === 'p' && L.k.startsWith('mic')) {
          const n = +L.k[3]; b.className = 'mano-pt mic' + (E.mics[n - 1] ? ' lleno' : '') + (E.sel === n ? ' sel' : ''); b.dataset.k = L.k;
          b.innerHTML = `<svg viewBox="0 0 16 16"><rect x="5.5" y="1.8" width="5" height="8" rx="2.5"/><path d="M3.2 7.6a4.8 4.8 0 009.6 0M8 12.4v2.2"/></svg><i>${n}</i>`;
          b.setAttribute('aria-label', 'Sonido ' + n + ' del micrófono: suena mientras lo mantenés apretado');
        }
        else if (L.k === 'grb') { b.className = 'mano-pt grb' + (E.rec ? ' grabando' : ''); b.innerHTML = `●<i>${E.sel}</i>`; b.setAttribute('aria-label', 'Grabar con el micrófono: un toque empieza y otro termina'); }
        else if (L.t === 'p') { b.className = 'mano-pt'; b.dataset.k = L.k; b.textContent = { rec: 'LOOP', des: '↶', fin: '■', gom: 'BORRAR' }[L.k] || '⋯'; b.setAttribute('aria-label', { rec: 'LOOP: grabar lo que tocás', des: 'Deshacer (mantené para rehacer)', fin: 'Parar', gom: 'Borrar: mantenelo y tocá un instrumento' }[L.k] || 'Más'); }
        else {
          b.className = 'mano-pad' + (L.t === 'v' ? ' v' : ''); b.dataset.p = L.p; b.style.setProperty('--c', COLOR[L.p]);
          b.innerHTML = '<div class="al"></div><b></b><small></small>';
          for (let i = 0; i < 8; i++) b.querySelector('.al').appendChild(document.createElement('i'));
          if (!MEL[L.p]) b.querySelector('.al').style.display = 'none';
          E.pads[L.p] = b;
        }
        el.capa.appendChild(b);
      }
      pintarPads(); pintarLoops();
      el.edit.classList.toggle('arriba', !abajo); el.edit.classList.toggle('abajo', abajo);
      if (E.edita) ponerAsas();
    }

    // ---------- las perillas de efectos ----------
    // el filtro va de -1 a 1 y está apagado en el medio; VINILO se prende y se apaga
    const PERILLAS = [
      { id: 'filtro', n: 'FILTRO', c: '#dcff00', min: -1 },
      { id: 'reverb', n: 'REVERB', c: '#6fc3ff', min: 0 },
      { id: 'eco', n: 'ECO', c: '#b49cff', min: 0 },
      { id: 'lofi', n: 'LO-FI', c: '#ffae5c', min: 0 },
      { id: 'vinilo', n: 'VINILO', c: '#ff8fb1', min: 0, llave: true },
    ];
    const ang = (v, min) => (min < 0 ? v * 135 : -135 + v * 270) * Math.PI / 180;   // 0 arriba, en el sentido del reloj
    const pto = (a, r) => [24 + Math.sin(a) * r, 24 - Math.cos(a) * r];
    function arco(a0, a1, r) { if (Math.abs(a1 - a0) < 0.01) return ''; const [x0, y0] = pto(a0, r), [x1, y1] = pto(a1, r), g = Math.abs(a1 - a0) > Math.PI ? 1 : 0; return `M${x0} ${y0}A${r} ${r} 0 ${g} 1 ${x1} ${y1}`; }
    function armarPerillas() {
      const x = el.fila.querySelector('.mano-gr');
      for (const K of PERILLAS) {
        const d = document.createElement('div'); d.className = 'mano-per'; d.dataset.f = K.id; d.style.setProperty('--c', K.c);
        d.innerHTML = `<svg viewBox="0 0 48 48"><path class="pista" d="${arco(-135 * Math.PI / 180, 135 * Math.PI / 180, 20)}"/><path class="arco"/><circle class="cuerpo" cx="24" cy="24" r="14"/><line class="marca"/></svg><b>${K.n}</b>`;
        d.setAttribute('role', 'slider'); d.setAttribute('aria-label', K.n);
        el.fila.insertBefore(d, x);
      }
    }
    function pintarPerillas() {
      let fx; try { fx = gp.efectos(); } catch { return; }
      for (const K of PERILLAS) {
        const d = el.fila.querySelector(`[data-f=${K.id}]`), v = K.llave ? (fx[K.id] ? 1 : 0) : +fx[K.id] || 0;
        const a = ang(v, K.min), a0 = K.min < 0 ? 0 : -135 * Math.PI / 180;
        d.querySelector('.arco').setAttribute('d', a >= a0 ? arco(a0, a, 20) : arco(a, a0, 20));
        const [x0, y0] = pto(a, 5), [x1, y1] = pto(a, 12), m = d.querySelector('.marca');
        m.setAttribute('x1', x0); m.setAttribute('y1', y0); m.setAttribute('x2', x1); m.setAttribute('y2', y1);
        d.classList.toggle('on', Math.abs(v) > 0.01);
        d.querySelector('b').textContent = K.id === 'filtro' && v < -0.01 ? 'GRAVES' : K.id === 'filtro' && v > 0.01 ? 'AGUDOS' : K.n;
        d.setAttribute('aria-valuenow', Math.round(v * 100));
      }
    }
    // arrastrar para arriba sube y para abajo baja; dos toques seguidos la vuelven a cero
    E.per = new Map();
    function girarEmpieza(e) {
      const d = e.target.closest('.mano-per'); if (!d) return;
      e.preventDefault(); e.stopPropagation();
      try { d.setPointerCapture(e.pointerId); } catch {}
      const K = PERILLAS.find(k => k.id === d.dataset.f), fx = gp.efectos(), ahora = performance.now();
      if (K.llave) { gp.efectos({ vinilo: !fx.vinilo }); pintarPerillas(); return; }
      if (ahora - (d._ult || 0) < 320) { gp.efectos({ [K.id]: 0 }); pintarPerillas(); d._ult = 0; return; }
      d._ult = ahora;
      E.per.set(e.pointerId, { d, K, y0: e.clientY, v0: +fx[K.id] || 0, pend: null });
      d.classList.add('mueve');
      d.onpointermove = (ev) => {
        const t = E.per.get(ev.pointerId); if (!t) return;
        const rango = t.K.min < 0 ? 2 : 1, v = Math.min(1, Math.max(t.K.min, t.v0 + (t.y0 - ev.clientY) / 150 * rango));
        const nv = Math.abs(v) < 0.03 && t.K.min < 0 ? 0 : v;              // el filtro se traba en el medio (apagado)
        if (t.pend == null) requestAnimationFrame(() => { gp.efectos({ [t.K.id]: t.pend }); t.pend = null; pintarPerillas(); });
        t.pend = nv;
      };
      d.onpointerup = d.onpointercancel = (ev) => { E.per.delete(ev.pointerId); d.classList.remove('mueve'); };
    }

    // ---------- acomodar a mano: mover y cambiar el tamaño ----------
    function ponerAsas() { raiz.querySelectorAll('.mano-capa .mano-pad,.mano-capa .mano-pt').forEach(b => { if (!b.querySelector('.mano-asa')) { const a = document.createElement('span'); a.className = 'mano-asa'; b.appendChild(a); } }); }
    function editar(on) {
      el.mas.classList.remove('on'); el.burb.classList.remove('on');
      if (on) { E.edita = true; raiz.classList.add('edita'); ponerAsas(); return; }
      guardarLugares(); E.edita = false; raiz.classList.remove('edita'); armarPads();
    }
    function guardarLugares() {
      const W = innerWidth, H = innerHeight, c = {};
      raiz.querySelectorAll('.mano-capa .mano-pad,.mano-capa .mano-pt').forEach(b => { const k = b.dataset.k; if (k) c[k] = [parseFloat(b.style.left) / W, parseFloat(b.style.top) / H, parseFloat(b.style.width) / 2 / W]; });
      G.custom = c; guardarPref();
    }
    function tam(b, r) { const min = b.classList.contains('mano-pt') ? 16 : 24; r = Math.max(min, Math.min(120, r)); b.style.width = b.style.height = r * 2 + 'px'; }
    function editaAbajo(e) {
      const b = e.target.closest('.mano-pad,.mano-pt'); if (!b) return;
      e.preventDefault(); try { raiz.setPointerCapture(e.pointerId); } catch {}
      b.classList.add('tq');
      // la barra de Acomodar se corre al otro lado si agarrás algo cerca de ella
      const H = innerHeight; if (e.clientY < H * 0.4) { el.edit.classList.remove('arriba'); el.edit.classList.add('abajo'); } else if (e.clientY > H * 0.6) { el.edit.classList.remove('abajo'); el.edit.classList.add('arriba'); }
      const r = parseFloat(b.style.width) / 2, otro = [...E.toques.values()].find(t => t.ed && t.b === b && t.ed !== 'pinza');
      if (otro) { E.toques.set(e.pointerId, { ed: 'pinza', b, otro, x: e.clientX, y: e.clientY, d0: Math.hypot(e.clientX - otro.x, e.clientY - otro.y) || 1, r0: r }); return; }   // dos dedos: pellizcar
      E.toques.set(e.pointerId, { ed: e.target.closest('.mano-asa') ? 'tam' : 'mover', b, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, cx: parseFloat(b.style.left), cy: parseFloat(b.style.top) });
    }
    function editaMueve(t, e) {
      t.x = e.clientX; t.y = e.clientY;
      const b = t.b, W = innerWidth, H = innerHeight;
      if (t.ed === 'mover') { b.style.left = Math.min(W - 8, Math.max(8, t.cx + e.clientX - t.sx)) + 'px'; b.style.top = Math.min(H - 8, Math.max(8, t.cy + e.clientY - t.sy)) + 'px'; }
      else if (t.ed === 'tam') tam(b, Math.hypot(e.clientX - parseFloat(b.style.left), e.clientY - parseFloat(b.style.top)) / 1.35);
      else if (t.ed === 'pinza') tam(b, t.r0 * Math.hypot(e.clientX - t.otro.x, e.clientY - t.otro.y) / t.d0);
    }

    // ---------- pintar ----------
    function estiloDe(p) {
      try {
        const l = gp.estilos(p).slice(), i = gp.estiloDe(p);
        E.mics.forEach((ok, k) => { if (ok) l.push({ indice: 'mic' + (k + 1), nombre: 'MIC ' + (k + 1), mic: k + 1 }); });
        let j = l.findIndex(y => y.indice === i);
        if (j >= 0 && /^grabaci/i.test(l[j].nombre) && E.micDe[p]) { const m = l.findIndex(y => y.mic === E.micDe[p]); if (m >= 0) j = m; }
        return { l, j: Math.max(0, j), n: j >= 0 ? l[j].nombre : '' };
      } catch { return { l: [], j: 0, n: '' }; }
    }
    function ponerSonido(p, x) {                                               // un estilo, o un micrófono grabado
      if (x.mic) { E.micDe[p] = x.mic; return Promise.resolve(gp.usarGrabacion(x.mic, p)).then(() => { gp.tocar(p); pintarPads(); }); }
      delete E.micDe[p]; gp.elegirEstilo(p, x.indice); gp.tocar(p); pintarPads(); return Promise.resolve();
    }
    function pintarPads() {
      for (const p of ORDEN) { const b = E.pads && E.pads[p]; if (!b) continue; b.querySelector('b').textContent = NOMBRE[p]; b.querySelector('small').textContent = estiloDe(p).n; }
    }
    // ---------- el track y su parte ----------
    const PARTES = ['Intro', 'Estrofa', 'Pre', 'Estribillo', 'Puente', 'Solo', 'Cierre'];
    function partes() { try { return gp.partes() || []; } catch { return []; } }
    function pintarEst() {
      if (!el.tk) return;
      const est = gp.estado() || {}, L = est.track || E.track, pn = est.pendiente, nm = partes()[LETRAS.indexOf(L)] || '';
      el.tk.querySelector('b').textContent = pn && pn !== L ? `${L}›${pn}` : L;
      el.tk.querySelector('small').textContent = pn && pn !== L ? (partes()[LETRAS.indexOf(pn)] || 'entra ' + pn) : (nm || 'Track ' + L);
      el.tk.classList.toggle('pend', !!pn && pn !== L);
      if (el.trk.classList.contains('on')) pintarTracks();
    }
    // ir a otro track: entra al terminar el compás (o ya, si está quieto). Si está vacío, con los mismos instrumentos
    function irA(L) {
      gp.modoCancion(false); E.cadena = null; E.volver = null;
      const est = gp.estado() || {};
      if (est.pendiente === L) gp.siguiente(L, vacio(L));                    // otra vez el que ya estaba pedido: no hace nada nuevo
      else if (L === est.track) gp.cancelarSiguiente();
      else gp.siguiente(L, vacio(L));
      pintarEst(); setTimeout(pintarLoops, 30);
    }
    function correr(dir) { const est = gp.estado() || {}, base = est.pendiente || est.track || E.track; irA(LETRAS[(LETRAS.indexOf(base) + dir + 8) % 8]); }
    // deslizar el botón del track: anterior o siguiente. Un toque abre los 8
    function tkAbajo(e) {
      e.stopPropagation(); const x0 = e.clientX, b = el.tk; b._des = false;
      try { b.setPointerCapture(e.pointerId); } catch {}
      b.onpointermove = (ev) => { const dx = ev.clientX - x0; if (Math.abs(dx) > 26) { b._des = true; correr(dx > 0 ? 1 : -1); b.onpointermove = null; } };
      b.onpointerup = b.onpointercancel = () => { b.onpointermove = null; };
    }
    function abrirTracks() { E.selT = (gp.estado() || {}).track || E.track; pintarTracks(); el.mas.classList.remove('on'); el.hoja.classList.remove('on'); el.trk.classList.add('on'); }
    function pintarTracks() {
      const est = gp.estado() || {}, pt = partes(), g = el.trk.querySelector('.mano-tgrid'), N = gp.notas();
      if (!g.children.length) LETRAS.split('').forEach(L => { const b = document.createElement('button'); b.dataset.a = 'ir'; b.dataset.l = L; b.innerHTML = '<b></b><small></small>'; g.appendChild(b); });
      [...g.children].forEach((b, i) => {
        const L = LETRAS[i]; b.querySelector('b').textContent = L; b.querySelector('small').textContent = pt[i] || ' ';
        b.classList.toggle('cur', L === est.track); b.classList.toggle('pend', L === est.pendiente); b.classList.toggle('sel', L === E.selT);
        b.classList.toggle('has', !!(N[i] && N[i].some(r => r.some(Boolean))));
      });
      el.trk.querySelector('.mano-tsel').textContent = `Parte del track ${E.selT}`;
      const w = el.trk.querySelector('.mano-partes'), nm = pt[LETRAS.indexOf(E.selT)] || '';
      if (!w.children.length) [...PARTES, 'Sin nombre'].forEach(n => { const b = document.createElement('button'); b.dataset.a = 'parte'; b.dataset.n = n === 'Sin nombre' ? '' : n; b.textContent = n; w.appendChild(b); });
      [...w.children].forEach(b => b.classList.toggle('on', b.dataset.n === nm && !!nm));
    }
    function pintarPaso(p) {                                                  // grabando, el punto rojo late en cada tiempo
      const r = E.pads && raiz.querySelector('.mano-pt[data-k=rec]'); if (!r || p < 0 || p % 4) return;
      r.classList.add('tic'); setTimeout(() => r.classList.remove('tic'), 110);
    }

    // ---------- tocar ----------
    function alturaDe(b, y) { const r = b.getBoundingClientRect(), f = 1 - (y - r.top - r.height * 0.14) / (r.height * 0.72); return Math.min(8, Math.max(1, Math.round(1 + f * 7))); }
    function golpe(b, y) {
      const p = b.dataset.p, n = MEL[p] ? alturaDe(b, y) : 0;
      if (E.grab) marcar();                                                 // grabando: lo que se toca se suma al loop
      gp.enVivo(p, n || undefined);
      if (MEL[p]) { E.alturas[p] = n; [...b.querySelectorAll('.al i')].forEach((x, i) => x.classList.toggle('on', 8 - i === n)); }
      b.classList.add('tq'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('tq'), 90);
      E.ultima = p;
      if (E.grab) setTimeout(pintarLoops, 40);
    }
    // antes del primer cambio de cada grabación se guarda cómo estaba, para que ↶ vuelva ahí
    function marcar() { if (!E.marcado) { gp.marcarDeshacer(); E.marcado = true; } E.hubo = true; }
    function notasDelTrack() { try { const st = gp.estado() || {}, i = LETRAS.indexOf(st.track || E.track); return gp.notas()[i] || null; } catch { return null; } }
    function pintarLoops() {                                                  // un punto en las almohadillas que tienen ritmo en el track
      if (!E.pads) return; const pat = notasDelTrack();
      for (const p of ORDEN) if (E.pads[p]) E.pads[p].classList.toggle('suena', !!(pat && pat[ORDEN.indexOf(p)].some(Boolean)));
    }
    function encender(paso) {                                                 // las que suenan en este paso se iluminan un momento
      const pat = notasDelTrack(); if (!pat || !E.pads) return;
      ORDEN.forEach((p, i) => { const b = E.pads[p]; if (!b || !pat[i][paso]) return; b.classList.add('late'); clearTimeout(b._l); b._l = setTimeout(() => b.classList.remove('late'), 120); });
    }
    // BORRAR: con el botón apretado, un toque en un instrumento lo vacía; mantenerlo borra lo que va pasando
    const pasos = () => ((gp.estado() || {}).pasos || 16);                  // 16, o 32 en un track de 2 compases
    const pasoAhora = () => { const st = gp.estado() || {}; return st.tocando && st.paso >= 0 ? st.paso : -1; };
    function borrarPaso(p, s2) { const pat = notasDelTrack(), i = ORDEN.indexOf(p); if (pat && pat[i][s2]) gp.poner(p, s2, 0); }
    function vaciar(p) { for (let s2 = 0, n = pasos(); s2 < n; s2++) borrarPaso(p, s2); }
    function gomaAbajo(b, id) {
      const ahora = performance.now();
      E.goma = id; raiz.classList.add('goma'); E.toques.set(id, { gomaBtn: true });
      if (ahora - (b._ult || 0) < 330) {                                      // dos toques: todo el loop
        b._ult = 0; gp.marcarDeshacer(); E.hubo = true; ORDEN.forEach(vaciar); pintarLoops();
        gp.aviso('Loop vacío. ↶ lo trae de vuelta.', 2200); return;
      }
      b._ult = ahora;
      if (!G.vioGoma) { G.vioGoma = true; guardarPref(); gp.aviso('Con BORRAR apretado: tocá un instrumento para vaciarlo, o mantenelo mientras pasa la parte que querés borrar.', 4600); }
    }
    function gomaArriba() { E.goma = null; raiz.classList.remove('goma'); for (const t of E.toques.values()) if (t.borra) t.pad.classList.remove('borra'); }
    function borraAbajo(pad, id) {
      const p = pad.dataset.p, t = { pad, borra: true, t0: performance.now() };
      E.toques.set(id, t); pad.classList.add('borra');
      gp.marcarDeshacer(); E.hubo = true;
      const k = pasoAhora(); if (k >= 0) { borrarPaso(p, k); borrarPaso(p, (k + 1) % pasos()); }   // lo que está sonando y lo que viene
      pintarLoops();
    }
    function borraArriba(t) {
      t.pad.classList.remove('borra');
      const p = t.pad.dataset.p, corto = performance.now() - t.t0 < 260 || pasoAhora() < 0;
      if (corto) { vaciar(p); gp.aviso(`${NOMBRE[p]}: vacío. ↶ lo trae de vuelta.`, 1600); }
      pintarLoops();
    }
    function anillo(paso) { const r = raiz && raiz.querySelector('.mano-pt[data-k=rec]'); if (r) r.style.setProperty('--pr', paso < 0 ? 0 : (paso + 1) / pasos()); }
    // sonidos del micrófono (1, 2 y 3): suenan mientras se mantienen apretados. Grabar va aparte, con ●
    function elegirMic(n) {
      E.sel = n; raiz.querySelectorAll('.mano-pt.mic').forEach(x => x.classList.toggle('sel', +x.dataset.k[3] === n));
      const g = raiz.querySelector('.mano-pt.grb i'); if (g) g.textContent = n;
    }
    function micAbajo(b, id) {
      const n = +b.dataset.k[3]; if (!E.rec) elegirMic(n);
      if (!E.mics[n - 1]) { gp.aviso(`El ${n} está vacío: tocá ● para grabar un sonido ahí`, 2400); return; }
      if (E.grab) { b.classList.add('suena'); setTimeout(() => b.classList.remove('suena'), 120); micAlLoop(n); return; }
      const t = { mic: n, b, son: gp.tocarGrabacion(n) };
      E.toques.set(id, t); b.classList.add('suena');
    }
    function micArriba(t) { t.b.classList.remove('suena'); if (t.son && t.son.parar) t.son.parar(); }
    // con LOOP grabando, un sonido del micrófono se toca como un instrumento: en la fila que ya lo tenía, o en la primera libre
    async function micAlLoop(n) {
      marcar();
      let p = Object.keys(E.micDe).find(q => E.micDe[q] === n);
      if (!p) {
        const notas = notasDelTrack() || [];
        p = ['LD', 'CH', 'GT', 'PC', 'BS', 'HH', 'SN', 'BD'].find(q => !E.micDe[q] && !(notas[ORDEN.indexOf(q)] || []).some(Boolean));
        if (!p) { gp.aviso(`No queda un instrumento libre en este track para el sonido ${n}`, 2200); return; }
        await gp.usarGrabacion(n, p); E.micDe[p] = n; pintarPads();
      }
      gp.enVivo(p); setTimeout(pintarLoops, 40);
    }
    // ● graba en el sonido elegido (el último 1, 2 o 3 que tocaste): un toque empieza y otro termina, hasta 8 segundos.
    // Con LOOP grabando, graba en tiempo (hasta un compás) y lo deja en el loop
    function grbToque(b) {
      if (E.rec && E.rec.voz && E.toques.get('grb') !== E.rec) E.rec = null;   // la del loop ya terminó sola (un compás)
      if (E.rec) {
        const t = E.rec; E.rec = null;
        if (t.voz) { E.toques.delete('grb'); vozArriba(t); } else grbFin(t, performance.now() - t.t0 < 450);
        return;
      }
      b.dataset.mic = E.sel;
      if (E.grab) { vozAbajo(b, 'grb'); E.rec = E.toques.get('grb'); return; }
      const t = { n: E.sel, b, t0: performance.now() }; E.rec = t;
      Promise.resolve(gp.grabar(t.n)).then((ok) => {
        if (E.rec !== t) return;
        if (!ok) { E.rec = null; return; }
        b.classList.add('grabando');
        t.tope = setTimeout(() => { if (E.rec === t) { E.rec = null; grbFin(t, false); } }, 7900);   // justo antes de los 8 segundos
      }, () => { if (E.rec === t) E.rec = null; gp.aviso('Para grabar hace falta permiso para usar el micrófono', 2600); });
    }
    function grbFin(t, corto) {
      clearTimeout(t.tope); t.b.classList.remove('grabando');
      Promise.resolve(gp.pararGrabacion(corto, true)).then((k) => {
        if (corto) { gp.aviso('Tocá ● una vez para empezar a grabar y otra vez para terminar', 2400); return; }
        if (!k) return;
        E.mics[t.n - 1] = true; const dot = raiz.querySelector(`.mano-pt[data-k=mic${t.n}]`); if (dot) dot.classList.add('lleno');
        for (const p of Object.keys(E.micDe)) if (E.micDe[p] === t.n) gp.usarGrabacion(t.n, p);   // si un instrumento ya lo usaba, se actualiza solo
        gp.tocarGrabacion(t.n);
        gp.aviso(`Sonido ${t.n} listo: mantené apretado el ${t.n} para escucharlo, o un instrumento y elegí MIC ${t.n}`, 3200);
      });
    }
    // voz en loop: graba mientras se mantiene (hasta un compás) y la deja como una nota en una fila, en el momento justo
    function vozAbajo(b, id) {
      const n = +(b.dataset.mic || b.dataset.k[3]), t = { voz: n, b, id };
      E.toques.set(id, t);
      const est = gp.estado() || {};
      if (!est.tocando) { gp.modoCancion(false); gp.play(); }
      Promise.resolve(gp.grabar(n)).then((ok) => {
        if (!ok || E.toques.get(id) !== t) return;
        t.inicio = performance.now(); b.classList.add('grabando');
        const bpm = (gp.estado() || {}).bpm || 120, compas = Math.min(8000, 4 * 60000 / bpm);
        t.tope = setTimeout(() => { if (E.toques.get(id) === t) { E.toques.delete(id); vozArriba(t); } }, compas);   // un compás como mucho
      }, () => gp.aviso('Para grabar hace falta permiso para usar el micrófono', 2600));
    }
    function vozArriba(t) {
      clearTimeout(t.tope); t.b.classList.remove('grabando');
      if (!t.inicio) { gp.pararGrabacion(true); return; }                    // soltado antes de que empezara: nada
      Promise.resolve(gp.pararGrabacion(false, true)).then(async (k) => {
        if (!k) return;
        const info = gp.ultimaGrabacion() || { recorte: 0 }, inicio = t.inicio + info.recorte * 1000;
        // en qué paso (y cuánto corrida) empezó la voz, contando desde el último paso que sonó
        const bpm = (gp.estado() || {}).bpm || 120, pasoMs = 60000 / bpm / 4;
        let s0 = 0, corr = 0;
        if (E.ref) { const pos = E.ref.paso + (inicio - E.ref.t) / pasoMs, r = Math.round(pos); const n = pasos(); s0 = ((r % n) + n) % n; corr = Math.round((pos - r) * 100); }
        // la fila: la que ya tenía este micrófono, o la primera libre en este track
        const notas = gp.notas()[LETRAS.indexOf((gp.estado() || {}).track || E.track)] || [];
        let p = Object.keys(E.micDe).find(q => E.micDe[q] === t.voz);
        if (!p) p = ['LD', 'CH', 'GT', 'PC', 'BS', 'HH', 'SN', 'BD'].find(q => !E.micDe[q] && !(notas[ORDEN.indexOf(q)] || []).some(Boolean)) || 'LD';
        marcar();
        await gp.usarGrabacion(t.voz, p); E.micDe[p] = t.voz;
        for (let s2 = 0, n = pasos(); s2 < n; s2++) gp.poner(p, s2, 0);
        gp.poner(p, s0, 1, corr);
        E.mics[t.voz - 1] = true; const dot = raiz.querySelector(`.mano-pt[data-k=mic${t.voz}]`); if (dot) dot.classList.add('lleno');
        pintarPads(); pintarLoops();
        gp.aviso(`Voz en loop en ${NOMBRE[p]} (MIC ${t.voz})`, 2200);
      });
    }
    // mantener apretado: aparece el sonido arriba del dedo y deslizando a los costados se elige otro
    function abrirBurbuja(t) {
      const b = t.pad, p = b.dataset.p, e = estiloDe(p); if (!e.l.length) return;
      t.elige = { x0: t.x, j0: e.j, l: e.l, j: e.j };
      b.classList.add('elige');
      const r = b.getBoundingClientRect();
      el.burb.style.left = Math.min(innerWidth - 90, Math.max(90, r.left + r.width / 2)) + 'px';
      el.burb.style.top = Math.max(60, r.top - 8) + 'px';
      pintarBurbuja(t); el.burb.classList.add('on');
      if (navigator.vibrate) try { navigator.vibrate(12); } catch {}
    }
    function pintarBurbuja(t) { const p = t.pad.dataset.p; el.burb.querySelector('small').textContent = NOMBRE[p]; el.burb.querySelector('b').textContent = t.elige.l[t.elige.j].nombre; }
    function apoyar(e) {
      if (E.edita) { editaAbajo(e); return; }
      const pad = e.target.closest('.mano-pad'), pt = e.target.closest('.mano-pt');
      if (!pad && !pt) return;
      e.preventDefault();
      try { raiz.setPointerCapture(e.pointerId); } catch {}
      if (pt && pt.dataset.k === 'gom') { gomaAbajo(pt, e.pointerId); return; }
      if (pt && pt.dataset.k === 'rec') { loopAbajo(e.pointerId); return; }
      if (pt && pt.dataset.k === 'des') { E.toques.set(e.pointerId, { des: true, pt, t: setTimeout(() => { const x = E.toques.get(e.pointerId); if (x && x.des) { x.hecho = true; gp.rehacer(); setTimeout(pintarLoops, 30); } }, 520) }); pt.classList.add('tq'); return; }
      if (pt && pt.classList.contains('mic')) { micAbajo(pt, e.pointerId); return; }
      if (pt && pt.dataset.k === 'grb') { grbToque(pt); return; }
      if (pad && E.goma != null) { borraAbajo(pad, e.pointerId); return; }
      if (pt) { pt.classList.add('tq'); setTimeout(() => pt.classList.remove('tq'), 120); accion(pt.dataset.k); return; }
      const t = { pad, x: e.clientX, y: e.clientY, movio: false };
      E.toques.set(e.pointerId, t);
      golpe(pad, e.clientY);
      t.timer = setTimeout(() => { if (!t.movio) abrirBurbuja(t); }, 450);
    }
    function mover(e) {
      const t = E.toques.get(e.pointerId); if (t && t.ed) { editaMueve(t, e); return; }
      if (!t || !t.pad || t.borra) return;
      if (t.elige) {                                                         // eligiendo el sonido: cada 38 px, uno más
        const n = t.elige.l.length, j = ((t.elige.j0 + Math.round((e.clientX - t.elige.x0) / 38)) % n + n) % n;
        if (j !== t.elige.j) { t.elige.j = j; const p = t.pad.dataset.p; ponerSonido(p, t.elige.l[j]); pintarBurbuja(t); if (navigator.vibrate) try { navigator.vibrate(5); } catch {} }
        return;
      }
      if (Math.hypot(e.clientX - t.x, e.clientY - t.y) > 14) t.movio = true;
      const b = t.pad, p = b.dataset.p; if (!MEL[p]) return;
      if (alturaDe(b, e.clientY) !== E.alturas[p]) golpe(b, e.clientY);    // deslizando toca cada nota que cruza
    }
    function soltar(e) {
      const t = E.toques.get(e.pointerId); if (!t) return; E.toques.delete(e.pointerId);
      if (t.ed) { if (![...E.toques.values()].some(o => o.b === t.b)) t.b.classList.remove('tq'); return; }
      if (t.voz) { vozArriba(t); return; }
      if (t.gomaBtn) { gomaArriba(); return; }
      if (t.loopBtn) { loopArriba(); return; }
      if (t.borra) { borraArriba(t); return; }
      if (t.des) { clearTimeout(t.t); t.pt.classList.remove('tq'); if (!t.hecho) accion('des'); return; }
      if (t.mic) { micArriba(t); return; }
      clearTimeout(t.timer);
      if (t.elige) { t.pad.classList.remove('elige'); el.burb.classList.remove('on'); pintarPads(); }
    }
    function cambiarEstilo(dir) {
      const p = E.ultima, e = estiloDe(p); if (!e.l.length) return;
      const n = e.l[(e.j + dir + e.l.length) % e.l.length];
      ponerSonido(p, n); gp.aviso(`${NOMBRE[p]}: ${n.nombre}`, 900);
    }

    // ---------- grabar: LOOP mientras se mantiene, pasando al track siguiente si dura más de un compás ----------
    const vacio = (L) => !gp.notas()[LETRAS.indexOf(L)].some(r => r.some(Boolean));
    function proximo(desde) { for (let i = LETRAS.indexOf(desde) + 1; i < 8; i++) if (vacio(LETRAS[i])) return LETRAS[i]; return null; }
    function loopAbajo(id) { E.toques.set(id, { loopBtn: true }); if (!E.grab) empezar(); }
    function loopArriba() {
      if (!E.grab) return;
      terminar(false, true);
      if (E.prox && E.prox !== 'quedar') { gp.cancelarSiguiente(); E.volver = E.cadena[0]; }   // pedido y todavía sin tocar: no entra
      E.prox = null;
      const c = E.cadena || [], ult = c[c.length - 1];
      if (c.length > 1 && vacio(ult)) { c.pop(); if (E.track === ult) gp.siguiente(c[0]); }   // se soltó apenas entró el nuevo
      if (c.length > 1) gp.aviso(`El loop ocupa ${c.join(', ')}: suenan seguidos. ↶ deshace, ■ para y lo guarda.`, 2600);
      else if ((G.vioSoltar || 0) < 2) { G.vioSoltar = (G.vioSoltar || 0) + 1; guardarPref(); gp.aviso('Loop listo. ↶ lo deshace, ■ para y lo guarda.', 2200); }
      pintarEst();
    }
    function empezar() {
      gp.modoCancion(false);
      const est = gp.estado() || {}; E.track = est.track || E.track;
      E.marcado = false; E.prox = null; E.volver = null; E.pasos = 0;
      if (est.pendiente) gp.cancelarSiguiente();
      if (!E.cadena || !E.cadena.includes(E.track)) E.cadena = [E.track];  // grabar encima de una frase de varios tracks la sigue
      E.grab = true; raiz.classList.add('grab');
      gp.grabarEnVivo(true);                                                 // arranca la música si estaba quieta
      if (!G.vioLoop) { G.vioLoop = true; guardarPref(); gp.aviso('Grabando mientras mantengas LOOP. Si pasa el compás, sigue en el track siguiente.', 4200); }
      pintarEst();
    }
    // seguir: deja de grabar y la música sigue sonando. Sin seguir, para todo.
    function terminar(abrirHoja, seguir) {
      if (!E.grab) return;
      E.grab = false; raiz.classList.remove('grab'); if (el.volver) el.volver.classList.remove('grab');
      gp.grabarEnVivo(false);
      if (!seguir) { gp.parar(); pintarPaso(-1); anillo(-1); if (E.prox && E.prox !== 'quedar') gp.cancelarSiguiente(); E.prox = null; }
      pintarEst(); pintarLoops();
      if (abrirHoja && E.hubo) { if (E.oculta) volver(); hoja(); }
    }
    function alPaso(ev) {
      E.ref = { paso: ev.paso, t: performance.now() };
      if (E.grab) E.pasos = (E.pasos || 0) + 1;                               // cuánto lleva grabando, en pasos
      if (!E.abierta) return;
      pintarPaso(ev.paso); anillo(ev.paso); if (!E.oculta) encender(ev.paso);
      for (const t of E.toques.values()) if (t.borra) borrarPaso(t.pad.dataset.p, (ev.paso + 1) % (ev.pasos || 16));   // BORRAR mantenido: lo que viene, antes de que suene
      if (ev.paso % 4 === 0 && E.toques.size) pintarLoops();
      if (ev.paso === 0) pintarLoops();
      if (G.clic && E.grab && ev.paso % 4 === 0) clic(ev.paso === 0);
      if (ev.track !== E.track) {                                            // entró otro track
        const antes = E.track; E.track = ev.track; pintarLoops();
        if (E.grab) { if (E.prox === ev.track) E.prox = null; if (E.cadena && !E.cadena.includes(ev.track)) E.cadena.push(ev.track); }
        else if (E.volver && E.cadena && !E.cadena.includes(ev.track) && vacio(ev.track)) { gp.siguiente(E.volver); E.volver = null; }   // entró igual uno pedido de más: vuelve
        else if (E.cadena && !E.cadena.includes(ev.track) && E.cadena.includes(antes)) E.cadena = null;   // se fue a otro track (desde la grilla): la frase queda
      }
      if (ev.paso === 0 && E.prox === 'quedar') E.prox = null;
      if (ev.paso % 4 === 0 || ev.paso === 15) pintarEst();
      // antes de que termine el compás se pide el track que sigue: grabando, el próximo de la frase o uno vacío;
      // sin grabar, si hay una frase de varios tracks, va pasando por ellos
      if (ev.paso === (ev.pasos || 16) - 5) {                                // 5 pasos antes del final del track
        const c = E.cadena, i = c ? c.indexOf(ev.track) : -1;
        if (E.grab && !E.prox && E.pasos >= (ev.pasos || 16) - 5) {                           // si recién empezó, sigue encima de este mismo track
          const L = i >= 0 && i < c.length - 1 ? c[i + 1] : proximo(ev.track);
          if (L) { E.prox = L; gp.siguiente(L, true); }
          else { E.prox = 'quedar'; if (!E.avisoLleno) { E.avisoLleno = true; gp.aviso('No quedan tracks vacíos: sigue grabando sobre este', 2200); } }
          pintarEst();
        } else if (!E.grab && c && c.length > 1 && i >= 0) {
          const L = c[(i + 1) % c.length], est = gp.estado() || {};
          if (L !== ev.track && est.pendiente !== L) gp.siguiente(L);
          pintarEst();
        }
      }
    }
    gp.cuando('paso', alPaso);
    gp.cuando('stop', () => { if (E.grab) terminar(true); if (E.abierta) { pintarPaso(-1); anillo(-1); pintarEst(); } });
    gp.cuando('track', () => { if (E.abierta) pintarEst(); });
    gp.cuando('cambio', () => { if (E.abierta) { pintarEst(); pintarLoops(); } });

    // un clic suave en cada tiempo (solo para guiarse: no se graba ni sale en Descargar)
    function clic(fuerte) {
      const an = gp.analizador(), c = an && an.context; if (!c) return;
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
      o.frequency.value = fuerte ? 1600 : 1100; g.gain.setValueAtTime(fuerte ? 0.12 : 0.07, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.06);
    }

    // ---------- las hojas: más opciones y el nombre ----------
    function pintarMas() {
      raiz.querySelectorAll('.hoja-mas [data-a]').forEach(b => {
        const a = b.dataset.a;
        if (a === 'clic') { b.classList.toggle('on', !!G.clic); b.textContent = G.clic ? 'Sí' : 'No'; }
        if (a === 'der' || a === 'izq') b.classList.toggle('on', G.mano === a);
      });
    }
    function hoja() {
      const est = gp.estado() || {}, b = bloques();
      const d = new Date(), fecha = `${d.getDate()}/${d.getMonth() + 1} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      el.nombre.value = est.nombre && !/^mi (tema|beat)$/i.test(est.nombre) ? est.nombre : 'Sesión ' + fecha;
      el.resumen.textContent = b.length > 1 ? `Armar la canción con lo grabado (${b.length} partes)` : 'Armar la canción con lo grabado';
      el.armarCancion.checked = b.length > 1; el.armarCancion.disabled = b.length < 2;
      el.armarCancion.closest('label').style.display = b.length > 1 ? '' : 'none';   // solo si el loop ocupa varios tracks
      el.mas.classList.remove('on'); el.trk.classList.remove('on'); el.hoja.classList.add('on');
      setTimeout(() => { el.nombre.focus(); el.nombre.select(); }, 260);
    }
    const bloques = () => (E.cadena && E.cadena.length > 1 ? E.cadena.map(track => ({ track, veces: 1 })) : []);
    function guardar() {
      const b = bloques();
      if (el.armarCancion.checked && b.length > 1) gp.ponerCancion(b, true);
      const n = gp.guardarComo(el.nombre.value.trim());
      el.hoja.classList.remove('on'); el.nombre.blur(); E.hubo = false;
      gp.aviso(`"${n}" quedó guardado en Mis beats`, 2600);
      pintarEst();
    }

    // ---------- acomodar la mano: se apoyan los 5 dedos ----------
    function calibrar(e) {
      e.preventDefault();
      [...el.calib.querySelectorAll('.dot')].forEach(x => x.remove());
      const ts = [...e.touches];
      ts.forEach(t => { const d = document.createElement('div'); d.className = 'dot'; d.style.left = t.clientX + 'px'; d.style.top = t.clientY + 'px'; el.calib.appendChild(d); });
      if (ts.length < 5) return;
      const pts = ts.slice(0, 5).map(t => [t.clientX, t.clientY]);
      // el pulgar es el que queda más lejos de los otros
      let pi = 0, mejor = -1;
      pts.forEach((p, i) => { let s = Infinity; pts.forEach((q, j) => { if (i !== j) s = Math.min(s, Math.hypot(p[0] - q[0], p[1] - q[1])); }); if (s > mejor) { mejor = s; pi = i; } });
      const pul = pts[pi], dedos = pts.filter((_, i) => i !== pi);
      // del índice al meñique: empezando por el más cercano al pulgar y siguiendo por el más cercano al anterior
      const orden = []; let ult = pul;
      while (dedos.length) { let k = 0, dm = Infinity; dedos.forEach((p, i) => { const d = Math.hypot(p[0] - ult[0], p[1] - ult[1]); if (d < dm) { dm = d; k = i; } }); ult = dedos.splice(k, 1)[0]; orden.push(ult); }
      // mano izquierda si los dedos van, vistos desde el pulgar, para el otro lado que en la foto
      const cruz = (orden[0][0] - pul[0]) * (orden[3][1] - pul[1]) - (orden[0][1] - pul[1]) * (orden[3][0] - pul[0]);
      G.mano = cruz > 0 ? 'der' : 'izq';                                      // como en la foto: derecha
      G.pos = [pul, ...orden].map(([x, y]) => [x / innerWidth, y / innerHeight]); G.custom = null; guardarPref();
      setTimeout(() => { el.calib.classList.remove('on'); [...el.calib.querySelectorAll('.dot')].forEach(x => x.remove()); armarPads(); gp.aviso(E.edita ? 'Listo: ahora podés ajustar cada uno a mano' : 'Listo: todo quedó acomodado a tu mano'); }, 350);
    }

    // ---------- botones y teclas ----------
    function accion(k) {
      if (k === 'des') {
        gp.deshacer(); E.marcado = false; setTimeout(pintarLoops, 30);
        if ((G.vioDes || 0) < 2) { G.vioDes = (G.vioDes || 0) + 1; guardarPref(); setTimeout(() => gp.aviso('Deshecho. Mantené ↶ para rehacer.', 1800), 700); }
      }
      else if (k === 'fin') { if (E.grab) terminar(true); else { gp.parar(); anillo(-1); if (E.hubo) hoja(); } }
      else if (k === 'mas') { pintarMas(); el.hoja.classList.remove('on'); el.trk.classList.remove('on'); el.mas.classList.toggle('on'); }
    }
    function alClic(e) {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'cerrar') cerrar();
      else if (a === 'grilla') aGrilla();
      else if (a === 'altiempo') { gp.alTiempo(); E.hubo = true; gp.aviso('Listo: lo grabado quedó justo en los pasos. ↶ lo vuelve a como lo tocaste.', 2600); }
      else if (a === 'vaciar') { gp.marcarDeshacer(); E.hubo = true; ORDEN.forEach(vaciar); pintarLoops(); el.mas.classList.remove('on'); gp.aviso('Loop vacío. ↶ lo trae de vuelta.', 2200); }
      else if (a === 'rehacer') { gp.rehacer(); setTimeout(pintarLoops, 30); }
      else if (a === 'tracks') { if (el.tk._des) el.tk._des = false; else if (el.trk.classList.contains('on')) el.trk.classList.remove('on'); else abrirTracks(); }
      else if (a === 'ir') { E.selT = b.dataset.l; irA(b.dataset.l); pintarTracks(); }
      else if (a === 'parte') { gp.nombrarParte(E.selT, b.dataset.n); pintarTracks(); pintarEst(); }
      else if (a === 'trkListo') el.trk.classList.remove('on');
      else if (a === 'clic') { G.clic = !G.clic; guardarPref(); pintarMas(); }
      else if (a === 'der' || a === 'izq') { G.mano = a; G.pos = null; G.custom = null; guardarPref(); pintarMas(); armarPads(); }
      else if (a === 'original') { G.pos = null; G.custom = null; guardarPref(); el.mas.classList.remove('on'); armarPads(); }
      else if (a === 'acomodar') editar(true);
      else if (a === 'listo') editar(false);
      else if (a === 'dedos') { if (matchMedia('(pointer:coarse)').matches) el.calib.classList.add('on'); else gp.aviso('Para apoyar los 5 dedos hace falta una pantalla táctil; acá podés mover y agrandar con el mouse', 2800); }
      else if (a === 'calibCancelar') el.calib.classList.remove('on');
      else if (a === 'guardar') guardar();
      else if (a === 'seguir') { el.hoja.classList.remove('on'); el.nombre.blur(); }
    }
    function teclas(e) {
      if (!E.abierta || E.oculta || e.ctrlKey || e.metaKey || e.target === el.nombre) return;
      const k = e.key.toLowerCase(), p = TECLA[k];
      if (p) {
        e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat || !E.pads[p]) return;
        if (E.goma != null) { gp.marcarDeshacer(); E.hubo = true; vaciar(p); pintarLoops(); gp.aviso(`${NOMBRE[p]}: vacío. ↶ lo trae de vuelta.`, 1600); return; }
        const r = E.pads[p].getBoundingClientRect(); golpe(E.pads[p], r.top + r.height / 2); return;
      }
      if (k === 'arrowleft' || k === 'arrowright') { e.preventDefault(); e.stopImmediatePropagation(); cambiarEstilo(k === 'arrowleft' ? -1 : 1); return; }
      if (k === 'r') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && !E.grab) loopAbajo('teclaR'); return; }
      if (k === '[' || k === ']') { e.preventDefault(); e.stopImmediatePropagation(); correr(k === ']' ? 1 : -1); return; }
      if (k === 'z') { e.preventDefault(); e.stopImmediatePropagation(); accion('des'); return; }
      if (k === 'x') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) { E.goma = 'tecla'; raiz.classList.add('goma'); } return; }
      if (k === 'escape') {
        e.preventDefault(); e.stopImmediatePropagation();
        if (E.edita) editar(false); else if (el.trk.classList.contains('on')) el.trk.classList.remove('on'); else if (el.hoja.classList.contains('on')) el.hoja.classList.remove('on'); else if (el.mas.classList.contains('on')) el.mas.classList.remove('on'); else cerrar();
      }
    }

    // ---------- abrir y cerrar ----------
    function abrir() {
      if (falta().length) { gp.aviso('Mano necesita la versión nueva de PAMPAD (recargá la página)', 3200); return; }
      if (!raiz) armar();
      if (E.oculta) { volver(); return; }
      E.abierta = true; const est = gp.estado() || {}; E.track = est.track || 'A';
      raiz.style.display = ''; requestAnimationFrame(() => raiz.classList.add('on'));
      armarPads(); pintarEst(); pintarPerillas();
      if (!G.vio2) { G.vio2 = true; guardarPref(); setTimeout(() => gp.aviso('Mantené LOOP y tocá las almohadillas: queda sonando. Arriba, el track: deslizalo para cambiar de parte.', 5200), 400); }
      Promise.resolve(gp.misGrabaciones()).then((l) => { E.mics = [0, 1, 2].map(i => !!(l && l[i])); armarPads(); }).catch(() => {});
    }
    // a la grilla sin cortar nada (la grabación y los loops siguen); el botón MANO vuelve
    function aGrilla() {
      if (E.edita) editar(false);
      E.oculta = true; raiz.classList.remove('on'); el.burb.classList.remove('on');
      setTimeout(() => { if (E.oculta) raiz.style.display = 'none'; }, 200);
      el.volver.classList.add('on'); el.volver.classList.toggle('grab', E.grab);
    }
    function volver() {
      E.oculta = false; el.volver.classList.remove('on');
      raiz.style.display = ''; requestAnimationFrame(() => raiz.classList.add('on'));
      armarPads(); pintarPerillas(); pintarLoops();
    }
    function cerrar() {
      if (E.edita) editar(false);
      if (E.grab) terminar(false);
      if (E.rec && !E.rec.voz) { const t = E.rec; E.rec = null; grbFin(t, false); }
      E.abierta = false; E.oculta = false; if (el.volver) el.volver.classList.remove('on'); raiz.classList.remove('on'); el.hoja.classList.remove('on'); el.mas.classList.remove('on'); el.burb.classList.remove('on');
      setTimeout(() => { if (!E.abierta) raiz.style.display = 'none'; }, 220);
    }

    gp.herramienta({
      id: 'mano',
      nombre: 'Mano',
      detalle: 'Tocá con la mano apoyada en la pantalla: los 8 instrumentos a mano, mantené apretado para cambiar el sonido. LOOP graba mientras lo mantenés y queda sonando; arriba cambiás de track y nombrás la parte; BORRAR corrige y ↶ deshace.',
      abrir,
    });
  },
});
