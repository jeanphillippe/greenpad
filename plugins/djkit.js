// DJ KIT: ya no existe aparte. Todo lo que servía (micrófono, grabar, subida, bomba, scratch y las perillas) pasó al plugin
// En vivo, junto con sus cortes, freno, filtros y eco. Este archivo queda solo para quien tenía DJ Kit instalado:
// la próxima vez que abre PAMPAD lo cambia por En vivo (lo baja del repo) y lo saca de la lista. No suma botones.
GREENPAD.plugin({
  id: 'djkit',
  nombre: 'DJ Kit',
  autor: 'PAMPAD',
  version: '3.0',
  tipo: 'bandeja',
  descripcion: 'Pasó a En vivo. Se cambia solo la próxima vez que abrís PAMPAD.',
  setup(gp) {
    const K = 'greenpad.plugins.v1';
    const leer = () => { try { const l = JSON.parse(localStorage.getItem(K)); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
    const guardar = (l) => { try { localStorage.setItem(K, JSON.stringify(l)); return true; } catch (e) { return false; } };
    const sinDJ = (l) => l.filter(x => !(x && (x.id === 'djkit' || x.file === 'djkit.js')));
    const avisar = () => setTimeout(() => gp.aviso('DJ Kit ahora es parte de En vivo. Se ve la próxima vez que abras PAMPAD.', 4200), 2500);   // después de que arranca la app
    if (leer().some(x => x && x.id === 'envivo')) { if (guardar(sinDJ(leer()))) avisar(); return; }
    if (!navigator.onLine) return;                                          // sin conexión: lo intenta la próxima vez
    fetch('plugins/envivo.js', { cache: 'no-store' }).then(r => (r.ok ? r.text() : Promise.reject())).then((code) => {
      if (!/id:\s*'envivo'/.test(code)) return;
      const v = (code.match(/version:\s*'([^']+)'/) || [])[1] || '2.0', l = sinDJ(leer());
      l.push({ id: 'envivo', n: 'En vivo', a: 'PAMPAD', v, k: 'bandeja', src: 'repo', file: 'envivo.js', on: true, code, t: Date.now() });
      if (guardar(l)) avisar();
    }).catch(() => {});
  },
});
