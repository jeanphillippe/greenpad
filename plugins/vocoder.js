// VOCODER: ya no es un plugin de las bandejas. Pasó a las grabaciones (editor de grabaciones): la perilla VOCODER hace que
// una grabación cante las notas en vez de acelerarse, en el teclado (TECLADO) y en la grilla.
// Este archivo queda solo para quien lo tenía instalado: la próxima vez que abre PAMPAD lo saca de la lista. No suma nada.
GREENPAD.plugin({
  id: 'vocoder',
  nombre: 'Vocoder',
  autor: 'PAMPAD',
  version: '2.0',
  tipo: 'bandeja',
  descripcion: 'Pasó a las grabaciones. Se saca solo la próxima vez que abrís PAMPAD.',
  setup(gp) {
    const K = 'greenpad.plugins.v1';
    try {
      const l = JSON.parse(localStorage.getItem(K)); if (!Array.isArray(l)) return;
      localStorage.setItem(K, JSON.stringify(l.filter(x => !(x && (x.id === 'vocoder' || x.file === 'vocoder.js')))));
      setTimeout(() => gp.aviso('El vocoder ahora está en las grabaciones: perilla VOCODER y TECLADO en el editor de grabaciones.', 4600), 2500);
    } catch (e) {}
  },
});
