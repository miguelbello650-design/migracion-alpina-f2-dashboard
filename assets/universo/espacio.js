// Grafo 3D de correos: cada proyecto del dashboard es un centro y sus correos orbitan alrededor.
// Arriba, la linea de tiempo muestra cada correo en su fecha. La distancia al centro tambien es tiempo: afuera, lo mas reciente. Canvas nativo, sin red.
(() => {
  const AMBAR = '#ffb224', CIAN = '#4fd8ff';
  // Un tono por bot y una variante por proyecto; un proyecto nuevo toma un color libre.
  const FAMILIAS = [[/robotina/i, ['#4b95ff', '#8fc0ff', '#2f6bff']], [/nova/i, ['#17c58f', '#7ce8c3', '#0f9d74']], [/feli/i, ['#f472b6', '#ffb3da', '#d94c96']], [/monita/i, ['#a78bfa', '#d0c1ff', '#8259f5']], [/optimus/i, ['#e8d44d']], [/horas extra/i, ['#fb7a5c']], [/n[uú]cleo/i, ['#b8e34a']], [/^soporte$/i, ['#38d5e8']]];
  const LIBRES = ['#ff9f7a', '#9fe870', '#e59bff', '#7dd3fc', '#fda4af'], SUELTO = '#94a3b8', COLORES = {};
  function colorear(proyectos) {
    for (const k in COLORES) delete COLORES[k]; const usados = new Map(); let libre = 0;
    // El proyecto base (nombre mas corto) toma el tono principal de su bot.
    for (const p of proyectos.slice().sort((a, b) => a.length - b.length)) { const f = FAMILIAS.find(([re]) => re.test(p)), n = usados.get(f) || 0; usados.set(f, n + 1); COLORES[p] = f?.[1][n] || LIBRES[libre++ % LIBRES.length]; }
  }
  const lim = (v, a, b) => Math.min(b, Math.max(a, v)), corto = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;

  // Resplandor ya dibujado por color: evita crear degradados en cada cuadro.
  const brillos = new Map();
  function brillo(color) {
    if (!brillos.has(color)) { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 64; const d = q.createRadialGradient(32, 32, 3, 32, 32, 32); d.addColorStop(0, color + 'aa'); d.addColorStop(.35, color + '44'); d.addColorStop(1, color + '00'); q.fillStyle = d; q.fillRect(0, 0, 64, 64); brillos.set(color, c); }
    return brillos.get(color);
  }
  const TAU = Math.PI * 2, NEBULOSAS = [['#2f6bff', .22, .3, .62, .2], ['#8b5cf6', .8, .62, .55, .17], ['#17a6c9', .55, .95, .5, .13]];
  let semilla = 7; const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  const ESTRELLAS = Array.from({ length: 420 }, (_, i) => ({ a: azar() * TAU, h: azar(), t: .5 + (i * 7 % 10) / 7, capa: .4 + (i % 3) * .3, f: i * 1.7 }));
  const fechaCorta = f => new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', day: 'numeric', month: 'short' }).format(new Date(f));

  function crear({ alElegir, alProyecto, alTramo, alRecorrido, describir, movimiento }) {
    const caja = document.createElement('div'), lienzo = document.createElement('canvas'), rotulo = document.createElement('div');
    caja.className = 'uc-espacio'; rotulo.className = 'uc-rotulo'; rotulo.hidden = true;
    lienzo.tabIndex = 0; lienzo.setAttribute('role', 'application');
    lienzo.setAttribute('aria-label', 'Grafo de correos en 3D. Flechas izquierda y derecha: correo anterior y siguiente. Más y menos: acercar y alejar. Escape: quitar la selección.');
    caja.append(lienzo, rotulo);
    const g = lienzo.getContext('2d');
    let nodos = [], enlaces = [], correos = new Map(), centros = [], sueltos = 0, meses = [], ancho = 400, fondo = 300, tramo = null, cabezal = null, T = 150, inicio = 0, duracion = 1, marcando = null, vertical = false, ultimosDatos = null, animado = movimiento(), orbita = 0, reloj = 0, vaiven = 0, velOrbita = 0, velVaiven = 0, siguiendo = false, raton = null, aLaVista = true;
    let cam = { x: 0, y: 0, z: 0, giro: -.12, alza: .72, dist: 1500 }, meta = { ...cam }, W = 0, H = 0, cuadro = 0, previo = 0, visto = [];
    let elegido = null, sobre = null, ajustado = false, ultimo = null;

    function datos({ puntos, proyectos, mesDe, nombreMes, ver }) {
      ultimosDatos = arguments[0]; nodos = []; enlaces = []; correos = new Map(); centros = []; sueltos = 0; colorear(proyectos);
      const ini = puntos.length ? Date.parse(puntos[0].fecha) : 0, fin = puntos.length ? Date.parse(puntos[puntos.length - 1].fecha) : 0, tiempo = ms => (ms - inicio) / duracion;
      inicio = ini; duracion = Math.max(fin - ini, 864e5);
      const nudo = (id, o) => { const n = { id, vecinos: new Set(), f: nodos.length * 1.93, wx: 0, wy: 0, wz: 0, ...o }; nodos.push(n); return n; };
      const unir = (a, b, tipo) => { enlaces.push({ a, b, tipo }); a.vecinos.add(b); b.vecinos.add(a); };
      // Todos los proyectos del dashboard tienen centro, aunque no tengan correos.
      const porNombre = new Map(proyectos.map(p => { const c = nudo('p' + p, { tipo: 'proyecto', color: COLORES[p], nombre: p, total: 0, hijos: [] }); centros.push(c); return [p, c]; }));
      const libres = [], hilos = new Map(), equipo = proyectos.filter(x => /python|n[uú]cleo com[uú]n/i.test(x));
      for (const p of puntos) {
        const suyos = p.proyectos.map(x => porNombre.get(x)).filter(Boolean), c = suyos[0], n = nudo('c' + p.id, { tipo: 'correo', p, t: tiempo(Date.parse(p.fecha)), mes: mesDe(p.fecha), r: 4.2, color: c?.color || SUELTO, nombre: p.asunto, centro: c || null });
        correos.set(p.id, n); for (const x of suyos) x.total++;
        if (c) { c.hijos.push(n); unir(c, n, 'proyecto'); 
          // Lo que es de todas las migraciones a Python (AWS) gira en cada una de ellas, no solo en la principal.
          const comun = equipo.length > 1 && equipo.every(x => p.proyectos.includes(x)), copias = [n];
          for (const x of suyos.slice(1)) if (comun && equipo.includes(x.nombre)) { const r = nudo('c' + p.id + '@' + x.nombre, { ...n, id: 'c' + p.id + '@' + x.nombre, vecinos: new Set(), copia: n, color: x.color, centro: x }); x.hijos.push(r); unir(x, r, 'proyecto'); unir(n, r, 'copia'); copias.push(r); } else unir(x, n, 'otro');
          if (copias.length > 1) for (const r of copias) { r.copias = copias; for (const o of copias) if (o !== r) { r.vecinos.add(o); r.vecinos.add(o.centro); } }
        } else libres.push(n);
        if (p.hilo != null) (hilos.get(p.hilo) || hilos.set(p.hilo, []).get(p.hilo)).push(n);
      }
      for (const l of hilos.values()) { for (const n of l) { n.hilo = l; for (const r of n.copias || []) r.hilo = l; } if (ver.conversaciones) for (let i = 1; i < l.length; i++) unir(l[i - 1], l[i], 'hilo'); }
      centros.forEach((c, i) => {
        c.r = lim(11 + Math.sqrt(c.hijos.length) * .9, 11, 26); c.min = c.r + 16; c.R = c.hijos.length ? lim(48 + Math.sqrt(c.hijos.length) * 10, 58, 230) : c.min;
        c.ix = Math.sin(i * 2.1) * .3; c.iz = Math.cos(i * 1.7) * .26;
        c.hijos.forEach((n, k) => { n.radio = c.min + (c.R - c.min) * n.t; n.a0 = k * 2.39996; n.alto = Math.sin(k * 1.7) * 7; n.w = .34 / Math.sqrt(n.radio / 24); });
      });
      // Los sistemas se acomodan sin tocarse: el que mas correos tiene queda en el centro.
      const puestos = [], alto = W && W < H - T, margen = c => Math.max(c.R + 24, 104); vertical = alto;
      for (const c of centros.slice().sort((a, b) => b.R - a.R)) {
        const m = margen(c); let listo = false;
        for (let d = 0; !listo; d += 14) for (let k = 0; k < (d ? 28 : 1) && !listo; k++) { const a = k * TAU / 28 + puestos.length * .9, x = Math.cos(a) * d * (alto ? .62 : 1.5), z = Math.sin(a) * d; if (puestos.every(o => Math.hypot(o.x - x, o.z - z) > margen(o) + m)) { c.x = x; c.z = z; c.y = puestos.length ? Math.sin(puestos.length * 2.3) * 46 : 0; puestos.push(c); listo = true; } }
      }
      const lados = f => [Math.min(0, ...centros.map(c => c[f] - c.R)), Math.max(0, ...centros.map(c => c[f] + c.R))], [x0, x1] = lados('x'), [z0, z1] = lados('z');
      for (const c of centros) { c.x -= (x0 + x1) / 2; c.z -= (z0 + z1) / 2; }
      ancho = (x1 - x0) / 2; fondo = (z1 - z0) / 2;
      // Sin proyecto: polvo suelto alrededor de todo, sin centro propio.
      sueltos = libres.length; libres.forEach((n, k) => { n.a0 = k * 2.39996; n.radio = 1.1 + (k * .618034 % 1) * .16; n.alto = Math.sin(k * 1.7) * 34; n.w = .012; });
      if (sueltos) { ancho *= 1.26; fondo *= 1.26; }
      meses = []; if (puntos.length) for (let d = new Date(mesDe(puntos[0].fecha) + '-01T05:00:00Z'); d.getTime() <= fin; d.setUTCMonth(d.getUTCMonth() + 1)) { const m = d.toISOString().slice(0, 7); meses.push({ m, t: Math.max(0, tiempo(d.getTime())), nombre: nombreMes(m) }); }
      tramo = null; cabezal = null; apilar();
      elegido = elegido && nodos.find(n => n.id === elegido.id) || null; sobre = null; ultimo = null; rotulo.hidden = true; ubicarTodo();
      if (!elegido && W) { const primera = !ajustado; todo(); if (primera) Object.assign(cam, meta); }
      pedir();
    }

    // Linea de tiempo: cada correo es un punto sobre su fecha; los de fechas vecinas se apilan.
    const xDe = t => 24 + t * (W - 48), tDe = x => lim((x - 24) / Math.max(W - 48, 1), 0, 1);
    const enLista = n => n.tipo === 'correo' && !n.copia; // Una sola vez en la linea de tiempo.
    function apilar() {
      const pila = new Map(), paso = W < 500 ? 4 : 5; let alto = 1; if (!W) return;
      for (const n of nodos) if (enLista(n)) { const k = Math.round(xDe(n.t) / paso), i = pila.get(k) || 0; pila.set(k, i + 1); n.lx = k * paso; n.li = i; alto = Math.max(alto, i + 1); }
      const cada = Math.min(paso, (T - 62) / alto); for (const n of nodos) if (enLista(n)) { n.ly = T - 42 - n.li * cada; for (const r of n.copias || []) { r.lx = n.lx; r.ly = n.ly; } }
    }
    const fechaDe = t => new Date(inicio + t * duracion), diaLargo = t => new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', day: 'numeric', month: 'short', year: 'numeric' }).format(fechaDe(t));
    const dentro = n => !tramo || (n.t >= tramo[0] && n.t <= tramo[1]);
    function dibujarLinea(n0, luz) {
      const f = g.createLinearGradient(0, 0, 0, T); f.addColorStop(0, '#071633'); f.addColorStop(1, '#040c1ff0'); g.globalAlpha = 1; g.fillStyle = f; g.fillRect(0, 0, W, T);
      const y = T - 36; g.textBaseline = 'middle';
      if (tramo) { const a = Math.max(xDe(tramo[0]), 14), b = Math.min(xDe(tramo[1]), W - 14); g.fillStyle = 'rgba(79,216,255,.13)'; g.fillRect(a, 0, b - a, T); g.strokeStyle = CIAN; g.lineWidth = 1.5; g.beginPath(); for (const x of [a, b]) { g.moveTo(x, 0); g.lineTo(x, T); } g.stroke(); }
      g.strokeStyle = CIAN; g.lineWidth = 2; g.beginPath(); g.moveTo(xDe(0) - 10, y); g.lineTo(xDe(1) + 10, y); g.stroke();
      let fin = -99; g.lineWidth = 1; g.textAlign = 'left';
      meses.forEach((m, i) => {
        const x = xDe(m.t); g.globalAlpha = .35; g.strokeStyle = CIAN; g.beginPath(); g.moveTo(x, 10); g.lineTo(x, y + 6); g.stroke();
        const [mm, aa] = m.nombre.split(' '), t = i === 0 || m.m.endsWith('-01') ? `${mm} ${aa}` : mm; g.font = "600 12px 'Segoe UI',sans-serif"; const an = g.measureText(t).width; if (x < fin + 6 || x + an > W - 2) return; fin = x + an; g.globalAlpha = 1; g.fillStyle = '#dcebff'; g.fillText(t, x + 2, y + 16);
      });
      const grupos = new Map(), radio = W < 500 ? 1.7 : 2.2;
      for (const n of nodos) if (enLista(n)) { const vivo = (cabezal === null || n.t <= cabezal) && (!luz || luz.has(n)), k = n.color + (vivo ? 1 : 0); (grupos.get(k) || grupos.set(k, { c: n.color, vivo, l: [] }).get(k)).l.push(n); }
      for (const q of grupos.values()) { g.globalAlpha = q.vivo ? 1 : .2; g.fillStyle = q.c; g.beginPath(); for (const n of q.l) { g.moveTo(n.lx + radio, n.ly); g.arc(n.lx, n.ly, radio, 0, 7); } g.fill(); }
      const cartel = (x, t) => { g.font = "600 12px 'Segoe UI',sans-serif"; g.textAlign = 'center'; const an = g.measureText(t).width + 14, X = lim(x, an / 2 + 2, W - an / 2 - 2); g.globalAlpha = 1; g.fillStyle = '#0b2f6b'; g.fillRect(X - an / 2, 3, an, 20); g.fillStyle = '#fff'; g.fillText(t, X, 13); };
      if (cabezal !== null) { const x = xDe(cabezal); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 22); g.lineTo(x, y); g.stroke(); cartel(x, diaLargo(cabezal)); }
      else if (n0?.tipo === 'correo') { // Une el correo del espacio con su fecha.
        if (n0.q && n0.q.y > T) { const d = g.createLinearGradient(0, n0.ly, 0, n0.q.y); d.addColorStop(0, '#ffffff'); d.addColorStop(1, CIAN + '55'); g.globalAlpha = .9; g.strokeStyle = d; g.lineWidth = 1.5; g.beginPath(); g.moveTo(n0.lx, n0.ly); g.bezierCurveTo(n0.lx, T + 40, n0.q.x, T + 20, n0.q.x, n0.q.y - n0.pr * 1.55 - 4); g.stroke(); }
        g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(n0.lx, n0.ly, 5, 0, 7); g.fill(); g.fillStyle = n0.color; g.beginPath(); g.arc(n0.lx, n0.ly, 3, 0, 7); g.fill(); cartel(n0.lx, diaLargo(n0.t));
      } else if (tramo) { const k = nodos.reduce((a, n) => a + (enLista(n) && dentro(n) ? 1 : 0), 0); cartel((xDe(tramo[0]) + xDe(tramo[1])) / 2, `${diaLargo(tramo[0])} a ${diaLargo(tramo[1])}: ${k} ${k === 1 ? 'correo' : 'correos'}`); }
      else if (raton && raton[1] < T) { const x = lim(raton[0], xDe(0), xDe(1)); g.globalAlpha = .7; g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 22); g.lineTo(x, y); g.stroke(); cartel(x, diaLargo(tDe(x))); }
      g.globalAlpha = .5; g.strokeStyle = CIAN; g.lineWidth = 1; g.beginPath(); g.moveTo(0, T); g.lineTo(W, T); g.stroke(); g.globalAlpha = 1;
    }

    // Punto de una orbita inclinada alrededor de su centro.
    function enOrbita(c, radio, a, alto) {
      const x = Math.cos(a) * radio, z = Math.sin(a) * radio, y1 = alto * Math.cos(c.ix) - z * Math.sin(c.ix), z1 = alto * Math.sin(c.ix) + z * Math.cos(c.ix);
      return [c.wx + x * Math.cos(c.iz) - y1 * Math.sin(c.iz), c.wy + x * Math.sin(c.iz) + y1 * Math.cos(c.iz), c.wz + z1];
    }
    function ubicarTodo() {
      for (const c of centros) { c.wx = c.x; c.wy = c.y + Math.sin(reloj * .35 + c.f) * 7; c.wz = c.z; }
      for (const n of nodos) if (n.tipo === 'correo') {
        const a = n.a0 + orbita * n.w;
        if (n.centro) [n.wx, n.wy, n.wz] = enOrbita(n.centro, n.radio, a, n.alto + Math.sin(reloj * .8 + n.f) * 2.5);
        else { n.wx = Math.cos(a) * ancho / 1.26 * n.radio; n.wz = Math.sin(a) * fondo / 1.26 * n.radio; n.wy = n.alto + Math.sin(reloj * .5 + n.f) * 9; }
      }
    }
    const giroVista = () => cam.giro + Math.sin(vaiven * .16) * .28;
    function vista() {
      const cg = Math.cos(giroVista()), sg = Math.sin(giroVista()), ca = Math.cos(cam.alza), sa = Math.sin(cam.alza), f = Math.max(H - T, 340), cy = (H + T) / 2;
      return (x, y, z) => { const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, x1 = dx * cg + dz * sg, z1 = dz * cg - dx * sg, prof = cam.dist - (dy * sa + z1 * ca); return prof < 20 ? null : { x: W / 2 + x1 * f / prof, y: cy - (dy * ca - z1 * sa) * f / prof, e: f / prof, prof }; };
    }
    const foco = () => sobre || elegido;
    function cercanos(n) { const s = new Set([n, ...n.vecinos]); if (n.hilo) n.hilo.forEach(x => s.add(x)); return s; }

    function dibujar() {
      const dpr = Math.min(devicePixelRatio || 1, 2); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1;
      const cielo = g.createRadialGradient(W * .5, H * .45, 0, W * .5, H * .5, Math.max(W, H) * .75); cielo.addColorStop(0, '#0b1d42'); cielo.addColorStop(.6, '#050e24'); cielo.addColorStop(1, '#02060f'); g.fillStyle = cielo; g.fillRect(0, 0, W, H);
      const lado = Math.max(W, H);
      NEBULOSAS.forEach(([c, x, y, r, al], i) => { const R = lado * r * (1 + Math.sin(reloj * .11 + i * 2) * .12); g.globalAlpha = al; g.drawImage(brillo(c), W * x + Math.sin(reloj * .07 + i) * W * .09 - R, H * y + Math.cos(reloj * .06 + i * 2) * H * .1 - R, R * 2, R * 2); });
      g.fillStyle = '#dbe8ff';
      for (const e of ESTRELLAS) { const x = (((e.a - giroVista() * e.capa) / TAU + reloj * .0016 * e.capa) % 1 + 1) % 1 * (W + 20) - 10, y = ((e.h + cam.alza * .3 * e.capa) % 1 + 1) % 1 * H; g.globalAlpha = (.22 + .5 * e.capa) * (.6 + .4 * Math.sin(reloj * 1.3 + e.f)); const t = e.t * (.8 + e.capa * .7); g.fillRect(x, y, t, t); }
      const fugaz = reloj % 11; if (fugaz < 1.1) { const k = Math.floor(reloj / 11), x = W * ((k * .37 + .1) % .8) + fugaz * W * .4, y = H * ((k * .23) % .4) + fugaz * H * .2, r = g.createLinearGradient(x, y, x - 90, y - 45); r.addColorStop(0, '#ffffff'); r.addColorStop(1, '#9dc3ff00'); g.globalAlpha = Math.sin(fugaz / 1.1 * Math.PI) * .8; g.strokeStyle = r; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 90, y - 45); g.stroke(); }
      visto = []; if (!nodos.length) return;
      const pr = vista(), n0 = foco(), luz = n0 ? cercanos(n0) : tramo ? new Set(nodos.filter(n => n.tipo === 'proyecto' || dentro(n))) : null, niebla = p => lim(1.25 - p / (cam.dist * 2.1 + 500), .18, 1);
      // Orbitas: una por mes en el proyecto elegido; de lejos solo la exterior y dos intermedias.
      g.textBaseline = 'middle'; g.textAlign = 'center';
      const central = n0 && (n0.tipo === 'proyecto' ? n0 : n0.centro), pasos = 56, marcas = [];
      const anillo = (c, radio, al, w) => { let ant = null; g.globalAlpha = al; g.strokeStyle = c.color; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= pasos; i++) { const q = pr(...enOrbita(c, radio, i / pasos * TAU, 0)); if (q) ant ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); ant = q; } g.stroke(); };
      for (const c of centros) if (c.hijos.length) {
        const suyo = c === central, al = luz && central && !suyo ? .06 : .26;
        if (suyo) { for (const m of meses) { const radio = c.min + (c.R - c.min) * m.t; anillo(c, radio, .3, 1); const q = pr(...enOrbita(c, radio, -1.15, 0)); if (q) marcas.push([m.nombre, q]); } anillo(c, c.R, .5, 1.2); }
        else for (const k of [.33, .66, 1]) anillo(c, c.min + (c.R - c.min) * k, k === 1 ? al : al * .5, 1);
      }
      for (const n of nodos) { n.q = cabezal !== null && n.tipo === 'correo' && n.t > cabezal ? null : pr(n.wx, n.wy, n.wz); if (n.q) n.pr = lim(n.r * n.q.e, n.tipo === 'correo' ? 2.3 : 5, n.tipo === 'correo' ? 22 : 40); }
      const trazos = new Map(), pulsos = []; let ip = 0;
      for (const { a, b, tipo } of enlaces) {
        ip++; if (!a.q || !b.q || (tipo === 'hilo' && !a.centro && !b.centro && !(n0 && luz.has(a)))) continue; const vivo = n0 && luz.has(a) && luz.has(b) && (a === n0 || b === n0 || (n0.copias && b.p === n0.p) || (tipo === 'hilo' && n0.tipo === 'correo'));
        if (tipo === 'copia' && !vivo) continue;
        const al = luz ? (vivo ? (n0.tipo === 'proyecto' && tipo !== 'hilo' ? .4 : .95) : .04) : (tipo === 'hilo' ? .26 : tipo === 'proyecto' ? .15 : .05) * Math.ceil(niebla((a.q.prof + b.q.prof) / 2) * 5) / 5;
        const color = vivo && n0.tipo === 'correo' ? CIAN : tipo === 'hilo' ? '#9dc3ff' : a.color, grueso = vivo && n0.tipo === 'correo' ? 1.8 : 1, k = color + al.toFixed(3) + grueso;
        const t = trazos.get(k) || trazos.set(k, { color, al, grueso, l: [] }).get(k); t.l.push(a.q, b.q);
        if (animado && (vivo || (!luz && tipo === 'hilo' && ip % 3 === 0))) { const u = (reloj * (vivo ? .45 : .22) + ip * .37) % 1; pulsos.push([a.q.x + (b.q.x - a.q.x) * u, a.q.y + (b.q.y - a.q.y) * u, vivo ? 2.6 : 1.6]); }
      }
      // Las lineas del mismo aspecto van en un solo trazo, para que el movimiento sea fluido.
      for (const t of trazos.values()) { g.globalAlpha = t.al; g.strokeStyle = t.color; g.lineWidth = t.grueso; g.beginPath(); for (let i = 0; i < t.l.length; i += 2) { g.moveTo(t.l[i].x, t.l[i].y); g.lineTo(t.l[i + 1].x, t.l[i + 1].y); } g.stroke(); }
      g.globalAlpha = .9; g.fillStyle = '#e8f6ff'; g.beginPath(); for (const [x, y, r] of pulsos) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fill();
      visto = nodos.filter(n => n.q && n.q.x > -50 && n.q.x < W + 50 && n.q.y > T - 30 && n.q.y < H + 50).sort((a, b) => b.q.prof - a.q.prof);
      // Resplandor en una sola pasada; de lejos no se distingue en los correos y costaba la fluidez.
      for (const n of visto) if (n.tipo !== 'correo' || n.pr > 4.5) { const h = n.pr * (n.tipo === 'correo' ? 2.8 : 3.1) * (1 + Math.sin(reloj * 1.1 + n.f) * .16); g.globalAlpha = luz ? (luz.has(n) ? 1 : .1) : niebla(n.q.prof); g.drawImage(brillo(n.color), n.q.x - h, n.q.y - h, h * 2, h * 2); }
      for (const n of visto) {
        const { x, y, prof } = n.q, r = n.pr; g.globalAlpha = luz ? (luz.has(n) ? 1 : .13) : niebla(prof);
        const hueco = n.tipo === 'correo' && n.p.direccion === 'enviado';
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = hueco ? '#071430' : n.color; g.fill(); if (hueco) { g.lineWidth = Math.max(1.2, r * .32); g.strokeStyle = n.color; g.stroke(); }
        if (n.tipo === 'correo' && n.p.etiquetas.length && r > 2.4) { g.lineWidth = Math.max(1, r * .22); g.strokeStyle = AMBAR; g.beginPath(); g.arc(x, y, r * 1.55, 0, 7); g.stroke(); }
        if (n === elegido || n === sobre) { g.globalAlpha = 1; g.lineWidth = 2; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, r * 1.55 + 4, 0, 7); g.stroke(); }
      }
      // Los nombres de los proyectos siempre se leen; los de los correos aparecen al acercarse.
      const ocupado = [];
      const texto = (n, tam, al) => { g.font = `600 ${tam}px 'Segoe UI',sans-serif`; const otro = elegido && n !== elegido && n.tipo === 'correo' && n.hilo && n.hilo === elegido.hilo, t = otro ? fechaCorta(n.p.fecha) : corto(n.nombre, n.tipo === 'correo' ? 34 : 28), an = g.measureText(t).width, X = n.q.x, Y = n.q.y + n.pr * 1.5 + tam * .8 + 2; if (ocupado.some(o => Math.abs(o[0] - X) < (o[2] + an) / 2 + 6 && Math.abs(o[1] - Y) < tam + 3)) return; ocupado.push([X, Y, an, tam + 4]); g.globalAlpha = al; g.lineWidth = 3; g.strokeStyle = '#030a1a'; g.strokeText(t, X, Y); g.fillStyle = '#eaf2ff'; g.fillText(t, X, Y); };
      const orden = visto.slice().reverse(); if (elegido?.tipo === 'correo' && elegido.q && visto.includes(elegido)) texto(elegido, 13, 1);
      // Cada nombre busca un lugar libre y lo conserva mientras siga libre, para que no salte con el movimiento.
      const tam = W < 500 ? 11 : 14;
      for (const n of centros.slice().sort((a, b) => b.total - a.total)) if (n.q && visto.includes(n)) {
        const s = n.total === 1 ? '1 correo' : n.total ? n.total + ' correos' : 'Sin correos'; g.font = `700 ${tam}px 'Segoe UI',sans-serif`;
        const an = Math.max(g.measureText(n.nombre).width, 60) + 8, b = n.pr + tam, l = n.pr + an / 2 + 5;
        const sitio = ([dx, dy]) => [lim(n.q.x + dx, an / 2, Math.max(an / 2, W - an / 2)), n.q.y + dy], sitios = [[0, b], [0, -b - tam], [l, -6], [-l, -6], [l * .6, b + 6], [-l * .6, b + 6], [l * .6, -b - tam], [-l * .6, -b - tam]].map(sitio).map(([x, y]) => [x, Math.max(y, T + tam)]);
        const pisa = ([x, y], m) => ocupado.reduce((t, o) => t + Math.max(0, (o[2] + an) / 2 + m - Math.abs(o[0] - x)) * Math.max(0, (o[3] + 34) / 2 + m - Math.abs(o[1] - y - 8)), 0);
        if (n.sitio === undefined || pisa(sitios[n.sitio], 0) > 0) n.sitio = sitios.map((x, k) => [pisa(x, 3) + k * .01, k]).sort((x, y) => x[0] - y[0])[0][1];
        else { const k = sitios.findIndex(x => !pisa(x, 10)); if (k >= 0 && k < n.sitio) n.sitio = k; } // Vuelve al mejor lugar cuando se despeja.
        const [X, Y] = sitios[n.sitio]; ocupado.push([X, Y + 8, an, 34]);
        g.globalAlpha = luz && !luz.has(n) ? .45 : 1; g.lineWidth = 4; g.strokeStyle = '#030a1a'; g.strokeText(n.nombre, X, Y); g.fillStyle = '#ffffff'; g.fillText(n.nombre, X, Y);
        g.font = `${tam - 2}px 'Segoe UI',sans-serif`; g.lineWidth = 3; g.strokeText(s, X, Y + tam + 2); g.fillStyle = '#b9cdf0'; g.fillText(s, X, Y + tam + 2);
      }
      let ultY = 1e9; for (const [t, q] of marcas) { if (Math.abs(q.y - ultY) < 15) continue; ultY = q.y; g.font = "600 11px 'Segoe UI',sans-serif"; g.globalAlpha = .95; g.lineWidth = 3; g.strokeStyle = '#030a1a'; g.strokeText(t, q.x, q.y); g.fillStyle = '#9fdcff'; g.fillText(t, q.x, q.y); }
      let c = 0; for (const n of orden) if (n.tipo === 'correo' && n !== elegido && !(n0?.copias && n.p === n0.p) && (n0?.tipo === 'correo' ? luz.has(n) && n.q.e > .4 : n.q.e > 1.5 && (!luz || luz.has(n))) && c++ < 40) texto(n, 11, luz ? .95 : lim((n.q.e - 1.5) * 2.5, .2, .9));
      dibujarLinea(n0, luz);
      g.globalAlpha = 1;
    }
    function pedir() { if (!cuadro) { previo = performance.now(); cuadro = requestAnimationFrame(paso); } }
    function paso(t) {
      cuadro = 0; const dt = Math.min(t - previo, 60) / 1000, k = movimiento() ? 1 - Math.exp(-Math.min(t - previo, 60) / 170) : 1; previo = t; let vivo = false;
      if (!lienzo.isConnected) return;
      if (animado) { // Se frena al senalar un nodo o arrastrar; con un correo elegido solo queda un vaiven suave.
        const quieto = sobre || dedos.size, s = 1 - Math.exp(-dt / .16);
        velOrbita += ((quieto || elegido?.tipo === 'correo' ? 0 : raton ? .4 : 1) - velOrbita) * s; velVaiven += ((quieto ? 0 : elegido ? .7 : raton ? .4 : 1) - velVaiven) * s;
        reloj += dt; orbita += dt * velOrbita; vaiven += dt * velVaiven;
      }
      if (cabezal !== null) { cabezal += dt / 26; vivo = true; if (cabezal >= 1) { cabezal = null; alRecorrido(false); } }
      ubicarTodo();
      if (siguiendo && elegido) Object.assign(meta, { x: elegido.wx, y: elegido.wy, z: elegido.wz });
      for (const c in cam) { const d = meta[c] - cam[c]; if (Math.abs(d) < (c === 'giro' || c === 'alza' ? .002 : .4)) cam[c] = meta[c]; else { cam[c] += d * k; vivo = vivo || cam[c] !== meta[c]; } }
      if (W && H) dibujar();
      if (raton && !dedos.size && animado) senalar(cerca(...raton));
      if (vivo || (animado && aLaVista)) cuadro = cuadro || requestAnimationFrame(paso);
    }
    const acercar = (f, px = W / 2, py = (H + T) / 2) => { // Acerca hacia el cursor, igual que Obsidian.
      const d = lim(meta.dist * f, 110, 9000), q = 1 - d / meta.dist, e = meta.dist / Math.max(H - T, 340); mover((px - W / 2) * e * q, -(py - (H + T) / 2) * e * q); meta.dist = d; pedir(); };
    function mover(dx, dy) { siguiendo = false; const cg = Math.cos(meta.giro), sg = Math.sin(meta.giro), sa = Math.sin(meta.alza), ca = Math.cos(meta.alza); meta.x = lim(meta.x + dx * cg + dy * sa * sg, -ancho - 60, ancho + 60); meta.y = lim(meta.y + dy * ca, -500, 500); meta.z = lim(meta.z + dx * sg - dy * sa * cg, -fondo - 60, fondo + 60); pedir(); }
    function todo() {
      ajustado = true; siguiendo = false; tramo = null; elegido = null; const f = Math.max(H - T, 340), alza = W < H - T ? 1.1 : .86;
      Object.assign(meta, { x: 0, y: 0, z: 0, giro: -.12, alza, dist: lim(Math.max((ancho + 60) * 1.95 * f / Math.max(W, 200), (fondo + 60) * 2.05 * Math.sin(alza) * f / Math.max(H - T, 200)) + fondo * .12, 500, 9000) }); pedir();
    }

    const lugar = e => { const b = lienzo.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    function cerca(x, y, min = 10) {
      let r = null, m = 1;
      if (y < T) { m = min; for (const n of nodos) if (enLista(n)) { const s = Math.hypot(n.lx - x, n.ly - y); if (s < m) { m = s; r = n; } } return r; }
      for (const n of visto) { const s = Math.hypot(n.q.x - x, n.q.y - y) / Math.max(n.pr + 5, min); if (s <= m) { m = s; r = n; } } return r; }
    function senalar(n) { if (n !== sobre) { sobre = n; lienzo.style.cursor = n ? 'pointer' : ''; pedir(); } if (n || !rotulo.hidden) rotular(n); }
    const dedos = new Map(); let arrastre = 0, pinza = 0;
    lienzo.addEventListener('pointerdown', e => { lienzo.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); pinza = 0; if (dedos.size === 1) { arrastre = 0; const [x, y] = lugar(e); marcando = y < T ? tDe(x) : null; ultimo = cerca(...lugar(e), e.pointerType === 'touch' ? 22 : 10); } });
    lienzo.addEventListener('pointermove', e => {
      const a = dedos.get(e.pointerId);
      if (!a) { if (e.pointerType !== 'touch') { raton = lugar(e); senalar(cerca(...raton)); } return; }
      if (e.pointerType !== 'touch') raton = lugar(e);
      const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]);
      if (dedos.size === 2) { const [p, q] = [...dedos.values()], s = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinza) acercar(pinza / s); pinza = s; arrastre = 99; return; }
      arrastre += Math.abs(dx) + Math.abs(dy); if (arrastre < 5) return; rotulo.hidden = true;
      if (marcando !== null) { const t = tDe(lugar(e)[0]); parar(); if (!tramo || elegido) todo(); tramo = [Math.min(marcando, t), Math.max(marcando, t)]; pedir(); return; }
      if (e.shiftKey || e.buttons === 2) { const k = meta.dist / Math.max(H - T, 340); mover(-dx * k, dy * k); }
      else { meta.giro -= dx * .006; meta.alza = lim(meta.alza + dy * .005, -1.4, 1.4); }
      pedir();
    });
    const soltar = e => { if (!dedos.delete(e.pointerId)) return; pedir(); const enLinea = marcando; marcando = null; if (enLinea !== null && arrastre >= 5 && tramo) { avisarTramo(); return; } if (e.type !== 'pointerup' || arrastre >= 5 || e.button === 2) return; const n = ultimo; sobre = null; rotulo.hidden = true;
      if (enLinea !== null && !n) { const m = meses.filter(x => x.t <= enLinea).pop(); if (m) { ponerMes(m); avisarTramo(m.m); } return; } // Clic en un espacio libre de la linea: ese mes.
      if (!n) { if (tramo) { tramo = null; alTramo(null); } siguiendo = false; if (elegido) { elegido = null; alElegir(null); } pedir(); } else if (n.tipo === 'correo') { tocado = enLinea === null ? n : null; alElegir(n.p.id); } else irAProyecto(n.nombre); };
    let tocado = null;
    const DIA = 864e5, BOG = 5 * 36e5;
    // El tramo se ajusta a dias completos de Bogota, igual que la lista.
    const alDia = (t, fin) => { const d = Math.floor((inicio + t * duracion - BOG) / DIA) + (fin ? 1 : 0); return (d * DIA + BOG - (fin ? 1 : 0) - inicio) / duracion; };
    const avisarTramo = m => { if (!m) tramo = [alDia(tramo[0], false), alDia(tramo[1], true)]; alTramo({ desde: fechaDe(tramo[0]).toISOString(), hasta: fechaDe(tramo[1]).toISOString(), mes: m || null }); };
    function ponerMes(m) { const i = meses.indexOf(m); parar(); elegido = null; todo(); tramo = [m.t, meses[i + 1] ? meses[i + 1].t - 1e-9 : 1]; pedir(); }
    function parar() { if (cabezal !== null) { cabezal = null; alRecorrido(false); } }
    function irAProyecto(nombre) { const c = centros.find(x => x.nombre === nombre); if (!c) return; elegido = c; tocado = null; tramo = null; parar(); siguiendo = true; meta.dist = lim(c.R * 3.1, 300, 900); alProyecto(nombre); pedir(); }
    lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar); lienzo.addEventListener('contextmenu', e => e.preventDefault());
    lienzo.addEventListener('pointerleave', () => { raton = null; if (sobre) { sobre = null; rotulo.hidden = true; pedir(); } });
    // La rueda acerca solo cuando el grafo esta activo; si no, la pagina se desplaza normal.
    lienzo.addEventListener('wheel', e => { if (document.activeElement !== lienzo) return; e.preventDefault(); acercar(Math.exp((e.deltaMode ? e.deltaY * 30 : e.deltaY) * .0016), ...lugar(e)); }, { passive: false });
    lienzo.addEventListener('keydown', e => { const f = { '+': () => acercar(.8), '-': () => acercar(1.25), Escape: () => { elegido = null; alElegir(null); pedir(); } }[e.key]; if (f) { e.preventDefault(); f(); } });
    function rotular(n) { rotulo.hidden = !n || !(n.q || (raton && raton[1] < T)); if (rotulo.hidden) return; rotulo.textContent = n.tipo === 'correo' ? describir(n.p) : `${n.nombre}: ${n.total} ${n.total === 1 ? 'correo' : 'correos'}`; const [rx, ry] = raton && raton[1] < T && n.tipo === 'correo' ? [n.lx, n.ly] : [n.q.x, n.q.y]; rotulo.style.left = lim(rx, 160, Math.max(160, W - 160)) + 'px'; rotulo.style.top = ry + 'px'; rotulo.classList.toggle('uc-abajo', ry < T + 100); }
    // Fuera de la pantalla no se anima, para no gastar equipo.
    new IntersectionObserver(l => { aLaVista = l[l.length - 1].isIntersecting; if (aLaVista) pedir(); }).observe(caja);
    new ResizeObserver(() => { const dpr = Math.min(devicePixelRatio || 1, 2); W = caja.clientWidth; H = caja.clientHeight; lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); T = W < 500 ? 124 : 150; if (!W || !H) return; apilar(); if (ultimosDatos && vertical !== (W < H - T)) { ajustado = false; datos(ultimosDatos); } if (!ajustado && nodos.length) { todo(); Object.assign(cam, meta); } ubicarTodo(); dibujar(); pedir(); }).observe(caja);

    return { caja, lienzo, datos, todo, acercar, COLORES, animado: () => animado, animar(v) { animado = v; pedir(); },
      irAProyecto,
      // Resalta los correos del mes en la linea y en todos los proyectos.
      irAMes(m) { const x = meses.find(q => q.m === m); if (x) ponerMes(x); },
      recorrer(v) { if (v && nodos.length) { todo(); cabezal = 0; if (!movimiento()) cabezal = .001; } else cabezal = null; pedir(); },
      elegir(id) { const n = (tocado?.p.id === id ? tocado : elegido?.p?.id === id ? elegido : correos.get(id)) || null; if (n === elegido) return; if (!n && elegido?.tipo !== 'correo') return; if (n?.copias) { parar(); todo(); elegido = n; return; } elegido = n; siguiendo = !!n; if (n) { tramo = null; parar(); meta.dist = Math.min(meta.dist, 620); } pedir(); },
      // Para pruebas: cuantos giran en cada centro, posicion en pantalla y tamano del grafo.
      posicion(id) { const n = correos.get(id); return n && visto.includes(n) ? [n.q.x, n.q.y] : null; }, resumen: () => ({ orbita, reloj, cam: { ...cam }, nodos: nodos.length, enlaces: enlaces.length, centros: centros.map(c => [c.nombre, c.total]), giran: Object.fromEntries(centros.map(c => [c.nombre, c.hijos.length])), copias: [...correos].filter(([, n]) => n.copias).map(([k]) => k), sueltos, tramo, cabezal, T, linea: Object.fromEntries([...correos].map(([k, n]) => [k, [n.lx, n.ly]])), elegido: elegido?.id || null }) };
  }
  window.EspacioCorreos = { crear };
})();
