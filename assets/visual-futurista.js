// Capa visual del dashboard. Solo cambia presentacion: lee valores ya calculados y no recalcula horas ni avances.
// index.html la llama al inicio de su script principal, antes de la primera carga de datos.
function aplicarVisualFuturista() {
  // Colores de cada frente aclarados para fondo oscuro.
  const LUZ = {
    '0,51,160': '#3d86ff', '8,127,114': '#1fd6bb', '132,204,22': '#a8e63a', '6,182,212': '#38dcff',
    '249,115,22': '#ff9a4a', '99,102,241': '#8f92ff', '8,145,178': '#22c3e6', '124,58,237': '#b07bff',
    '220,38,38': '#ff6b6b', '180,83,9': '#e79a4d', '15,118,110': '#1fd6bb', '66,133,244': '#6fa8ff'
  };

  function aclararColores() {
    document.querySelectorAll('.reporte-dot,.reporte-bar-fill,.chart-legend-dot,.monthly-legend i,.report-month-segment,.p-fill:not(.completed)').forEach(e => {
      if (e.classList.contains('c-luz')) return;
      const rgb = getComputedStyle(e).backgroundColor.match(/\d+/g);
      const color = rgb && LUZ[rgb.slice(0, 3).join(',')];
      if (color) { e.style.setProperty('--c', color); e.classList.add('c-luz'); }
    });
  }

  function marcasDeEstado() {
    document.querySelectorAll('.reporte-stats span,.curso-header,.proyectos-section h3').forEach(e => {
      const m = e.textContent.match(/^(✅|🔄|📅)\s*/u);
      if (!m) return;
      e.textContent = e.textContent.slice(m[0].length);
      if (e.matches('h3') || m[1] === '📅') return;
      const marca = document.createElement('i');
      marca.className = 'marca ' + (m[1] === '✅' ? 'ok' : 'curso');
      e.prepend(marca);
    });
  }

  // Se guarda el avance recien pintado, antes de que la animacion ponga el texto en 0%.
  function guardarAvances() {
    document.querySelectorAll('.card .total-pct').forEach(e => {
      const pct = parseFloat(e.textContent);
      if (!Number.isFinite(pct)) return;
      e.dataset.avance = pct;
      e.style.setProperty('--p', pct);
      e.style.setProperty('--ca', pct >= 100 ? '#17c58f' : '#ffb52e');
    });
  }

  function proximasEntregas() {
    const contenedor = document.getElementById('consumption-summary-content');
    if (!contenedor || !contenedor.children.length) return;
    contenedor.querySelector('.entregas-caja')?.remove();
    const cards = [...document.querySelectorAll('#avance-en-curso > .card')].filter(c => c.querySelector('.total-pct')?.dataset.avance);
    if (!cards.length) return;
    const caja = document.createElement('div');
    caja.className = 'entregas-caja';
    caja.innerHTML = '<h2>Próximas entregas</h2><div class="entregas"></div>';
    cards.forEach(c => {
      const pct = c.querySelector('.total-pct').dataset.avance;
      const item = document.createElement('article');
      item.innerHTML = '<div class="anillo"></div><div><h4></h4><p></p></div>';
      item.querySelector('.anillo').style.setProperty('--p', pct);
      item.querySelector('.anillo').textContent = pct + '%';
      item.querySelector('h4').textContent = c.querySelector('h2').textContent;
      item.querySelector('p').textContent = (c.querySelector('.milestone-info')?.textContent || '').replace(/^\s*🚩\s*/u, '');
      caja.lastElementChild.append(item);
    });
    contenedor.append(caja);
  }

  const despues = (original, accion) => function() {
    const resultado = original.apply(this, arguments);
    accion();
    return resultado;
  };
  segmentAvanceCards = despues(segmentAvanceCards, () => { guardarAvances(); proximasEntregas(); });
  renderReporte = despues(renderReporte, () => { proximasEntregas(); marcasDeEstado(); aclararColores(); });
  renderProyectos = despues(renderProyectos, () => { marcasDeEstado(); aclararColores(); });

  const marcoSoporte = supportFrameHtml;
  supportFrameHtml = html => marcoSoporte(html)
    .replace(/data-theme="light"(?=[^<]*>)/, 'data-theme="dark"')
    .replace('</head>', () => '<style>' + ESTILO_SOPORTE + '</style><script>' + MOVIMIENTO_SOPORTE + '</' + 'script></head>');

  activarMovimiento();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelector('.dashboard-video video')?.pause();
}

const ESTILO_SOPORTE = `html{color-scheme:dark}
:root,[data-theme="dark"]{--bg:transparent;--surface:#081530;--card:rgba(9,25,56,.84);--card-hover:#10295a;--accent:#3d86ff;--accent-light:#8dbcff;--accent2:#1fd6bb;--text:#eaf2ff;--text-muted:#a3b7d6;--text-dim:#93a9ca;--border:rgba(94,155,255,.24);--border-light:rgba(94,155,255,.4);--radius:3px;--thead-bg:#0d2350;--chart-grid:rgba(120,165,235,.2);--chart-tick:#a3b7d6}
body{font-family:"Segoe UI",Roboto,sans-serif!important}
.main{padding:8px 0 24px!important}
.kpi-card::before,.lic-card::before{display:none!important}
.kpi-label,.chart-title,.block-title,.vig-card .kpi-label,.lic-hero-tag,thead th{text-transform:none!important;letter-spacing:0!important}
.kpi-label{font-size:13px!important;padding-right:40px}
@media(max-width:600px){.kpi-label{font-size:12px!important}}
.kpi-value{font-family:Bahnschrift,"DIN Alternate","Segoe UI",sans-serif;font-weight:400!important;letter-spacing:0!important}
.chart-title{color:#eaf2ff!important;font-size:16px!important}
.kpi-card:hover,.chart-card:hover,.table-card:hover,.section-intro:hover,.lic-hero:hover,.lic-card:hover,.vig-card:hover,.nota-box:hover{transform:none!important}`;

// Movimiento: cada grafica se anima desde cero cuando entra en pantalla (al cargar, al cambiar de pestana y al bajar).
// Solo anima la presentacion; al terminar, cada cifra queda con el texto exacto que calculo el dashboard.
function activarMovimiento() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('con-movimiento');
  const SUAVE = 'cubic-bezier(.35,.1,.25,1)';
  const RITMO = 1.6;             // mas alto = mas lento
  const CONTEO = 2300 * RITMO;
  const crecer = eje => [{ transform: 'scale' + eje + '(0)' }, { transform: 'scale' + eje + '(1)' }];
  const aparecer = [{ opacity: 0 }, { opacity: 1 }];
  const subir = [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }];
  const trazar = ['inset(-8px 100% -8px -8px) view-box', 'inset(-8px -8px -8px -8px) view-box'].map(clipPath => ({ clipPath }));
  const todos = (el, selector) => [...el.querySelectorAll(selector)];
  const barras = (el, selector, espera = 250, paso = 90) => todos(el, selector).map((b, i) => [b, crecer('X'), 1700, espera + i * paso]);
  const anillo = (el, selector) => todos(el, selector).map(a => [a, [{ '--p': 0 }, { '--p': Number(a.style.getPropertyValue('--p')) || 0 }], 2000, 200]);
  const dona = (el, selector) => todos(el, selector).map(c => {
    const largo = 2 * Math.PI * Number(c.getAttribute('r')) + 2;
    return [c, [{ strokeDasharray: largo, strokeDashoffset: largo }, { strokeDasharray: largo, strokeDashoffset: 0 }], 2200, 200];
  });

  // [selector, animaciones, cifras que cuentan]. Los Gantt quedan estaticos a proposito.
  const PANELES = [
    ['.reporte-contract-chart', el => [[el, subir, 700, 0],
      ...todos(el, '.contract-donut-fill').map(c => [c, [{ strokeDasharray: '0 360' }, { strokeDasharray: c.style.getPropertyValue('--consumed-arc') + ' 360' }], 2400, 200]),
      ...barras(el, ':scope > div .contract-bar-fill')], ':scope > div > div:first-child > div, .contract-metrics strong'],
    ['.reporte-contracts article', el => [[el, subir, 700, 0], ...barras(el, '.contract-bar-fill')], ':scope > div:first-child strong, :scope > div:first-child > div > div:last-child'],
    ['.entregas article', el => [[el, subir, 700, 0], ...anillo(el, '.anillo')], '.anillo'],
    ['.reporte-charts > div:not(.monthly-panel):not(.chart-row-break), #proyectos-chart', el => [[el, subir, 700, 0], ...dona(el, '.report-donut-reveal, .project-chart-reveal')], '.chart-donut-total, .chart-legend-hours'],
    ['.monthly-panel', el => [[el, subir, 700, 0], ...todos(el, '.report-month-bar').map((b, i) => [b, crecer('Y'), 1300, 200 + i * 90]), ...todos(el, '.report-month-line').map(l => [l, trazar, 2600, 500])], '.report-month-value, .monthly-period strong'],
    ['#development-focus-chart', el => [[el, subir, 700, 0], ...todos(el, '.development-trend-reveal').map(l => [l, trazar, 2600, 200]),
      ...todos(el, '.is-featured .development-focus-value').map(v => [v, aparecer, 500, 1900])], '.development-metrics dd'],
    ['.card', el => [[el, subir, 700, 0], ...anillo(el, '.total-pct'), ...barras(el, '.bar-fill')], '.total-pct, .pct, .pct-value'],
    ['.avance-final-card', el => [[el, subir, 700, 0]], 'strong'],
    ['.proyecto-card', el => [[el, subir, 700, 0], ...barras(el, '.p-fill')], '.p-stat:first-child .p-value'],
    ['.reporte-block', el => [[el, subir, 700, 0]], null],
    ['.reporte-item', el => barras(el, '.reporte-bar-fill', 150), '.reporte-total']
  ];

  const paneles = new Map();     // elemento -> panel
  const vistos = new Map();      // clave -> { firma, inicio }, para no repetir la animacion si los datos se repintan
  const contando = new Set();

  const nodoCifra = el => [...el.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.data));
  function contar(panel, avance) {
    todosContables(panel).forEach(nodo => {
      const texto = nodo.data, m = texto.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/s);
      if (!m) return;
      const decimales = (m[2].split('.')[1] || '').length;
      const c = { panel, nodo, texto, escrito: texto, inicio: performance.now() - avance, pinta: k => m[1] + (Number(m[2]) * k).toFixed(decimales) + m[3] };
      escribir(c, 0);
      contando.add(c);
    });
    if (contando.size) requestAnimationFrame(cuadro);
  }
  const todosContables = panel => panel.cifras ? todos(panel.el, panel.cifras).map(nodoCifra).filter(Boolean) : [];
  function escribir(c, k) {
    if (c.nodo.data !== c.escrito) return false;          // otro codigo cambio la cifra: se respeta
    c.nodo.data = c.escrito = k >= 1 ? c.texto : c.pinta(k);
    return k < 1;
  }
  let ultimo = 0;
  function cuadro(ahora) {
    if (ahora - ultimo < 30) { requestAnimationFrame(cuadro); return; }
    ultimo = ahora;
    contando.forEach(c => {
      const t = Math.min(1, Math.max(0, (ahora - c.inicio - 200) / CONTEO));
      if (!escribir(c, 1 - Math.pow(1 - t, 3))) contando.delete(c);
    });
    if (contando.size) requestAnimationFrame(cuadro);
  }
  const cerrarCifras = panel => contando.forEach(c => { if (!panel || c.panel === panel) { escribir(c, 1); contando.delete(c); } });

  function enEspera(panel) {
    cerrarCifras(panel);
    panel.anims.forEach(a => a.cancel());
    panel.anims = [];
    panel.el.classList.add('en-espera');
    panel.viendo = false;
  }
  function animar(panel, orden = 0) {
    const previo = vistos.get(panel.clave), ahora = performance.now();
    const avance = previo && previo.firma === panel.firma ? ahora - previo.inicio : -Math.min(orden, 5) * 160;
    vistos.set(panel.clave, { firma: panel.firma, inicio: ahora - avance });
    panel.viendo = true;
    panel.el.classList.remove('en-espera');
    // Las animaciones se crean solo al entrar en pantalla: prepararlas todas por adelantado trababa la pagina.
    panel.anims = panel.crear(panel.el).map(([nodo, cuadros, duration, delay]) => {
      const tiempos = { duration: duration * RITMO, delay: delay * RITMO, easing: SUAVE, fill: 'backwards' };
      if (avance >= tiempos.duration + tiempos.delay) return null;
      const a = nodo.animate(cuadros, tiempos);
      a.currentTime = avance;
      return a;
    }).filter(Boolean);
    if (avance < CONTEO) contar(panel, avance);
  }

  const entra = new IntersectionObserver(cambios => cambios.filter(c => c.isIntersecting).forEach((c, i) => {
    const panel = paneles.get(c.target);
    if (panel && !panel.viendo) animar(panel, i);
  }), { rootMargin: '0px 0px -60px 0px' });
  const sale = new IntersectionObserver(cambios => cambios.forEach(c => {
    const panel = paneles.get(c.target);
    if (!panel || c.isIntersecting || !panel.viendo || !panel.el.isConnected) return;
    vistos.delete(panel.clave);
    enEspera(panel);
  }));

  function registrar() {
    paneles.forEach((panel, el) => {
      if (el.isConnected) return;
      cerrarCifras(panel); panel.anims.forEach(a => a.cancel());
      entra.unobserve(el); sale.unobserve(el); paneles.delete(el);
    });
    PANELES.forEach(([selector, crear, cifras], tipo) => document.querySelectorAll(selector).forEach((el, i) => {
      if (paneles.has(el)) return;
      const panel = { el, crear, cifras, clave: tipo + ':' + i, firma: el.textContent, anims: [], viendo: false };
      paneles.set(el, panel);
      enEspera(panel);
      entra.observe(el); sale.observe(el);
    }));
    // Destello que recorre las curvas.
    document.querySelectorAll('.trend-path, .development-focus-line').forEach(linea => {
      if (linea.classList.contains('pulso') || linea.nextElementSibling?.classList.contains('pulso')) return;
      const pulso = linea.cloneNode();
      pulso.classList.add('pulso');
      pulso.setAttribute('pathLength', '1000');
      linea.after(pulso);
    });
  }

  // El motor anterior animaba todo a la vez al cargar; ahora solo deja puestos los valores finales.
  prepareCardPercentages = animateCardPercentages = animateProjectProgress = animateProjectChart = () => {};
  animateReportProgress = () => document.querySelectorAll('#reporte-container .reporte-bar-fill').forEach(b => { b.style.width = b.dataset.width; });

  let pendiente = false;
  const programar = () => {
    if (pendiente) return;
    pendiente = true;
    queueMicrotask(() => { pendiente = false; registrar(); });
  };
  [renderAll, renderReporte, renderProyectos].forEach((original, i) => {
    const nueva = function() { const r = original.apply(this, arguments); if (dashboardReady || i !== 1) programar(); return r; };
    if (i === 0) renderAll = nueva; else if (i === 1) renderReporte = nueva; else renderProyectos = nueva;
  });
  // Al pulsar una pestana, aunque sea la misma, las graficas visibles vuelven a empezar.
  const alPulsar = original => function() {
    vistos.clear();
    const antes = [...paneles.values()].filter(p => p.viendo);
    const r = original.apply(this, arguments);
    antes.filter(p => p.el.isConnected && p.el.offsetParent).forEach((p, i) => { enEspera(p); animar(p, i); });
    return r;
  };
  openTab = alPulsar(openTab);
  openGantt = alPulsar(openGantt);
  // El video y los efectos continuos descansan mientras se baja la pagina.
  const video = document.querySelector('.dashboard-video video');
  let fin = 0, continuos = [];
  addEventListener('scroll', () => {
    if (!fin) { continuos = document.getAnimations().filter(a => a instanceof CSSAnimation && a.effect.getTiming().iterations === Infinity); continuos.forEach(a => a.pause()); video?.pause(); }
    clearTimeout(fin);
    fin = setTimeout(() => { fin = 0; continuos.forEach(a => { if (a.playState === 'paused') a.play(); }); video?.play().catch(() => {}); }, 220);
  }, { passive: true });
  addEventListener('beforeprint', () => { cerrarCifras(); paneles.forEach(p => { p.anims.forEach(a => a.cancel()); p.el.classList.remove('en-espera'); p.viendo = true; }); });
}

// Movimiento dentro de los marcos de soporte. No cuenta las cifras: el dashboard las lee de ahi.
const MOVIMIENTO_SOPORTE = `(function(){
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
var CAJAS='.kpi-card,.chart-card,.table-card,.section-intro,.lic-hero,.lic-card,.vig-card,.nota-box';
var grafica=function(el){var c=el.querySelector('canvas');return c&&window.Chart?Chart.getChart(c):null};
function espera(el){el._a&&el._a.cancel();el._a=el.animate([{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'none'}],{duration:1150,easing:'cubic-bezier(.35,.1,.25,1)',fill:'both'});el._a.pause();el._a.onfinish=function(){this.cancel()};var g=grafica(el);if(g){g.stop();g.reset()}el._v=false}
function anima(el,i){el._v=true;el._a.effect.updateTiming({delay:Math.min(i,5)*90});el._a.play();var g=grafica(el);if(g){g.reset();g.update()}
[].slice.call(el.querySelectorAll('tbody tr'),0,14).forEach(function(f,n){f.animate([{opacity:0,transform:'translateX(-14px)'},{opacity:1,transform:'none'}],{duration:800,delay:300+n*90,easing:'ease-out',fill:'backwards'})})}
var io=new IntersectionObserver(function(cs){var i=0;cs.forEach(function(c){if(c.isIntersecting){if(!c.target._v)anima(c.target,i++)}else if(c.target._v&&c.target.isConnected)espera(c.target)})});
function registrar(){document.querySelectorAll(CAJAS).forEach(function(el){if(el._a)return;espera(el);io.observe(el)})}
document.addEventListener('DOMContentLoaded',function(){if(window.Chart){Chart.defaults.animation.duration=3200;Chart.defaults.animation.easing='easeOutQuart'}registrar();new MutationObserver(registrar).observe(document.body,{childList:true,subtree:true})});
})();`;
