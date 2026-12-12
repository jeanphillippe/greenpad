// TECLADO: lo reemplazó Teclas (menú, Herramientas, Teclas, a pantalla completa). Este archivo queda solo para quien
// lo tenía instalado: la próxima vez que abre PAMPAD lo saca de la lista. No suma nada.
(window.PAMPAD || window.GREENPAD).plugin({
  id: 'teclado',
  nombre: 'Teclado',
  autor: 'PAMPAD',
  version: '2.0',
  tipo: 'herramienta',
  descripcion: 'Lo reemplazó Teclas. Se quita solo de la lista la próxima vez que abrís PAMPAD.',
  setup(gp) {
    const K = 'greenpad.plugins.v1';
    try {
      const l = JSON.parse(localStorage.getItem(K)); if (!Array.isArray(l)) return;
      localStorage.setItem(K, JSON.stringify(l.filter(x => !(x && (x.id === 'teclado' || x.file === 'teclado.js')))));
    } catch (e) {}
  },
});
