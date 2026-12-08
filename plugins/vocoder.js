// VOCODER: se sacó. Este archivo queda solo para quien lo tenía instalado: la próxima vez que abre PAMPAD lo saca de la
// lista. No suma nada.
GREENPAD.plugin({
  id: 'vocoder',
  nombre: 'Vocoder',
  autor: 'PAMPAD',
  version: '2.0',
  tipo: 'bandeja',
  descripcion: 'Se sacó. Se quita solo de la lista la próxima vez que abrís PAMPAD.',
  setup(gp) {
    const K = 'greenpad.plugins.v1';
    try {
      const l = JSON.parse(localStorage.getItem(K)); if (!Array.isArray(l)) return;
      localStorage.setItem(K, JSON.stringify(l.filter(x => !(x && (x.id === 'vocoder' || x.file === 'vocoder.js')))));
      
    } catch (e) {}
  },
});
