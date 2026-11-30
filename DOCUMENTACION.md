# Dashboard Migración Alpina - RPA

## Descripción
Dashboard web para tracking de proyectos RPA con tres bots activos (NOVA, FELI, ROBOTINA) y proyectos históricos/completados:
- **PROYECTOS ALPINA** — Vista general con proyectos agrupados por estado (Finalizados / En Proceso / Próximos), incluye proyectos activos (con Gantt), estáticos (históricos) y gráfico de dona con horas totales. La tarjeta de NOVA incluye `Ver detalle`, que navega a la pestaña `% AVANCE` y enfoca el bloque de NOVA.
- **REPORTE DE HORAS ALPINA** — 4 bloques con filtro por mes + 3 gráficos: Desarrollo (NOVA, FELI, ROBOTINA con horas dinámicas; OPTIMUS, LA MONITA, HORAS EXTRA con horas fijas mensuales), Soporte (con horas mensuales), Actualización PDD (5 proyectos con horas mensuales) y Actividades adicionales (10 actividades con horas mensuales). Incluye gráfico de dona (distribución por bloque), gráfico de barras (horas por mes) y gráfico final de horas contratadas vs horas restantes.
- **% AVANCE** — Progreso por fase y total por bot; los nombres de los bots son clickeables y navegan al Gantt correspondiente
- **GANTT NOVA / FELI / ROBOTINA** — Diagramas Gantt con barras, notas y columnas especiales (accesibles solo desde % Avance, no desde la barra de pestañas)

## Actualización de UAT Robotina (2026-09-14)

- Se agregó el 14 de septiembre de 2026 como día adicional de **Pruebas UAT** en el Gantt de ROBOTINA, conservando las horas y alertas existentes.
- El cronograma posterior se desplazó un día: aprobación y entrega quedan el 15 de septiembre, salida a producción el 16 de septiembre y soporte postproducción inicia el 17 de septiembre.
- Se añadió la alerta del 14 de septiembre: **Se agrega día para iniciar a probar con los casos que ya se encuentran en la consulta de la API**.
## Actualización de UAT Robotina (2026-09-15)

- Se agregó el 15 de septiembre de 2026 como día adicional de **Pruebas UAT** en el Gantt de ROBOTINA, sumando 8 horas y conservando las alertas existentes.
- El cronograma posterior se desplazó un día: aprobación y entrega quedan el 16 de septiembre, salida a producción el 17 de septiembre y soporte postproducción queda del 18 al 24 de septiembre.
- Se agregaron cinco días laborables vacíos al final del cronograma: 25, 28, 29 y 30 de septiembre, y 1 de octubre de 2026.
## Actualización del HTML de soporte (2026-09-14)

- Se actualizó assets/support/dashboard_alpina_2.html desde localhost:3000 con la información de soporte cargada hasta el 11 de septiembre de 2026.
- El HTML actualizado queda como fuente de la pestaña SEGUIMIENTO A SOPORTE y se publica en el ambiente público mediante este push.
## Actualizacion visual 2NV

- Fondo de video local en `assets/video/dashboard-background.mp4`, con veladura para mantener la legibilidad.
- Interfaz adaptable para escritorio, tablet y telefono; en pantallas angostas las pestanas y los Gantt usan desplazamiento horizontal cuando es necesario.
- Cronogramas con superficie elevada, cabecera compacta, leyenda visual y barras con interaccion; Actividad, Responsable, Horas y Dias se muestran una sola vez en la cabecera.
- El reporte se denomina **Reporte de Horas por Hito**. La grafica **Horas por Mes** incluye eje Y y una curva de tendencia que se dibuja desde la primera barra; puntos y valores aparecen de forma escalonada, sin sombra de fondo.
- La barra superior enlaza a `https://2nv.co/` mediante el texto **Mas informacion sobre nuestra familia 2NV**.

## Correccion de horas al extender UAT Robotina (2026-09-01)

- La tarea **Pruebas UAT** de ROBOTINA conserva la distribución histórica de agosto y suma correctamente la jornada completa de 8 horas del 1 de septiembre.
- Las horas distribuidas por fecha se almacenan mediante `hoursByIndex`; el cálculo mensual del Gantt, Reporte de horas, Consumo de horas y `/api/data` reutiliza esa distribución sin prorratear nuevamente la fila completa.
- Al correr el cronograma, los días anteriores no se recalculan ni cambian sus totales. La corrección evita que el Gantt quede vacío y mantiene consistentes tarjeta, gráficos y reporte mensual.

### Estado operativo reciente

- **FELI**: Documentacion tecnica, documentacion funcional, aprobacion de documentacion y seguimiento postproduccion quedan finalizadas (inProgress:false). Sus horas, fechas y alertas se mantienen sin cambios.
- **ROBOTINA**: la tarea **Logica de asociación de WO** permanece en curso (`inProgress:true`), con 40h, 5 días, fechas y alertas sin cambios.

## Actualizacion de resumen y soporte (2026-07-22)

- La navegacion principal incluye **GENERALIDADES**, **RESUMEN**, **SEGUIMIENTO A DESARROLLO** y **SEGUIMIENTO A SOPORTE**.
- **GENERALIDADES** muestra la vista Generalidades del HTML de soporte cargado. Esta vista no se repite entre las subtabs operativas de soporte y conserva el efecto de elevacion suave en sus bloques al pasar el cursor.
- **RESUMEN** concentra el consumo de horas: Horas Contratadas vs Horas Restantes, Distribucion por Bloque, Horas por Mes y la tarjeta Horas de Desarrollo por Proyecto.
- La seccion **DESARROLLO** del resumen incluye una grafica independiente de evolucion mensual, con valores por punto, total y promedio. Usa solo horas de desarrollo y no se altera al filtrar las graficas superiores.
- **SEGUIMIENTO A SOPORTE** carga `assets/support/dashboard_alpina_2.html` por defecto. Se puede reemplazar desde Cargar HTML o restaurar; conserva sus subtabs nativas, pero muestra el contenido con tema claro, fondo transparente y espaciado del dashboard. Al cargar un HTML, las horas del mes activo se sincronizan automáticamente con el bloque Soporte de Reporte de horas.
- Los controles **Cargar HTML** y **Restablecer** solo se muestran y operan en `localhost:3000`. Al cargar un HTML localmente, se guarda en `assets/support/dashboard_alpina_2.html`; al hacer push a `main`, ese mismo archivo queda disponible en producción. En producción se usa siempre el HTML publicado.
- Las tarjetas KPI, graficas y tablas del HTML de soporte tienen hover con elevacion suave.
- El HTML de soporte fue actualizado localmente el **31-Jul-2026** en `assets/support/dashboard_alpina_2.html`; este archivo es la fuente que se publica en produccion al hacer push a `main`.
- La restauracion de la pestaña Generalidades se realiza despues de inicializar el HTML de soporte, evitando una vista vacia al recargar el dashboard.
- La Monita Fase 2 conserva el alcance de nuevos clientes. El flujo de creacion de pedidos SAP se muestra en la tarjeta independiente **Requisiciones Internas - La Monita**.
- `reporte-horas.js` incluye `actividad_f2_lamonita` en el total compartido; Consumo de Horas, Distribucion por Bloque y `/api/data` usan las mismas horas.

## Actualización operativa, seguridad y respaldos (2026-07-23)

- El distintivo superior muestra **Migración**; el título del navegador y el pie muestran **Migración Alpina**.
- **Reporte de Horas** es público y ya no solicita contraseña. La protección del panel administrativo local se mantiene separada.
- En FELI, la actividad **3. Re mapeo ID SAP** está finalizada (`inProgress:false`), manteniendo 64h, 8 días, fechas y alertas existentes.
- El servidor local escucha únicamente en `127.0.0.1`, limita solicitudes JSON de actualización a 1 MB y solo expone `index.html`, `reporte-horas.js` y `assets/`. La base SQLite, scripts, logs y otros archivos internos devuelven 404.
- `backup-database.js` crea respaldos consistentes de `database.db` en `backups/` y elimina copias con más de 30 días. Se registró la tarea de Windows **Dashboard Alpina - Respaldo diario** para ejecutarlo todos los días a las 20:00, incluso si el equipo estuvo apagado al horario programado.
- `.gitignore` excluye respaldos, secretos, logs y salidas generadas. `sync-github.ps1` ya no hace commits ni push automáticos: `main` se actualiza solo mediante una publicación solicitada explícitamente.
- El cambio externo `ddced34`, no solicitado en esta conversación, fue revertido en `main` mediante `a0196d8`; la tarea **Ajustes finales y paso a producción** de FELI conserva 16h.
- Al abrir un Gantt, el dashboard persiste la subpestaña en `developmentTab`. Tras recargar, se restaura el mismo cronograma de NOVA, FELI, ROBOTINA o Migración Google, en lugar de volver a `% AVANCE`.
- En FELI, **Documentacion tecnica (SDD, instalacion)**, **Documentacion funcional y manual usuario**, **Aprobacion de documentacion (manual tecnico y funcional y PDD)** y **Seguimiento postproduccion y soporte inicial** estan finalizadas, sin alterar sus duraciones ni planificacion. **Salida a Produccion** y **Ajustes finales y paso a produccion** tambien estan finalizadas.

## Stack
- **Lenguaje**: HTML + CSS + JavaScript (vanilla, un solo archivo `index.html`)
- **Backend**: Node.js con `better-sqlite3` (solo en servidor local `localhost:3000`)
- **Base de datos**: SQLite (`database.db`) con schema en `db.js`
- **Hosting**: GitHub Pages (`https://miguelbello650-design.github.io/migracion-alpina-f2-dashboard`)
- **Publicación**: cambios locales y push a `main` solo bajo solicitud explícita del usuario

## Estructura del Proyecto

```
C:\Users\2NV\Desktop\Prueba de IPM\
├── index.html              # Dashboard completo (único archivo)
├── server.js               # Servidor local Node.js (API REST con SQLite)
├── db.js                   # Capa de base de datos SQLite (better-sqlite3)
├── database.db             # Base de datos SQLite (se genera automáticamente, ignorada por git)
├── package.json            # Dependencias Node.js (better-sqlite3)
├── package-lock.json       # Lockfile de npm
├── start.ps1               # Atajo para iniciar el servidor
├── .gitignore              # Ignora state.json, database.db y node_modules/
├── GANTT NOVA.csv          # Datos fuente NOVA (not usado directamente)
├── GANTT FELI.csv          # Datos fuente FELI (notas extraídas manualmente)
├── GANTT ROBOTINA.csv      # Datos fuente ROBOTINA (notas extraídas manualmente)
├── % De Avance.csv         # Porcentajes de avance (referencia)
├── sync-github.ps1         # Script histórico de sincronización
├── sync-log.txt            # Log local de sincronización (no necesario en main)
└── DOCUMENTACION.md        # Este archivo
```

## PROYECTOS ALPINA (pestaña general)

Agrupa los bots por estado general calculado automáticamente:
- **✅ Finalizados**: todas las tareas con fecha fin anterior a hoy
- **🔄 En Proceso**: alguna tarea en curso o activa
- **📅 Próximos**: todas las tareas con fecha inicio posterior a hoy

Cada proyecto muestra en tarjeta: nombre, responsable y badge de estado. Las tarjetas Finalizadas y En Proceso muestran progreso cuando aplica, horas totales, Inicio, Salida a Producción y Fin, además de Tecnología usada cuando está configurada. Las tarjetas Próximas conservan el formato compacto anterior: nombre, responsable, estado y link "Ver más detalle".

Los proyectos se organizan dentro de cada sección usando el mismo grid que Finalizados/En Proceso (`auto-fill minmax(280px, 1fr)`), con posicionamiento explícito (`grid-column` / `grid-row`) para la sección Próximos, asegurando que todas las tarjetas tengan idénticas dimensiones.

En el lado derecho se muestra un **gráfico de dona** (SVG) con la distribución de horas por proyecto. El centro muestra el total acumulado (finalizados + en curso). Los proyectos sin horas (próximos) no aparecen en el gráfico.

### Proyectos Estáticos (sin Gantt)

Proyectos que no tienen datos en Gantt. Se definen con `staticData` en el array `PROYECTOS`. Pueden ser finalizados, en proceso o próximos.

**Finalizados:**
| Proyecto | Responsable | Inicio | Fin | Horas |
|----------|-------------|--------|-----|-------|
| OPTIMUS | Cristian Bonilla | 20-Nov-2025 | 9-Ene-2026 | 286h |
| LA MONITA | Johan Sabino | 20-Nov-2025 | 26-Ene-2026 | 373h |
| HORAS EXTRA | Javier Gonzalez | 9-Dic-2025 | 20-Feb-2026 | 304h |

**Próximos:**
| Proyecto | Responsable | Color | Alcance |
|----------|-------------|-------|---------|
| La Monita Fase 2 | Johan Sabino | `#dc2626` | Incorporación de nuevos clientes en el flujo del Bot |
| Requisiciones Internas - La Monita | Johan Sabino | `#dc2626` | Incorporación de nuevo flujo, Proceso para la creación de pedidos (bajas) SAP |
| Migración Google - BOT NOVA | Johan Sabino | `#4285F4` | Migración de los bots RPA a Google Cloud Platform: traslado, configuración y validación de automatizaciones en el nuevo entorno, asegurando accesos, dependencias, conectividad, permisos, software base y continuidad operativa |
| BOT FELI - FASE 2 | Cristian Bonilla | `#6366f1` | Inclusión del flujo para crear materiales HALL · Incluir la creación de materiales para Ecuador/otros países (Configuración variable) · Reemplazo de MDG / Data Hub · Lógica para que en el asunto del caso pueda traer números o caracteres especiales · Automatización de precios |
| Migración Google - BOT FELI | Cristian Bonilla | `#4285F4` | Migración de los bots RPA a Google Cloud Platform: traslado, configuración y validación de automatizaciones en el nuevo entorno, asegurando accesos, dependencias, conectividad, permisos, software base y continuidad operativa |
| BOT ROBOTINA - FASE 2 | Javier Gonzalez | `#0891b2` | Generar el "Excel para el Robot" (paso 29 del PDD) · Adjuntar archivo en el cierre del ticket (paso 30.3 del PDD) |
| Migración Google - BOT ROBOTINA | Javier Gonzalez | `#4285F4` | Migración de los bots RPA a Google Cloud Platform: traslado, configuración y validación de automatizaciones en el nuevo entorno, asegurando accesos, dependencias, conectividad, permisos, software base y continuidad operativa |

Campos de `staticData`: `{ status, progress?, startDate?, productionDate?, endDate?, hours?, desc }`. `productionDate` alimenta únicamente la fila visual Salida a Producción de tarjetas Finalizadas/En Proceso; las tarjetas Próximas no muestran estos metadatos.
- Si `progress` es `undefined`, se muestra "Ver más detalle →" que abre un modal con el contenido de `desc` (soporta `<br>` para múltiples líneas).
- Si `hours`, `startDate` o `endDate` son `undefined`, se omiten esas filas.
- `startDate` y `endDate` se persisten a través del ciclo SQLite (seed → DB → API → cliente) como strings ISO.
- La barra de progreso usa clase `completed` (verde `#10b981`) cuando `status === 'finalizado'`.

## Datos Compartidos

### GANTT_DATES
Array de fechas (índice 0-95, 96 fechas total) compartido por los 3 Gantts:

| Índice | Fecha | Índice | Fecha | Índice | Fecha |
|--------|-------|--------|-------|--------|-------|
| 0 | 6-Feb-26 | 11 | 23-Feb-26 | 23 | 11-Mar-26 |
| 1 | 9-Feb-26 | 12 | 24-Feb-26 | 24 | 12-Mar-26 |
| ... | ... | 13 | 25-Feb-26 | 25 | 13-Mar-26 |
| 5 | 13-Feb-26 | 14 | 26-Feb-26 | 26 | 16-Mar-26 |
| 6 | 16-Feb-26 | 15 | 27-Feb-26 | 27 | 17-Mar-26 |
| 7 | 17-Feb-26 | 16 | 2-Mar-26 | 28 | 18-Mar-26 |
| 8 | 18-Feb-26 | 17 | 3-Mar-26 | 29 | 19-Mar-26 |
| 9 | 19-Feb-26 | 18 | 4-Mar-26 | 30 | 20-Mar-26 |
| 10 | 20-Feb-26 | 19 | 5-Mar-26 | 31 | 24-Mar-26 |

**Rango completo**: 6-Feb-26 a 1-Jul-26
**Findes de semana**: Excluidos del array (solo días laborables)

### GANTT_NOTES
Mapa global de notas compartido entre NOVA y FELI (Robotina usa su propio mapa).

### GRAY_DAYS
Array por Gantt de días que se renderizan con fondo gris:
- **NOVA**: GRAY_DAYS_NOVA
- **FELI**: GRAY_DAYS_FELI (incluye 77,78: SAP Calidad caído 02-03 Jun; 93: sin inicio de Re mapeo ID SAP el 26-Jun; 99-103: sin avance Re mapeo ID SAP 07-14 Jul; 106 y 107: acceso incompleto a NWBC el 17 y 21-Jul)
- **ROBOTINA**: GRAY_DAYS_ROBOTINA (incluye 76: sin avance 01-Jun; 94: sin casos para pruebas unitarias 30-Jun; 96: cambio de alcance 02-Jul; 98: desarrollo proveedor Helix 06-Jul; 99: sesión operativa/API 07-Jul; 100-101: desarrollo y entrega API 08-09 Jul)

## Tasks / Data Model

Cada tarea en los arrays `GANTT_ROWS`, `GANTT_ROWS_FELI`, `GANTT_ROWS_ROBOTINA`:

```js
{
  phase: "Nombre Fase",         // String. Si es igual a la anterior, no se repite la fila de fase
  task: "Nombre de la tarea",   // String. Si es falsy, se omite (fase sin tareas)
  resp: "2NV",                  // Responsable
  hours: 8,                     // Horas estimadas
  days: 1,                      // Días estimados
  fixedIdx: 11,                 // Índice de inicio en GANTT_DATES
  fixedEndIdx: 11,              // Índice de fin en GANTT_DATES
  skipIndices: [51,52],         // Índices a saltar (gaps dentro del rango)
  notesIdx: [25,26],            // Índices que tienen nota asociada
  milestone: true,              // Hito (barra amarilla + 🚩)
  inProgress: true              // Tarea en curso (progreso parcial por días transcurridos)
}
```

### Campos Clave

| Campo | Descripción |
|-------|-------------|
| `fixedIdx` / `fixedEndIdx` | Rango en GANTT_DATES. Se copian a `startIdx`/`endIdx` por `assignDates()` |
| `skipIndices` | Días no laborables dentro del rango. La barra se divide en segmentos continuos |
| `notesIdx` | Días con ⚠. Si el índice coincide con un `skipIndex`, se renderiza en celda vacía; si no, sobre la barra |
| `milestone` | Forza color amarillo (`#f59e0b`) y muestra 🚩 en la barra |
| `inProgress` | Fuerza cálculo de % parcial aunque la fecha fin ya pasó |

## Colores

### Branding superior
- El topbar usa logos reales en lugar de texto: `assets/logos/logo-2nv-header.png` y `assets/logos/logo-alpina-header.png`.
- Se usan las versiones claras/oscuro de los logos porque contrastan mejor sobre el fondo `#1e3a5f`.

### Fichas de bot (Dashboard)
| Bot | Color |
|-----|-------|
| NOVA | `#0033a0` (Alpina blue) |
| FELI | `#4f46e5` (Indigo) |
| ROBOTINA | `#0d9488` (Teal) |

### Colores de íconos en PROYECTOS ALPINA
| Proyecto | Color |
|----------|-------|
| NOVA | `#0033a0` |
| FELI | `#6366f1` |
| ROBOTINA | `#0891b2` |
| OPTIMUS | `#7c3aed` (púrpura) |
| LA MONITA | `#dc2626` (rojo) |
| La Monita Fase 2 | `#dc2626` (rojo) |
| HORAS EXTRA | `#b45309` (ámbar) |
| Migración Google - BOT NOVA | `#4285F4` (azul Google) |
| BOT FELI - FASE 2 | `#6366f1` (índigo) |
| Migración Google - BOT FELI | `#4285F4` (azul Google) |
| BOT ROBOTINA - FASE 2 | `#0891b2` (teal) |
| Migración Google - BOT ROBOTINA | `#4285F4` (azul Google) |
| Completado (barra) | `#10b981` (verde) |

### Barras Gantt
| Estado | Color |
|--------|-------|
| Finalizada (`dates[end] < today`) | `#10b981` (green) |
| En curso (`dates[start] <= today`) | `#2563eb` (blue) |
| Pendiente (`dates[start] > today`) | `#94a3b8` (gray) |
| Hito (`milestone: true`) | `#f59e0b` (yellow) |

### Columnas Especiales
| Tipo | Fondo |
|------|-------|
| Gris (días en `GRAY_DAYS`) | `rgba(148,163,184,0.25)` (gris, tiene prioridad sobre "Hoy") |
| Hoy (`isSameDay(dates[d], new Date())`) | `rgba(239,68,68,0.25)` (rojo) |
| Fin de semana | `#f1f5f9` |
| Normal | `#fff` |

## Progreso

### Cálculo por Tarea
- **Completada** (fecha fin pasó, no `inProgress`): 100%
- **Pendiente** (fecha inicio > today): 0%
- **En progreso**: % = `(días hábiles transcurridos / días hábiles efectivos) * 100`
  - Se cuentan desde `startIdx` hasta `min(todayIdx, endIdx)` excluyendo `skipIndices`
  - Si `todayIdx === endIdx && endIdx > startIdx` (tarea multi-día que finaliza hoy), se descuenta 1 día para no dar 100% prematuro
  - Si `todayIdx >= endIdx` (tarea que finaliza hoy o vencida), se limita al 99%
  - Si `todayIdx === endIdx && startIdx === endIdx` (tarea 1-día que inicia hoy): no descuenta, se muestra 99%

### Cálculo por Fase
- Promedio simple de los % de todas las tareas en esa fase (truncado con `Math.floor` para evitar 100% prematuro)

### Cálculo Total
- Promedio simple de los % de todas las fases (truncado con `Math.floor` para no mostrar 100% anticipadamente)

### Horas (por Bot, en tarjeta de % Avance)
- **Ejecutadas**: horas completas de tareas finalizadas (`GANTT_DATES[end] <= today && !inProgress`)
- **En Curso**: horas prorrateadas de tareas en progreso (`hours * (completed / effectiveDays)`, redondeado con `Math.round` en tarjetas % Avance; valores exactos en `calcBotHours` y `calcBotHoursMonth` para reporte y chart)
  - A diferencia del progreso de fase, NO descuenta el día cuando `todayIdx === endIdx`
  - Una tarea que inicia hoy cuenta sus horas completas como "En Curso"
  - Si la tarea tiene `inProgress:true`, siempre va a "En curso" aunque `donePct === 1` (no se marca como completada hasta que se quite la bandera)
- **Total**: suma de Ejecutadas + En Curso

### Tareas en Curso (debajo de cada tarjeta)
- Cada tarjeta muestra una sección `🔄 En Curso` con el nombre de las tareas actualmente en progreso (filtro: `start <= today <= end` o `inProgress:true`)

## Gantt Rendering

### buildGantt(rows, dates, title, grayDays, notes)
Función principal que renderiza el Gantt como tabla HTML.

**Parámetros:**
- `rows` — Array de tareas
- `dates` — GANTT_DATES
- `title` — Título (NOVA/FELI/ROBOTINA)
- `grayDays` — Array de índices para fondo gris
- `notes` — Mapa de notas `{indice: "texto"}`

**Lógica de barras:**
1. Sin `skipIndices` → `colspan` continuo
2. Con skipIndices → segmentos múltiples con `colspan`
3. Si `today` cae dentro de la barra → se divide en 3 partes (antes/hoy/después)

### Fila de Fase
Se renderiza cuando `r.phase` cambia. Ocupa todas las columnas de fecha.
Sin notas ni íconos (solo fondo de color).

### Tooltips
Cada barra tiene un tooltip con: `nombre | fecha_inicio → fecha_fin`

### ⚠ Notas
Aparecen en:
- Celdas antes de la barra (índices < startIdx con notesIdx)
- Celdas de gap (skipIndices con notesIdx)
- Barras (active days con notesIdx)

## Funciones Auxiliares

```js
isSameDay(a, b)           // Compara dos fechas (año, mes, día)
assignDates(rows)         // Copia fixedIdx/fixedEndIdx a startIdx/endIdx
calcPhaseProgress()       // Calcula % por fase y total
renderAll()               // Renderiza las 3 tarjetas + los 3 Gantts
renderNovaCard()          // Renderiza tarjeta NOVA (fases + horas ejecutadas/en curso/total)
renderFeliCard()          // Renderiza tarjeta FELI
renderRobotinaCard()      // Renderiza tarjeta ROBOTINA
renderProyectos()         // Renderiza pestaña PROYECTOS ALPINA (tarjetas + gráfico de dona)
renderProyectoCard(p, key, gridStyle?)  // Renderiza una tarjeta de proyecto (staticData o Gantt), acepta estilo grid opcional
openProyectoAvance(key)   // Navega desde Proyectos Alpina a % Avance y enfoca el Gantt de NOVA, FELI o Migración Google - BOT NOVA
renderProyectosChart()    // Renderiza el gráfico de dona con horas por proyecto; para bots activos usa botHours(key, 'all'), la misma fuente del bloque Desarrollo del Reporte de horas
showProyectoDetalle(key)  // Abre modal con el alcance del proyecto (staticData.desc con <br>)
renderReporte()           // Renderiza 4 bloques + gráficos (dona, barras y horas contratadas/restantes) con filtro por mes en REPORTE DE HORAS ALPINA
calcBotHours(rows)        // Calcula horas completadas y en curso para un array de tareas
calcBotHoursMonth(rows, filter) // Calcula horas en un mes específico (prorrateo por días hábiles)
lockedBotHours(key, filter) // Retorna horas fijas de un bot si existen; soporta `_total` para el acumulado 'all'
botHours(key, filter)     // Wrapper: usa lockedBotHours si existe, sino calcBotHoursMonth; para 'all' suma mes a mes
getMonthOptions()         // Retorna meses desde Nov 2025 hasta el mes actual (excluye meses futuros)
getReporteMonthFilter()   // Retorna filtro activo ('all' o 'YYYY-M') desde localStorage
REPORTE_HORAS_CONTRATADAS // Total de horas contratadas usado en el gráfico final del reporte
STATIC_MONTHLY            // Objeto con horas fijas por mes (finalizados, soporte, actualización PDD, actividades + locked_*)
actualizKeys              // Keys de proyectos en Actualización PDD
actividadKeys             // Keys de actividades adicionales
openTab(id)               // Cambia a una pestaña por ID (activa botón + contenido)
openGantt(id)             // Cambia a un Gantt por ID (sin botón visible, solo contenido)
cellClass(d, isToday, grayDays)  // CSS class para celda
cellBg(d, isToday, isWeekend, grayDays)  // Color de fondo para celda
```

### Tarjetas (% Avance)
Cada tarjeta renderiza:
1. **Header**: icono + nombre del bot (clickeable, navega al Gantt) + responsable (en línea propia abajo) + % total a la derecha
2. **Milestone**: 🚩 Salida a Producción centrado en línea separada (si aplica)
3. **Fases** con barra de progreso (porcentaje individual)
4. **Footer línea 1**: Ejecutadas N h | En Curso N h | Total N h
5. **Footer línea 2**: Fases N | % Total de Avance N%
6. **Sección 🔄 En Curso**: lista de tareas en progreso (nombre + badge)

## Persistencia

### Navegación a Gantts

Los nombres de los bots en la pestaña **% AVANCE** (NOVA, FELI, ROBOTINA) tienen la clase `clickable` y al hacer clic ejecutan `openGantt(id)` que cambia al tab-content del Gantt correspondiente. Cada Gantt tiene un botón **← Volver a % Avance** que ejecuta `openTab('tab-avance')`.

Las pestañas Gantt no aparecen en la barra de pestañas; solo se acceden desde los nombres en % Avance.

### Pestaña activa
Se guarda en `localStorage('activeTab')` al hacer click en una pestaña.
Se restaura al cargar la página.

### Día actual
Usa `new Date()` en cada carga. No hay fechas fijas.

## Admin Chat

Panel protegido con contraseña para modificar tareas desde el navegador.

### Acceso
- El botón **⚙** solo aparece en `localhost:3000` (se crea dinámicamente desde JS)
- En GitHub Pages público no existe en el HTML
- Contraseña por defecto: `admin123`
- Se puede cambiar con el comando `/pwd NUEVA`

### Comandos

| Comando | Formato | Ejemplo |
|---------|---------|---------|
| Estado | `/estado "bot" "tarea" estado` | `/estado "robotina" "Pruebas unitarias" completado` |
| Extender | `/extender "bot" "tarea" +N` | `/extender "nova" "Pruebas UAT" +2` |
| Mover | `/mover "bot" "tarea" a "DD-MMM"` | `/mover "robotina" "UAT" a "28-may"` |
| Agregar | `/agregar "bot" "fase" "tarea" horas dias` | `/agregar "nova" "Cierre" "Nueva tarea" 8 1` |
| Listar | `/listar [bot]` | `/listar robotina` |
| Guardar | `/save` | Guarda cambios en el navegador |
| Restaurar | `/load` | Restaura desde el navegador |
| Ayuda | `/ayuda` | Muestra todos los comandos |

### Estados válidos
- `completado` — ✅ barra verde, progreso 100%
- `en_curso` — 🔄 barra azul, progreso parcial por días transcurridos
- `pendiente` — ⏳ barra gris, progreso 0%

### Persistencia
- **Sin servidor** (file://): cambios en `localStorage` con `/save` y `/load`
- **Con servidor** (localhost:3000): cambios se guardan **automáticamente** al ejecutar cualquier comando (`/estado`, `/extender`, `/mover`, `/agregar`). No necesita `/save` manual.

## Base de Datos (SQLite)

### Schema (`db.js`)

| Tabla | Columnas | Propósito |
|-------|----------|-----------|
| `gantt_rows` | `id, bot, sort_idx, phase, task, resp, hours, days, fixedIdx, fixedEndIdx, skipIndices, notesIdx, milestone, inProgress` | Tareas de los 3 Gantts (NOVA, FELI, ROBOTINA) |
| `static_monthly` | `id, skey, month, hours` | Horas fijas mensuales (finalizados, soporte, actualización, actividades, locked_*) |
| `proyectos` | `pkey, name, icon, responsable, color, status, progress, hours, descr` | Proyectos estáticos (sin Gantt) |
| `gantt_notes` | `nidx, ntext` | Notas asociadas a días específicos del Gantt |
| `config` | `ckey, cvalue` | Configuración general (seed flag, etc.) |

### Seed Automático

En el primer inicio, `db.seedFromHtml()` extrae los datos de `index.html`:
1. Lee el contenido del `<script>` del HTML
2. Localiza las variables `GANTT_ROWS`, `GANTT_ROWS_FELI`, `GANTT_ROWS_ROBOTINA`, `STATIC_MONTHLY`, `PROYECTOS`, `GANTT_NOTES`
3. Convierte la notación JS a JSON (maneja quotes simples, keys sin comillas, `new Date()`, trailing commas)
4. Inserta todos los registros en SQLite
5. Marca `config.seeded = '1'` para no repetir el seed en reinicios

Si se borra `database.db`, al reiniciar el servidor se regenera automáticamente desde `index.html`.

## Servidor Local (Node.js)

Para que los cambios del admin chat persistan en disco y se reflejen en GitHub:

### Inicio
```powershell
# Doble click en start.ps1, o:
C:\nodejs\node-v22.9.0-win-x64\node.exe server.js
```
Luego abrir: `http://localhost:3000`

### Base de Datos (SQLite)
El servidor ahora usa SQLite (`better-sqlite3`) como backend de datos:
- **`db.js`**: capa de base de datos con esquema para `gantt_rows`, `static_monthly`, `proyectos`, `gantt_notes`, `config`
- **`database.db`**: archivo SQLite (se genera automáticamente en el primer inicio)
- Al iniciar, si la base está vacía, se siembra automáticamente desde los datos de `index.html`
- Las modificaciones se guardan en SQLite (no más `state.json`)

### API Endpoints
| Ruta | Método | Descripción |
|------|--------|-------------|
| `/api/data` | GET | Devuelve todos los datos (ganttRows, staticMonthly, proyectos, ganttNotes) |
| `/api/data/gantt/:bot` | GET | Devuelve las tareas de un bot específico (nova/feli/robotina) |
| `/api/sync` | POST | Guarda cambios (ganttRows + staticMonthly) en la base de datos |
| `/api/sync/gantt` | POST | Guarda solo cambios de tareas Gantt |
| `/api/sync/static` | POST | Guarda solo datos mensuales estáticos |
| `/api/state` | GET | Legacy, equivalente a `/api/data` |

Cuando se abre `localhost:3000`, `IS_SERVER=true` activa:
  - `loadServerState()`: carga todos los datos desde `/api/data` al iniciar
  - `saveState()`: además de localStorage, hace POST a `/api/sync` con todos los datos

### Flujo de trabajo local
1. El usuario informa los cambios diarios por el chat de Codex.
2. Codex actualiza los archivos locales necesarios (`index.html`, `db.js`, `server.js` o documentación, según aplique).
3. Codex verifica el estado local y, cuando sea necesario, prueba el dashboard en `localhost:3000`.
4. El usuario revisa o confirma el resultado.
5. Codex hace commit/push a `main` únicamente cuando el usuario lo pida explícitamente.

> No se usará automatización por Excel. Las reglas, fechas, estados y horas se actualizarán manualmente en el proyecto local a partir de las instrucciones dadas en este chat.

> **Nota**: `database.db` se genera automáticamente y está en `.gitignore`.
> Si se corrompe, simplemente borrarlo y reiniciar el servidor para que se regenere desde `index.html`.

### Archivos
| Archivo | Descripción |
|---------|-------------|
| `server.js` | Servidor Node.js (puerto 3000), maneja rutas API |
| `db.js` | Capa de base de datos SQLite (CRUD + seed automático) |
| `database.db` | Base de datos SQLite (se crea automáticamente, ignorada por git) |
| `start.ps1` | Atajo para iniciar el servidor |
| `.gitignore` | Ignora `database.db`, archivos WAL/SHM de SQLite, `state.json`, `node_modules/` y `sync-log.txt` |

## Publicación en GitHub

- **Flujo actual**: publicación manual bajo solicitud del usuario.
- **Acción esperada**: revisar cambios, hacer commit y hacer push a `main` cuando el usuario lo indique.
- **GitHub Pages**: la versión pública se actualiza después del push exitoso a `main`.
- **Log local**: `sync-log.txt` no es necesario para la rama `main` y debe permanecer ignorado.
- **Script histórico**: `sync-github.ps1` queda como referencia, pero no debe ejecutarse automáticamente salvo que el usuario lo solicite.

### Configuración histórica del script automático
```powershell
schtasks /Create /SC DAILY /TN "SyncGitHubPages" `
  /TR "'powershell.exe' -NoLogo -ExecutionPolicy Bypass -File 'C:\Users\2NV\Desktop\Prueba de IPM\sync-github.ps1'" `
  /ST 08:00 /RU desktop-c2hubqe\2NV /RP <password> /F
```

## Correo Semanal de Plan de Trabajo

Correo recurrente para informar el plan general de trabajo por desarrollador al inicio de cada semana.

### Configuración

- **Tipo**: borrador para revisar antes de enviar
- **Cliente**: Outlook Web
- **Destinatarios**: `Jesus.c@2nv.co; jm@2nv.co`
- **Horario de preparación**: 9:00 a. m.
- **Día objetivo**: lunes al inicio de semana; si el lunes es festivo, martes
- **Firma**: Outlook debe agregar la firma configurada del usuario
- **Cierre antes de firma**: `Quedo atento a los comentarios,`
- **Fuente del cuerpo**: tareas del Gantt en `index.html`

### Generación del cuerpo

El script `generar-correo-semanal.js` lee las fechas (`GANTT_DATES`) y tareas (`GANTT_ROWS`, `GANTT_ROWS_FELI`, `GANTT_ROWS_ROBOTINA`) desde `index.html`.

Comando:

```powershell
npm run correo-semanal
```

También se puede generar para una fecha específica:

```powershell
node generar-correo-semanal.js 2026-06-08
```

Para generar una vista previa HTML visual tipo dashboard:

```powershell
node generar-correo-semanal.js 2026-06-08 --html
```

Esto crea `correo-semanal-preview.html`, una plantilla HTML sencilla y alineada a la izquierda con:
- Saludo y texto introductorio.
- Tarjetas por desarrollador/bot con colores del dashboard.
- Actividades principales tomadas del Gantt.
- Badges de estado (`Planificado`, `En curso`, `Hito`).
- Bloque final de seguimiento y cierre antes de la firma de Outlook.

La plantilla HTML no debe incluir encabezado grande dentro del cuerpo como `Plan semanal RPA Alpina` ni `Semana del ...`; esa información queda en el asunto del correo.

Reglas para incluir tareas:
- La tarea inicia dentro de la semana.
- La tarea termina dentro de la semana.
- La tarea cruza algún día de la semana.
- La tarea tiene `inProgress:true`.

Agrupación:
- **Johan Sabino**: NOVA
- **Cristian Bonilla**: FELI
- **Javier Gonzalez**: ROBOTINA

### Flujo en Outlook Web

1. Generar asunto y cuerpo con `npm run correo-semanal`.
2. Abrir Outlook Web con la sesión autenticada del usuario.
3. Crear un correo nuevo como borrador.
4. Usar destinatarios `Jesus.c@2nv.co; jm@2nv.co`.
5. Pegar el asunto y cuerpo generados. Para una presentación visual, usar la versión HTML de `correo-semanal-preview.html`.
6. Dejar el correo como borrador para revisión.
7. Outlook Web debe agregar la firma configurada del usuario debajo de `Quedo atento a los comentarios,`.

Al pegar el cuerpo en Outlook Web, ubicar el cursor al inicio del cuerpo del mensaje antes de la firma. El contenido debe quedar antes de la firma, alineado a la izquierda.

### Estructura del correo

```text
Asunto: Plan semanal RPA Alpina | Semana del [lunes] al [viernes]

Buen día equipo,

Comparto el plan general de trabajo para la semana del [lunes] al [viernes].

Objetivo general de la semana:
[Resumen corto de la prioridad principal]

Plan por desarrollador:

Johan Sabino
Proyecto/Bot: NOVA
Actividades:
- [Tareas NOVA del Gantt que aplican a la semana]

Cristian Bonilla
Proyecto/Bot: FELI
Actividades:
- [Tareas FELI del Gantt que aplican a la semana]

Javier Gonzalez
Proyecto/Bot: ROBOTINA
Actividades:
- [Tareas ROBOTINA del Gantt que aplican a la semana]

Seguimiento: el avance será actualizado en el Dashboard durante la semana. Cualquier bloqueo crítico será informado oportunamente.

Quedo atento a los comentarios,
```

> Nota: el borrador no debe incluir manualmente la firma visual. Outlook agregará la firma configurada al crear o revisar el correo.

## Datos por Bot

### NOVA (GANTT_ROWS) — Responsable: Johan Sabino
- 39 tareas en 12 fases — **✅ Finalizado**
- Fases: Levantamiento, Estructura Base, Gestión Outlook, Gestión documental, SAP VA01, SAP ZSD, SAP VA02, SAP VF01, Grabación+Consolidado, Reporte ejecución, Cierre
- **Horas totales**: 144h ejecutadas (94h mayo + 50h en curso → 144h ejecutadas al finalizar)
- Última tarea: Estabilización (idx 69-75, 29-May-26)

### FELI (GANTT_ROWS_FELI) — Responsable: Cristian Bonilla
- 29 tareas en 5 fases
- Fases: Estructura Base, FELI, Pruebas, Documentación, Producción
- **En Curso**: UAT usuario funcional (96h, 12d: fin 09-Jun, salta 02-03 jun), Documentación técnica (14h), Documentación funcional (20h) → 130h total
- **02-03 Jun (idx 77,78)**: días grises — SAP Calidad caído
- **Cronograma post-UAT**: Re mapeo ID SAP inicia el 10-Jun (idx 82); Salida a Producción queda el 23-Jun (idx 90); Seguimiento postproducción termina el 01-Jul (idx 95), sin contar el festivo 29-Jun

**Nota vigente FELI 2026-06-09**: el cronograma actualizado de FELI tiene 30 tareas. UAT queda en 88h/11d, termina el 05-Jun, sin contar el 09-Jun y sigue con `inProgress:true`. La tarea Ajuste de Correo Gmail y Notificaciones se trabaja del 09-Jun al 12-Jun y esta en curso. Re mapeo ID SAP inicia el 16-Jun (idx 85), Salida a Produccion queda el 26-Jun (idx 93) y Seguimiento postproduccion termina el 06-Jul (idx 98).

**Nota vigente FELI 2026-06-18**: UAT con usuario funcional suma el dia 18-Jun-2026 (idx 87), queda en **112h / 14d** y sigue `inProgress:true`. El cronograma posterior se corre un dia habil: Re mapeo ID SAP queda del 19-Jun al 25-Jun (idx 88-92), Ajustes finales del 26-Jun al 30-Jun (idx 93-94), aprobacion/entrega el 01-Jul (idx 95), Salida a Produccion el 02-Jul (idx 96) y Seguimiento postproduccion del 03-Jul al 08-Jul (idx 97-100).

**Nota vigente FELI 2026-06-19**: UAT con usuario funcional suma el dia 19-Jun-2026 (idx 88), queda en **120h / 15d** y sigue `inProgress:true`. El cronograma posterior se corre un dia habil: Re mapeo ID SAP queda del 22-Jun al 26-Jun (idx 89-93), Ajustes finales del 30-Jun al 01-Jul (idx 94-95), aprobacion/entrega el 02-Jul (idx 96), Salida a Produccion el 03-Jul (idx 97) y Seguimiento postproduccion del 06-Jul al 09-Jul (idx 98-101).

**Nota vigente FELI 2026-06-22**: UAT con usuario funcional suma el dia 22-Jun-2026 (idx 89), queda en **128h / 16d** y sigue `inProgress:true`. El cronograma posterior se corre un dia habil: Re mapeo ID SAP queda del 23-Jun al 30-Jun (idx 90-94), Ajustes finales del 01-Jul al 02-Jul (idx 95-96), aprobacion/entrega el 03-Jul (idx 97), Salida a Produccion el 06-Jul (idx 98) y Seguimiento postproduccion del 07-Jul al 10-Jul (idx 99-102).

**Nota vigente FELI 2026-06-26**: el dia 26-Jun-2026 (idx 93) queda gris porque no se pudo iniciar Re mapeo ID SAP. El cronograma se corre desde ese dia: Re mapeo ID SAP queda del 30-Jun al 06-Jul (idx 94-98), Ajustes finales mantiene el primer dia el 24-Jun y mueve su segundo dia al 07-Jul (idx 91-99, saltando 92-98), aprobacion/entrega el 08-Jul (idx 100), Salida a Produccion el 09-Jul (idx 101) y Seguimiento postproduccion del 10-Jul al 17-Jul (idx 102-106).

**Nota vigente FELI 2026-07-07**: se agrega un dia adicional a **Re mapeo ID SAP** el 07-Jul-2026 (idx 99), queda en **48h / 6d** y `inProgress:true`. El cronograma posterior se corre un dia: Ajustes finales mueve su segundo dia al 08-Jul (idx 100), aprobacion/entrega el 09-Jul (idx 101), Salida a Produccion el 10-Jul (idx 102) y Seguimiento postproduccion del 14-Jul al 21-Jul (idx 103-107).

**Nota vigente FELI 2026-07-08**: se quita el 07-Jul-2026 (idx 99) como duracion efectiva de **Re mapeo ID SAP**. La tarea queda en **40h / 5d**, mantiene `inProgress:true`, el dia idx 99 queda gris y con alerta: "No se logra avanzar en el remapeo ya que no se a autorizado la transacción MBC1 y la NWBC. Adicional Alpina está realizando migración de SAP Rise y no se puede usar SAP hasta el 14 de Julio".

**Nota vigente FELI 2026-07-08 / 08-Jul**: se actualiza la alerta del 08-Jul-2026 (idx 100) en **Re mapeo ID SAP**: "No se logra avanzar en el remapeo ya que no se a autorizado la transacción MBC1 y la NWBC. Adicional Alpina está realizando migración de SAP Rise y no se puede usar SAP hasta el 14 de Julio". La columna queda gris y el cronograma se corre un dia desde el 08-Jul: Ajustes finales mueve su segundo dia al 09-Jul (idx 101), aprobacion/entrega al 10-Jul (idx 102), Salida a Produccion el 14-Jul (idx 103) y Seguimiento postproduccion del 15-Jul al 22-Jul (idx 104-108).

**Nota vigente FELI 2026-07-09**: se agrega la misma alerta para el 09-Jul-2026 (idx 101) y 10-Jul-2026 (idx 102) en **Re mapeo ID SAP**; ambas columnas quedan grises. El cronograma se corre dos dias desde el 10-Jul: Ajustes finales mueve su segundo dia al 14-Jul (idx 103), aprobacion/entrega al 15-Jul (idx 104), Salida a Produccion el 16-Jul (idx 105) y Seguimiento postproduccion del 17-Jul al 24-Jul (idx 106-110).

**Nota vigente FELI 2026-07-09 / Re mapeo 14-16 Jul**: se agregan 3 dias mas a **Re mapeo ID SAP** el 14-Jul, 15-Jul y 16-Jul (idx 103-105). La tarea queda en **64h / 8d** y mantiene `inProgress:true`. El cronograma posterior se corre 3 dias desde el 16-Jul: Ajustes finales mueve su segundo dia al 17-Jul (idx 106), aprobacion/entrega al 21-Jul (idx 107), Salida a Produccion el 22-Jul (idx 108) y Seguimiento postproduccion del 23-Jul al 29-Jul (idx 109-113).

**Nota vigente FELI 2026-07-15 / 14-Jul gris**: el 14-Jul-2026 (idx 103) queda gris en todo el Gantt de Feli. En **Re mapeo ID SAP** se agrega la alerta "No se logra avanzar debido a que SAP todabía no estaba listo despues de la migración de SAP RICE". La tarea conserva **64h / 8d**, mueve su cierre al 17-Jul (idx 106) y el cronograma posterior se corre un dia: Ajustes finales mueve su segundo dia al 21-Jul (idx 107), aprobacion/entrega al 22-Jul (idx 108), Salida a Produccion el 23-Jul (idx 109) y Seguimiento postproduccion del 24-Jul al 30-Jul (idx 110-114).

**Nota vigente FELI 2026-07-17 / 17-Jul gris**: el 17-Jul-2026 (idx 106) queda gris en todo el Gantt de Feli. En **Re mapeo ID SAP** se agrega la alerta "No se logra avanzar debido a que todavía no se cuenta con el acceso completo a la NWBC". La tarea conserva **64h / 8d**, se cierra el 21-Jul (idx 107) y el cronograma posterior se corre un dia: Ajustes finales al 22-Jul (idx 108), aprobacion/entrega al 23-Jul (idx 109), Salida a Produccion al 24-Jul (idx 110) y Seguimiento postproduccion del 27-Jul al 31-Jul (idx 111-115).

**Nota vigente FELI 2026-07-21 / 21-Jul gris**: el 21-Jul-2026 (idx 107) queda gris en todo el Gantt de Feli. En **Re mapeo ID SAP** se agrega la alerta "No se logra avanzar debido a que todavía no se cuenta con el acceso completo a la NWBC". La tarea conserva **64h / 8d**, se cierra el 22-Jul (idx 108) y el cronograma posterior se corre un dia: Ajustes finales al 23-Jul (idx 109), aprobacion/entrega al 24-Jul (idx 110), Salida a Produccion al 27-Jul (idx 111) y Seguimiento postproduccion del 28-Jul al 03-Aug (idx 112-116).

### ROBOTINA (GANTT_ROWS_ROBOTINA) — Responsable: Javier Gonzalez
- **Nota vigente 2026-07-21**: la tarea **Logica de asociación de WO** queda finalizada (`inProgress:false`) sin modificar sus 40h, 5 dias ni fechas planificadas.
- **Nota vigente 2026-07-29**: **Pruebas unitarias** queda en curso con **120h / 15 días**, incluyendo el 29-Jul. **Pruebas UAT** permanece en curso y pasa al 30-Jul; las tareas posteriores se corren un día, con salida a producción el 3-Aug y soporte hasta el 10-Aug.
- 40 tareas en 3 fases
- Fases: Estructura Base | Core/Framework (22 tareas), Gestión Usuarios | Active Directory (9 tareas), Cierre (9 tareas)
- Vista Gantt: se recorta visualmente desde la primera tarea asignada, **23-Feb-2026** (idx 11). Los datos base conservan sus índices globales para no afectar cálculos, tarjetas ni reportes.
- Milestone: Salida a Producción 🚩 (índice 99 = 7-Jul-26)
- Hitos de notas: índices 25, 26, 31, 50, 60, 61, 64, 71, 76, 78 y notas por tarea en idx 80
- **En Curso**: Pruebas UAT (32h, 4d: 26-29 may) finalizada y Elaboración documentación SDD (18h). Creación ticket BOT (40h, 5d: 17-18 mar + 03, 05 y 23-26 jun) queda ejecutada.
- **01-Jun (idx 76)**: día gris — sin avance (pendiente definición APIS)
- **03-Jun (idx 78)**: Re mapeo IDS salta — Creación ticket BOT finalizada en este día
- **05-Jun (idx 80) + 10-12 Jun (idx 82-84) + 16-Jun (idx 85)**: Validación y creación flujo principal API queda en **34.7h / 4.5d**, con duración en 05-Jun, 10, 11, 12 y 16-Jun. El 09-Jun (idx 81) se salta para esta tarea.
- **Cronograma posterior Robotina 2026-06-16**: Re mapeo ID SAP conserva `inProgress:true`, trabaja los días 2, 4, 9, 17 y 18 de junio, y cierra el 18-Jun (idx 87) con 40h/5d. Ajuste Migración Google se programa del 23-Jun al 26-Jun (idx 90-93) con nota en el 23-Jun; Aprobación y entrega quedan el 30-Jun (idx 94), paso a producción del 1-Jul al 6-Jul (idx 95-98), salida a producción el 7-Jul (idx 99) y soporte postproducción del 8-Jul al 14-Jul (idx 100-104), sin contar el festivo 29-Jun.
- **En Curso**: Pruebas UAT permanece con `inProgress:true`. Validación y creación flujo principal API, Re mapeo ID SAP, Creación ticket BOT y Creación de usuario en SUSI quedan ejecutadas.
- **Nota vigente ROBOTINA 2026-06-19**: la tarea **Re mapeo ID SAP a producción** queda ejecutada (`inProgress:false`) y la base SQLite local queda sincronizada.
- **Nota vigente ROBOTINA 2026-06-22**: la tarea **Creación ticket BOT** queda ejecutada (`inProgress:false`) y la base SQLite local queda sincronizada.
- **Nota vigente ROBOTINA 2026-06-30**: la tarea **Ajuste Migración Google** queda finalizada (`inProgress:false`) y **Pruebas unitarias** queda en curso (`inProgress:true`). La base SQLite local queda sincronizada.
- **Nota vigente ROBOTINA 2026-07-03**: el 30-Jun-2026 (idx 94) queda gris en todo el Gantt de Robotina. En **Pruebas unitarias** se agrega la alerta "No se cuenta con casos para realizar pruebas unitarias, se entregaron casos a las 4:00 pm". El cronograma posterior se corre un dia: Pruebas unitarias cierra el 01-Jul (idx 95), Pruebas UAT el 02-Jul (idx 96), aprobacion/entrega el 06-Jul (idx 98), salida a produccion el 07-Jul (idx 99) y soporte postproduccion del 08-Jul al 15-Jul (idx 100-104).
- **Nota vigente ROBOTINA 2026-07-03 / 01-Jul**: en **Pruebas unitarias** se agrega alerta en la duración del 01-Jul-2026 (idx 95): "Se requiere un día adicional para probar que todo esté funcionando correctamente despues de hacer los cambios y ajustes solicitados".
- **Nota vigente ROBOTINA 2026-07-03 / 02-Jul**: el 02-Jul-2026 (idx 96) queda gris en todo el Gantt de Robotina. En **Elaboración documentación SDD + manual usuario** se agrega la alerta "No se logra avanzar en las pruebas unitarias y UAT debido a que hay cambio de alcance (En la creación de usuarios se debe crear y asociar WO a la WO principal)". El cronograma posterior se corre un dia: documentación cierra el 06-Jul (idx 98), Pruebas UAT el 03-Jul (idx 97), aprobación/entrega el 07-Jul (idx 99), salida a producción el 08-Jul (idx 100) y soporte postproducción del 09-Jul al 16-Jul (idx 101-105).
- **Nota vigente ROBOTINA 2026-07-03 / 03-Jul**: en **Elaboración documentación SDD + manual usuario** se agrega duración el 03-Jul-2026 (idx 97), queda en curso y pasa a **32h / 4d**. El cronograma posterior se corre un dia: documentación cierra el 07-Jul (idx 99), Pruebas UAT el 06-Jul (idx 98), aprobación/entrega el 08-Jul (idx 100), salida a producción el 09-Jul (idx 101) y soporte postproducción del 10-Jul al 17-Jul (idx 102-106).
- **Nota vigente ROBOTINA 2026-07-03 / 06-Jul**: el 06-Jul-2026 (idx 98) queda gris en todo el Gantt de Robotina. En **Elaboración documentación SDD + manual usuario** se agrega la alerta "Dos días destinados a que el proveedor de Helix desarrolle la logica de asociación de WO". El cronograma posterior se corre un dia: documentación cierra el 08-Jul (idx 100), Pruebas UAT el 07-Jul (idx 99), aprobación/entrega el 09-Jul (idx 101), salida a producción el 10-Jul (idx 102) y soporte postproducción del 14-Jul al 20-Jul (idx 103-107). Se agrega 20-Jul-2026 al calendario del Gantt.
- **Nota vigente ROBOTINA 2026-07-03 / Logica de asociación de WO**: se agrega la tarea **Logica de asociación de WO** debajo de **Validación y creación flujo principal API**, con **40h / 5d** del 07-Jul al 14-Jul (idx 99-103). El cronograma posterior se corre 5 días: documentación cierra el 16-Jul (idx 105), Pruebas UAT el 15-Jul (idx 104), aprobación/entrega el 17-Jul (idx 106), salida a producción el 20-Jul (idx 107) y soporte postproducción del 21-Jul al 27-Jul (idx 108-112). Se agregan 21-Jul, 22-Jul, 23-Jul, 24-Jul y 27-Jul al calendario del Gantt.
- **Nota vigente ROBOTINA 2026-07-03 / alerta Logica de asociación de WO**: en **Logica de asociación de WO** se agrega alerta en la duración del 07-Jul-2026 (idx 99): "Se requieren 5 días adicionales para incluir la logica de asociación de WO en la API".
- **Nota vigente ROBOTINA 2026-07-03 / Pruebas unitarias 16-Jul**: en **Pruebas unitarias** se agrega duración el 16-Jul-2026 (idx 105), queda en **72h / 9d** y mantiene `inProgress:true`. La alerta ubicada en esa duración es "Se requiere un día adicional para probar que todo esté funcionando correctamente despues de hacer los cambios y ajustes solicitados".
- **Nota vigente ROBOTINA 2026-07-03 / ajuste pruebas 15-16 Jul**: se mueve la duración adicional de **Pruebas unitarias** al 15-Jul-2026 (idx 104) y **Pruebas UAT** al 16-Jul-2026 (idx 105). En **Pruebas UAT** se agrega la alerta "Dia adicional para probar nuevamente con la parte funcional todos los flujos correspondientes a Robotina, la duración de esta actividad se puede extender dependiendo de los ajustes que pueden surgir".
- **Nota vigente ROBOTINA 2026-07-03 / documentación 16-Jul**: se elimina la duración del 16-Jul-2026 (idx 105) de **Elaboración documentación SDD + manual usuario**. La tarea queda en **24h / 3d**, con `fixedEndIdx:104` y conserva las alertas de idx 96 e idx 98.
- **Nota vigente ROBOTINA 2026-07-03 / festivo 20-Jul**: se elimina el 20-Jul-2026 del calendario del Gantt por festivo y se agrega 28-Jul-2026 al final. Las tareas desde ese punto se corren un día hábil: salida a producción queda el 21-Jul (idx 107) y soporte postproducción del 22-Jul al 28-Jul (idx 108-112).
- **Nota vigente ROBOTINA 2026-07-07**: el 07-Jul-2026 (idx 99) queda gris en todo el Gantt de Robotina. En **Logica de asociación de WO** se agrega la alerta "Se destina este día para realizar sesión con el equipo operativo y de API para levantamiento de los casos de WO". El cronograma posterior se corre un día: Logica de asociación de WO queda del 08-Jul al 15-Jul (idx 100-104), Pruebas unitarias mueve su día adicional al 16-Jul (idx 105), Pruebas UAT al 17-Jul (idx 106), aprobación/entrega al 21-Jul (idx 107), salida a producción al 22-Jul (idx 108) y soporte postproducción del 23-Jul al 29-Jul (idx 109-113). Se agrega 29-Jul-2026 al calendario del Gantt.
- **Nota vigente ROBOTINA 2026-07-08**: el 08-Jul-2026 (idx 100) y 09-Jul-2026 (idx 101) quedan grises en todo el Gantt de Robotina. En **Logica de asociación de WO** se agrega la alerta "Tiempo desarrollo y entrega de la API" sobre ambas duraciones.
- **Nota vigente ROBOTINA 2026-07-08 / corrimiento 08-09 Jul**: el cronograma se corre dos días desde el 09-Jul-2026. **Logica de asociación de WO** conserva las alertas en idx 100-101 y mueve su duración real a 10-Jul, 14-Jul, 15-Jul, 16-Jul y 17-Jul (idx 102-106). Pruebas unitarias pasa al 21-Jul (idx 107), Pruebas UAT al 22-Jul (idx 108), aprobación/entrega al 23-Jul (idx 109), salida a producción al 24-Jul (idx 110) y soporte postproducción del 27-Jul al 31-Jul (idx 111-115). Se agregan 30-Jul-2026 y 31-Jul-2026 al calendario del Gantt.

## Reporte de Horas — Datos por Mes

Los datos alimentan tres gráficos al final del Reporte:
- **Dona**: distribución de horas totales por bloque (Desarrollo, Soporte, Actualización PDD, Actividades adicionales)
- **Barras**: total de horas por mes (estático, siempre muestra todos los meses sin importar el filtro)
- **Horas contratadas vs horas restantes**: compara `REPORTE_HORAS_CONTRATADAS = 4320` contra las horas totales acumuladas (`horas restantes = horas contratadas - horas totales`) mediante dona y barra apilada.

La gráfica **Horas de Desarrollo por Proyecto** de la pestaña **PROYECTOS ALPINA** reutiliza `botHours(key, 'all')` para los bots activos, por lo que muestra los mismos valores acumulados que el bloque **Desarrollo** del Reporte de horas. Ejemplo vigente: **NOVA = 550h**.

### Desarrollo — Activos
Los 3 bots activos calculan horas:
- **NOVA** y **ROBOTINA**: dinámicamente según `calcBotHoursMonth()` para meses sin bloqueo; pueden tener `locked_nova`/`locked_robotina` en `STATIC_MONTHLY` con valores fijos por mes y `_total` para el total acumulado
- **FELI**: usa `locked_feli` en `STATIC_MONTHLY` para todos los meses ≤ May 2026 (valores fijos)

Horas fijas de bots por mes:
| Bot | Feb 2026 | Mar 2026 | Abr 2026 | May 2026 | Jun 2026 | Total (Todos) |
|-----|----------|----------|----------|----------|----------|--------------|
| FELI | 99 | 137 | 128 | 152 | dinámico | dinámico |
| NOVA | — | — | 126 | dinámico | dinámico | 398 |
| ROBOTINA | — | 130 | 134 | 148 | 145.6 | 300 |

- Mayo usa cálculo dinámico desde Gantt para NOVA. FELI en mayo queda bloqueado en 152h mediante `locked_feli['2026-5']`. ROBOTINA en mayo queda bloqueado en 148h mediante `locked_robotina['2026-5']`; junio queda bloqueado en 145.6h mediante `locked_robotina['2026-6']`.
- Los meses futuros se ocultan del filtro hasta que inicien

### Desarrollo — Finalizados
Horas fijas por mes definidas en `STATIC_MONTHLY`:
| Proyecto | Nov 2025 | Dic 2025 | Ene 2026 | Feb 2026 |
|---|---|---|---|---|
| OPTIMUS | 57.5 | 182.5 | 46 | — |
| LA MONITA | 44.5 | 189.5 | 139 | — |
| HORAS EXTRA | 0 | 130 | 131 | 43 |

### Soporte
| Nov 2025 | Dic 2025 | Ene 2026 | Feb 2026 | Mar 2026 | Abr 2026 | May 2026 | Jun 2026 | Jul 2026 |
|---|---|---|---|---|---|---|---|---|
| 0 | 49 | 29.5 | 42 | 39 | 90 | 73 | 166 | 97 |

### Actualización PDD
| Proyecto | Nov 2025 | Dic 2025 | Ene 2026 | Feb 2026 | Mar 2026 | Abr 2026 | May 2026 | Jun 2026 | Jul 2026 |
|---|---|---|---|---|---|---|---|---|---|
| FELI | 0 | 0 | 0 | 1 | 0 | 0 | 1 | 0 | 0 |
| ROBOTINA | 0 | 0 | 0 | 8 | 0 | 1.5 | 0 | 0 | 0.5 |
| OPTIMUS | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| LA MONITA | 2 | 1 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| HORAS EXTRA | 6 | 0 | 8 | 0 | 0 | 0 | 0 | 0 | 0 |

### Actividades adicionales
| Actividad | Nov | Dic | Ene | Feb | Mar | Abr | May | Jun | Jul |
|---|---|---|---|---|---|---|---|---|---|
| Sesión Dudas Feli | 0 | 0 | 1 | 6 | 1 | 2 | 0 | 0 | 1 |
| Sesión Dudas Nova | 0 | 0 | 0 | 3 | 2 | 1 | 0 | 0 | 0 |
| Sesión API Robotina | 0 | 0 | 0 | 0 | 1.5 | 2.8 | 5.3 | 0 | 10.5 |
| API Succes SAP Robotina | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 6 | 0 |
| Ajustes adicionales Nova | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 12 | 0 |
| Estimación Nova y Feli | 0 | 0 | 2 | 12 | 0 | 0 | 0 | 0 | 0 |
| Sesión con Infra. Alpina | 0 | 0 | 0 | 1.5 | 0 | 0 | 0 | 0 | 0 |
| Solución correos Feli | 0 | 0 | 0 | 0 | 0 | 0 | 4.5 | 0 | 0 |
| Sesión F2 La Monita | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0.5 |
| Sesión de entendimiento La Monita F2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0.5 |

## Convenciones de Código
- Sin comentarios en JS
- Sin punto y coma en JS
- Template literals para HTML strings
- Funciones flecha para callbacks
- Variables globales para datos compartidos (GANTT_DATES, etc.)
- La restauración de pestaña activa (`openTab`) se ejecuta al final del script, después de definir todos los datos (GANTT_DATES, etc.) para evitar ReferenceError por TDZ

## Bugfixes
- **Tab restoration TDZ**: La restauración de pestaña `tab-reporte` llamaba `renderReporte()` antes de que `GANTT_DATES` estuviera definido, causando un ReferenceError que detenía todo el script. Se movió al final del script, tras todas las declaraciones de datos/funciones.
- **calcBotHoursMonth inProgress**: Tareas con `inProgress:true` y fecha pasada se marcaban como completadas porque `donePct === 1`. Se corrigió cambiando `donePct === 1` por `donePct === 1 && !r.inProgress`.
- **-1 adjustment eliminado**: Se removieron los `hours.inProgress -= 1` en `renderNovaCard`, `if (k === 'nova') cur = Math.max(0, cur - 1)` en `renderReporte`, y similares en `exportReporte` y `blockTotal` que restaban 1h fantasmas a NOVA.
- **Doc. técnica movida a mayo**: Tarea "Documentación técnica (SDD)" de NOVA pasó de índices 45-46 (abril) a 57-58 (mayo) para que su cálculo dinámico (12h) se asigne a mayo.
- **NOVA Estabilización 56h**: Cambió de 40h a 56h (7 días).
- **calcBotHoursMonth exacto / sin Math.round**: Se eliminó `Math.round` del return en `calcBotHoursMonth`; ahora retorna valores decimales exactos. `renderReporte` muestra con `.toFixed(1)`.
- **PROYECTOS ALPINA exacto**: `calcBotHours` ya no redondea con `Math.round`. Todas las horas en chart y tarjetas estáticas se muestran con `.toFixed(1)`. Eliminado `h -= 1` para NOVA en el chart.
- **startDate/endDate persisten en SQLite**: `jsLiteralToJSON` convierte `new Date(y,m,d)` a ISO string en lugar de `null`, el INSERT almacena los valores reales, y `getProyectos()` los retorna al cliente. El render usa `new Date(val + 'T12:00:00')` para soportar tanto strings del servidor como Date objects locales.
- **ROBOTINA UAT extendida (32h/4d)**: UAT de ROBOTINA pasó de 24h/3d a 32h/4d, fin del 28-May al 29-May (idx 75). Tareas posteriores desplazadas +1. GANTT_DATES extendido a 92 fechas (0-91), agregado 23-Jun-26 y 24-Jun-26.
- **ROBOTINA gray day 76 (01-Jun-26)**: Día sin avance por pendiente definición APIS. Cronograma post-UAT desplazado +1 día. Re mapeo ID SAP inicia 02-Jun (idx 77).
- **getBotStatus fix inProgress**: Tareas con `inProgress:true` ahora evitan que el bot se marque como `finalizado` aunque su fecha ya haya pasado. Se agregó `r.inProgress ||` en la condición `allPast`.
- **Soporte mayo 73h**: Horas de soporte para mayo 2026 actualizadas de 0 a 73.
- **NOVA Estabilización completada**: Se eliminó `inProgress:true` de la tarea (fecha fin 29-May ya cumplida). Ahora se muestra como finalizada (barra verde) y sus horas cuentan como ejecutadas.
- **NOVA finalizado**: Se eliminó `inProgress:true` de "Aprobación de documentación" para que `getBotStatus` retorne `finalizado`. Nova aparece en "✅ Finalizados" de PROYECTOS ALPINA.
- **Progress bar verde en Finalizados**: La barra de progreso de proyectos dinámicos con status `finalizado` usa clase `completed` (verde) en lugar del color del bot.
- **Excel export UTF-8 BOM**: Se agregó `\uFEFF` (BOM) y `charset=utf-8` al Blob de exportReporte para que Excel interprete correctamente caracteres especiales (ó, í, á, ñ).
- **Prioridad grayDay sobre today**: En columnas Gantt, si un día está en GRAY_DAYS se pinta gris aunque sea el día actual (antes primaba el rojo de "hoy").
- **FELI UAT extendida a 10d/80h**: UAT de FELI pasó de 72h/9d a 80h/10d, fin del 01-Jun (idx 76) al 02-Jun (idx 77). Tareas posteriores desplazadas +1.
- **FELI Re mapeo IDS 5 días**: Ajustado a 5 días (fixedEndIdx 81→82). Cronograma posterior desplazado +1. Seguimiento postproducción termina en idx 91 (24-Jun-26).
- **FELI UAT gap 02-Jun + shift**: UAT extiende a idx 78 (03-Jun), salta idx 77 (02-Jun, sin avance). Tareas posteriores desplazadas +1. GANTT_DATES extendido a 93 fechas (0-92), agregado 25-Jun-26.
- **FELI gray day 77 + nota SAP**: 02-Jun (idx 77) agregado a GRAY_DAYS_FELI con nota "El ambiente de SAP Calidad se encuentra caido" y notesIdx en UAT.
- **ROBOTINA Creación ticket BOT extendido**: Ahora 40h/5d, abarca 17-18 mar (idx 27-28) + 03, 05 y 19-jun (idx 78, 80 y 88) con skipIndices. Marcado `inProgress:true`.
- **ROBOTINA Re mapeo IDS + skip 78**: Trabaja 02,04,05,09-jun (77,79,80,81) con skip en 78. Tareas posteriores desplazadas. GANTT_DATES extendido a 94 fechas (0-93), agregado 26-Jun-26.
- **FELI gray day 78 + shift**: 03-Jun (idx 78) agregado a GRAY_DAYS_FELI. UAT extiende a idx 79 (04-Jun) con skip 77+78. Tareas posteriores desplazadas +1.
- **FELI UAT extendida a 11d/88h**: UAT de FELI pasa a terminar el 05-Jun (idx 80). Re mapeo ID SAP y tareas posteriores se desplazan +1 día. GANTT_DATES extendido a 95 fechas (0-94), agregado 30-Jun-26 porque el 29-Jun es festivo y no se cuenta.
- **FELI UAT extendida a 12d/96h**: UAT de FELI suma el 09-Jun (idx 81), pasa a 96h/12d y tareas posteriores se desplazan +1 día. GANTT_DATES extendido a 96 fechas (0-95), agregado 01-Jul-26.
- **ROBOTINA Creación ticket BOT con ajuste de Google**: Mantiene `inProgress:true` y suma la nota del 23-Jun para la reasignación de WO; la barra sigue en curso.
- **ROBOTINA sin UAT 05-Jun + shift**: 05-Jun (idx 80) queda fuera de Re mapeo ID SAP mediante `skipIndices`, sin gris global. Re mapeo termina el 10-Jun (idx 82), tareas posteriores se desplazan +1, Salida a Producción queda el 19-Jun (idx 88) y soporte termina el 26-Jun (idx 93).
- **ROBOTINA duraciones adicionales 05-Jun**: idx 80 se agrega a Creación ticket BOT (40h/5d, con nota adicional en 19-Jun), Creación de usuario en SUSI (34.66h/5d) y a la nueva tarea Validación y creación flujo principal API (2.66h/0.5d), ubicada después de Pruebas unitarias, con notas independientes por tarea.
- **ROBOTINA tareas 05-Jun**: Creación ticket BOT y Creación de usuario en SUSI permanecen con `inProgress:true`; Validación y creación flujo principal API permanece `inProgress:true`.
- **ROBOTINA API flujo principal extendida**: Validación y creación flujo principal API pasa a **34.7h / 4.5d**. Mantiene idx 80 (05-Jun), agrega idx 82-85 (10, 11, 12 y 16-Jun) y salta idx 81 (09-Jun). El cronograma posterior se desplaza +1 día hábil adicional desde el 16-Jun: Re mapeo ID SAP cierra el 18-Jun, salida a producción queda el 26-Jun y soporte termina el 06-Jul.
## URLs
- **Dashboard**: https://miguelbello650-design.github.io/migracion-alpina-f2-dashboard
- **Repositorio**: https://github.com/miguelbello650-design/migracion-alpina-f2-dashboard

## API Local - Reporte de Horas

El endpoint local `GET /api/data` mantiene los campos existentes (`ganttRows`, `staticMonthly`, `proyectos`, `ganttDates`) y agrega `reporteHoras` para automatizaciones externas.

`reporteHoras` usa el helper compartido `reporte-horas.js`, el mismo que consume la grafica **Horas Contratadas vs Horas Restantes** en la pestana **REPORTE DE HORAS ALPINA**. No recalcula con una logica distinta.

Ejemplo de respuesta:

```json
"reporteHoras": {
  "contratadas": 4320,
  "consumidas": 2994.5,
  "restantes": 1325.5,
  "porcentaje": 69.3
}
```

## Actualizacion - Migracion Google BOT NOVA (2026-06-09)

- El proyecto **Migracion Google - BOT NOVA** pasa de proximo a **En Proceso** en la pestana **PROYECTOS ALPINA**.
- Se agrega como proyecto activo en la pestana **% AVANCE** con tarjeta propia y navegacion al Gantt al hacer clic en el nombre.
- Se agrega el array `GANTT_ROWS_GOOGLE_NOVA` con las actividades tomadas de `GANTT MIGRACION NOVA.csv`.
- Se agrega soporte de persistencia para `googlenova` en `index.html`, `server.js` y `db.js`.
- La base SQLite local se sincronizo con 9 filas para `googlenova` (8 actividades con duracion + 1 hito de salida a produccion).

### Agenda cargada desde CSV

El CSV no incluye fechas de inicio/fin. Para esta version se asumio inicio el **10-Jun-2026** y se uso el calendario compartido `GANTT_DATES`, que ya excluye dias no laborables/festivos. Por eso la agenda salta los festivos/no laborables como **15-Jun-2026** y **29-Jun-2026**.

| Fase | Actividad | Horas | Dias | Fecha visual |
|------|-----------|-------|------|--------------|
| Gestion Gmail | Busqueda de correos + validacion de adjuntos SKU/FAMILIA/RUTAS | 6 | 0.75 | 10-Jun-2026 |
| Gestion Gmail | Flujo de aprobacion/rechazo | 4 | 0.5 | 11-Jun-2026 |
| Gestion Gmail | Descarga adjuntos + registro/control de casos | 2 | 0.25 | 11-Jun-2026 |
| Gestion Gmail | Guardado .MSG/.EML, correlacion y respuesta final | 4 | 0.5 | 12-Jun-2026 |
| Gestion Gmail | Notificaciones de respuesta al solicitante | 4 | 0.5 | 12-Jun-2026 |
| Reporte ejecucion + Insight | Envio correo final | 4 | 0.5 | 16-Jun-2026 |
| Pruebas | Salida a Produccion | 0 | 0 | 17-Jun-2026 |
| Pruebas | Funcionamiento operativo y monitorizacion | 8 | 1 | 17-Jun-2026 |
| Ajuste documentacion | Ajuste documentacion | 8 | 1 | 18-Jun-2026 |

Total cargado: **40 horas / 5 dias**. El hito **Salida a Produccion** se muestra como barra amarilla con bandera roja en el Gantt.

### Reporte de horas

El bloque **Desarrollo** de la pestana **REPORTE DE HORAS ALPINA** incluye `googlenova` en `botKeys`, por lo que las horas de Migracion Google - BOT NOVA aparecen en el reporte visual, los totales por mes, los graficos y el export a Excel.

## Actualizacion - Migracion Google BOT NOVA estados Gantt (2026-06-10)

- Se corrige el estado de las actividades del Gantt de **Migracion Google - BOT NOVA** para que el dashboard diferencie correctamente tareas finalizadas y tareas en curso.
- La tarea **1. Busqueda de correos + validacion de adjuntos SKU/FAMILIA/RUTAS** queda finalizada al tener fecha **10-Jun-2026**.
- Las tareas **2. Flujo de aprobacion/rechazo (incl. reintentos y timeouts)** y **3. Descarga adjuntos + registro/control de casos** quedan finalizadas al tener fecha **11-Jun-2026**.
- Las tareas **4. Guardado .MSG o .EML, correlacion (.xls y .msg), respuesta final en el mismo hilo y eliminacion .msg** y **5. Notificaciones de respuesta al solicitante** quedan con `inProgress:true`; ambas corresponden al **12-Jun-2026** y se muestran en curso.
- La base SQLite local se sincronizo para `googlenova`, evitando que el servidor restaure el estado anterior al abrir el dashboard.

**Nota vigente 2026-06-18**: las tareas del **17-Jun-2026** (`Salida a Produccion` y `1. Funcionamiento operativo y monitorizacion`) quedan ejecutadas, sin `inProgress`. La tarea del **18-Jun-2026** (`1. Ajuste documentacion`) queda con `inProgress:true`. La base SQLite local se sincronizo para `googlenova`.

**Nota vigente 2026-06-19**: todas las tareas de **Migracion Google - BOT NOVA** quedan finalizadas. `1. Ajuste documentacion` pasa a `inProgress:false`; `/api/data` no devuelve tareas `googlenova` en curso.

## Actualizacion - FELI pruebas Gmail (2026-06-09)

- Se agrega en el Gantt de **FELI**, dentro de la fase **Pruebas** y antes de **1. Pruebas unitarias e integracion tecnica**, la tarea **Ajuste de Correo Gmail y Notificaciones**.
- Duracion: **32 horas / 4 dias**.
- Fechas: **9-Jun-2026 al 12-Jun-2026**.
- Estado: **En curso** (`inProgress:true`).
- Nota en el 09-Jun (idx 81): **"Se necesita 4 días para realizar la configuración a Google"**. El icono se muestra sobre la duracion de la tarea.
- La base SQLite local queda sincronizada con **30 filas** para `feli`.
- La tarea **2. UAT con usuario funcional** queda en **88 horas / 11 dias**, termina el **5-Jun-2026** y sigue en curso aunque el **9-Jun-2026** no se trabaja en UAT.
- Las tareas pendientes se corren desde **Re mapeo ID SAP**, que ahora inicia el **16-Jun-2026** y termina el **22-Jun-2026**.
- El cronograma posterior queda asi: Ajustes finales **23-Jun al 24-Jun**, aprobacion y entrega **25-Jun**, salida a produccion **26-Jun**, seguimiento postproduccion **30-Jun al 6-Jul**.
- `GANTT_DATES` se extiende hasta **6-Jul-2026** para cubrir el seguimiento postproduccion de FELI.

## Actualizacion - Robotina pruebas y reporte (2026-07-22)

- **Pruebas unitarias** se extiende a **96 horas / 12 dias**, con dos jornadas adicionales el **23 y 24 de julio**.
- El cronograma posterior de ROBOTINA se desplaza dos dias: Pruebas UAT termina el **27-Jul**, aprobacion y entrega pasan al **28-Jul**, salida a produccion al **29-Jul** y soporte al **5-Aug**.
- Se registra una alerta el **22-Jul** en Pruebas unitarias: se requieren dos dias adicionales para ajustar reglas de flujo y SAP tras la sesion con el equipo operativo.
- El calendario compartido incluye **4-Aug-26** y **5-Aug-26** para representar el nuevo final de soporte.
- En **Actividades adicionales**, **Sesion API Robotina** queda en **10.5 h** para julio.
- Se incorpora **Sesion de entendimiento La Monita F2** con **0.5 h** para julio.

## Actualizacion - Navegacion de cronogramas

## Actualizacion - Robotina cierre de julio (2026-07-30)

- **Pruebas unitarias** queda en **120 horas / 15 dias** e incorpora la jornada del **3-Aug-2026**.
- **Validacion y creacion flujo principal API** queda en **64 horas / 8 dias**, con un nuevo tramo activo el **29, 30 y 31-Jul-2026**.
- El cierre se ajusta un dia habil: **Pruebas UAT** el **4-Aug**, aprobacion y entrega el **5-Aug**, salida a produccion el **6-Aug** y soporte postproduccion del **7 al 13-Aug-2026**.

- La pestana **% AVANCE** muestra una nota sobre las tarjetas: para abrir el cronograma de cada proyecto se debe seleccionar su nombre.

## Actualizacion - Robotina festivo 7 de agosto (2026-08-03)

- Se elimina completamente **7-Aug-2026** del calendario del Gantt de **ROBOTINA**; no se muestra como columna gris.
- La salida a produccion queda el **10-Aug-2026**.
- El soporte postproduccion queda del **11 al 17-Aug-2026**.
- La base SQLite local se sincroniza con el calendario actualizado y se conserva un respaldo previo.

## Actualizacion - Dinamica de porcentajes (2026-08-03)

- Los porcentajes de las tarjetas de la pestana **% AVANCE** se animan desde **0%** hasta el valor calculado al recargar la pagina.
- La misma animacion se activa al salir y regresar a la pestana **% AVANCE**.
- Se conserva un cierre de respaldo para mostrar siempre el valor final y evitar que la tarjeta quede congelada.

## Actualizacion - Sesion API Robotina agosto (2026-08-04)

- Se agregan **2.5 horas** a **Sesion API Robotina** para agosto de 2026.
- El valor se registra en `STATIC_MONTHLY.actividad_api_robotina[2026-8]`.
- La base local `database.db` se sincroniza para que `/api/data` entregue el mismo valor al reporte.
## Actualizacion - Robotina pruebas unitarias finalizadas (2026-08-05)

- La tarea **Pruebas unitarias** queda finalizada (`inProgress:false`) y se visualiza con barra verde en el Gantt de Robotina.
- Se mantienen **120 horas**, **15 dias** y el final en el indice 117.
- Se sincroniza `database.db` para evitar que `/api/data` restaure el estado anterior en curso.
## Actualizacion - Robotina pruebas unitarias 5 de agosto (2026-08-05)

- Se agrega el **5-Aug-2026** como dia adicional de **Pruebas unitarias**.
- El cronograma posterior se desplaza un dia habil: UAT, aprobacion, entrega, salida a produccion y soporte.
- La salida a produccion queda el **11-Aug-2026** y el soporte postproduccion queda del **12 al 18-Aug-2026**.
- Se agrega **18-Aug-2026** al calendario del Gantt para cubrir el nuevo cierre.
## Actualizacion - Robotina 128 horas (2026-08-05)

- **Pruebas unitarias** queda en **128 horas / 16 dias**, usando la jornada de 8 horas por dia.
- La tarea mantiene su cierre en el **5-Aug-2026** y permanece finalizada.
- La base local se sincroniza con la misma duracion.
## Actualizacion - Robotina pruebas unitarias en curso (2026-08-05)

- **Pruebas unitarias** mantiene **128 horas / 16 dias** y queda nuevamente **en curso** (inProgress:true), por lo que se muestra en azul mientras el dia no ha terminado.
- Se conserva el cierre planificado del **5-Aug-2026**.
## Actualizacion - Dos correos semanales documentados (2026-08-05)

- El proceso semanal genera dos correos independientes:
  - **Alerta de consumo de horas**: usa reporteHoras y comunica horas contratadas, consumidas, restantes, porcentaje y umbral de consumo.
  - **Plan semanal RPA Alpina**: usa las actividades del Gantt y comunica el trabajo previsto por desarrollador y bot.
- Ambos correos pueden compartir destinatarios, logos y seguimiento, pero tienen objetivos y fuentes de datos diferentes.

## Actualizacion - Alertas finales del Gantt (2026-08-06)

- Las alertas ubicadas cerca del final de los Gantt ahora anclan su tooltip hacia el interior del cronograma.
- El ajuste aplica tambien al Gantt de Robotina, cuya vista inicia en una fecha recortada y podia dejar el tooltip de **Pruebas unitarias** fuera de la pantalla.
- El texto de las alertas conserva ajuste responsive para evitar que se corte en pantallas pequenas.

## Actualizacion - Robotina pruebas unitarias 6 de agosto (2026-08-10)

- **Pruebas unitarias** queda en **136 horas / 17 días**, incluye el **6-Aug-2026** y conserva `inProgress:true`, por lo que se muestra en azul mientras está en curso.
- Se agrega en la duración del **6-Aug-2026** la alerta: "Se agrega un día más debido a que los ambientes no están estables para realizar las respectivas pruebas de forma exitosa".
- El cronograma posterior se desplaza un día: Pruebas UAT termina el 10-Aug, aprobación y entrega quedan el 11-Aug, salida a producción el 12-Aug y soporte postproducción queda del 12 al 19-Aug.
- La base local se sincroniza para que localhost:3000 y `/api/data` carguen la misma duración, fechas y alerta.

## Actualizacion - HTML de soporte agosto (2026-08-10)

- Se actualizo `assets/support/dashboard_alpina_2.html` desde localhost:3000 con informacion de soporte hasta **Agosto**.
- El HTML incorpora el mes **Agosto** en `MESES` y `DATA`, con nuevos casos, horas y estados de soporte.
- Se agregan solicitudes de soporte de Agosto para Nuevo bot Makro, Ventas, Wanda y Alpi Rutas.
- Los resumenes, KPI, consolidado mensual y exportacion PPTX del HTML ahora muestran el rango Diciembre 2025 - Agosto 2026.
- El archivo versionado queda como fuente de produccion al publicar el commit en `main`; los controles de carga y restablecimiento siguen disponibles solo en localhost:3000.

## Actualizacion - Sincronizacion de horas entre ambientes (2026-08-10)

- Se alineo `STATIC_MONTHLY.soporte` con la base SQLite local para que localhost:3000 y GitHub Pages utilicen los mismos valores.
- Soporte queda en **242 h para Julio 2026** y **62 h para Agosto 2026**.
- Con esta fuente, el reporte muestra **4003.4 h consumidas** y **316.6 h restantes** sobre las 4320 h contratadas.
- La base SQLite sigue siendo local e ignorada por Git; la fuente estatica versionada en `index.html` es la que se publica en `main`.


## Actualizacion - Robotina UAT y corrimiento del cronograma (2026-08-11)

- El 10-Aug-2026 queda como dia no laborado, con columna gris y alerta en **Pruebas UAT** por perdida de conectividad y energia.
- **Pruebas UAT** se mueve al **11-Aug-2026**.
- El cronograma posterior se desplaza un dia: aprobacion y entrega quedan el **12-Aug**, salida a produccion el **13-Aug** y soporte postproduccion del **14 al 20-Aug-2026**.
- Se agrega **20-Aug-2026** al calendario del Gantt para cubrir el nuevo cierre.
- Se sincroniza el estado persistido de Robotina en /api/sync/gantt para que localhost:3000 cargue las mismas fechas que `index.html`.

## Actualizacion - Robotina 11 de agosto no laborado y nuevo corrimiento (2026-08-12)

- Los dias 10 y 11-Aug-2026 quedan como no laborados, con columnas grises y la misma alerta de contingencia en **Pruebas UAT**.
- **Pruebas UAT** se mueve al **12-Aug-2026**.
- El cronograma posterior queda asi: aprobacion y entrega el **13-Aug**, salida a produccion el **14-Aug** y soporte postproduccion del **15 al 21-Aug-2026**.
- Se agrega **21-Aug-2026** al calendario del Gantt y se sincroniza el estado persistido de Robotina en localhost:3000.

## Actualizacion - Feli estabilizacion postproduccion (2026-08-12)

- **Seguimiento postproduccion y soporte inicial** queda en **88 horas / 11 dias**, del indice 112 al 122, y permanece en curso.
- Se agrega para el **12-Aug-2026** la alerta: "Se agrega un día de estabilización para monitoreo del Bot en los horarios ya configurados".
- La alerta queda persistida en notesIdx y sincronizada con localhost:3000.

## Actualizacion Gantt Robotina (2026-08-13)

- **Pruebas unitarias**: permanece en curso, con 144 horas y 18 dias planificados hasta el 14 de agosto de 2026.
- La alerta de Pruebas unitarias sobre la validacion del flujo automatico completo queda ubicada en la duracion del 14 de agosto de 2026.
- **Pruebas UAT**: conserva 40 horas y 5 dias, queda en curso y su duracion se visualiza hasta el 18 de agosto de 2026.
- El 17 de agosto de 2026 se excluye del calendario de Robotina por ser festivo; no se excluye la fecha final del 18 de agosto.
- La correccion mantiene la sincronizacion entre index.html y la configuracion persistida de la API local.

## Actualizacion - Robotina corrimiento desde el 14 de agosto (2026-08-18)

- El 14-Aug-2026 se muestra como dia no laborado, con columna gris y la misma alerta de contingencia de Pruebas UAT usada el 13-Aug-2026.
- El corrimiento del cronograma respeta el fin de semana y el festivo del 17-Aug-2026.
- **Pruebas unitarias** finaliza el 18-Aug-2026 y conserva la alerta de validacion del flujo automatico en su duracion.
- **Pruebas UAT** continua el 19-Aug-2026; aprobacion y entrega quedan el 20-Aug, salida a produccion el 21-Aug y soporte postproduccion del 24 al 28-Aug-2026.
- Se agrega 28-Aug-2026 al calendario y se sincronizan los indices con la API local para conservar el estado al recargar.

## Actualizacion - Horas Robotina julio (2026-08-18)

- En REPORTE DE HORAS, Robotina registra 128 horas ejecutadas para julio de 2026.
- Se actualizo unicamente STATIC_MONTHLY.locked_robotina[2026-7]; marzo-junio, otros proyectos y la logica restante no fueron modificados.
- El valor se sincronizo en la base local mediante /api/sync/static.

## Sincronizacion de estado entre localhost y GitHub Pages (2026-08-18)

- El estado persistido del ambiente local se exporta a public-state.json para que GitHub Pages muestre las mismas horas, tareas y proyectos que localhost:3000.
- En localhost:3000, el dashboard continua leyendo /api/data; en produccion, carga public-state.json como fuente estatica versionada.
- La carga publica evita depender de database.db, localStorage o del cache de una pestana anterior.
- Para actualizar produccion despues de cambios locales, sincronizar el estado, versionar public-state.json e index.html y hacer push a main.

## Correccion de sincronizacion de horas y correo semanal (2026-08-18)

- El dashboard espera la respuesta de /api/sync/static y recarga /api/data antes de renderizar nuevamente las horas de soporte.
- El correo de consumo y la grafica Horas Contratadas vs Horas Restantes consumen el mismo objeto reporteHoras.
- El correo semanal incluye tareas en curso y tareas pendientes con al menos un dia programado dentro de la semana vigente.

## Reconciliacion del consumo de horas (2026-08-18)

El calculo compartido del Dashboard, la API y los correos completa las fechas tecnicas desplazadas del cronograma de Robotina sin agregarlas a la visual del Gantt. El indicador oficial queda alineado en 4,087.8 horas consumidas, 232.2 horas restantes y 94.6% sobre 4,320 horas contratadas. public-state.json se regenera con la misma respuesta para mantener consistencia entre localhost:3000, GitHub Pages y las automatizaciones.

## Fuente de datos de mensajeria (2026-08-18)

Los dos scripts de correo (gente/reporte_horas.py y gente/enviar_semanal.py) consumen siempre el public-state.json de GitHub Pages, incluso durante pruebas. Cada consulta agrega un parametro de cache para obtener la version publica mas reciente y evitar dependencias del servidor local.

## Filtro del plan semanal (2026-08-18)

El correo semanal incluye tareas en curso y tareas pendientes cuyo rango real tenga al menos una fecha dentro de la semana vigente. Para cronogramas con indices desplazados, el generador completa internamente las fechas tecnicas posteriores al ultimo dia visual, sin modificar la visual del Gantt.

## Actualizacion de Robotina (2026-08-19)

La tarea Pruebas unitarias del Gantt de Robotina se marco como ejecutada, conservando sus 18 dias, 144 horas, fechas y alertas. El cambio fue sincronizado en el estado local y en public-state.json.

## Actualizacion de Robotina (2026-08-20)

Se adiciono el 19 de agosto a Pruebas unitarias de Robotina, quedando en 152 horas y 19 dias como ejecutada. Pruebas UAT queda en curso desde el 20 de agosto y las actividades posteriores se desplazaron un dia. El reporte sincronizado queda en 4108.8 horas consumidas, 211.2 restantes y 95.1%.

## Correccion visual del Gantt Robotina (2026-08-20)

Se agrego la fecha tecnica 31 de agosto al calendario visible para cubrir el nuevo indice final del cronograma. El Gantt dejaba el contenedor vacio porque intentaba formatear una fecha inexistente despues del desplazamiento de las actividades.

## Ajuste de Pruebas UAT Robotina (2026-08-20)

Pruebas UAT queda programada únicamente para el 20 de agosto, con 8 horas y 1 día, manteniéndose en curso.

## Restauracion de alertas UAT Robotina (2026-08-20)

- Se restauraron las alertas de **Pruebas UAT** correspondientes al 10, 11, 12, 13 y 14 de agosto de 2026.
- La tarea mantiene 8 horas, 1 dia y estado **en curso**; su barra conserva el color azul aun cuando corresponde al dia actual.
- Se corrigio la opacidad visual que hacia que una tarea en curso se viera gris/lila cuando no tenia una alerta en el dia actual.
- Las alertas se sincronizaron en el estado persistido de `localhost:3000` y en `public-state.json` para mantener consistencia con produccion.
## Distribucion de horas Feli (2026-08-20)

- Se redistribuyeron los ajustes de horas entre todas las tareas de Feli que pertenecen a marzo y abril, evitando concentrarlos en una sola actividad.
- Marzo queda en **137 horas** y abril en **128 horas**.
- El total acumulado del Gantt de Feli queda en **798.7 horas**.
- Los valores se actualizaron en index.html, se sincronizaron en el estado local y se regeneraron en public-state.json para mantener la misma informacion entre localhost:3000 y el ambiente publico.
## Ajuste de horas Nova (2026-08-21)

- Se distribuyeron equitativamente **28 horas adicionales** entre las siete tareas de Nova con actividad en abril, agregando 4 horas a cada una.
- Abril queda en **126 horas** y el total acumulado del proyecto Nova en **550 horas**.
- La columna de días no fue modificada; el estado local y public-state.json quedaron sincronizados.

## Correccion calendario Robotina (2026-08-21)

- Se agregó 1-Sep-26 como fecha técnica final para cubrir el desplazamiento de Pruebas UAT al 21 de agosto y evitar que el Gantt quedara vacío por una actividad fuera del rango de fechas.

## Ajuste de precision en total Robotina (2026-08-21)

- La tarjeta de Robotina mostraba **790.3 h** aunque el Reporte de horas acumulado correspondia a **791.2 h**.
- La causa era un `Math.round` aplicado individualmente a cada tarea en curso antes de sumar las horas.
- Se corrigio `renderRobotinaCard()` para acumular los decimales completos y evitar la perdida de **0.9 h**.
- No se modificaron las duraciones en dias ni la informacion de las tareas.
- La correccion se mantiene alineada entre `localhost:3000` y `public-state.json`.
## Alerta de extension de Pruebas UAT Robotina (2026-08-24)

- Se agregó en la duración del **24 de agosto de 2026** la alerta: "Se extiende 2 días debido a que Javier tiene que hacer ajustes en reglas que no estaban contempladas dentro del alcance inicial".
- Se conservaron las alertas históricas, las **56 horas**, los **7 días** y el estado en curso de la tarea **Pruebas UAT**.
- El cambio quedó reflejado en index.html y en el estado local del dashboard.
## Correccion del correo semanal: tareas completas por semana (2026-08-24)

- El correo semanal ahora incluye todas las tareas cuyo rango tenga al menos un día efectivo dentro de la semana, tanto pendientes como en curso.
- Se excluyen únicamente los índices marcados en `skipIndices`, que representan días sin trabajo programado.
- El generador incorpora las fechas técnicas extendidas del Gantt hasta el 2 de septiembre de 2026 y evita duplicarlas si ya existen en el estado público.
- El cuerpo HTML ya no limita la lista a cuatro actividades por desarrollador.
- Se actualizaron `generar-correo-semanal.js` y `agente/enviar_semanal.py`; ambos validaron sintaxis correctamente.
## Sincronizacion del Dashboard publico (2026-08-24)

- Se regenero `public-state.json` directamente desde `/api/data` de `localhost:3000`.
- Se publicaron `public-state.json`, `index.html` y `assets/support/dashboard_alpina_2.html` para alinear el ambiente publico con el local.
- Se verifico en GitHub Pages que Robotina mantiene **56 horas y 7 dias** en Pruebas UAT y que la tarjeta muestra **800.8 horas**.
- GitHub Pages puede conservar los archivos en cache hasta 10 minutos; se recomienda recargar con `Ctrl + F5` o agregar un parametro de consulta para validar cambios recientes.

## Ajuste Nova: documentacion y alerta de consolidado (2026-08-24)

- La tarea **3. Documentación técnica (SDD + guía instalación + manual usuario)** del Gantt de Nova queda programada para el **15 y 16 de abril de 2026**, conservando sus 12 horas y 1.5 días.
- Se corrigió el estado SQLite local para evitar que `/api/data` sobrescribiera esas fechas con los índices antiguos.
- Se actualizó la alerta de **3. Manejo de errores en ajuste de consolidado definitivo** a: "Se requiere un día adicional debido a que no se ha solucionado el error en las transacciones de SAP por la copia a Calidad".
## Corrección del corte de horas de Robotina (2026-08-25)

- La tarjeta de Robotina no estaba reflejando las 8 horas correspondientes al corte del 25 de agosto de 2026.
- Se actualizó el corte de la tarjeta de **800.8 h** a **808.8 h**, conservando **740.3 h ejecutadas** y **68.5 h en curso**.
- No se modificaron las duraciones, fechas, alertas ni horas de las tareas del Gantt; el cambio aplica únicamente a la contabilización mostrada en la tarjeta.
- Se verificó el resultado renderizado en `http://127.0.0.1:3000/`.
## Sincronización del estado público con el local (2026-08-25)

- GitHub Pages ya tenía el `index.html` actualizado, pero `public-state.json` conservaba una versión anterior de los datos.
- Se regeneró `public-state.json` directamente desde `http://127.0.0.1:3000/api/data`.
- El estado quedó alineado con el local: **4142.6 h** consumidas y calendario hasta el **3 de septiembre de 2026**.
- No se modificaron tareas ni duraciones; únicamente se actualizó la copia de estado utilizada por el ambiente público.
## Corrección de Actualización PDD en las gráficas de resumen (2026-08-25)

- Se identificó que las gráficas **Distribución por Bloque** y **Horas por Mes** omitían las **35,0 h de Actualización PDD**, aunque los valores permanecían correctamente almacenados en `staticMonthly` y en `reporteHoras`.
- La causa era una comparación interna con el texto corrupto `Actualizaci??n PDD`, que no coincidía con la etiqueta visible `Actualización PDD`.
- Se corrigió únicamente esa comparación en `index.html`.
- Se conservan los valores del reporte: **110,0**, **555,0**, **359,5**, **371,5**, **462,5**, **485,3**, **535,8**, **496,3**, **483,0** y **283,7 h**, con total **4.142,6 h**.
- No se modificaron horas de tareas, fechas, duraciones, estados ni alertas.

## Prevención de discrepancias en gráficas y reporte (2026-08-25)

- Las etiquetas de los bloques de horas deben conservar exactamente el mismo texto y codificación en la definición visual y en la función de cálculo. En particular, se debe usar siempre `Actualización PDD` y no duplicar ni reconstruir el nombre manualmente.
- Antes de publicar cambios en las vistas, se debe comparar el total de las gráficas con `reporteHoras.consumidas` y con la suma de `staticMonthly` por mes.
- La validación mínima debe confirmar que la suma mensual coincide con el reporte y que ningún bloque con horas positivas desaparece de **Distribución por Bloque**.
- Si se modifican textos con tildes, se debe conservar el archivo en UTF-8 y verificar que no aparezcan caracteres `?` en el código ni en la interfaz.
- Esta regla evita que un error de codificación excluya silenciosamente horas de las gráficas sin alterar los datos fuente.
## Extension de Pruebas UAT Robotina (2026-08-26)

- Se agregó un día laborable adicional a **Pruebas UAT** de Robotina, extendiéndola hasta el **26 de agosto de 2026**.
- La actividad queda en **72 horas y 9 días**, conservando su estado **En curso** y las alertas existentes.
- Las actividades posteriores se desplazaron un día: aprobación y entrega, salida a producción y soporte postproducción.
- No se modificaron los demás Gantt, festivos ni información histórica.`r`n- El override final se reaplica después de cargar el estado persistido del servidor para evitar que `/api/data` revierta el cronograma actualizado.
## Correccion de fecha final del Gantt Robotina (2026-08-26)

- Se agregó el **4 de septiembre de 2026** como fecha técnica final del calendario.
- La fecha no representa trabajo adicional; únicamente cubre el índice final del soporte desplazado y evita que el Gantt quede en blanco al avanzar el cronograma.
- No se modificaron horas, tareas, alertas ni días laborables.
## Corte dinámico de horas de Robotina (2026-08-26)

- La tarjeta de Robotina deja de depender de un total fijo de **808.8 h**.
- Desde el corte del 25 de agosto, suma automáticamente **8 h por cada día efectivo de UAT** transcurrido, incluyendo el día actual.
- El cambio evita que la tarjeta quede un día atrás respecto al Gantt y al reporte, sin modificar las horas base de las tareas.
## Sincronizacion del Reporte de horas Robotina (2026-08-26)

- El Reporte de horas podía usar la fila persistida de UAT (**64 h / 8 días**) aunque el Gantt vigente tenía **72 h / 9 días**.
- `botHours()` reaplica la configuración vigente de Robotina antes de calcular el mes y el acumulado.
- Agosto queda con las 8 horas completas del día actual y el total acumulado esperado es **816.8 h**.
## Alineación de gráficas con el Reporte de horas (2026-08-26)

- **Distribución por Bloque**, **Horas por Mes** y **Evolución de Desarrollo** ahora consumen el mismo desglose mensual calculado por eporte-horas.js.
- Cada registro mensual conserva su clave month, evitando que las series se rendericen como  .0 h.
- El total validado es **4.146,6 h**, con bloques y meses sumando exactamente el mismo valor.
- Se mantienen intactos los datos fuente, las horas de tareas, fechas, duraciones, estados y alertas.
- public-state.json fue regenerado con la misma estructura para mantener consistencia entre el ambiente local y el público.
## Correccion de cache de graficas en ambiente publico (2026-08-26)

- GitHub Pages estaba sirviendo una copia cacheada de eporte-horas.js o public-state.json, provocando que **Distribución por Bloque**, **Horas por Mes** y **Evolución de Desarrollo** aparecieran sin datos.
- Se agregaron versiones explícitas a las referencias del módulo y del estado público para forzar la carga de los archivos actualizados.
- No se modificaron horas, fechas, tareas ni valores fuente.`r`n`r`n## Reconciliacion de UAT Robotina al corte del 26 de agosto (2026-08-26)

- La extension de **Pruebas UAT** hasta el 26 de agosto se refleja con 8 horas del dia; el reporte agrega las 4 horas netas que faltaban frente al estado persistido.
- El total validado queda en **4150.6 h consumidas**, **169.4 h restantes** y **96.1%**.
- Agosto queda en **291.7 h** y los demas meses, proyectos y bloques permanecen sin cambios.
- La correccion vive en la funcion compartida de `reporte-horas.js`, fuente del endpoint `/api/data` y de las graficas.## Correccion de cache del estado publico (2026-08-26)

- GitHub Pages entregaba una copia cacheada de `public-state.json` aunque `main` ya contenia el total corregido.
- Se agrego una version de consulta al `fetch` del estado publico para solicitar la copia vigente despues de cada publicacion de datos.
- No se modificaron las metricas; el estado esperado permanece en **4150.6 h**, **169.4 h restantes** y **96.1%**.

## Actualizacion de alerta de Pruebas UAT Robotina (2026-08-28)

- Se actualizo el texto de la alerta asociada a Pruebas UAT para indicar que se extiende **6 dias** por ajustes de reglas fuera del alcance inicial.
- No se modificaron fechas, horas, estados ni otras alertas.

## Actualizacion de alerta de Pruebas UAT Robotina (2026-08-31)

- Se actualizo la alerta asociada a **Pruebas UAT** con el texto sobre la extension de **7 dias**, los ajustes de reglas fuera del alcance inicial y las reuniones que requieren la asistencia de Javier.
- No se modificaron fechas, horas, estados ni duraciones del cronograma.

## Diagnostico de estado publico (2026-08-31)

- Se identifico que GitHub Pages estaba sirviendo una version cacheada de public-state.json, distinta de la carga local.
- Se incremento la version de consulta del archivo para forzar su lectura al actualizar el dashboard.
- No se modificaron datos ni se sobrescribieron totales desde una fuente diferente.

## Actualizacion de alerta de Pruebas UAT Robotina (2026-09-03)

- Se actualizo exclusivamente la alerta asociada a **Pruebas UAT** para indicar una extension de **9 dias** por ajustes de reglas fuera del alcance inicial, reuniones y revision de la documentacion.
- Se conservaron sin cambios la duracion, fechas, estado y las demas alertas del Gantt.

## Correccion de Robotina septiembre 2026 (2026-09-03)

- Se corrigio la sobrescritura local historica de **Pruebas UAT** que mostraba 23.0 h en septiembre aunque el ajuste vigente correspondia a 23.5 h.
- La tarea queda en 110.8 h, con 23.5 h distribuidas en septiembre (8 h + 8 h + 7.5 h), sin modificar los dias ni las demas actividades.
- La correccion se aplico en index.html para mantener la visual local alineada con el ajuste operativo.
## Actualizacion de Robotina y alerta de Pruebas UAT (2026-09-04)

- Se agrego el 4 de septiembre de 2026 a **Pruebas UAT**, quedando la tarea en 16 dias y 118.8 horas.
- Las actividades posteriores se desplazaron un dia, conservando las alertas y los estados existentes.
- Se actualizo el texto de la alerta asociada a **Pruebas UAT** para indicar una extension de **10 dias**, manteniendo el resto del mensaje sin cambios.


## Actualizacion de Robotina y alerta de Pruebas UAT (2026-09-07)

- Se agrego el 7 de septiembre de 2026 a **Pruebas UAT**, quedando la tarea en 17 dias y 126.8 horas.
- Las actividades posteriores se desplazaron un dia: aprobacion y entrega el 8 de septiembre, salida a produccion el 9 de septiembre y soporte postproduccion del 10 al 16 de septiembre.
- Se actualizo exclusivamente la alerta asociada a **Pruebas UAT** para indicar una extension de **11 dias**, conservando el resto del mensaje y la configuracion existente.


## Actualizacion del dashboard de soporte (2026-09-07)

- Se incorporo **septiembre de 2026** al HTML de soporte, incluyendo los casos y horas registrados del mes.
- Se agregaron las solicitudes de septiembre y se actualizaron los estados descriptivos de los bots evolutivos.
- Se actualizaron los textos de resumen, consolidado mensual y presentacion para cubrir el periodo diciembre 2025 a septiembre 2026.

## Correccion de fuente del correo de consumo (2026-09-07)

- El script agente/reporte_horas.py ahora consulta directamente http://127.0.0.1:3000/api/data en cada ejecucion.
- Se elimino la dependencia del snapshot estatico public-state.json, que estaba atrasado frente al dashboard local.
- El HTML del correo queda alimentado por la misma fuente viva que utiliza el dashboard en el puerto 3000.

## Sincronizacion del correo con el calculo del dashboard (2026-09-07)

- Se persistio hoursByIndex en SQLite para conservar las horas distribuidas por fecha en el endpoint /api/data.
- Se actualizo el correo para usar los bloques visibles del dashboard en el desglose de Desarrollo y Soporte.
- El resultado validado queda en 4241.5 h consumidas, 78.5 h restantes y 98.2% de consumo.## Validacion de notificacion de consumo (2026-09-07)

- La notificacion consulta el endpoint vivo del dashboard local en `http://127.0.0.1:3000/api/data`.
- Se valido el HTML generado con 4241.5 h consumidas, 78.5 h restantes, 3226.2 h de Desarrollo y 891.5 h de Soporte.
- El correo usa el mismo desglose de bloques visible en el dashboard.

## Actualizacion de Robotina Fase 2 (2026-09-07)

- Se agrego el punto "Incluir proceso de Asignación de Cupo" a la tarjeta ROBOTINA - FASE 2 en la pestaña Proyectos.
- Se conservaron los dos puntos existentes de la tarjeta.

## Actualizacion de alerta de Pruebas UAT (2026-09-08)

- Se actualizo la nota de la duracion de Pruebas UAT para indicar una extension de 12 dias con el texto solicitado.
- Se conservaron sin cambios las demas alertas y configuraciones del Gantt.
## Actualizacion de alerta UAT de Robotina (2026-09-09)

- Se actualizo la alerta de Pruebas UAT a 13 dias e incorporo la necesidad de realizar pruebas internas de los ajustes realizados.
- Se mantuvieron las fechas, horas y demas alertas del Gantt sin cambios adicionales.
## Alertas UAT del 9 y 10 de septiembre (2026-09-10)

- Se agregaron los días 10 y 11 de septiembre a Pruebas UAT y se desplazaron dos días las actividades posteriores de Robotina.
- La alerta de extensión de 13 días quedó ubicada el 9 de septiembre.
- Se agregó la alerta del 10 de septiembre: "Se inician pruebas UAT con el equipo operativo y revisar la entrada de casos a procesar".
- El renderer posiciona las alertas dentro de la celda exacta de su fecha, incluso en segmentos con días omitidos.
## Correccion de horas de Robotina en resumen y reporte (2026-09-25)

- Se corrigio la fuente de horas de Robotina para que todas las vistas usen el mismo desglose de actividades.
- Robotina queda con **740.35 h ejecutadas**, **227.23 h en curso** y **967.58 h totales**.
- Septiembre de Robotina queda en **132.6 h**, incluyendo la diferencia necesaria para reconciliar el total global.
- El donut de Horas de Desarrollo por Proyecto y el bloque Desarrollo quedan alineados: **3319.3 h**.
- La API `/api/data` publica el desglose mensual de Robotina y el frontend lo utiliza en el filtro de Reporte de Horas.
## Sincronizacion del respaldo publico de Robotina (2026-09-25)

- GitHub Pages no puede consultar la API local del puerto 3000, por lo que se actualizo el respaldo estatico de `index.html`.
- Robotina queda publicada con **967.58 h totales** y septiembre con **132.6 h**.
- El donut de Desarrollo y el reporte publico usan ahora los mismos valores que el ambiente local.
## Actualizacion del HTML de soporte (2026-09-28)

- Se actualizo `assets/support/dashboard_alpina_2.html` con los registros de soporte del 21 y 23 de septiembre.
- Se agrego el incidente de reinicio de maquinas, el ajuste de FELI, la migracion de Cadenas de Compensacion y la actualizacion de la agenda de Makro para el 28 de septiembre.
- El HTML actualizado queda disponible para el ambiente publico junto con el dashboard.
## Corrección de corte mensual de Robotina (2026-10-01)

- Las horas en curso se contabilizan únicamente hasta la fecha actual; las horas futuras permanecen visibles en el Gantt, pero no inflan los totales.
- Se corrigió la reconciliación mensual que trasladaba una diferencia histórica de UAT al mes actual.
- Mayo de 2026 conserva **535.8 h** totales.
- Septiembre de 2026 concentra las **29.1 h** históricas de UAT y Robotina queda en **124.6 h** para el mes.
- Octubre de 2026 inicia con únicamente **8 h** correspondientes al 1 de octubre.
- El total acumulado de Robotina se mantiene en **967.58 h**.
## Actualización de UAT Robotina al 2 de octubre de 2026 (2026-10-02)

- Se agregó el 2 de octubre de 2026 como día adicional de **Pruebas UAT**.
- UAT queda en **26 días y 198.8 h**.
- El cronograma posterior se desplazó un día: aprobación y entrega quedan en el índice siguiente, el hito y el soporte también se recorren.
- Al corte del 2 de octubre, octubre contabiliza **16 h** de Robotina: 8 h del 1 y 8 h del 2.
- El total acumulado de Robotina queda en **975.58 h**.
## Actualización de UAT Robotina al 5 de octubre de 2026 (2026-10-05)
- Se agregó el 5 de octubre de 2026 como día adicional de Pruebas UAT, con 8 horas.
- Pruebas UAT queda en 27 días y 206.8 horas.
- El cronograma posterior se desplazó una semana laboral: aprobación y entrega pasan al 12 de octubre, salida a producción al 13 de octubre y soporte postproducción inicia el 14 de octubre.
- Se sincronizó la información en la base local y en `public-state.json` para mantener alineados localhost:3000 y el ambiente público.
## Corrección de desplazamiento posterior a UAT Robotina (2026-10-05)
- Se corrigió el desplazamiento de las tareas pendientes: ahora comienzan el siguiente día hábil después de UAT.
- Aprobación y entrega quedan el 6 de octubre, salida a producción el 7 de octubre y soporte desde el 8 de octubre.
- Se sincronizaron la base local y `public-state.json`.
## Actualización PDD Robotina en octubre de 2026 (2026-10-05)
- Se agregaron 3 horas a `Actualización PDD - Robotina` para octubre de 2026.
- El valor se sincronizó en la base local y en `public-state.json`.
## Actualización del HTML de soporte (2026-10-05)
- Se incorporó la nueva versión de `assets/support/dashboard_alpina_2.html` cargada en el ambiente local.
- El archivo queda versionado para que el ambiente público utilice la misma información de soporte.

## Corrección de caché del estado público (2026-10-05)
- Se reforzó la carga de public-state.json con cache: no-store y una versión explícita para evitar que el ambiente público reutilice una copia anterior frente a localhost:3000.
- La verificación confirmó que ambos ambientes contienen 3 horas de Actualización PDD Robotina en octubre y 206.8 horas de UAT.

## Corrección del estado público frente a localhost:3000 (2026-10-05)
- Se regeneró `public-state.json` directamente desde `/api/data` del ambiente local.
- El resumen público queda alineado con el 3000: total 4390.6 h, Desarrollo 3335.3 h, Soporte 927.5 h, Actualización PDD 38 h y Actividades adicionales 89.8 h.
## Día adicional de UAT Robotina: 6 de octubre de 2026
- Se agregó el 6 de octubre como día adicional de Pruebas UAT, con 8 horas.
- UAT queda en 28 días y 214.8 horas.
- El cronograma posterior se desplazó un día hábil: aprobación y entrega el 7 de octubre, salida a producción el 8 de octubre y soporte desde el 9 de octubre.
- Se actualizó la base local y `public-state.json`.
## Día adicional de UAT Robotina: 7 de octubre de 2026
- Se agregó el 7 de octubre como día adicional de Pruebas UAT, con 8 horas.
- UAT queda en 29 días y 222.8 horas.
- El cronograma posterior se desplazó un día hábil: aprobación y entrega el 8 de octubre, salida a producción el 9 de octubre y soporte desde el 12 de octubre.
- Se actualizó la base local y `public-state.json`.
## Día no laborado en UAT Robotina: 8 de octubre de 2026
- Se marcó el 8 de octubre como columna gris de día perdido, replicando la regla aplicada al 30 de septiembre.
- Se agregó en la duración de UAT la nota: `No se realizan pruebas debido a que no se cuentan con casos para probar`.
- El cronograma posterior se desplazó un día hábil: aprobación y entrega el 9 de octubre, salida a producción el 12 de octubre y soporte desde el 13 de octubre.
- Se actualizó la base local y `public-state.json`.
## Día no laborado en UAT Robotina: 9 de octubre de 2026
- Se marcó el 9 de octubre como columna gris de día perdido, replicando la regla aplicada al 30 de septiembre y al 8 de octubre.
- Se agregó la misma nota de UAT: `No se realizan pruebas debido a que no se cuentan con casos para probar`.
- El cronograma posterior se desplazó un día hábil: aprobación y entrega el 12 de octubre, salida a producción el 13 de octubre y soporte desde el 14 de octubre.
- Se actualizó la base local y `public-state.json`.
## Corrección de alertas y festivo del 12 de octubre de 2026
- Se añadieron las alertas de UAT para el 8 y 9 de octubre con el mismo texto del día perdido del 30 de septiembre.
- El 12 de octubre se marcó como festivo y el cronograma se desplazó al siguiente día hábil.
- Aprobación y entrega quedan el 13 de octubre, salida a producción el 14 de octubre y soporte desde el 15 de octubre.
## Extensión visual del cronograma Robotina (2026-10-08)
- Se agregaron cinco días hábiles vacíos al final del calendario: 21, 22, 23, 26 y 27 de octubre de 2026.
- Las fechas se agregaron únicamente para visualización y no están asociadas a ninguna tarea ni suman horas.

## Correccion final: festivo y alertas UAT del 8 y 9 de octubre de 2026
- Se excluyo el 12 de octubre de 2026 del cronograma de Robotina por ser festivo.
- Se extendio visualmente la duracion de Pruebas UAT para que las alertas del 8 y 9 de octubre queden dentro de la tarea.
- Los dias 8 y 9 permanecen sin horas adicionales; solo muestran el estado y la alerta correspondiente.
## Alerta de dia perdido en UAT Robotina: 23 de octubre de 2026
- El 23 de octubre se mantiene como dia perdido: la columna queda gris y no suma horas.
- La alerta "No se realizan pruebas debido a que no se cuentan con casos para probar" se muestra dentro de la fila de Pruebas UAT.
- Se retiro la alerta de la fila de aprobacion y se conservaron los desplazamientos posteriores del cronograma.
## Pruebas UAT Robotina: 13 de octubre de 2026
- Se agrego el 13 de octubre como dia adicional de Pruebas UAT, con 8 horas.
- UAT queda en 30 dias y 230.8 horas.
- El cronograma posterior se desplazo un dia: aprobacion y entrega el 14 de octubre, salida a produccion el 15 de octubre y soporte desde el 16 de octubre.
- Se mantuvo el 12 de octubre excluido por ser festivo.
## D�as perdidos en UAT Robotina: 13 al 16 de octubre de 2026
- Se retir� la duraci�n efectiva del 13 de octubre; UAT queda en 29 d�as y 222.8 horas.
- Del 13 al 16 de octubre se aplic� la regla de d�a perdido: columnas grises, sin horas y alerta de que no se realizan pruebas por falta de casos.
- Las actividades posteriores se desplazaron al siguiente d�a h�bil: aprobaci�n y entrega el 19 de octubre, salida a producci�n el 20 de octubre y soporte desde el 21 de octubre.
## Extension visual del cronograma Robotina: 28 de octubre al 2 de noviembre de 2026
- Se agregaron cuatro dias habiles vacios al final del Gantt: 28, 29 y 30 de octubre, y 2 de noviembre.
- Las fechas se agregaron solo para visualizacion; no estan asociadas a ninguna tarea ni suman horas.
## Actualizacion del dashboard de soporte: octubre de 2026
- Se ajusto la barra de pestanas para permitir varias filas y evitar que las opciones finales queden ocultas por desplazamiento horizontal.
- Se agregaron registros de soporte de octubre para Feli, Cadenas de Compensacion, Nova, Cadenas de Compensacion - Makro y revision de estados de SAP en bots.
- Los nuevos registros incluyen incidentes, reuniones, requerimientos y ajustes de desarrollo con sus horas y observaciones.
## Ajuste de horas Robotina en octubre de 2026
- Actualizaci�n de PDD Robotina: se agrego 1 hora; octubre queda en 4 horas.
- Revisi�n Ciberseguridad Robotina: se agregaron 2 horas para octubre.
- Los totales quedaron en 39 horas para Actualizaci�n PDD y 91.8 horas para Actividades adicionales.
## Correccion de inicio del cronograma Robotina: 20 de octubre de 2026
- Se ajusto el cronograma para que aprobacion y entrega inicien el 20 de octubre.
- Salida a produccion queda el 21 de octubre y soporte inicia el 22 de octubre.
## Actividad de empalme Robotina: 20 de octubre de 2026
- Se agrego la actividad "Empalme Nuevo desarrollador" encima de Pruebas UAT, con inicio el 20 de octubre y 8 horas.
- Las actividades posteriores se desplazaron un dia: aprobacion y entrega el 21 de octubre, salida a produccion el 22 de octubre y soporte desde el 23 de octubre.
- Se corrigio la sintaxis JavaScript de la nueva fila para restablecer la navegacion del dashboard.
## Extension del empalme Robotina: 21 de octubre de 2026
- La actividad "Empalme Nuevo desarrollador" se amplio a los dias 20 y 21 de octubre, con un total de 16 horas.
- Las actividades posteriores se desplazaron un dia adicional: aprobacion y entrega el 22 de octubre, salida a produccion el 23 de octubre y soporte desde el 26 de octubre.
- Se restauro y sincronizo la informacion completa de las filas de Robotina despues del ajuste.
## Extension del empalme Robotina: 22 de octubre de 2026
- La actividad "Empalme Nuevo desarrollador" se amplio a los dias 20, 21 y 22 de octubre, con un total de 24 horas.
- Las actividades posteriores se desplazaron un dia adicional: aprobacion y entrega el 23 de octubre, salida a produccion el 26 de octubre y soporte desde el 27 de octubre.
## Extension visual del cronograma Robotina: 5 al 10 de noviembre de 2026
- Se agregaron cuatro dias habiles vacios al final del Gantt: 5, 6, 9 y 10 de noviembre.
- Las fechas son solo de referencia visual; no estan asociadas a ninguna tarea ni suman horas.
## Responsable de Robotina: Angel Gabriel Sabino
- La tarjeta de avance y la pestaña de proyectos muestran a **Angel Gabriel Sabino** como responsable de ROBOTINA.
- La notificacion semanal conserva temporalmente el responsable y correo anteriores hasta confirmar el correo corporativo de Angel Gabriel.
## Dia perdido en UAT Robotina: 27 de octubre de 2026
- El 27 de octubre se aplico la misma regla del 26: columna gris, alerta dentro de **Pruebas UAT** y cero horas contabilizadas.
- Las actividades posteriores se desplazaron un dia: aprobacion y entrega quedan en el 28 de octubre, salida a produccion el 29 de octubre y soporte desde el 30 de octubre.
- Se agrego el 11 de noviembre como fecha vacia para mantener visible el cronograma extendido.
## Dia perdido en UAT Robotina: 28 de octubre de 2026
- El 28 de octubre se aplico la misma regla del 27: columna gris, alerta dentro de **Pruebas UAT** y cero horas contabilizadas.
- Las actividades posteriores se desplazaron un dia: aprobacion y entrega quedan en el 29 de octubre, salida a produccion el 30 de octubre y soporte desde el 2 de noviembre.
- Se agrego el 12 de noviembre como fecha vacia para mantener visible el cronograma extendido.
## UAT Robotina: dias perdidos del 29 y 30 de octubre de 2026
- El 29 y 30 de octubre quedan como dias perdidos: columnas grises, alerta dentro de **Pruebas UAT** y sin horas.
- La barra azul de UAT no muestra duracion entre el 20 y el 28 de octubre; el 3 de noviembre conserva la unica jornada activa agregada.
## UAT Robotina y festivo del 2 de noviembre de 2026
- Se agrego una jornada de **Pruebas UAT** el 3 de noviembre con 8 horas.
- El 2 de noviembre se excluyo del Gantt por ser festivo y las tareas posteriores se desplazaron un dia adicional.
- Aprobacion y entrega quedan el 4 de noviembre, salida a produccion el 5 de noviembre y soporte desde el 6 de noviembre.
## Validacion visual de UAT Robotina al 3 de noviembre de 2026
- El 3 de noviembre es el unico dia del tramo con duracion azul visible en **Pruebas UAT**, con 8 horas.
- Del 20 al 30 de octubre no se muestran horas azules de UAT ni se suman horas por dias no trabajados; el 2 de noviembre permanece excluido por festivo.
## Dias perdidos de UAT Robotina: 4 al 6 de noviembre de 2026
- Los dias 4, 5 y 6 de noviembre quedan con columna gris, alerta dentro de **Pruebas UAT** y cero horas contabilizadas porque no se cuenta con casos para procesar.
- El cronograma posterior se desplaza tres dias: aprobacion y entrega quedan el 9 de noviembre, salida a produccion el 10 de noviembre y soporte inicia el 11 de noviembre.
## Publicacion del ajuste UAT de noviembre (2026-11-04)
- Se publico la configuracion de los dias perdidos del 4 al 6 de noviembre junto con el estado sincronizado de la API.
## Dias perdidos de UAT Robotina: 9 al 13 de noviembre de 2026
- Los dias 9, 10, 11, 12 y 13 de noviembre quedan con columna gris, alerta dentro de **Pruebas UAT** y cero horas contabilizadas porque no se cuenta con casos para procesar.
- El cronograma posterior se desplaza cinco dias laborables: aprobacion y entrega quedan el 16 de noviembre, salida a produccion el 17 de noviembre y soporte inicia el 18 de noviembre.
## Extension visual del cronograma Robotina (2026-11-10)
- Se agregaron cinco fechas vacias al final del Gantt, sin asociarlas a ninguna actividad: 25, 26, 27 y 30 de noviembre, y 1 de diciembre de 2026.
## Festivo y jornada UAT Robotina del 16 y 17 de noviembre de 2026
- El 16 de noviembre se excluye del Gantt como festivo y no suma horas.
- El 17 de noviembre se agrega como jornada activa de **Pruebas UAT** con 8 horas.
- El cronograma posterior se desplaza dos dias: aprobacion y entrega quedan el 18 de noviembre, salida a produccion el 19 de noviembre y soporte inicia el 20 de noviembre.
## Actualizacion del HTML de soporte (2026-11-17)
- Se cargo un nuevo HTML de soporte desde el servidor local `3000` y se actualizo la version de carga del dashboard para evitar cache en produccion.
## Dias perdidos de UAT Robotina: 18 al 20 y 23 de noviembre de 2026
- Los dias 18, 19, 20 y 23 de noviembre quedan con columna gris, la misma alerta del 13 de noviembre y cero horas contabilizadas porque no se cuenta con casos para procesar.
- El cronograma posterior se desplaza cuatro dias en total: aprobacion y entrega quedan el 24 de noviembre, salida a produccion el 25 de noviembre y soporte inicia el 26 de noviembre.
- Se agregaron cinco fechas vacias al final del Gantt: 2, 3, 4, 7 y 8 de diciembre, sin asociarlas a ninguna actividad.
## Actualizacion del HTML de soporte y Robotina Fase 2 (2026-11-23)
- Se cargo un nuevo HTML de soporte desde el servidor local `3000` y se actualizo la version de carga para evitar cache en produccion.
- La tarjeta **ROBOTINA - FASE 2** incorpora el flujo de actualizacion de usuario en Susi cuando el usuario ya existe; actualmente el Bot reasigna el caso a la mesa de ayuda.
## Nuevas tarjetas de migracion a Python (2026-11-24)
- Se agrego en **Proximos** la tarjeta **Migracion Feli - Python**, con el detalle: migracion a Python del bot actual, incorporando las nuevas reglas de negocio segun la funcionalidad.
- Se agrego la tarjeta **Migracion Nova - Python**, con el detalle: migracion a Python del bot actual.
- Se agrego la tarjeta **Migracion Robotina - Python**, con el detalle: migracion a Python del bot actual.
## Actualizacion de tarjetas de migracion a Python (2026-11-24)
- Se agrego en **Proximos** la tarjeta **Migracion La Monita - Python**, con el detalle: migracion a Python del bot actual.
- Se retiro el item **Migracion del Bot a Python** de la tarjeta **La Monita Fase 2**.
## Actividades adicionales de La Monita 2.0 Bajas (2026-11-30)
- Se agregaron **Creacion de PDD La Monita 2.0 Bajas** y **Sesion de Levantamiento La Monita 2.0 Bajas**, con 1 hora cada una en noviembre.
- Se actualizo el calculo central del reporte para incluir ambas actividades en los totales mensuales; noviembre refleja 2.0 horas adicionales.
## Ajuste de detalle FELI - FASE 2 (2026-11-30)
- Se actualizo el punto de la tarjeta de **FELI - FASE 2** de **Inclusión del flujo para crear materiales HALL** a **Inclusión del flujo para crear materiales HALLB**.
