// Pestaña "Universo de comunicaciones" del portal: solo lectura. Muestra fecha, proyectos, título y una descripción elegida de una lista fija.
// No contiene remitentes, destinatarios ni cuerpos de correo. Todo texto entra con textContent.
(() => {
  const base = new URL('.', document.currentScript.src), VERSION = '20261230-justificado';
  const nav = document.querySelector('.primary-tabs'), ref = document.getElementById('tab-resumen');
  if (!nav || !ref) return;
  const el = (t, p = {}, ...h) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) k in e ? (e[k] = v) : e.setAttribute(k, v); e.append(...h.filter(x => x !== null && x !== undefined)); return e; };
  const fecha = (d, o) => new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', ...o }).format(new Date(d)), larga = d => fecha(d, { day: 'numeric', month: 'long', year: 'numeric' });
  const local = d => new Date(Date.parse(d) - 5 * 36e5).toISOString().slice(0, 10), plural = n => `${n} ${n === 1 ? 'correo' : 'correos'}`;
  const nombreMes = m => { const t = fecha(m + '-15T17:00:00Z', { month: 'long', year: 'numeric' }); return t[0].toUpperCase() + t.slice(1); };
  const cortoMes = m => fecha(m + '-15T17:00:00Z', { month: 'short' }).replace('.', '') + ' ' + m.slice(0, 4);

  const boton = el('button', { className: 'primary-tab', type: 'button', textContent: 'UNIVERSO DE COMUNICACIONES' });
  boton.dataset.section = 'comunicaciones'; nav.append(boton);
  const panel = el('div', { className: 'tab-content', id: 'tab-comunicaciones' }); ref.after(panel);
  const caja = el('div', { className: 'uc-panel uc-linea' }), aviso = el('p', { className: 'uc-vacio', role: 'status', textContent: 'Cargando…' });
  panel.append(el('h2', { textContent: 'Universo de comunicaciones' }), caja); caja.append(aviso);

  const cargarScript = f => new Promise((ok, mal) => { const s = el('script', { src: new URL(f + '?v=' + VERSION, base).href, onload: ok, onerror: () => mal(new Error('No se pudo cargar')) }); document.head.append(s); });
  function construir(datos) {
    // Cada registro es [dia, indices de proyectos, indices de temas, titulo]. El primero es el proyecto principal.
    const puntos = datos.correos.map(([d, pr, te, titulo], i) => ({ id: i + 1, fecha: d + 'T17:00:00Z', proyectos: pr.map(k => datos.proyectos[k]), asunto: titulo, temas: (te || []).map(k => datos.temas[k]), direccion: 'recibido', etiquetas: [], hilo: null }));
    const meses = [...new Set(puntos.map(p => p.fecha.slice(0, 7)))]; let rango = null, mes = null, recorriendo = false;
    const quieto = matchMedia('(prefers-reduced-motion: reduce)'), detalle = el('div', { className: 'uc-panel' }), titulo = el('h3'), anterior = el('button', { type: 'button', textContent: 'Mes anterior' }), siguiente = el('button', { type: 'button', textContent: 'Mes siguiente' });
    // Cantidad de correos por proyecto; un correo asociado con varios cuenta en cada uno.
    const resumen = (nombre, lista) => {
      const filas = datos.proyectos.map(p => [p, lista.filter(x => x.proyectos.includes(p)).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]), tope = Math.max(1, ...filas.map(x => x[1]));
      detalle.replaceChildren(el('h3', { textContent: nombre }), el('p', { className: 'uc-meta', textContent: plural(lista.length) }), ...filas.map(([p, n]) => fila(p, n, tope, espacio.COLORES[p], () => espacio.irAProyecto(p)))); detalle.scrollTop = 0;
    };
    const fila = (t, n, tope, color, alPulsar) => { const b = el('i'); b.style.width = Math.max(2, 100 * n / tope) + '%'; b.style.background = color; return el('button', { type: 'button', className: 'uc-fila', onclick: alPulsar }, el('span', { textContent: t }), el('b', { textContent: n }), el('span', { className: 'uc-tramo' }, b)); };
    const total = () => resumen('Todos los correos', puntos);
    const titular = () => { titulo.textContent = rango ? `${larga(rango[0] + 'T17:00:00Z')} a ${larga(rango[1] + 'T17:00:00Z')}` : mes ? nombreMes(mes) : 'Todo el período'; const i = mes ? meses.indexOf(mes) : meses.length; anterior.disabled = i <= 0; siguiente.disabled = !mes || i >= meses.length - 1; };
    const irAMes = m => { espacio.elegir(null); espacio.irAMes(m); mes = m; rango = null; titular(); resumen(nombreMes(m), puntos.filter(p => p.fecha.startsWith(m))); };
    const espacio = window.EspacioCorreos.crear({ movimiento: () => !quieto.matches, describir: p => `${p.asunto} · ${larga(p.fecha)}`,
      alElegir: id => {
        espacio.elegir(id || null); if (id) { mes = rango = null; titular(); verCorreo(id); } else if (!mes && !rango) total();
      },
      alProyecto: n => { const l = puntos.filter(p => p.proyectos.includes(n)), c = meses.map(m => [m, l.filter(p => p.fecha.startsWith(m)).length]).filter(x => x[1]).reverse(), tope = Math.max(1, ...c.map(x => x[1])); mes = rango = null; titular(); detalle.replaceChildren(el('h3', { textContent: n }), el('p', { className: 'uc-meta', textContent: l.length ? plural(l.length) + ' por mes' : 'Sin correos asociados.' }), ...c.map(([m, k]) => fila(nombreMes(m), k, tope, espacio.COLORES[n], () => irAMes(m)))); detalle.scrollTop = 0; },
      alTramo: t => { if (!t) { mes = rango = null; titular(); return total(); } if (t.mes) { mes = t.mes; rango = null; titular(); return resumen(nombreMes(mes), puntos.filter(p => p.fecha.startsWith(mes))); } mes = null; rango = [local(t.desde), local(t.hasta)]; titular(); resumen('Período marcado', puntos.filter(p => p.fecha.slice(0, 10) >= rango[0] && p.fecha.slice(0, 10) <= rango[1])); },
      alRecorrido: v => { recorriendo = v; recorrer.textContent = v ? 'Detener recorrido' : 'Recorrer en el tiempo'; } });
    const abrir = id => { mes = rango = null; titular(); espacio.elegir(id); verCorreo(id); };
    const minus = t => t[0].toLowerCase() + t.slice(1), descripcion = p => p.temas.length ? `Este correo trata sobre ${p.temas.map(minus).join(', y también sobre ')}.` : 'No se identificó un tema claro para describir este correo.';
    const verCorreo = id => { const p = puntos[id - 1], mover = (t, k) => el('button', { type: 'button', textContent: t, disabled: !puntos[k - 1], onclick: () => abrir(k) });
      detalle.replaceChildren(...[el('div', { className: 'uc-titulo' }, mover('Correo anterior', id - 1), mover('Correo siguiente', id + 1)), el('h3', { textContent: p.asunto }), el('p', { className: 'uc-meta', textContent: larga(p.fecha) }), el('p', { className: 'uc-tema', textContent: descripcion(p) }), el('p', { className: 'uc-meta', textContent: p.proyectos.length > 1 ? 'Proyectos asociados' : 'Proyecto asociado' }), el('div', { className: 'uc-chips' }, ...p.proyectos.map(x => el('button', { type: 'button', textContent: x, onclick: () => espacio.irAProyecto(x) })))].filter(Boolean)); detalle.scrollTop = 0; };
    const recorrer = el('button', { type: 'button', className: 'uc-principal', textContent: 'Recorrer en el tiempo', onclick: () => { const v = !recorriendo; if (v) { espacio.elegir(null); mes = rango = null; titular(); total(); } espacio.recorrer(v); recorriendo = v; recorrer.textContent = v ? 'Detener recorrido' : 'Recorrer en el tiempo'; } });
    anterior.onclick = () => irAMes(mes ? meses[meses.indexOf(mes) - 1] : meses[meses.length - 1]); siguiente.onclick = () => irAMes(meses[meses.indexOf(mes) + 1]);
    espacio.lienzo.addEventListener('keydown', e => { const paso = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!paso) return; e.preventDefault(); const a = +(espacio.resumen().elegido || '').match(/^c(\d+)/)?.[1] || puntos.length + 1; if (puntos[a + paso - 1]) abrir(a + paso); });
    const color = p => { const i = el('i', { className: 'uc-color' }); i.style.background = espacio.COLORES[p]; return el('button', { type: 'button', className: 'uc-ir', onclick: () => espacio.irAProyecto(p) }, i, p); };
    espacio.datos({ puntos, proyectos: datos.proyectos, mesDe: f => f.slice(0, 7), nombreMes: cortoMes, ver: { conversaciones: false } });
    caja.replaceChildren(
      el('div', { className: 'uc-titulo' }, el('h3', { textContent: `Línea de tiempo: ${plural(puntos.length)}` }), el('div', { className: 'uc-titulo uc-navmes' }, anterior, titulo, siguiente), el('span', { className: 'uc-meta', textContent: `Corte: ${larga(datos.corte + 'T17:00:00Z')}` })),
      el('div', { className: 'uc-herramientas' }, el('div', { className: 'uc-chips' }, recorrer, el('button', { type: 'button', textContent: 'Acercar', onclick: () => espacio.acercar(.7) }), el('button', { type: 'button', textContent: 'Alejar', onclick: () => espacio.acercar(1.4) }), el('button', { type: 'button', textContent: 'Ver todo', onclick: () => { espacio.recorrer(false); espacio.elegir(null); espacio.todo(); mes = rango = null; titular(); total(); } }),
        el('button', { type: 'button', textContent: espacio.animado() ? 'Pausar movimiento' : 'Activar movimiento', onclick: e => { const v = !espacio.animado(); espacio.animar(v); e.target.textContent = v ? 'Pausar movimiento' : 'Activar movimiento'; } }))),
      el('div', { className: 'uc-escena' }, espacio.caja, detalle), el('div', { className: 'uc-leyenda uc-pie' }, ...datos.proyectos.map(color)),
      el('p', { className: 'uc-meta', textContent: 'Cada punto es un correo. En la línea de tiempo, haz clic en un mes o arrastra para marcar un tramo de fechas. En el espacio, haz clic en un proyecto para acercarte y arrastra para girar.' }));
    titular(); total(); window.UniversoPublico = espacio;
  }
  let listo = null;
  const cargar = () => listo ||= (async () => {
    document.head.append(el('link', { rel: 'stylesheet', href: new URL('universo.css?v=' + VERSION, base).href }));
    const [r] = await Promise.all([fetch(new URL('datos.json?v=' + Date.now(), base), { cache: 'no-store' }), cargarScript('espacio.js')]);
    if (!r.ok) throw new Error('Datos no disponibles'); construir(await r.json());
  })().catch(() => { listo = null; caja.replaceChildren(aviso); aviso.textContent = 'No se pudo cargar. Vuelve a abrir la pestaña para reintentar.'; });
  const mostrar = () => { openTab('tab-comunicaciones', 'comunicaciones'); cargar(); };
  boton.onclick = mostrar;
  if (localStorage.getItem('activeSection') === 'comunicaciones') mostrar(); // Al recargar se conserva la pestaña.
})();
