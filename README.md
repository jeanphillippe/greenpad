# PAMPAD (antes GREENPAD)

La página principal (`index.html`) es **GREENPAD** (ver más abajo). La caja de ritmos original quedó en `mini.html` y se describe primero.

Caja de ritmos y secuenciador de 16 pasos. Tiene 4 pistas de batería y 4 melódicas (bajo, guitarra, acordes y melodía). Tema oscuro verde por defecto (hay tema claro en el menú). Corre en el navegador del teléfono y de la compu, funciona offline y guarda todo en el dispositivo (localStorage), sin base de datos.

## Actualizaciones

- **Swing arriba, KEY por track, Chords y Video como plugin** (`index.html`, `plugins/progresiones.js`, `plugins/video.js`): **SWING** pasa a la cabecera, al lado del tempo (en el teléfono, en la primera fila): un toque pasa por 0, 25, 50 y 75 %; arrastrar arriba o abajo (o la rueda) lo ajusta de a 1. Es el mismo valor del menú. **KEY** en el panel del track (debajo de MOOD): sube o baja de a medio tono todo lo melódico de ese track (bajo, guitarra, acordes, melodía y las grabaciones puestas ahí), de −6 a +6; al cambiarlo suena el acorde del track. La letra del track muestra el valor (+1, +2...) y el resumen del MOOD también. Se guarda en el tema, en el `.txt` (línea `TRANSPONER: +2` en la sección del track) y en el enlace (pegado al campo de los tracks de 2 compases, así los enlaces viejos se siguen abriendo). Plugin nuevo **Chords** (herramienta): ocho progresiones comunes (POP 1 5 6 4, FEELS, 50s, ROCK, EPIC, LATIN, JAZZ, ANIME), cada una como cuatro números de colores; tocar una la hace sonar y ✓ la escribe en ACORDES y BAJO (y en GUITARRA si ya tiene notas), en este track (cuatro acordes) o uno por track en cuatro tracks seguidos (los vacíos arrancan como copia del actual y se prende CHAIN). Respeta el ritmo que ya haya y solo cambia la altura. La **pantalla de video** sale de la app y queda como el plugin **Video** (herramienta, también con la tecla J o soltando un video sobre la página): hace lo mismo que antes (sincronía, ondas, cortes, sugerencias, volumen aparte, FIT TEMPO) y baja el audio para el video con sus propios botones MP3 y WAV. Sale el botón de la cámara de la cabecera y la opción **For video** de Descargar. Para eso la API de plugins suma pantallas propias (`gp.vista`), `gp.tocarDesde`, `gp.cargado`, `gp.renderizar`, `gp.contexto`, `gp.volumen`, `gp.mostrarEnCancion`, `gp.temaDato`, `gp.pantallaPrendida`, `gp.alSoltarArchivo` y `gp.copiarTrack`; `gp.cancion()` suma `compases` y `gp.estado()` suma `cancion`, `vueltas` y `swing`.
- **Painted Worlds 1.0** (herramienta y visual, `plugins/painted.js`): una ventana flotante con un mundo pintado a pinceladas que se recorre caminando, un paso por tiempo. Se abre desde Menu > Tools. En el teléfono parado ocupa media pantalla (la mitad de abajo, y se corre arrastrando la barra); acostado, la mitad del costado; en la compu es una ventana que se mueve y se agranda desde la esquina. Arrastrar sobre la pintura mira alrededor y dos toques pintan otro mundo. Mezcla siete lugares (park, city, coast, pampa con caldenes, alambrado y molino, forest, snow, desert), cinco luces (dawn, day, dusk, night, cosmos), cuatro pinceles (dabs, swirl, dots, wash) y el clima (rain, snow, leaves, petals, fireflies, mist). Cada 8 compases (4, 8, 16 o HOLD en las opciones; sin música, cada 20 segundos) se vuelve a pintar con otra mezcla, de cerca hacia lejos, mientras el anterior se despinta. Hay gente que camina y baila, perros, pájaros, barcos, autos, vacas, mariposas y plantas rodadoras. Con el sonido: el bombo hace latir las pinceladas, el sol y los saltos; la caja tira pétalos, papelitos o semillas y espanta a los pájaros; el hi-hat hace titilar faroles, ventanas, estrellas y luciérnagas; el bajo sopla el viento, mueve el pasto, las olas, el chorro de la fuente y las aspas del molino; la melodía corre el tono de los colores. Sin música, el botón del micrófono hace que escuche lo que suena alrededor. ☆ guarda la vista en un álbum en el equipo (IndexedDB `pampad-painted`), que se abre con el botón de cuadritos para bajar cada imagen o borrarla. Las opciones (lugar, luz, pincel y clima en AUTO o fijos) quedan en `greenpad.painted.v1` y también valen para el visual **Painted Worlds** del video, que cambia de mundo cada 8 compases y pone el nombre del tema en un cartelito. Usa WebGL2 y dibuja menos pinceladas si el equipo va lento.
- **Keys 2.3, Live 3.2, Recorder y Hand incluidos** (`index.html`, `sw.js`, plugins): Keys tiene un candado: trabado, lo que suena se queda en la última nota tocada aunque se suelte la tecla (otra tecla lo cambia, el 1 vuelve a la nota base; trabado con una tecla apretada, queda en esa; destrabado vuelve a la normal); la tecla trabada queda marcada. Live: sale GAP y entra CUT 1/4. Recorder y Hand vienen prendidos (PLUG_BASE, sus `<script>` y la caché sin conexión, `greenpad-v1.36.0`). Los paneles de plugins de las bandejas (Live, Keys) ya no quedan debajo de la firma del pie: las bandejas pasan a la capa 1. La barra para desplazar la grilla se distingue más: más ancha la parte de las rayitas, más color y borde, y las flechas con fondo.
- **Barra para desplazar la grilla** (`index.html`): en el teléfono parado, cuando la grilla no entra de alto, entre la batería y los melódicos hay una barra gris (con un toque del verde del tema) para desplazar con el dedo sin marcar cuadros. Se mueve con la grilla y tiene rayitas para que se note el movimiento; las flechas de arriba y abajo quedan siempre a la vista, llevan de a 4 pasos y se apagan al llegar a cada punta. La franja del medio pasó de 12 a unos 25 px; para no achicar los cuadros, los márgenes de los costados bajaron de 12 a 8 px.
- **Liquid A 5.1** (visual): la tinta ya no desaparece dentro del parlante. La profundidad de la imagen de la tinta se borraba con la escritura apagada, así que no se borraba: al pasar de un plano cercano a uno más lejano, el parlante del plano anterior la tapaba. Además: con cada bombo y cada bajo salen chorros que pasan el borde, caen en la caja, rebotan y resbalan (lo de afuera se achica y vuelve a caer desde arriba; si hay mucha tinta afuera, sale menos). Los graves se miden en la onda (debajo de ~140 Hz) y mueven el cono, hacen hervir el charco y suben la luz azul; un grave grabado también cuenta como bajo. Los brillos ya no salen granulados ni los bordes entre gotas escalonados.
- **Orden del menú** (`index.html`): Beat, Tools, Track, My beats, Songs, Plugins, File y después el resto (Badges, Templates, Demos, Sound, View), en todos los tamaños de pantalla. Los botones de Tools son más chicos y van en 3 columnas.
- **Whisper 1.1** (herramienta): ícono de boca con dos ondas de sonido (en el botón redondo y en el botón grande, que arranca sin texto). Volver a tocar un instrumento elegido saca lo que Whisper puso ahí, y otro toque lo devuelve; también con DRUMS. Las notas puestas a mano no las toca. Al deshacer, la toma vuelve a como estaba en ese momento.
- **Whisper 1.0** (herramienta, `plugins/whisper.js`): te lo digo y lo toca. Se mantiene apretado un botón grande (rojo mientras graba, hasta 10 segundos), se tararea una melodía o se hace el ritmo con la boca, y queda escrito en la grilla. AUTO decide si es melodía o batería, DRUMS fuerza la batería y tocando un instrumento va a ese. Con la misma toma se suman otros instrumentos (bajo, guitarra y acordes acompañan, no copian) o todos con BAND. `‹ ›` cambia el sonido, incluidos los de los plugins. Con el tema vacío, el tempo, el tono y el ambiente salen de la toma; si no, la toma se acomoda al tema. Las largas siguen en los tracks vacíos que vienen después, con CHAIN. El audio se analiza en el equipo y no se guarda ni se manda a ningún lado. Para esto `index.html` suma a la API de plugins `gp.tempo`, `gp.compases`, `gp.encadenar`, `gp.ambiente` y la letra en `gp.elegirEstilo`.
- **Liquid A 5.0** (visual): el líquido pasa a ser tinta negra y brillante. La superficie se arma con la profundidad de cada partícula (en 16 bits, suavizada) y refleja un panel azul, uno rojo y una tira blanca; el cono ya no la corta. Reacciona a los golpes de cada instrumento (`v.niveles`) en el mismo cuadro en que suenan: BOMBO corona, CAJA estallido, HI-HAT gotas, PERCU dos salpicaduras, BAJO sacude el charco, y GUITARRA, ACORDES y MELODÍA columnas en el ángulo del paso que suena. El salto dura según el tempo, así la tinta ya cayó cuando llega el golpe siguiente. Si el equipo viene lento, hace más pasos por cuadro para no atrasarse.
- **Liquid A 4.1** (visual): vuelve a verse el líquido sobre el parlante. Antes de que arranque la música, el video dibuja varias veces el segundo 0; con el tiempo quieto la simulación dividía por cero y las partículas desaparecían para el resto del video. Ahora, si el tiempo no avanza, el líquido espera, y una partícula con una posición inválida vuelve a caer desde arriba.
- **Temas con grabaciones en Songs**: un tema de la lista puede llevar `archivo: 'temas/<nombre>.pampad.txt'` (el .txt que mandó quien lo hizo, guardado en la carpeta `temas/` del repo). Con archivo, ▶ Open y Copy link usan `?tema=temas/...` y PAMPAD abre el tema completo, con sus grabaciones (solo acepta archivos de `temas/` que terminen en `.pampad.txt`). Conviene dejar también el `enlace`: de ahí salen el tempo, la duración y la medalla de publicado. Primer ejemplo: Brass Testo.
- **Medallas, votos y Songs más cercano**: en Menu > Badges hay medallas por temas hechos (1, 5, 10, 20, 50 y 100; un tema cuenta al exportarlo o compartirlo, una sola vez, y uno que llegó de afuera recién cuando se le cambia algo), por temas compartidos (las mismas cantidades) y por temas publicados en Songs (1, 5 y 10). Al ganar una aparece una tarjeta con la medalla. Todo queda en el equipo (`greenpad.medallas.v1`) y viaja en Backup all. Publicado: PAMPAD guarda la huella de las notas de lo que exportás o compartís, y `temas.html` la compara con su lista: si coincide, marca el tema como tuyo y PAMPAD da la medalla. `temas.html` y `plugins.html` tienen votos ♥ con Vibrameter (sin cambios en Vibrameter: usan su API, `https://vibrameter.com/api/votes`, con la reacción 👍), con orden New o Top. La cuenta de cada tema es `https://pampad.minigeo.org/temas#<id>` (el `id` del tema en la lista, o uno armado a partir del enlace) y la de cada plugin `https://pampad.minigeo.org/plugins#<id>`. Songs tiene textos nuevos, centrados en el tema de cada uno, y las dos páginas usan el idioma elegido en PAMPAD (cargan el traductor de Google si no es español); los botones para mandar quedaron en español para que se traduzcan.
- **Seguridad, respaldo y enlaces con plugins** (`greenpad-v1.35.0`): el nombre del beat que llega por enlace o archivo se limpia (sin saltos de línea ni caracteres invisibles), los enlaces gigantes se ignoran y `_headers` suma cabeceras de seguridad. **Backup all** (Menu > File) baja un `.json` con My beats, el beat abierto, My sounds y sus grabaciones; se recupera con Import, sin pisar lo más nuevo del equipo. Los enlaces de beats que usan instrumentos de plugins pasan a la versión 9 (`#b=9...`, un campo más antes del nombre con los instrumentos de cada track): al abrirlo, los plugins que vienen con PAMPAD se prenden y los de `plugins/<id>.js` se instalan solos y la página se recarga. Copy link y Share avisan si las grabaciones o un plugin propio no viajan. Antes de instalar un plugin desde un archivo se pide confirmación. Al guardar se le pide al navegador que no borre lo guardado y, con 3 beats, un aviso único sugiere instalar la app. `temas.html` sin temas invita a mandar el primero. La firma usa `madeby-light.png` del repo (si no está, la de jeanphillippe.com). Sale `manifest.webmanifest` (era de Mini). `.gitignore` deja afuera `Claude outputs/`, `fuente/` y `.DS_Store`.
- **Mazos, armónica y sintes con más cuerpo**: vibráfono, marimba y campanita usan grabaciones nuevas en **estéreo** con dos dinámicas (el vibráfono suave es con mazas blandas y el fuerte con duras), la armónica suma una segunda armónica (en Fa) para tener más notas grabadas, una grabación suave y notas ligadas como los otros vientos. El motor del vibráfono se mueve menos (antes temblaba demasiado). Los sintes se rehicieron: **Pad** son tres serruchos desafinados por nota, abiertos a los dos lados, con la fundamental abajo y un filtro que respira despacio; **Stab** es un acorde corto y gordo con filtro que se cierra y saturación; **Lead** toca una nota por vez y se desliza a la siguiente cuando van pegadas, con vibrato que llega de a poco. El **Órgano** suma el vibrato-coro de la consola y un poco más de válvula. En `index.html`: `synPad`, `synStab`, `synLead` (y `sawStack`); Electro en SONIDO usa estos mismos sintes.
- **Vientos y pianos grabados de nuevo**: saxo, trompeta, flauta, piano y piano viejo usan grabaciones nuevas, con **dos dinámicas** (suave y fuerte: según la fuerza del golpe suena una u otra, y cerca del medio se elige al azar, así ninguna nota sale igual a la anterior). El saxo es un tenor grabado nota por nota (y un alto en lo agudo), la trompeta y la flauta son de una orquesta de cámara, el piano de cola viene en **estéreo** y el viejo es un piano de pared. Los vientos tocan **una nota por vez y ligan** las notas seguidas (sin golpe de lengua, con la altura que llega desde la nota anterior) y en las notas largas repiten la parte del medio de la grabación, empalmada, mientras se sostengan. Menos efectos agregados (el soplido y la subida a la nota eran demasiado y sonaban a juguete) y ecualización sin la nariz de los medios y sin recortar los graves del piano. La flauta pasó a su registro brillante (una octava arriba). Si un archivo de `sonidos/` no baja, se reintenta y el instrumento suena con los que llegaron (antes caía entero al sintetizado); los que fallan se vuelven a pedir más tarde. Las grabaciones reemplazadas se borran solas de la memoria del teléfono. En `index.html`: `BANK` acepta `zp` (grabación suave) y, en cada nota, `[altura, archivo, inicioLazo, finLazo]`; `smpNote` recibe `vel` y las opciones `lpk` y `legOff`.
- **Teclas 2.1**: el selector es el mismo en las bandejas y a pantalla completa: **Todo lo que suena**, **Bandeja A**, **Bandeja B**, cada **instrumento** (Bombo, Caja, Hi-hat, Percu, Bajo, Guitarra, Acordes, Melodía: mueve solo ese track, y si es batería también la afina) o una **grabación**. Las grabaciones puestas en un instrumento de batería ahora también suben o bajan con Todo y con las bandejas (antes quedaban igual). En la grilla, la nota base queda en la fila del medio. Se saca tocar notas sueltas de un instrumento (ahora se mueve todo lo que toca ese instrumento). En `index.html`: `TRST` (por pista) y `donde` de `gp.transponerSemitonos` acepta una pista.
- **Teclas 2.0** (plugin, reemplaza a Teclado y al Piano de abajo de la grilla): en las bandejas, Teclas ya no toca instrumentos sueltos: mientras mantenés una tecla, la **bandeja A**, la **B** o **las dos** suben a esa nota y al soltar vuelven; también puede tocar una de las 5 grabaciones. En la grilla, menú, Herramientas, **Teclas** abre el teclado a **pantalla completa** (grilla de notas que llena la pantalla, o piano de dos octavas) con play, escala, octava y qué suena: todo el tema, un instrumento (con REC prendido queda grabado) o una grabación. Si no está sonando, al tocar arranca. `teclado.js` solo se quita de la lista de quien lo tenía. En `index.html`: `TRS`, `TRSD` y `gp.transponerSemitonos(semitonos, donde)` (en `playTrack` multiplica las notas melódicas; la batería no cambia).
- **Teclas 1.1: piano** (plugin): en las bandejas, Teclas tiene GRILLA o PIANO. El piano es una octava (‹ › cambia), trabado a la escala (las teclas que no combinan se ven apagadas y no suenan) y con los números de la grilla de PAMPAD (el 1 es la nota base); más abajo en la tecla suena más fuerte. En los dos modos, mantener sostiene la nota y soltar la corta. En la grilla, Herramientas, **Piano**: un piano abajo de la grilla con las notas del instrumento elegido en el track; con REC prendido, lo que se toca del 1 al 8 queda grabado. En `index.html`: `gp.tocarNotas` devuelve `{ parar() }` (y sostiene hasta 8 s), `gp.alturas(pista)`, `grabando` en `gp.estado()` y `playTrack` devuelve su grupo.
- **Teclas, onda de fondo y canción siempre** (`index.html`, plugin `teclas.js`): en las bandejas, la barra de arriba muestra la canción armada en la grilla en cualquier orientación. Detrás de las bandejas corre la onda de lo que suena (`djOsc`), que se ve en los huecos entre controles: ahí se puede tocar para hacer scroll. Plugin de bandejas **Teclas** (botón TECLAS, en la bandeja derecha): modo teclado, una grilla de notas (cada fila sube tres notas) en la escala del tema u otra (pentatónica, mayor, menor, blues, árabe) con melodía, guitarra, acordes, bajo o una de las 5 grabaciones; deslizar toca cada casilla, varios dedos arman acordes, − y + cambian de octava. En `index.html`: `gp.tocarNotas`, `gp.tocarGrabacion(numero, { velocidad, salida, volumen })`, `armar` en `gp.panel` y `playTrack(..., hzs)`.
- **Bandejas: canción de referencia y botón de plugin** (`index.html`, En vivo 3.0): con el teléfono acostado, en las bandejas la barra de arriba (donde decía Más · Grabar) muestra la canción armada en la grilla, bloque por bloque, solo de referencia. Sale **REBOBINAR** de las dos bandejas; en su lugar, los plugins que piden `gp.panel()` tienen su botón en las bandejas (el primero en la izquierda, el segundo en la derecha, el tercero abajo del primero...) que abre sus controles en una hoja; los demás plugins siguen abajo de las bandejas. **En vivo** pasa a ese botón y cambia VOZ, VOZ ECO, ROBOT, ● GRABAR 1 y 2 y la perilla MIC por **NUBE** (reverb enorme), **8 BITS** (consola vieja), **OLA** (filtro que va y viene a tiempo) y **HUECO** (silencio total mientras se mantiene); ya no usa el micrófono.
- **Coro, sin octava y plugin Teclado**: en el editor de grabaciones, la perilla **CORO** suma más voces cuanto más se sube (además de las dos copias de siempre): una quinta arriba, una cuarta abajo, la tercera del ambiente (mayor o menor), una octava arriba, una abajo y una décima, cada una un poco atrasada y repartida a los costados. Se sacó la perilla **OCTAVA** (lo que la tenía ya no la suena). Plugin herramienta **Teclado** (`plugins/teclado.js`): ocho teclas abajo de la grilla; mientras se mantiene una, todo lo melódico que suena (bajo, guitarra, acordes, melodía y las grabaciones puestas ahí) sube esa cantidad de grados dentro del ambiente del tema; un toque corto la deja puesta y el 1 vuelve al tema. En `index.html`: `TRD` y `gp.transponer(grados)` (se suma a la altura de cada nota en `playTrack`; no se guarda). El vocoder se sacó (`vocoder.js` solo se quita de la lista de quien lo tenía).
- **En vivo 2.2 y Vocoder 1.2** (plugins): VOZ, VOZ ECO y ROBOT suenan solo mientras se mantienen (un toque corto ya no deja el micrófono abierto y avisa cómo se usan); el micrófono se cierra a los 5 segundos de soltar (antes 45). En vivo suma SOLTAR (apaga todo lo que quedó prendido) y las perillas MIC (volumen de las voces) y REBOTE (cuánto dura el eco de ATRAPA y VOZ ECO). Vocoder suma las perillas VOZ (voz natural sumada), ECO (rebote a tiempo que sigue después de apagarlo) y BRILLO. Los dos tienen un ? al lado del nombre que explica cómo se usan. En `index.html`: `gp.perilla`, `gp.ayuda` y la opción `mantener` de `gp.boton`.
- **Variar en las bandejas, botones como GRABACIONES** (`index.html`, En vivo 2.1, Vocoder 1.1): cada bandeja tiene **VARIAR**, que arma la variación de su track en el próximo track libre (la misma de Variación del track) y la pone en esa bandeja al terminar el compás; Deshacer la saca. Los botones de plugins de las bandejas que se mantienen (los que tienen `soltar`) funcionan como GRABACIONES: mantenidos suenan hasta soltarlos y un toque corto los deja prendidos hasta el próximo toque; ● GRABAR 1 y 2 siguen igual. En vivo: SUBIDA ahora es un soplido oscuro y suave que crece mientras se van los graves y al soltar vuelve el peso, sin la caída con bomba; sale BOMBA; SCRATCH puede quedar prendido (se vuelve a agarrar el disco cada 3 segundos). Vocoder: sale SIN MANOS (ahora alcanza con un toque), la voz entra más fuerte y si algo falla lo dice en el aviso.
- **Ruta de noche 2.1** (visual): las palmeras ahora pasan a los dos lados de la ruta (una cada dos tiempos, alternadas), con la misma perspectiva que la grilla del shader, así se siente que la cámara avanza. Hojas simplificadas como en las ilustraciones synthwave: medialunas arqueadas con el borde de arriba liso, unos pocos cortes en V hacia la punta y contorno de neón que brilla con el bombo.
- **Ruta de noche 2.0** (visual): rehecha en synthwave con un shader WebGL2 (si el equipo no tiene WebGL2, una versión simple en 2D). Ruta de neón sobre una grilla que corre una línea por tiempo y destella con la caja; a los costados el piso ondula con el bajo; sol retro con franjas que late con el bombo y se abre con los graves; montañas que crecen con las frecuencias (cada lado sigue una franja); nebulosa que se enciende con los medios y estrellas con el hi-hat. Encima, palmeras recortadas que se mueven con el tema y el título en letras cromadas de los 80. Mezcla los colores del tema con el rosa y el violeta.
- **Vocoder y Ruta de noche** (plugins): **Vocoder** (bandejas) hace que la voz del micrófono cante los acordes del tema en su nota y su ambiente; sigue a ACORDES del track que suena (o al bajo, o a la guitarra) y cambia de acorde con él. Botones VOCODER y GRAVE (mantener) y SIN MANOS (prender y apagar). **Ruta de noche** (visual): una ruta recta de noche desde el auto, con las líneas al tempo, ojos de gato con la caja, el auto de adelante que frena con el bajo, uno que viene de frente, caldenes y molinos contra el cielo y un cartel verde con el nombre del tema cada cuatro compases. En `index.html`: `gp.acorde(altura, letra)`.
- **Grabadora 1.1: LOOP** (plugin): abajo de la grabadora, **LOOP** (con el dado) arma un ritmo para la grabación elegida en el instrumento que la tiene, en el track que se edita (o en todos los que la usan, con Todos los tracks). Tiene en cuenta cuánto dura (`gp.grabacionLargo` en `index.html`): Entera, Entera corrida, Picada y entera, Tresillo y entera, Sube y entera (en bajo, guitarra, acordes y melodía), Entera y redoble y Llamada; todas dejan que se escuche completa al menos una vez. Cada toque da otro, Deshacer vuelve atrás y si la música estaba quieta arranca. En `index.html`, cuando la misma grabación vuelve a empezar en el mismo instrumento, corta la anterior (como un sampler), así lo picado suena limpio.
- **En vivo 2.0 y Mano 4.4** (plugins): DJ Kit se une a **En vivo**: cortes, freno, **scratch** de lo que está sonando (la mezcla va y viene como un disco con la mano, una ida y vuelta por corchea), cierra, **subida** (se van los graves, sube un ruido y al soltar cae la bomba), atrapa, bomba, micrófono (voz, voz eco, robot) y las perillas bombeo, jet y radio. Salen bocina, sirena y láser. **● Grabar 1 y 2** ya no se mantienen apretados: un toque empieza y otro termina (hasta 8 segundos; dos toques seguidos no pisan nada), así no se confunden con tocar. Quien tenía DJ Kit lo ve cambiado por En vivo solo (`djkit.js` hace el cambio). En **Mano**, grabar va aparte: **●** en el rincón libre graba en el último sonido tocado (un toque empieza, otro termina; con LOOP graba en tiempo) y los sonidos 1, 2 y 3 suenan mientras se mantienen apretados (con LOOP se suman al loop como un instrumento). En `index.html`: `gp.tocarGrabacion` devuelve `{ parar() }` y hay `gp.apagarBoton(id)`.
- **PAMPAD y Grabadora** (`greenpad-v1.34.0`): la app pasa a llamarse **PAMPAD** en todo lo que se ve (cabecera, menú, intro, Acerca de, video, plugins.html, temas.html, mini.html, manifiestos, avisos y archivos que se descargan, que ahora terminan en `.pampad.txt`). Lo interno queda igual para no perder nada de quien ya la usa: las claves de `localStorage` (`greenpad.*`, `greenband.*`), la base de IndexedDB, los nombres de caché del service worker y `window.GREENPAD` (los plugins pueden llamar a `PAMPAD.plugin` o a `GREENPAD.plugin`, son lo mismo). Plugin nuevo **Grabadora** (`plugins/grabadora.js`, herramienta): las 5 grabaciones a mano abajo de la grilla (ver Plugins). La API suma `gp.grabacionDe`, `gp.ondaGrabacion`, `gp.abrirGrabaciones` y el tercer dato de `gp.usarGrabacion` (`donde`: otro track, varios o `'todos'`).
- **Guía del primer tema y plugins al día** (`greenpad-v1.33.0`): **Armar mi primer tema, paso a paso** (en la bienvenida y en el menú, arriba de todo) arma un tema nuevo en 4 pasos: el ritmo (la batería de un ejemplo), el bajo (con el ambiente y Otra idea), la melodía (con su instrumento, Otra idea y acordes) y guardar con nombre en Mis beats; al final ofrece variación, AUTO y Descargar. Se puede salir en cualquier paso y lo armado queda (`guiaAbrir` y `GU_RITMOS` en `index.html`). Los plugins instalados desde la lista se actualizan solos: con internet, GREENPAD se fija si cambió su archivo en `plugins/` y guarda la versión nueva para la próxima vez que se abra, y `plugins.html` instala sola la versión nueva cuando cambia `version` en la lista. Los que se prueban desde un archivo propio no se tocan. La lista de pendientes está en `COLA.md`.
- **Grabaciones: tempo, importar, Mis sonidos y perillas** (`greenpad-v1.32.0`): lo grabado con la música sonando **sigue el tempo** (se estira o se achica sin cambiar el tono, con WSOLA, `wsola` y `stretchBuf` en `index.html`; queda calculado por tempo). Se prende o se apaga con el botón Sigue el tempo del editor de grabaciones (en una importada, desde el tempo de ese momento). **Importar audio** trae mp3, m4a, wav u otros que el navegador abra, hasta 8 segundos desde el primer sonido. **Mis sonidos** guarda la grabación elegida (con recorte, tono y efectos) en este equipo para usarla en cualquier tema (lista en `greenpad.missonidos.v1`, audio en IndexedDB con clave `mis:`). Los efectos ahora son perillas: **ECO, ROBOT, RADIO, CORO y OCTAVA** (al revés sigue siendo un botón). En el `.txt` van como `eco40`, `radio60`, `coro`, `octava50` y `A120` (sigue el tempo desde 120); los textos viejos (`eco`, `robot`) se leen igual.
- **Tracks de 2 compases e Instalar** (`greenpad-v1.31.0`): cada track puede durar 2 compases (32 pasos) con el botón **2 compases** del panel del track (o en el menú, Track). Al prenderlo, el segundo compás empieza igual al primero; al lado de las letras aparecen **1** y **2** para elegir cuál se ve (mientras suena, la grilla pasa sola al compás que suena, salvo que se haya elegido uno a mano hace un momento; un puntito rojo marca el que suena si no es el que se ve). La letra del track lleva un 2 chiquito. En la canción, un bloque de un track de 2 compases dura el doble; los tracks mezclados de distinto largo siguen cada uno su compás; las bandejas los van alternando. Dado, ejemplos y líneas nuevas se repiten en los dos compases, y la variación pone el redoble al final del segundo. El `.txt` escribe 32 pasos en esas filas y el enlace pasa a la versión 8 (los enlaces y textos viejos se siguen leyendo). En el menú, **Instalar GREENPAD**: en Android abre la ventana del navegador para instalar; en iPhone y iPad muestra los pasos (Compartir, Agregar a inicio); ya instalada no aparece. La API de plugins suma `pasos` en `gp.estado()` y en el aviso `paso`; Mano 4.3 y Shadow 1.1 ya los usan.
- **Mano 4.2: tracks y LOOP mantenido** (`greenpad-v1.30.2`): LOOP graba mientras se mantiene apretado; si pasa de un compás, sigue grabando en el track siguiente (el de la frase o el próximo vacío, con los mismos instrumentos) y después esos tracks suenan seguidos. Arriba, al lado de GRILLA, se ve el track que suena con el nombre de su parte: deslizarlo cambia al anterior o al siguiente (entra al terminar el compás) y tocarlo abre los 8 tracks para elegir y nombrar la parte (Intro, Estrofa, Pre, Estribillo, Puente, Solo, Cierre). Al guardar con ■, una frase de varios tracks arma la canción. Sale la opción de pasar de track cada N vueltas. La API suma `gp.partes()`, `gp.nombrarParte()`, `gp.cancelarSiguiente()` y `pendiente` en `gp.estado()`.
- **Mano 4.1: corregir el loop** (`greenpad-v1.30.1`): LOOP ahora suma lo que se toca (ya no reemplaza el ritmo del instrumento). Para corregir sin ver la grilla, con **BORRAR** apretado: un toque en un instrumento lo vacía y mantenerlo borra solo lo que va pasando (la parte que salió mal); dos toques en BORRAR vacían todo el loop. **↶** deshace cada grabación y cada borrado, mantener ↶ rehace. En ⋯, **Corregir el loop**: Al tiempo (acomoda lo grabado justo en los pasos), Vaciar y ↷. En la compu, X mantenida es BORRAR. La API de plugins suma `gp.rehacer()` y `gp.alTiempo(pista)`.
- **Pantalla prendida y Mano 4.0** (`greenpad-v1.30.0`): mientras suena la música (o el video), la pantalla del teléfono no se apaga; al parar vuelve a lo normal (Wake Lock, `wakeSync` en `index.html`). Mano tiene un solo botón **LOOP** en lugar de uno por instrumento: un toque graba lo que se toca en las almohadillas (el primer golpe de cada instrumento reemplaza su ritmo y los siguientes se suman), otro toque deja de grabar y la música sigue. Un anillo alrededor de LOOP marca por dónde va el compás, **↶** deshace la última grabación, las almohadillas con ritmo llevan un punto y se iluminan cuando suenan, y con LOOP grabando, mantener un micrófono deja ese sonido en el loop. Pasar de track al grabar quedó como opción en ⋯. La API de plugins suma `gp.marcarDeshacer()` y `gp.deshacer()`.
- **Teclados y vientos con cuerpo** (`greenpad-v1.29.0`): los plugins Guitarra, Tu Cha Cha, Boom Bap y Trap vienen prendidos (se pueden apagar en el menú, en Plugins). Piano, piano viejo y vibráfono tocan los acordes como un tecladista (la inversión que cae en la misma zona y, en los pianos, la fundamental abajo con la izquierda), se abren en estéreo y dejan sonar las notas. El órgano pasó de uno de tubos grabado a uno de soul y reggae con parlante giratorio. Saxo, trompeta, flauta y armónica entran subiendo a la nota, con el aire del soplido y vibrato en las notas largas. Cada instrumento melódico pasa por su cuerpo y una sala corta estéreo.
- **Ajustes** (`greenpad-v1.28.1`): sin Node ni build, `index.html` vuelve a ser el archivo que se edita y la app se actualiza sola comparando la huella de la página publicada. En el teléfono, los pasos y las tablas de `plugins.html` y `temas.html` ya no se cortan palabra por palabra. "Mandar mi plugin" y "Mandar mi tema" abren un mail a hello@jeanphillippe.com con el asunto y un texto para completar.
- **Plantillas, variación y temas** (`greenpad-v1.28.0`): en el menú, **Plantillas de canción** arma un tema nuevo con las partes (Intro, Estrofa, Estribillo, Puente o Solo, Cierre) en tracks con nombre, el orden de la canción y la batería de cada parte; bajo, guitarra, acordes y melodía los suma quien hace el tema, y el cierre viene vacío. **Variación** (en el panel del track, en el menú o con la tecla `F`) copia el track a uno libre con cambios chicos. **temas.html** es la página de temas de la comunidad, enlazada desde el menú y el pie.
- **Siempre al día** (`greenpad-v1.27.0`, ajustado en `v1.28.1`): cada visita con internet trae la última versión y sin conexión abre la copia guardada (si la red tarda más de 4 segundos, también). Si GREENPAD quedó abierto en segundo plano, al volver se fija si el `index.html` publicado cambió (su huella, el ETag de Cloudflare) y se recarga sola cuando no molesta (sin sonar, sin ventanas abiertas, sin grabar ni video cargado); si la persona la está usando, espera a que pase a otra app o la deje un minuto quieta, y avisa "GREENPAD se actualizó". No hace falta subir ningún número de versión ni correr nada antes de subir. La primera instalación baja la página una sola vez (antes dos) y ya no precarga `mini.html` ni `plugins.html`. Bandejas con el teléfono acostado: los dos discos grandes uno al lado del otro, tracks y FRENO / REBOBINAR entre ambos, crossfader abajo y la mezcla debajo (deslizando).
- **Mano 3.3: acomodar a mano** (plugin): en ⋯, ACOMODAR deja arrastrar cada almohadilla y cada botón para moverlo y cambiar su tamaño con el punto amarillo del borde o pellizcando con dos dedos (sin tener que apoyar los 5 dedos a la vez). 5 DEDOS sigue como atajo: acomoda todo a la mano apoyada y después se ajusta a mano. LISTO guarda la distribución en el equipo; COMO AL PRINCIPIO vuelve a la de la foto. La barra de acomodar se corre al otro lado si se agarra algo cerca de ella.
- **Mano 3.2: voz en loop y grilla** (`greenpad-v1.26.0`): cada micrófono de Mano tiene su ↻: mantenido apretado graba la voz en tiempo (hasta un compás) y al soltar la deja en la fila de un instrumento libre del track (o la que ya tenía ese micrófono) como una nota en el paso donde empezó, con su corrimiento exacto, y suena en loop. El botón GRILLA de Mano lleva a la grilla sin cortar la música ni la grabación, y el botón MANO de abajo vuelve. En la grilla, cada nota grabada en vivo se ve corrida dentro de su cuadro según cuándo se tocó (con una rayita en el centro del paso). La API de plugins suma el corrimiento en `gp.poner(pista, paso, nota, corrimiento)`, `gp.ultimaGrabacion()` y `gp.pararGrabacion(cancelar, callado)`.
- **Mano 3.1: loops y micrófono** (`greenpad-v1.25.0`): cada instrumento tiene un botón LOOP chico arriba (o abajo, o al costado) de su almohadilla; mientras se mantiene apretado, lo que se toca en ese instrumento reemplaza su ritmo en el track y queda sonando (si la música estaba quieta, arranca; con un LOOP apretado los demás instrumentos suenan sin grabarse; dos toques lo borran). Tres botones de micrófono en el rincón libre: mantener apretado graba un sonido en las grabaciones 1 a 3 (hasta 8 segundos), un toque corto lo escucha sin pisarlo, y después cualquier instrumento puede usarlo eligiendo MIC 1, 2 o 3 entre sus sonidos (mantener apretado y deslizar). La API de plugins suma `gp.misGrabaciones`, `gp.tocarGrabacion`, `gp.usarGrabacion` y `gp.pararGrabacion(cancelar)`.
- **Tiempo exacto, filtro y Mano 3.0** (`greenpad-v1.24.0`): lo que se graba en vivo (con REC o desde Mano) queda en el paso más cercano de la grilla pero guarda cuánto se corrió del paso (`S.mt`, de -50 a 50 % del paso) y suena en el momento exacto en que se tocó, también en las bandejas y en Descargar; editar esa nota a mano la vuelve a su paso (el corrimiento no viaja en el .txt ni en Copiar enlace). Filtro general nuevo en la cadena de efectos (`S.fx.flt`, de -1 solo graves a 1 solo agudos). La API de plugins suma `gp.efectos`. Mano 3.0: fondo oscuro con estrías en diagonal, sin tracks ni grilla a la vista, una fila de perillas (FILTRO, REVERB, ECO, LO-FI, VINILO) arriba de los dedos (abajo si los dedos quedan muy arriba), y los dedos quedan exactamente donde se apoyaron al acomodar.
- **Herramienta Mano 2.0** (plugin): los 8 instrumentos a mano, sin cambiar de grupo, en la distribución dibujada por Phillippe. Con la mano quieta: pulgar BOMBO (el más grande), índice CAJA, medio HI-HAT, anular PERCU y meñique BAJO; moviendo un poco los dedos, GUITARRA y ACORDES del lado de la palma y MELODÍA más allá de las puntas. Mantener apretado cualquier almohadilla y deslizar a los costados cambia su sonido. Los tres puntos chicos al lado del pulgar: grabar, terminar y más (vueltas por track, clic, mano derecha o izquierda, acomodar). Acomodar pone los 5 dedos donde se apoyaron y mueve, gira y escala el resto igual que la mano. Fondo de tapete antiestático verde, con grilla y reglas impresas. Teclado: Espacio, F, D, S, A, J, K, L, ← →, R y Esc.
- **Herramienta Mano** (plugin, `greenpad-v1.23.0`): tocar y grabar con la mano apoyada en la pantalla. Cuatro almohadillas quedan donde caen los dedos (ACOMODAR pide apoyar los 5 dedos y las pone justo ahí, mano derecha o izquierda) y una más grande bajo el pulgar, que cambia entre BATERÍA y MELODÍA (tocarlo cambia; mantenerlo cambia mientras se tiene). En los melódicos la altura sale de dónde se apoya el dedo y deslizarlo toca cada nota que cruza. Alrededor del pulgar: estilo anterior y siguiente del último instrumento, grabar y terminar. Grabar pasa de un track al siguiente vacío (1, 2 o 4 vueltas por track, con los mismos instrumentos) y al terminar arma la canción con lo grabado y pide el nombre del tema, que queda en Mis beats. En la compu: A S D F, Espacio, ← →, R y Esc. La API de plugins suma `gp.enVivo`, `gp.grabarEnVivo`, `gp.play`, `gp.parar`, `gp.modoCancion`, `gp.siguiente`, `gp.estilos`, `gp.estiloDe`, `gp.elegirEstilo`, `gp.ponerCancion`, `gp.sumarACancion` y `gp.guardarComo`; un golpe grabado justo al final del compás cae en el paso 1 del track que entra.
- **Intro más directa y guía de plugins con IA** (`greenpad-v1.22.0`): la intro tiene una frase corta y un Play grande que arranca con un estilo al azar de los que mejor suenan; los demás estilos quedan chicos y quietos debajo. Un globito, sin cortar nada, explica que tocar un ícono de instrumento lo hace sonar y mantenerlo apretado lo cambia. En `plugins.html`, "Hacé tu plugin" empieza con 3 pasos y unas instrucciones para copiar y pegar en una IA junto con lo que se quiere hacer; la guía completa queda plegada abajo.
- **Visual Liquid A 4.0** (plugin): en vez de bolitas, un líquido negro y espeso sobre un parlante en 3D (WebGL). Es un fluido de partículas: se empujan cuando están muy juntas, se atraen cuando se separan un poco y se frenan entre vecinas (espesor). Por la pendiente del cono resbala al centro y se junta alrededor de la tapa. El bombo empuja el cono y hace saltar el charco (con los bombos fuertes salen chorros lejos o hacia la cámara), la caja salpica en un punto al azar, los hi-hats sueltan gotitas, los medios lo hacen girar y siempre cae líquido nuevo desde arriba. Para dibujarlo, cada partícula suma una mancha suave en una imagen a media resolución y donde se juntan se pinta una sola superficie con los brillos de las dos luces; las que pasan cerca de la cámara se ven desenfocadas. Siguen la cámara que cambia de plano cada 2 compases, las sombras en pantalla, el espectro, los pasos y la tipografía.
- **Herramientas: Onda y Shadow** (`greenpad-v1.21.0`): plugins de un tipo nuevo, Herramienta. Onda muestra la onda de lo que suena sobre la barra de la canción mientras armás el tema. Shadow guía para volver a armar un tema ya hecho (por ejemplo, mientras se filma). La API de plugins suma `gp.herramienta`, `gp.zona`, `gp.analizador`, notas, marcas y los avisos `toque`, `track` y `cambio`.
- **Recordings and UX improvements** (`greenpad-v1.20.1`): 5 grabaciones de cualquier sonido, cortadas solas en trozos para repartir en los instrumentos con un toque (y Repartir en batería); grabar manteniendo apretado; GRABACIONES 1 a 5 en las bandejas; los plugins de bandejas pasan abajo de los dos canales; cabecera más liviana (2 filas en el teléfono) con el botón AMBIENTE al lado de los tracks y un aviso para elegir el ambiente al empezar las melodías de un track.

## Archivos

| Archivo | Para qué |
|---|---|
| `mini.html` | Greenpad Mini, toda la app: estilos, motor de audio (Web Audio, sonidos sintetizados, sin samples) y lógica |
| `index.html` | GREENPAD: toda la app en un archivo (se edita directo) |
| `sw.js` | Service worker: uso sin conexión y actualización sola. `VERSION` es el nombre de la caché: subilo solo si cambiás `sw.js` |
| `icon.svg`, `icon-*.png` | Íconos |
| `temas.html` | Temas de la comunidad: la lista `TEMAS` de arriba del script se edita a mano |
| `_headers` | Cabeceras para Cloudflare Pages (sin caché para `index.html`, `mini.html`, `plugins.html`, `temas.html` y `sw.js`) |

No hay build, ni dependencias, ni `package.json`: los archivos se editan y se suben tal cual.

## Subir a Cloudflare Pages (gratis)

1. Crear un repo en GitHub con el contenido de esta carpeta y hacer push.
2. En Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**, elegir el repo.
3. Configuración de build:
   - Framework preset: **None**
   - Build command: *(vacío)*
   - Build output directory: `/`
4. Deploy. Cada push a la rama principal publica una versión nueva.
5. Opcional: agregar un dominio propio en **Custom domains**.

Cuando cambies GREENPAD, editá `index.html` y subilo: los teléfonos que ya la tienen bajan la versión nueva en la próxima visita con internet, y si la tenían abierta se recarga sola cuando no molesta. Lo mismo con `mini.html`, `plugins.html`, `temas.html`, los plugins y los `.txt`. `VERSION` en `sw.js` se sube solo si cambiás `sw.js`.

Para probar en local: `python3 -m http.server 8080` dentro de la carpeta y abrir `http://localhost:8080` (GREENPAD) o `http://localhost:8080/mini.html`. El service worker solo se registra en https.

## Instrumentos y estilos

| # | Instrumento | Estilos |
|---|---|---|
| 1 | Bombo | Estudio, Electro, 8-bit, Punch |
| 2 | Caja | Estudio, Electro, 8-bit, Rimshot, Chasquido |
| 3 | Hi-hat | Estudio, Electro, 8-bit, Abierto, Semiabierto, Ride |
| 4 | Percu | Palmas, Clap 808, 8-bit, Shaker, Pandereta, Conga, Tom, Crash |
| 5 | Bajo | Eléctrico, Sub 808, 8-bit, Acid, Contrabajo |
| 6 | Guitarra | Acústica, Eléctrica, 8-bit, Funk, Nylon, Limpia (eléctrica sin distorsión) |
| 7 | Acordes | Piano, Stab, 8-bit (arpegio), Órgano, Pad |
| 8 | Melodía | Marimba, Lead, 8-bit, Campana, Flauta |

- El nombre del estilo se ve debajo de cada ícono. **SONIDO** (arriba) pone a todos los instrumentos del patrón actual en Estudio, Electro, 8-bit o Especial; si cada uno tiene uno distinto dice "MIXTO".
- Tocar un ícono lo hace sonar. Mantenerlo apretado (o clic derecho, o mantener la tecla 1 a 8) abre su panel: estilo, afinación ±12 semitonos, volumen, silenciar y solo.
- **Capas:** en ese panel, el **+** de cada estilo lo suma encima del elegido (por ejemplo bombo Estudio + Sub 808). El ícono muestra "+1", "+2".

## Bandejas (segunda pantalla)

El botón del disco, al lado de Play (o la tecla `B`), cambia entre la grilla y las bandejas. Las dos pantallas comparten el mismo beat y el mismo tempo.

- **Dos bandejas, A y B.** Cada una toca el patrón que elijas con las letras de arriba del disco. Si cambiás de patrón mientras suena, entra en el próximo tiempo.
- **Crossfader** (abajo en el centro): pasa de una bandeja a la otra. Los botones A y B lo llevan de golpe a cada punta.
- **Scratch:** arrastrá un disco con el dedo o el mouse. La velocidad y el sentido del giro son la velocidad y el sentido del audio (usa los últimos segundos de esa bandeja).
- **FRENO:** el disco se detiene como un tocadiscos. Tocalo otra vez para soltarlo. **REBOBINAR:** lo tira para atrás un instante.
- **VOLUMEN** y **FILTRO** por bandeja (el filtro a la izquierda deja solo graves y a la derecha solo agudos; doble toque lo vuelve al centro).
- **AGUDOS, MEDIOS, GRAVES:** cortan esa parte del sonido de la bandeja.
- **Íconos de abajo:** apagan o prenden cada instrumento en esa bandeja, para armar la mezcla en vivo.
- **Centro:** REVERB, ECO, LO-FI (sonido gastado), VINILO (ruido de disco), MODO 90 (vinilo, polvo, algo de reverb y swing de una), GRABACIONES 1 a 5 y REPETIR 1/4, 1/8, 1/16 (mantenido repite el último pedacito en las dos bandejas).
- Los efectos también suenan en la grilla y se guardan con el beat.
- Las perillas se mueven arrastrando arriba/abajo, con la rueda del mouse o con las flechas si tienen foco.
- **Plugins:** si hay plugins de bandejas instalados, aparecen abajo de los dos canales, en el bloque PLUGINS.
- Scratch, freno, rebobinar y repetir usan AudioWorklet (Chrome, Edge, Firefox y Safari 14.1 o más nuevos).

## Grabaciones

- Sirve cualquier sonido, no solo cantar o hablar: palmas, chasquidos, golpes en la mesa, una lata, una puerta, un instrumento de verdad.
- El botón del micrófono (tecla `V`) tiene 5 grabaciones (1 a 5) de hasta 8 segundos cada una. Se recorta solo el silencio del principio y del final. El botón rojo se toca para empezar y otra vez para parar, o se mantiene apretado mientras se graba.
- Cada grabación se separa sola en **trozos** (cortes donde hay 60 ms de silencio o un golpe fuerte, hasta 12). Se elige un trozo tocándolo en la onda o en los números de TROZOS, o se arrastra sobre la onda para marcar un pedazo (las manijas de los bordes ajustan el inicio y el final).
- Tocar un instrumento le pone el pedazo elegido, sin cerrar la ventana: así cada instrumento del mismo track usa un trozo distinto de la misma grabación (comparten el audio). El número rojo en cada instrumento dice cuál usa (`2·3` = grabación 2, trozo 3). Tocar otra vez el mismo instrumento lo devuelve a su sonido normal.
- **Repartir en batería** reparte los trozos solo: lo más grave al bombo, lo más agudo al hi-hat y lo del medio a caja y percu (según el brillo de cada trozo).
- Si Grabar se abre desde un instrumento (botón Grabar de sus estilos), lo que se graba queda puesto ahí directamente.
- Teclado con la ventana abierta: `1` a `8` ponen el pedazo en ese instrumento, `←` `→` cambian de trozo, `↑` `↓` de grabación, `Enter` escucha y `Espacio` graba.
- Ajustes: las manijas de la onda para recortar, "Tono" para hacerla más grave o más aguda (±12 semitonos), y efectos al revés, eco y robot.
- Siempre suena completa (entre el inicio y el final elegidos), no se corta al largo del paso. Después de tocar un instrumento, los ajustes (manijas, tono, efectos) se aplican en vivo en ese instrumento; elegir otro trozo empieza un pedazo nuevo.
- En los melódicos la grabación sube y baja según la altura de cada paso; en la batería suena tal cual.
- Queda como estilo "Grabación" en el panel de ese instrumento: se puede volver a otro estilo o sumarla como capa.
- Se guarda en este dispositivo (IndexedDB) y viaja dentro del `.txt` exportado (sección `[GRABACIONES]`; los `.txt` viejos con `[VOCES]` se siguen leyendo). El enlace no la incluye.
- Para grabar, la página tiene que estar en https (Cloudflare Pages lo da) y el navegador pide permiso para el micrófono. En iPhone, si no lo pide, revisar Ajustes > Chrome (o Safari) > Micrófono.

## Sin saber música

- **Dado** (cabecera o tecla `D`): inventa un patrón completo donde bajo, guitarra, acordes y melodía combinan entre sí.
- **Inventar línea nueva** (en el panel de cada instrumento, o tecla `I` con el panel abierto): cambia solo ese instrumento y respeta lo que ya está.
- **AMBIENTE** (el botón al lado de las letras de los tracks): Oscuro, Triste, Alegre, Pop, Groove o Blues. Elige qué notas usan bajo, guitarra, acordes y melodía (la batería no cambia), así el mismo patrón suena oscuro, triste, alegre, etc. Cualquier altura combina.
- **Por patrón:** cada patrón (A a H) guarda su propio AMBIENTE, su SONIDO y el estilo de cada instrumento. Al mezclar o encadenar patrones, cada uno suena con lo suyo. En el `.txt` cada sección `[A]`, `[B]`... lleva sus líneas `AMBIENTE:` y `ESTILOS:`; las de la cabecera valen para los patrones que no las tengan.
- La nota base es opcional y está en el menú, en Sonido.

## Alturas

- Cada paso melódico tiene una altura del 1 (grave) al 8 (agudo). En la grilla se ve como un círculo más o menos lleno.
- Tocar un paso vacío pone la última altura elegida para ese instrumento. Mantenerlo apretado (o clic derecho) abre la lista de alturas; en la compu, pasar el mouse por la lista las hace sonar. También: rueda del mouse sobre el paso, o Shift + ↑ ↓ con el cursor.
- Acordes arma la tríada de la escala sobre ese grado.
- La nota dura hasta el siguiente paso con nota (máximo 4 pasos).
- La melodía usa una escala simplificada (pentatónica) en Oscuro, Alegre y Blues, así es difícil que algo desafine.

## Patrones A a H y mezcla

- Cada letra es una grilla distinta (por ejemplo A intro, B estrofa, C estribillo). Tocar la letra la edita.
- **Mezcla:** la casilla a la izquierda de cada letra (zona separada y más grande en pantallas táctiles) la suma a lo que suena. Las notas de los patrones tildados aparecen como fantasmas (contorno) en la grilla del patrón que estás editando. Tecla `Q` tilda el actual.
- **CADENA:** los patrones con notas suenan uno detrás de otro. Se puede combinar con la mezcla.
- Si cambiás de patrón mientras suena, entra al terminar el compás; tocarlo otra vez salta ya.

## Ejemplos

En el menú, 30 ejemplos. Noventas (con swing y efectos): Golden era, Guitarra 90, Trip hop, G-funk, Rap rock, Jazz rap. Trap y rap: Trap, Drill, Phonk, Trap melódico, Rage, Boom bap. Rock: Rock, Punk, Metal, Grunge, Rock nacional, Captura. Otros: Pop, Cumbia, Dembow, House, Techno, Lo-fi, Reggae, Funk, Disco, Bossa nova, Synthwave, Chiptune. Se cargan en el patrón actual con su tempo, swing, tono y estilos, y arranca a sonar. Los noventosos también ponen sus efectos (reverb, lo-fi, vinilo).

## Cómo guarda

- El beat en curso se guarda solo en el dispositivo a cada cambio.
- **Mis beats**: lista local de beats guardados. Un beat guardado se sigue actualizando solo.
- Si abrís otro beat o creás uno nuevo con un borrador sin guardar, el borrador se guarda como "respaldo" en Mis beats para no perderlo.
- Borrar los datos del navegador borra los beats: exportá un `.txt` para respaldar.
- Los beats de las versiones anteriores (Drumpa y Greenpad de 8 percusiones) se pasan solos: bombo, caja, hi-hat (cerrado y abierto juntos) y percu (palmas y shaker). Tom y crash viejos se descartan.

## Formato de texto (.greenpad.txt)

Se puede leer y editar a mano. Batería: `x` golpe, `.` silencio. Melódicos: `1` a `8` grado de la escala, `.` silencio. Los espacios dentro de la grilla se ignoran. Solo se exportan los patrones con notas.

```
# GREENPAD beat v3
NOMBRE: Mi beat
BPM: 118
SWING: 0
TONO: Mi menor
VOZ: LD=voz+eco+L80+I10+T-3
CADENA: no
MEZCLA: B
EFECTOS: reverb=20 eco=0 lofi=35 vinilo=si
ESTILOS: BD=Estudio SN=Estudio HH=Estudio PC=Crash BS=Eléctrico GT=Eléctrica+Nylon CH=Piano LD=Marimba
AFINACION: -
VOLUMEN: -
MUTE: -
ACTUAL: A

[A]
BOMBO     x... .... x.x. ....
CAJA      .... x... .... x...
HI-HAT    x.x. x.x. x.x. x.x.
PERCU     x... .... .... ....
BAJO      1.1. 1.1. 6.6. 7.7.
GUITARRA  1... 1... 6... 7...
ACORDES   .... .... .... ....
MELODÍA   .... .... .... ....
```

- `ESTILOS`: nombre del estilo (los espacios van con `_`, por ejemplo `Sub_808`) y las capas con `+`.
- `TONO`: nota en Do Re Mi o en letras (A, C#, Bb) más la escala.
- `EFECTOS`: reverb, eco y lo-fi de 0 a 100, vinilo si/no.
- `AFINACION` en semitonos y `VOLUMEN` en porcentaje; `-` deja todo por defecto.
- Nombres de pista aceptados: los de arriba, sus códigos `BD SN HH PC BS GT CH LD` o en inglés (KICK, SNARE, BASS, GUITAR, CHORDS, LEAD).
- También se importa el JSON interno, los textos de las versiones anteriores y los enlaces de "Copiar enlace" (el beat viaja dentro del enlace, sin servidor).

## Atajos de teclado

| Acción | Tecla |
|---|---|
| Play / pausa | Espacio |
| Stop | Esc |
| Tocar instrumento | 1 a 8 |
| Estilos del instrumento | mantener 1 a 8 |
| Silenciar instrumento | Shift + 1 a 8 |
| Solo | Alt + clic en el ícono |
| Mover cursor / marcar paso | Flechas / Enter o X |
| Subir / bajar nota | Shift + ↑ ↓, o rueda del mouse |
| Patrón anterior / siguiente | `,` `.` o `[` `]` |
| Ir a patrón A a H | Alt + 1 a 8 |
| Mezclar el patrón actual | Q |
| Tempo ±1 / ±10 | `+` `-` / RePág AvPág |
| Tap tempo | T |
| Grabar en vivo | R |
| Encadenar patrones | C |
| Sonido para todos | K |
| Inventar patrón (dado) | D |
| Variación del track | F |
| Grabar un sonido | V |
| Borrar patrón | Supr |
| Deshacer / rehacer | Ctrl+Z / Ctrl+Y |
| Copiar / pegar patrón | Ctrl+C / Ctrl+V |
| Guardar en Mis beats | Ctrl+S |
| Exportar / importar | Ctrl+E / Ctrl+O |
| Menú y ejemplos / ayuda | M / ? |
| Grilla / bandejas | B |
| Bandejas: patrón en A | Q W E R T Y U I (A a H) |
| Bandejas: patrón en B | A S D F G H J K (A a H) |
| Bandejas: crossfader | ← → (Shift: a la punta), ↓ al medio |
| Bandejas: repetir 1/4, 1/8, 1/16 | mantener Z, X, C |
| Bandejas: freno A / B | N / , |
| Video (plugin Video) | J |
| Video: 1 segundo atrás / adelante | ← → (Shift: un compás) |

## En el teléfono

- Vertical: la grilla se gira (instrumentos en columnas, pasos hacia abajo) y ocupa todo el ancho. Si no entra de alto, se desplaza deslizando el dedo por los márgenes de los costados o por la franja entre batería y melódicos, y sigue sola a la reproducción. Horizontal: igual que la consola.
- Tocar y arrastrar sobre los cuadros pinta o borra varios pasos.
- Mantener apretado un ícono abre sus estilos; mantener apretado un paso melódico abre las notas.
- No se hace zoom al tocar varias veces seguidas ni con dos dedos (en iPhone y iPad también).
- Las tablets paradas usan la misma pantalla que el teléfono parado, con el logo arriba entre el tempo y las herramientas. En tablets acostadas (y pantallas de 900 a 1240 px de ancho) el logo va al final de la fila de la canción; en bandejas, arriba a la derecha. En el teléfono el logo se ve en el menú.
- Bandejas en vertical: los dos discos arriba, la mezcla con el crossfader en el medio y los controles de cada bandeja abajo.
- En iPhone, si no suena, revisar el interruptor de silencio.
- Modo liviano (menú, Sonido): reverb más corta, menos sonidos superpuestos y la animación de fondo a la mitad de cuadros. Se activa solo si el reloj de audio se atrasa (el equipo no da abasto) y queda guardado en ese dispositivo.

## Rendimiento (notas técnicas)

- Cada golpe arma su propio grupo de nodos de audio. Al terminar se desconecta a mano, porque Safari no libera solo los nodos que siguen conectados y con el tiempo se va poniendo lento.
- Hay un tope de sonidos a la vez por instrumento (el más viejo se apaga suave) y un tope general (40 en táctiles, 72 en la compu).
- Caja, hi-hat y percu se pre-renderizan una vez por estilo y afinación, y después cada golpe es un solo nodo. El bombo sigue sintetizado en vivo para que pegue en fase con el bajo.
- Las cuerdas (Karplus-Strong) usan búferes más chicos con afinación exacta y una caché de 48 notas.
- Con lo-fi en 0 la señal no pasa por sus filtros, el vinilo apagado no procesa nada y en la grilla la bandeja A va directo (sin filtros ni scratch).

## GREENPAD (`index.html`, la página principal)

Versión pensada para armar canciones enteras con instrumentos grabados de verdad. Tiene sus propios beats guardados (no se mezclan con los de Greenpad Mini) y se abre en la dirección principal (`/`). Antes se llamaba `banda.html`.

### Archivos extra

| Archivo | Para qué |
|---|---|
| `index.html` | La app GREENPAD completa |
| `banda.webmanifest` | "Agregar a pantalla de inicio" abre GREENPAD directo |
| `sonidos/` | Grabaciones mp3 (las que usa `BANK`: unas 440, unos 14 MB). Solo se bajan las que usa el tema, y quedan guardadas para usar sin conexión. Las que empiezan con `ch_piano_`, `ch_vertical_`, `ld_saxo_`, `ld_trompeta_`, `ld_flauta_`, `ld_vibrafono_`, `ld_marimba_`, `ld_campanita_` o `ld_armonica_` y solo llevan número (sin `_f_` ni `_p_`) son las viejas: ya no se usan y se pueden borrar |
| `sonidos/CREDITOS.txt` | De dónde sale cada grabación y su licencia |
| `lame.min.js` | Conversor a MP3 para Descargar (lamejs, LGPL 3.0) |
| `frases.txt` | Frases que aparecen sobre el logo (una por línea) |
| `acerca.txt` | Texto de "Acerca de" (hasta 3 párrafos) |
| `caveat-bold.woff2` | Letra de la frase del logo (Caveat Bold, SIL Open Font License 1.1) |

Para probar en local hace falta el servidor (`python3 -m http.server 8080`): abriendo el archivo directo, el navegador no deja leer la carpeta `sonidos/` y suena el sintetizado.

### Sonidos grabados

SONIDO tiene cuatro familias: **Banda** (micrófono cerca), **Acústico** (la misma batería con aire de sala), **Noventa** (grabación gastada, de disco viejo) y **Electro** (los sintetizados de Greenpad).

| # | Instrumento | Estilos |
|---|---|---|
| 1 | Bombo | Banda, Acústico, Noventa, 808, Legüero, Punch |
| 2 | Caja | Banda, Acústico, Noventa, Caja 808, Aro, Rimshot, Palmas, Chasquido |
| 3 | Hi-hat | Banda, Acústico, Noventa, Hat 808, Abierto, Semiabierto, Ride, Campana |
| 4 | Percu | Pandereta, Conga, Shaker, Clap 808, Crash, Tom, Tom grave, Bongó, Cencerro, Claves, Palmas |
| 5 | Bajo | Eléctrico, Contrabajo, Apagado, Sub 808, Acid |
| 6 | Guitarra | Eléctrica, Acústica, Jazz, Saturada, Criolla, Muteada, Rasguido |
| 7 | Acordes | Piano, Rasguido, Piano viejo, Pad, Órgano, Vibráfono, Stab |
| 8 | Melodía | Saxo, Flauta, Vibráfono, Lead, Marimba, Trompeta, Campanita, Armónica |

- La batería tiene varias capas de fuerza y varios golpes distintos por capa: un golpe suave suena distinto a uno fuerte, y dos golpes seguidos nunca son el mismo.
- **Rasguido** arma el acorde como en una guitarra de 6 cuerdas y lo toca hacia abajo y hacia arriba según el paso.
- **Saturada** toca un power chord grabado que pasa por un amplificador con distorsión.
- Los instrumentos melódicos suenan más brillantes cuanto más fuerte se tocan.
- **Acordes como un tecladista** (`voicing` en `index.html`): Piano, Piano viejo y Vibráfono no suben el acorde entero con cada nota; eligen la inversión que cae en la misma zona del teclado. Los pianos suman la fundamental abajo, más suave (la mano izquierda).
- **Cuerpo de cada instrumento** (`CUERPOS` en `index.html`): las grabaciones son mono y secas; cada teclado y viento pasa por su ecualización y por una sala corta estéreo (aparte de la reverb general). Las notas de pianos, vibráfono, marimba y campanita se abren en estéreo según su altura. Con el modo liviano no se usa la sala.
- **Órgano**: es de ruedas fónicas (el de soul, reggae y cumbia), sintetizado como el original (ondas puras sumadas), con percusión, clic de teclas, válvula y parlante giratorio. La grabación de tubos (`ch_organo`) sigue en `sonidos/` para plugins.
- **Vientos** (`soplar` en `index.html`, ajustes en `SAXO`, `FLAUTA`, `TROMPETA` y `ARMONICA`): tocan una nota por vez; si la anterior termina justo donde empieza la siguiente, se ligan (`LEG`: la nueva empieza pasado el golpe de la grabación, `legOff`, y la altura llega desde la anterior). Algunas notas entran apenas abajo y suben, hay un poco de aire al empezar y las notas largas tienen vibrato que llega de a poco. Al sostener, repiten la parte del medio de la grabación (los dos últimos números de cada nota en `BANK`).
- **Dos dinámicas** (`zp` en `BANK`): saxo, trompeta y los dos pianos tienen una grabación suave y otra fuerte. La elige la fuerza del golpe (`vel`, sin el volumen del track); el brillo según la fuerza (`lpk`) es menor en estos porque el color ya viene de la grabación.
- Mientras una grabación no llegó, suena el sintetizado de Greenpad. Al darle Play la primera vez espera unos segundos a que lleguen ("Afinando la banda").

### Destiempo

El botón **DESTIEMPO** (al lado de SONIDO) tiene 4 niveles: apagado, 35, 65 y 100%. En el menú hay un control fino. Cada golpe sale con un poco más o menos de fuerza (acentos en los tiempos, hi-hat más suave entre tiempos, caja apenas atrás) y unos milisegundos corrido, como tocado por una persona. Apagado queda exacto, como una máquina.

### Mezcla por patrón

Cada patrón guarda su propia mezcla: si estás editando H y tildás B y C, H suena siempre con B y C, en la grilla, en la canción y en las bandejas. Los demás patrones no se ven afectados. En las bandejas los patrones mezclados se marcan con un borde y al lado del nombre aparece "+B +C". Los `.txt` y beats viejos (una sola mezcla para todo) se pasan solos: cada patrón queda con esa mezcla.

En el `.txt`, cada sección de patrón puede llevar su línea `MEZCLA: B C`.

### Grabaciones

- El micrófono (tecla `V`) graba un sonido en una de las 5 grabaciones y tocar un instrumento le pone el pedazo elegido **solo en el patrón que estás editando**. En los otros patrones ese instrumento sigue sonando normal, y cada patrón puede usar una grabación distinta en el mismo instrumento.
- Si una grabación larga sigue sonando cuando pasás a un patrón donde el instrumento es normal, se apaga sola para no tapar al instrumento.
- En el `.txt` cada patrón lleva `GRABACION: BS=g1+eco+L90` y las grabaciones van una sola vez al final, en la sección `[GRABACIONES]`. Los `.txt` viejos (con `VOZ:` y `[VOCES]`) se siguen importando.
- **Bandejas:** en el centro hay cinco botones, GRABACIONES 1 a 5. Mantenido apretado suena mientras lo tenés; con un toque corto queda sonando en loop hasta que lo volvés a tocar. Pasa por REVERB, ECO y LO-FI. En la compu, teclas `O`, `P`, `L`, `Ñ` y la que sigue a la `Ñ`.

### Canción

La barra debajo de la cabecera es la línea de tiempo.

- **+ A** (o tecla `G`) suma el patrón que estás editando. Si el último bloque es el mismo patrón, le suma una vuelta.
- Tocar un bloque lo elige: aparecen botones para moverlo, tocarlo más o menos veces, duplicarlo o quitarlo. Play arranca desde el bloque elegido.
- **AUTO** arma una estructura con intro, verso y estribillo usando los patrones que tienen notas.
- **CANCIÓN** (tecla `L`) prende el modo canción: Play toca la línea de tiempo de principio a fin. Apagado, Play repite el patrón como en Greenpad.
- Mientras suena, tocar un bloque salta a ese bloque al terminar el compás.
- El botón de flechas repite la canción. Apagado, el tema termina con el último compás y se frena (no se agrega ningún platillo: el cierre lo arma quien hace el tema en la grilla).
- El ancho de cada bloque muestra cuánto dura, y arriba a la izquierda se ve el tiempo total y por dónde va.

En el `.txt` se agregan estas líneas (los .txt de Greenpad se importan igual; los estilos viejos se pasan a los nuevos por nombre):

```
CANCION: Ax2 Bx2 Ax2 Bx2 Cx2 Bx4
MODO: cancion
REPETIR: si
DESTIEMPO: 60
```

El enlace de "Copiar enlace" también lleva la canción, el destiempo y la mezcla de cada patrón (las grabaciones no, para eso está el `.txt`).

### Plantillas de canción

En el menú, **Plantillas de canción** (Trap, Trap melódico, Hip hop, Rock, Rock nacional, Funk, Cumbia, Reggaetón, Pop y Lo-fi) arma un tema nuevo (el anterior, si no estaba guardado, queda en Mis beats):

- Cada parte va en un track con nombre: A Intro, B Estrofa, C Estribillo, D Puente (o Solo), E Cierre. Los demás quedan libres.
- La canción ya trae el orden (por ejemplo `Intro×2 Estrofa×4 Estribillo×4 Estrofa×4 Estribillo×4 Puente×2 Estribillo×4 Cierre`) y queda prendida.
- Tempo, sonidos, ambiente y efectos salen del ejemplo del mismo género.
- Solo trae batería, con más o menos fuerza según la parte: la intro marca el pulso, la estrofa lleva el ritmo, el estribillo suma el platillo o el clap, el puente va a media velocidad. Bajo, guitarra, acordes y melodía los suma quien hace el tema. El **Cierre viene vacío**: lo arma quien hace el tema.
- El nombre de cada parte se ve debajo de la letra en los bloques de la canción y en el panel del track. Viaja en el enlace y en el `.txt`, con una línea `SECCION: Estribillo` en el track. Las plantillas se cambian en `PLANTILLAS`, en `index.html` (nombre, ejemplo del que salen los sonidos, destiempo y partes con sus compases).

### Variación

**Variación** (en el panel del botón AMBIENTE, junto a Borrar track; en el menú, sección Track; o tecla `F`) copia el track que se edita al próximo track libre (vacío, sin nombre de parte y que no esté en la canción) con cambios chicos: más o menos golpes de hi-hat y bombo, un redoble en el último tiempo, el bajo que salta de octava y la melodía que cambia la segunda mitad. La armonía no cambia, así que combina con el original. Si el track tenía nombre de parte, la variación se llama igual con un 2 (Estribillo 2). Si no gusta, Deshacer.

### Temas de la comunidad (`temas.html`)

Página con temas hechos con GREENPAD, enlazada desde el menú (sección Temas) y desde el pie (TEMAS). Cada tema se abre en GREENPAD con un toque (queda en Mis beats) y se puede copiar su enlace. Muestra tempo y duración, leídos del propio enlace, y un filtro por género que se arma solo.

Para sumar uno, agregá una línea en `TEMAS`, arriba del script de `temas.html`: `nombre`, `autor`, `genero`, `descripcion` y `enlace` (el de "Copiar enlace"; se puede pegar entero). El botón "Mandar mi tema" abre un mail a `ENVIAR` (hello@jeanphillippe.com) con el asunto `ASUNTO` y un texto `TEXTO` para completar; los tres están arriba del script. Los temas con grabaciones o instrumentos de plugins no viajan enteros por enlace: para esos está el `.txt`.

### Descargar

El botón verde de la flecha (en la compu y la tablet, en la fila de herramientas) abre **Descargar**. En el teléfono está en el menú, en Track (Descargar canción).

- **Título:** el que pongas queda como nombre del tema y se guarda en Mis beats (si no estaba guardado, se guarda solo). Es también el nombre del archivo.
- **Qué:** la canción completa (como suena en modo canción: termina con el último compás, sin agregar nada) o el patrón que estás editando, de 1 a 8 vueltas, con su mezcla.
- **Audio MP3:** liviano (192 kbps), para mandar o subir. Usa `lame.min.js` (lamejs, licencia LGPL 3.0), que se carga solo cuando hace falta.
- **Audio WAV:** calidad máxima, 44,1 kHz estéreo.
- **Video vertical 9:16** (720 × 1280, 30 cuadros): casi sin texto (solo título, BPM y el logo de Greenpad). Siete estilos, que quedan recordados en cada equipo (quien tenía elegido Marea, que se sacó, pasa a Diente de león):
  - **Caracol:** arriba el logo, el título y los BPM. En el centro, un anillo de barras que crecen con las frecuencias como un caracol (graves arriba, girando en sentido horario; cada barra ajusta su propio nivel, así los agudos de la izquierda se mueven tanto como los graves), los 16 pasos marcados alrededor y un círculo que late con el bombo. Abajo, los íconos de los instrumentos se prenden con su color cuando suenan, y una barra muestra las partes de la canción en color y por dónde va. Va con cualquier tema.
  - **Revista:** papel con grano, tinta negra y un color de imprenta por parte de la canción. El tempo en números grandes que se llenan con el bombo, un círculo de semitono con ondas que salen del centro, con un degradado blanco detrás, y la onda del sonido en tinta, recta, cruzando el centro del círculo. De fondo, 7 barras verticales naranjas y suaves, de lado a lado de la pantalla (cada una junta varias frecuencias), que suben desde abajo con el sonido hasta el alto completo (graves a la izquierda, agudos a la derecha). Título en serif itálica sobre una franja de papel y, debajo, solo la barra de avance de la canción. Ideal para temas con guitarras y banda.
  - **Neón:** brillos, chispas, anillos que giran y la grilla del logo que se prende. Para trap y electrónica.
  - **Flor:** una flor de bordes bien marcados (contorno oscuro y borde claro, tipo sticker) sobre un fondo oscuro en degradado que gira despacio, con círculos que suben. Hojas que se balancean con el pulso; tres capas de pétalos: los de afuera se mueven con medios y agudos, los del medio con los medios y los de adentro con los graves. Con cada bombo la flor se abre, sale una onda y vuela polen. En el centro, los 16 pasos como semillas.
  - **Flor 3D:** un loto en 3D dibujado con WebGL (viene en el navegador, sin librerías) y armado con la sucesión de Fibonacci y la proporción áurea: 21 pétalos en tres capas de 5, 8 y 8 (todos números de Fibonacci), cada capa girada el ángulo áureo (137,5°) respecto de la anterior, con el largo creciendo en proporción φ hacia afuera y el ancho sacado del largo dividido φ. Con poco sonido queda cerrado como un capullo abultado (panzón abajo, con las puntas finas que se juntan arriba y las de afuera apenas abiertas) y con mucho sonido se abre del todo; mientras está cerrado se ve más cerca y al abrirse la cámara se aleja un poco: el nivel sale de la mezcla misma, comparado con las partes más fuertes del tema, sube rápido con cada golpe y baja más despacio, así la flor respira. Cada capa tiene su forma cerrada y su forma abierta y va de una a otra con resortes de distinto peso (se mueven con desfase); la música además abre zonas de la flor (8 direcciones por capa, cada una con su banda), las puntas se mueven con los agudos y la flor cabecea con el bombo. No se atraviesan: todos los pétalos de una capa se apoyan sobre la misma superficie y cada uno se levanta de a poco de un borde al otro, como las hojas del diafragma de una cámara, así donde dos vecinos se solapan uno queda siempre encima; una capa de adentro nunca se abre más que la de afuera y las formas están medidas para que entre capas siempre quede lugar. Las puntas se doblan con la música: cada zona de la flor sigue su banda, los pétalos de adentro se cierran sobre el centro y se doblan más, los del medio levantan la punta y los de afuera la levantan en silencio y la tiran hacia afuera con el sonido; como el doblez va en la superficie de la capa, los vecinos se doblan juntos y no se cruzan. Color: cada pétalo va de un tono claro y cálido en el centro al color de la flor y a uno más profundo afuera; el color gira alrededor del color de la parte, más rápido cuanto más suena, la caja lo sacude, cada pétalo se enciende con su banda y cada bombo larga una ola de luz que sale del centro y recorre los pétalos. Detrás, una luz del color de la flor que late con los graves. En el centro, el cono del loto con las 16 semillas de los pasos en espiral áurea (se prende la del paso que suena), sin estambres; su tamaño se ajusta a la capa de adentro, así con la flor cerrada queda escondido y crece cuando se abre. El tallo es largo y se corta en el borde del video. Luz con sombras entre pétalos y contorno de grosor variable. De fondo, 7 barras naranjas y suaves como en Revista. Si el equipo no tiene WebGL, se dibuja una versión 2D más simple.
  - **Grilla:** la familia de Revista impresa en papel oscuro con grano (no hay fondo blanco). Adelante, como en Revista: el tempo en números grandes en contorno que se llenan con el bombo, el círculo de semitono con los 16 pasos marcados alrededor, la onda del sonido en crema cruzando el círculo y el título en serif itálica. Atrás, en segundo plano y en tono bajo, la grilla tal como se ve en el teléfono parado: una columna por instrumento con su ícono y su nombre arriba (batería a la izquierda, melódicos a la derecha) y los 16 pasos hacia abajo, con las notas de la parte que suena (y de los tracks sumados a la mezcla); en los melódicos el círculo se llena según la altura de la nota. En reposo casi no se ve; cada golpe la ilumina: la celda salta, brilla y abre un anillo, la columna se enciende con el color del instrumento y el ícono de arriba se prende y crece. Cuando cambia la parte, las notas nuevas aparecen de arriba hacia abajo. Los instrumentos silenciados se ven apagados.
  - **Diente de león:** un diente de león de tallo verde sobre tinta flotando en agua, como una hidroimpresión, dibujado en 2D. El fondo arranca como una película de franjas en diagonal (negro, blanco, lavanda, violeta y una franja fucsia gruesa) ya marmolada, y la tinta se mueve con la música: cada golpe deja caer una gota que empuja la tinta que ya estaba (así se forman los anillos y las vetas, como en el marmolado). El bombo cae cerca de la flor y abre de golpe, el hi-hat salpica chiquito, el bajo y los acordes se expanden más despacio, y en bajo, guitarra, acordes y melodía la altura de la nota decide dónde cae la gota (aguda arriba, grave abajo, y la grave más grande), así la melodía va dibujando el fondo. Los colores siguen el AMBIENTE de cada parte (Triste: celeste y lila o turquesa y coral; Pop: rosa y menta o naranja y azul; Oscuro: violeta y fucsia o verde y azul noche; Alegre: naranja y azul o dorado y violeta; Groove: turquesa y coral o dorado y violeta; Blues: rojo y crema o celeste y lila) y cada 8 compases alterna entre los dos de ese ambiente: al cambiar cae una gota grande del color nuevo y pasa un peine. Cada sonido usa siempre la misma tinta del juego (el bombo el color fuerte, la caja la clara, el bajo la profunda, y en los melódicos la nota: grave oscura, aguda clara). Con el bombo late una luz del color fuerte alrededor de la flor, y el filo entre tintas brilla más con los medios y agudos. Además una corriente suave lleva la tinta en diagonal sin deformarla (más rápido con los graves, y cada 8 compases cambia de sentido) y cada dos compases un peine invisible la arrastra: una vez una línea, la otra varias paralelas que dejan vetas onduladas. Las manchas que quedan finitas como un hilo se borran solas, así el dibujo no se vuelve pesado en temas largos. Entre tintas hay un filo fino, y encima grano y un brillo suave. La vida de la flor sigue la canción: arranca como capullo (hojitas verdes detrás), se abre la flor amarilla (144 pétalos finos en 6 anillos, con la punta dentada), cerca de la mitad del tema, justo al empezar una parte (o si no, un compás), se deshace en semillas en un par de tiempos y los pétalos de afuera salen volando; al final el viento se lleva todas las semillas. Cada anillo de pétalos responde a dos instrumentos intercalados pétalo por pétalo (el de afuera a hi-hat y melodía, después percusión y guitarra, acordes y caja, el bajo y en el centro el bombo), y las semillas están repartidas por toda la bola: al sonar se estiran, toman su color y cambian de forma. Los pétalos y las semillas que se estiran demasiado con el sonido se desprenden y se van con el viento hasta salir de la pantalla (los pétalos caen, las semillas suben; el viento sopla en ráfagas con el pulso y cada bombo les da un empujón) y después vuelven a crecer; con la bola abierta, la caja y los melódicos además sueltan semillas. Como las miniaturas cuadradas recortan arriba y abajo, en este estilo los textos van chicos y de costado, dentro del cuadrado del centro: a la izquierda el título y los BPM leyendo de arriba hacia abajo, y a la derecha el logo GREENPAD y el avance de la canción en vertical con el color de cada parte.
  - En iPhone sale en MP4; en la compu, MP4 o WebM según el navegador. Tarda lo mismo que dura la canción: hay que dejar la pantalla prendida.
- El audio se mezcla sin tocar en tiempo real (más rápido) con los mismos sonidos, efectos, mezclas y destiempo, y se ajusta el volumen para que quede fuerte sin recortar.
- Al terminar aparece para escucharlo, **Descargar** y, en el teléfono, **Compartir** (en iPhone, Compartir > Guardar video lo deja en Fotos).
- **Grabar en vivo** está en el panel del botón AMBIENTE (teléfono) y en el menú, en Track. La tecla `R` sigue igual.

### Botón AMBIENTE y panel del track

- Al lado de las letras de los tracks hay un botón con el **AMBIENTE** del track que estás editando (Oscuro, Triste, Alegre, Pop, Groove o Blues), en el color de ese ambiente. En la compu y la tablet muestra además el SONIDO, el DESTIEMPO y la mezcla.
- Al tocarlo se abre el panel del track: AMBIENTE (un toque elige, con botones de colores), **KEY** (sube o baja todo lo melódico del track de a medio tono, de −6 a +6), SONIDO, DESTIEMPO, **Sumar a la mezcla**, CADENA y las herramientas (Grabar en vivo y Grabar sonido en el teléfono, y Borrar track en todas las pantallas). Tocar la grilla, Escape o **Listo** lo cierra.
- **Elegir el ambiente:** al poner la primera nota de bajo, guitarra, acordes o melodía en un track vacío aparece un globo que pregunta qué ambiente tiene ese track. No frena nada: se puede seguir tocando, elegir uno o tocar **Después** (se cierra solo a los 14 segundos). Pregunta una sola vez por track; si ya se eligió el ambiente desde el panel, no pregunta.

### En el teléfono

Parado o acostado, la cabecera se compacta para que la grilla tenga más lugar (en la actualización Recordings and UX improvements pasó de 3 filas a 2, más la canción):

- Fila 1: Play, tempo, SWING, grilla/bandejas, dado, deshacer y menú.
- Fila 2: los tracks A a H y el botón AMBIENTE. Descargar y Borrar track pasan al menú (y Borrar track también al panel del track).
- Acostado, todo eso va en una sola fila.
- En bandejas, la fila 2 es la barra **MÁS** con Grabar en vivo y Grabar sonido.
- La canción ocupa una sola fila (el tiempo va dentro del botón CANCIÓN). Al tocar un bloque, sus herramientas aparecen en un globo debajo del bloque; **OK** lo cierra.

### Service worker y uso sin conexión

`sw.js` guarda cada página con su dirección limpia (`/`, `/mini`, `/plugins`: Cloudflare Pages redirige `index.html` a `/` y la copia se guarda sin esa redirección, que no sirve para abrir sin conexión) y guarda las grabaciones en una caché aparte que no se borra con cada versión. Las páginas van por red primero, con un tope de 4 segundos: si la red no responde, abre la copia guardada y lo nuevo queda para la próxima. Íconos, fuente, manifest y el conversor a MP3 salen de la copia guardada al instante y se renuevan por detrás.

Después de la primera carga (en https), la página baja de a poco, en segundo plano, todas las grabaciones que todavía no estaban guardadas (unos 7,5 MB; no lo hace con "ahorro de datos" prendido). Desde ahí la app funciona entera sin conexión, con todos los sonidos. La imagen de la firma también queda guardada.

### Video (plugin)

Es el plugin **Video** (`plugins/video.js`, herramienta; se instala desde `plugins.html`). Se abre desde Menu > Tools > Video, con la tecla `J` o soltando un video sobre la página, y ocupa el lugar de la grilla (la grilla o las bandejas, o la tecla `B`, lo cierran).

- **Elegir un video** del equipo (horizontal 16:9, vertical 9:16, cuadrado o cualquier otra medida: la pantalla se acomoda). No se sube a ningún lado. También se puede soltar el archivo sobre la página.
- El video no se guarda: al recargar hay que elegirlo otra vez. Dónde empieza la música sí queda guardado con el beat (si se elige el mismo archivo; con otro video arranca de cero).
- **Play** (el del video, el de arriba o Espacio) toca el video y la canción juntos. Manda el video: cuando ya está andando, la música entra justo en ese punto (contando lo que tarda en salir el sonido). Al video nunca se le cambia la velocidad ni se lo hace saltar, así su sonido no se corta. Si con el tiempo se separan más de un octavo de segundo, o el video se traba cargando, la música se vuelve a enganchar sola.
- **Ondas:** arriba, el sonido del video; abajo, la música con el color de cada parte de la canción (la onda de la música se recalcula sola un momento después de cada cambio, con la música quieta). Tocar o arrastrar arriba va a ese momento; arrastrar la onda de la música la corre.
- **VOLUMEN:** uno para el video y otro para la música (el de la música es el mismo "Volumen general" del menú). Ninguno cambia la descarga.
- **MÚSICA DESDE:** − y + la corren de a 0,05 segundos (mantener apretado para ir rápido); **ACÁ** la hace empezar en el momento que se ve.
- **Cortes:** las rayas amarillas son los momentos donde el sonido del video cambia fuerte, en volumen o en color (graves, medios y agudos se miran por separado), comparando el medio segundo de antes con el de después. Marca hasta 24. Abajo del volumen dice cuántos caen justo en un cambio de parte de la canción.
- **Sugerencias** (aparecen solas si mejoran algo; **PROBAR** aplica y Deshacer vuelve atrás):
  - la más liviana entre **otro orden** de los mismos bloques (mismo tempo) o **solo otro tempo** (misma canción), la que haga caer más momentos;
  - **rearmar**: busca el tempo (entre 20 % menos y 25 % más que el actual) donde más momentos caen justo al empezar un compás y arma partes nuevas que empiezan en esos momentos, repitiendo los tracks de la canción en su orden (dos partes seguidas no repiten track). Se muestra si cae en más momentos que la liviana.
  - Las partes duran compases enteros, así que los momentos que caen a mitad de compás con cualquier tempo no se pueden alcanzar. Dónde empieza la música no se toca.
- **FIT TEMPO** cambia el tempo para que la canción termine junto con el video (si queda entre 40 y 240).
- **MP3** y **WAV** (abajo, en el panel del video) bajan el audio para el video: del mismo largo que el video, con silencio hasta donde empieza la música y cortado al final del video. Aparece para escucharlo, con Download y, en el teléfono, Share.
- Con CANCIÓN apagado, la música es el patrón que se está editando en loop.
- En el iPhone el volumen del video se maneja desde la app (el sonido del video pasa por el mismo motor de audio que la música).

### Intro

La primera vez que se abre la página en un equipo aparece una pantalla de bienvenida sobre la app borrosa: el logo con la frase amarilla, una frase corta ("Hacé tu tema tocando cuadros. No hace falta saber música.") y un botón **PLAY** grande que late despacio. Play arranca a sonar enseguida con un estilo al azar de los que mejor suenan, sin decir cuál, y cierra la intro. Debajo, chicos y quietos, está "O elegí un estilo" con una fila de estilos que se desliza a mano (Rock, 808, Hip hop, Lo-fi, Cumbia, Reggaetón, Cuarteto, Fogón, Jazz, Phonk y muchos más): tocar uno arranca ese (no hace falta tocar Play). Cada estilo carga un ejemplo con sus instrumentos, estilos, ambiente, efectos y destiempo ya elegidos. Lo que había no se pierde: el tema de ejemplo ("Primera banda") o el beat sin guardar quedan en Mis beats. Si la página se abrió con un enlace de un beat, la intro sale sin los estilos y Play toca ese beat.

- En la compu: ← → eligen el estilo, Espacio o Enter es Play (con el estilo elegido, o uno al azar), Esc la cierra sin sonido.
- La frase está en `INTRO_TXT` y los estilos que puede elegir Play en `INTRO_PLAY` (por nombre de `INTRO_ST`), los dos en `index.html`.
- Sale una sola vez por equipo. Para verla de nuevo, abrir la dirección con `?intro` al final (por ejemplo `…/index.html?intro`).
- Los estilos están en `INTRO_ST`, en `index.html`: cada uno tiene nombre, detalle, el ejemplo de `PRESETS` que carga y el destiempo (`h`). Para sumar uno, se agrega un ejemplo a `PRESETS` y una línea a `INTRO_ST` que lo nombre.

### Pista de los íconos de instrumentos

Tocar un ícono de la columna de instrumentos lo hace sonar; mantenerlo apretado abre sus estilos (cambiar el instrumento, capas, grabar). Para que se entienda sin cortar a nadie aparece un globito al lado del ícono, que no se puede tocar y se va solo:

- Las primeras 3 veces que alguien toca un ícono.
- Una vez sola, unos segundos después de empezar a sonar, si todavía no tocó ningún ícono (los íconos laten un poco).
- Deja de salir para siempre cuando alguien abre los estilos manteniendo apretado (o con clic derecho o manteniendo la tecla del número).
- Mientras se mantiene apretado, el ícono se va marcando con un borde hasta que se abren los estilos.

- Arriba a la derecha está el selector de idioma (también en el menú, sección Vista). Usa el widget de Google Translate, que se carga solo cuando se elige otro idioma; el elegido queda guardado en el equipo. Volver a Español recarga la página si hace falta. El logo y la frase amarilla no se traducen.

### Frase sobre el logo

Sobre el logo (arriba a la derecha en la compu, y en el menú) aparece una frase inclinada en amarillo, como la de Minecraft. Las frases están en `frases.txt`, una por línea (las líneas vacías o que empiezan con `#` no cuentan). Cada vez que se abre la app sale una distinta de la vez anterior. Tocar el logo o la frase abre "Acerca de". Para sumar frases alcanza con editar `frases.txt` en el repo: no hace falta tocar `index.html` ni subir `VERSION` (el service worker lo pide siempre a la red primero). Si no se puede leer el archivo, sale "A gente ajuda". La letra es Caveat Bold (`caveat-bold.woff2`, licencia SIL Open Font 1.1 en `caveat-OFL.txt`), guardada en el repo para que funcione sin conexión.

### Nombre y firma
En la página principal el nombre es **PAMPAD** (antes GREENPAD), con PAM en verde y PAD en el otro color (cabecera, menú, ayuda, video y al agregarla a la pantalla de inicio). La firma "Hecho en La Pampa por Jean Phillippe Studio" (con el enlace a jeanphillippe.com) va abajo de todo y centrada: en el teléfono parado, después de la grilla (se ve al hacer scroll); en la compu, debajo de la app (la app ocupa todo el alto de la pantalla, así la grilla y las bandejas se ven más grandes; la firma se ve bajando un poco).

### Acerca de

Arriba de la firma hay un **ACERCA DE** que abre un texto corto sobre GREENPAD. También se abre desde el menú (Vista) y al tocar el logo o la frase amarilla. El texto está en `acerca.txt`: párrafos separados por una línea vacía (conviene que sean hasta 3); las líneas que empiezan con `#` no se muestran. Se edita en el repo sin tocar `index.html` ni subir `VERSION`, igual que `frases.txt`.

### Tracks

En la pantalla, los patrones A a H se llaman **tracks** (en este README a veces siguen apareciendo como "patrones"; es lo mismo). En el menú, la sección **Track** (copiar, pegar, dado, borrar, grabar en vivo y descargar) está arriba, justo después de Beat. El formato `.txt` no cambió.

### Plugins

GREENPAD acepta plugins: archivos `.js` que suman instrumentos, mods para las bandejas y visuales para el video. La página `plugins.html` (enlazada desde el menú, sección Plugins, y desde el pie, al lado de ACERCA DE) es la vitrina: lista los disponibles, los instala y trae la guía para hacerlos.

| Archivo | Para qué |
|---|---|
| `plugins.html` | Landing de plugins: catálogo, instalar, quitar, actualizar, instrucciones para hacer un plugin con una IA (texto para copiar, en `#promptTxt`) y guía completa plegada |
| `plugins/*.js` | Un archivo por plugin. Los que vienen: `guitarra.js`, `tuchacha.js`, `boombap.js`, `trap.js` y `arcade.js` (sonido), `envivo.js` y `vocoder.js` (bandejas; `djkit.js` quedó solo para pasar a En vivo a quien tenía DJ Kit), `cassette.js`, `boombox.js`, `liquida.js` y `ruta.js` (visuales), `onda.js`, `shadow.js`, `mano.js`, `grabadora.js`, `whisper.js`, `progresiones.js` (Chords) y `video.js` (herramientas), `painted.js` (herramienta y visual) |
| `plugins/plantilla.js` | Plantilla que se baja desde la guía |

**Plugins que vienen prendidos**

Guitarra, Tu Cha Cha, Boom Bap y Trap vienen con GREENPAD: `index.html` los carga con `<script src="plugins/...">` antes del código principal, así siempre se usa la versión del repo y el service worker los guarda para usarlos sin conexión. En el menú, en Plugins, se pueden apagar (queda guardado en ese equipo, en `greenpad.plugins.apagados.v1`) pero no quitar; en `plugins.html` figuran como "Viene con GREENPAD". Para sumar o sacar uno: su línea `<script src>` en `index.html`, su id en `PLUG_BASE`, `incluido: true` en `plugins.html` y su archivo en `SHELL` de `sw.js`. Esos archivos tienen que tener todo adentro de `GREENPAD.plugin({...})`, como cualquier plugin. Si con "Probar un plugin propio" se carga uno con el mismo id, ese reemplaza al que viene (sirve para probar una versión nueva).

**Sumar un plugin que te mandaron**

1. Revisá el código (corre con los mismos permisos que la página).
2. Copiá el `.js` a `plugins/` (y sus audios, si trae).
3. En `plugins.html`, agregá una línea al arreglo `PLUGINS`, arriba del script: `archivo`, `tipo` (`sonido`, `bandeja`, `visual` o `herramienta`), `nombre`, `autor`, `version` y `descripcion`.
4. Si más adelante cambia, subí `version` en esa línea: a quien lo tenga instalado le aparece **Actualizar**.

No hace falta tocar `index.html` ni subir `VERSION` en `sw.js`. El botón "Mandar mi plugin" abre un mail a `ENVIAR` (hello@jeanphillippe.com) con el asunto `ASUNTO` y un texto `TEXTO` para completar, también arriba del script de `plugins.html`.

**Cómo funciona**

- Instalar guarda el código del plugin en el equipo (`localStorage`, clave `greenpad.plugins.v1`). Por eso anda sin conexión y `index.html` lo carga al abrir, antes de leer el beat guardado.
- En el menú, sección **Plugins**: prender, apagar o quitar cada uno (recarga la página) y **Probar un plugin propio (.js)**, para quien está haciendo uno.
- Abrir la dirección con `?sinplugins` al final no carga ninguno (por si alguno rompe algo).
- Si un plugin falla al cargar, el menú muestra el error y el resto sigue andando.

**Qué puede sumar un plugin** (la guía completa, con ejemplos, está en `plugins.html`)

| Función | Qué suma |
|---|---|
| `gp.instrumento(pista, {...})` | Un estilo para uno de los 8 instrumentos. Aparece en el selector de estilos, después de Grabar, con la marca PLUGIN. Se puede usar como capa |
| `gp.efecto({...})` | Una perilla en el bloque PLUGINS de las bandejas (abajo de los dos canales). El efecto va sobre toda la mezcla, entre el volumen general y el compresor, y también sale en Descargar |
| `gp.boton({...})` | Un botón en el bloque PLUGINS de las bandejas que dispara un sonido |
| `gp.efecto({ oculto: true, ... })` | Un efecto sin perilla, siempre enchufado, para manejarlo desde los botones del plugin |
| `gp.estilo(css)` | CSS propio (otra pinta para los discos, por ejemplo) |
| `gp.visual({...})` | Un estilo más para el video vertical, en Descargar |
| `gp.vista({...})` | Una pantalla propia en el lugar de la grilla, como las bandejas (Play, teclas y tamaño pasan por ella). La usa el plugin Video, junto con `gp.tocarDesde`, `gp.renderizar` y `gp.temaDato` |
| `gp.cuando('paso' / 'play' / 'stop', fn)` | Avisos de la app |
| `gp.ejemplo({...})` | Un ritmo armado en el menú, en Ejemplos, bajo el nombre del plugin |
| `gp.nota`, `gp.golpe`, `gp.grabado` | Usar las grabaciones de `sonidos/` dentro de un plugin (con `usa: [...]` en el instrumento para que se bajen antes) |
| `gp.microfono()` | El micrófono en vivo, para los botones de las bandejas |
| `gp.grabar(1 a 5)` y `gp.pararGrabacion()` | Grabar con el micrófono encima de una de las grabaciones 1 a 5 (las de GRABACIONES en las bandejas) |
| `gp.herramienta({...})` | Un botón en el menú, sección **Herramientas** (aparece solo si hay alguna), que llama a `abrir()` |
| `gp.zona('cancion' / 'pantalla')` | Un lugar para dibujar sobre la barra de la canción (no tapa los toques) o una capa encima de la app para carteles propios |
| `gp.analizador()` | Un AnalyserNode con lo que suena (null hasta que suena algo por primera vez) |
| `gp.notas()`, `gp.ponerNotas(n)`, `gp.poner(pista, paso, nota)` | Leer y cambiar las notas: `[track][pista][paso]`, 0 vacío, 1 a 8 la altura en los melódicos |
| `gp.alTocar(fn)` | Al marcar un paso, `fn(pista, paso, track)` elige la nota (1 a 8), devuelve 0 para no dejar marcarlo, o nada para lo normal |
| `gp.marcar`, `gp.marcarTrack`, `gp.limpiarMarcas` | Marcas en la grilla y en las letras (`data-guia`), para dibujarlas con `gp.estilo` |
| `gp.irATrack(letra)`, `gp.cancion()` | Pasar a otro track; los bloques de la canción |
| `gp.cuando('toque' / 'track' / 'cambio', fn)` | Avisos al marcar o borrar un paso, al cambiar de track (y una vez al abrir) y cuando cambia todo de golpe (deshacer, abrir un tema) |

**Beats y plugins**

- Cada track guarda qué instrumentos de plugins usa por nombre (`plugin/instrumento`), no por posición: no importa en qué orden se instalaron.
- Si se abre un beat que usa un plugin que no está (o está apagado), suena con el primer estilo de GREENPAD y avisa cuál falta. Al instalarlo de nuevo, el beat lo recupera.
- El `.txt` lleva los instrumentos de plugins por nombre. "Copiar enlace" no los lleva (quedan con el estilo de GREENPAD) y tampoco lleva las perillas de plugins.
- **Onda** (`onda.js`): la onda de lo que suena sobre la barra de la canción, corriendo de derecha a izquierda a dos rayitas por paso, con el color del track que sonaba. Muestra también los golpes que se prueban en la grilla con la música quieta. En bandejas y video no dibuja.
- **Shadow** (`shadow.js`): menú, Herramientas, Shadow. Elegís rehacer todo el tema (en el orden de la canción) o solo el track actual, marcas discretas (un punto chico en el centro) o claras (un aro naranja), y si se puede tocar solo lo marcado. Esconde las notas, marca los botones que faltan (el siguiente late) y las letras de los tracks que siguen. Al tocar un botón marcado pone la nota exacta del original, con su altura; con "Solo dejar tocar lo marcado", los demás no se prenden. Un cartel chico abajo muestra el progreso (se achica con –). Al salir se elige volver al original o dejar lo armado. El original queda en `localStorage` (`greenpad.shadow.v1`): si se recarga la página, pregunta si seguir, volver al original o descartar; si se abre otro tema, la guía queda en pausa. Mientras dura, el aviso de AMBIENTE de los tracks vacíos no aparece.
- **Grabadora** (`grabadora.js`): menú, Herramientas, Grabadora. Un panel abajo de la grilla (solo en la vista de la grilla; en las bandejas y el video no aparece) con las 5 grabaciones y una fila con los 8 instrumentos, que en el teléfono parado queda justo debajo de cada columna. Mantener apretado un número graba ahí con el micrófono mientras se mantiene (hasta 8 s, con la música sonando sigue el tempo); tocarlo lo elige y lo hace sonar. Tocar un instrumento le pone la grabación elegida en el track que se edita, o en los 8 con **Todos los tracks** (para temas largos), y lo hace sonar; se deshace con deshacer. El número rojo en cada instrumento dice qué grabación usa en el track que se ve. Si se vuelve a grabar un número que ya estaba puesto, se cambia solo en esos instrumentos y tracks. El lápiz abre el editor de grabaciones en la grabación elegida (trozos, efectos, tono). Con – se achica a un botón redondo con el micrófono; con × se cierra. Mientras está abierta, la grilla deja lugar abajo para poder ver los últimos pasos. Guarda si quedó abierta, achicada, Todos los tracks y la grabación elegida en `localStorage` (`pampad.grabadora.v1`).
- De paso se arregló que las capas del estilo 9 en adelante (Cencerro, Claves y Palmas en Percu, y Grabación como capa en caja, hi-hat, percu y melodía) quedaban tildadas pero no sonaban.
- Las perillas y botones de plugins de bandejas van abajo de los dos canales (debajo de FRENO, REBOBINAR, FILTRO y los íconos de instrumentos), en un bloque PLUGINS a todo el ancho, una tarjeta por plugin. La consola del centro queda corta y la pantalla de bandejas se desliza para abajo para llegar a los plugins.
- Se arregló que el botón de borrar (un beat en Mis beats, o un plugin en el menú) quedaba trabado en "¿Borrar?": usaba la clase `arm`, que es la del brazo del tocadiscos y no deja tocar.

## Buscadores y redes (SEO)

- Dominio principal: `https://pampad.minigeo.org/`. Está escrito en el `<link rel="canonical">`, en las etiquetas `og:` y en el bloque `application/ld+json` de `index.html` y `plugins.html`, y en `sitemap.xml` y `robots.txt`. Si algún día cambia el dominio, hay que cambiarlo en esos lugares.
- `plugins.html` y `temas.html` se publican en Cloudflare Pages como `/plugins` y `/temas` (sin `.html`), por eso el canonical y el sitemap usan esas direcciones.
- Título y lema: "PAMPAD · Free music in your browser", igual que en los videos. El pie de `index.html` y `plugins.html` muestra `pampad.minigeo.org · free music in your browser`.
- `og-image.png` (1200 x 630) es la imagen que aparece al compartir el enlace en WhatsApp, redes, etc.
- `index.html` tiene un `<noscript>` con la descripción de PAMPAD en español e inglés, para buscadores y asistentes de IA que no ejecutan JavaScript. Si cambia el texto de `acerca.txt`, conviene actualizarlo ahí también.
- Al sumar una página nueva, agregarla a `sitemap.xml`.

## Interfaz independiente del idioma (íconos + inglés corto)

- Los rótulos de la interfaz son íconos y palabras cortas en inglés que se entienden en cualquier país (Play, REC, Sample, Export, Save, OK, Undo). Los textos largos (ayuda, avisos, explicaciones, Acerca de, la intro) quedan en español, cortos, y los traduce el selector de idioma.
- Nombres: SONG (antes CANCIÓN), DECKS (bandejas), MOOD (ambiente), CHAIN (cadena), OUT OF TEMPO (destiempo), SOUND (sonido), My beats (Mis beats, ahora arriba en el menú, debajo de Beat), My sounds, SAMPLES (grabaciones), Templates, Demos, Tools, File, View, Help, About. Instrumentos: KICK, SNARE, HI-HAT, PERC, BASS, GUITAR, CHORDS, MELODY. En DECKS: DECK A/B, BRAKE, VARY, HIGH/MID/LOW, MIX, VINYL, 90s MODE, REPEAT, VOLUME, FILTER, ECHO.
- Los nombres internos siguen en español (estilos, ambientes, ejemplos, plantillas, partes): son los que usan el .txt exportado, los enlaces y los plugins, así que todo lo viejo se sigue abriendo. Lo que se ve pasa por `UI_EN` (al principio del código, después de `MOODS`): para traducir un nombre nuevo, sumarlo ahí. Los plugins lo usan con `PAMPAD.etiqueta(nombre)` y `PAMPAD.etiquetaParte(nombre)`.
- Los rótulos en inglés llevan `notranslate` (lista `NO_TR` en el código): con el traductor prendido quedan igual y se traduce solo lo largo.
- El menú tiene íconos en los botones (`.bi`).
- Plugins renombrados: Guitar (antes Guitarra), Live (En vivo), Keys (Teclas), Wave (Onda), Recorder (Grabadora), Night Drive (Ruta de noche), Hand (Mano). Los ids no cambiaron. Subieron de versión para que quien los tiene instalados reciba la nueva.
- En los plugins, los botones y perillas también van en inglés corto (Live: CUT, BRAKE, SCRATCH, MUFFLE, RISER, CATCH, CLOUD, 8 BITS, WAVE, GAP, RESET y las perillas BOUNCE, PUMP, JET, RADIO).
- En DECKS, los botones de los plugins con panel (LIVE, KEYS...) van sobre el borde del disco, en la esquina libre de abajo: el 1.º en la bandeja A (abajo a la izquierda), el 2.º en la B (abajo a la derecha, lejos del brazo), y los siguientes al lado, siguiendo la curva. Cada uno lleva el color del plugin y late hasta que se usa uno por primera vez (`.porb`; los ángulos están en `ANG`, en `buildDJ`).
