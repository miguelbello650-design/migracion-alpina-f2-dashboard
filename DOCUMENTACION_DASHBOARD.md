# Documentacion tecnica y funcional del Dashboard

## 1. Proposito

El Dashboard de Seguimiento Alpina centraliza cronogramas RPA, estados, responsables, avances, horas consumidas y soporte operativo.

Permite:

- Consultar NOVA, FELI, ROBOTINA y Migracion Google - BOT NOVA.
- Revisar el Gantt individual de cada proyecto.
- Diferenciar tareas finalizadas, en curso, planificadas, hitos y dias sin avance.
- Consultar horas por proyecto, bloque, mes y actividad adicional.
- Comparar horas contratadas, consumidas y restantes.
- Cargar un HTML de soporte y adaptar su informacion al Dashboard.
- Generar el reporte semanal para Outlook.
- Exportar el reporte de horas.
- Trabajar localmente con SQLite y publicar cambios estaticos en GitHub Pages.

## Estado vigente (2026-08-06)

- El Dashboard tiene cuatro pestanas principales: GENERALIDADES, RESUMEN, SEGUIMIENTO A DESARROLLO y SEGUIMIENTO A SOPORTE.
- SEGUIMIENTO A DESARROLLO conserva PROYECTOS, % AVANCE y REPORTE DE HORAS.
- GENERALIDADES y RESUMEN reutilizan las vistas del HTML de soporte sin mostrar sus pestanas internas como pestanas principales de soporte.
- El HTML de soporte se carga, valida y persiste desde localhost:3000; el archivo versionado en assets/support es el que se publica despues del commit y push.
- Las graficas y porcentajes tienen animaciones de entrada al cambiar de pestana o recargar, mantienen sus filtros independientes y se adaptan a pantallas pequenas.
- Los Gantt mantienen estados, festivos, alertas, hitos y tooltips responsive; las alertas cercanas al final se anclan hacia el interior para que su texto no se corte.
- Existen dos correos automatizados independientes: el reporte semanal RPA y el reporte de consumo de horas.

## 2. Navegacion y funcionalidades

### 2.1 Pestañas principales

La interfaz tiene GENERALIDADES, RESUMEN, SEGUIMIENTO A DESARROLLO y SEGUIMIENTO A SOPORTE.

SEGUIMIENTO A DESARROLLO contiene PROYECTOS, % AVANCE y REPORTE DE HORAS. La seleccion de pestaña se conserva en localStorage durante una recarga.

### 2.2 Generalidades y Resumen

GENERALIDADES muestra la vista Generalidades del HTML de soporte cuando existe. Esta vista se controla desde la pestana principal y no se repite como subpestana de soporte.

RESUMEN muestra:

- CONSUMO DE HORAS.
- Horas Contratadas vs Horas Restantes.
- Distribucion por bloque.
- Horas por mes.
- Horas de desarrollo por proyecto.
- Resumen de soporte proveniente del HTML cargado.

La subpestana Resumen del HTML se visualiza en esta pestana principal. El filtro de desarrollo inicia en Todos los meses al recargar y no modifica las graficas independientes de soporte ni las graficas de consumo.

### 2.3 Proyectos
### 2.3 Proyectos

Las tarjetas se agrupan en Finalizados, En proceso y Proximos. Muestran nombre, icono, responsable, estado y detalle. Al seleccionar el nombre de un proyecto con Gantt se abre su cronograma.

Las tarjetas tienen movimiento vertical, sombra y transicion suave al pasar el cursor.

### 2.4 Porcentaje de avance

Las tarjetas muestran porcentaje total, responsable, hito de salida a produccion, fases, porcentaje por fase, horas ejecutadas, horas en curso y horas totales.

Los porcentajes se animan desde 0 hasta el valor calculado al cargar la pagina o volver a la pestaña. Se respeta prefers-reduced-motion.

Una tarea con inProgress:true permanece en curso aunque su fecha ya haya pasado.

### 2.5 Reporte de horas

Muestra filtro mensual, distribucion por bloque, horas por mes, horas de desarrollo por proyecto, horas contratadas versus restantes, detalle de Desarrollo, Soporte, Actualizacion PDD y Actividades adicionales, y exportacion a Excel.

La constante actual de horas contratadas es 4320. La logica comun esta en reporte-horas.js y es reutilizada por la grafica y por el endpoint /api/data.

### 2.6 Gantt

El Gantt se construye con HTML, CSS y JavaScript nativo. Contiene fases, actividades, responsables, horas, dias, fechas, barras, hitos, notas, alertas y dias omitidos.

Colores: verde finalizada, azul en curso, amarillo hito o salida a produccion y gris dia sin avance o bloqueado.

Las alertas se ubican sobre la duracion. El calendario excluye fines de semana y festivos definidos en dateStrs. Las tareas finalizadas pueden detener el calendario en su ultima actividad.

## 3. Arquitectura

### 3.1 Frontend

El frontend es monolitico y no usa framework. index.html contiene la interfaz, CSS y JavaScript. No usa React, Svelte, Vue, bundler ni librerias externas de graficas. Usa SVG, CSS, Grid, Flexbox, media queries y APIs nativas del navegador.

Los logos estan en assets/logos y el video en assets/video.

### 3.2 Backend local

server.js es un servidor HTTP Node para localhost:3000. Sirve la pagina y assets permitidos, expone la API, sincroniza SQLite y guarda el HTML de soporte.

db.js encapsula SQLite, crea tablas, siembra datos iniciales y expone operaciones de lectura, reemplazo y actualizacion.

reporte-horas.js es un modulo reutilizable de calculo.

### 3.3 Persistencia

database.db contiene gantt_rows, static_monthly, proyectos, gantt_notes y configuracion auxiliar.

La base local no es una fuente publica compartida y esta excluida del repositorio junto con sus archivos WAL.

Al iniciar el servidor se crea la estructura y se siembran datos desde index.html cuando la base aun no esta inicializada. Luego el navegador puede cargar el estado desde /api/data.
## 4. Modelo de datos

### 4.1 Tarea de Gantt

Una fila de Gantt usa estos campos:

- phase: fase.
- task: actividad.
- resp: responsable.
- hours y days: esfuerzo.
- fixedIdx y fixedEndIdx: indices de inicio y fin en GANTT_DATES.
- skipIndices: fechas que no cuentan.
- notesIdx: fechas con alerta.
- milestone: hito.
- inProgress: estado en curso.

La jornada definida es de 8 horas. Por eso 16 dias equivalen a 128 horas y 200 horas equivalen a 25 dias laborales.

### 4.2 Horas mensuales

STATIC_MONTHLY almacena valores que no siempre se derivan directamente de una fila de Gantt:

- Soporte.
- Actualizacion PDD.
- Actividades adicionales.
- Horas fijas o historicas.
- Proyectos finalizados con valores bloqueados.

### 4.3 Proyectos

Un proyecto puede tener key, name, icon, responsable, color, status, progress, hours, desc, startDate y endDate.

Los proyectos estaticos y las filas de Gantt se combinan al renderizar las tarjetas.

## 5. API local

URL base: http://127.0.0.1:3000

### GET /api/data

Devuelve ganttRows, staticMonthly, proyectos, ganttNotes, ganttDates y reporteHoras.

reporteHoras usa la misma funcion de calculo de la grafica y contiene contratadas, consumidas, restantes, porcentaje, desarrollo y soporte.

### GET /api/dates

Devuelve las fechas actuales del calendario.

### GET /api/data/gantt/:bot

Devuelve filas de nova, feli, robotina o googlenova.

### POST /api/sync/gantt

Reemplaza las filas de Gantt recibidas.

### POST /api/sync/static

Reemplaza horas mensuales estaticas.

### POST /api/sync

Sincroniza Gantt y horas mensuales en una sola llamada.

### POST /api/support-html

Guarda el HTML recibido en assets/support/dashboard_alpina_2.html. Acepta hasta 1 MB y valida que exista una etiqueta html.

Estas rutas POST son locales y no tienen autenticacion propia; no deben exponerse a Internet.



En GitHub Pages no existe server.js ni esta API; el ambiente publico consume los archivos estaticos versionados. /api/support-html, /api/sync/gantt, /api/sync/static y /api/sync son rutas locales de administracion.
## 6. HTML de soporte

El HTML de soporte es una fuente externa de informacion operativa que conserva una estructura de datos compatible, principalmente MESES y DATA. Los registros pueden incluir nombre, fecha, estado, descripcion, horas y observaciones; tambien puede incluir vistas Generalidades, Bots 2NV y Proyecto Makro.

Al cargarlo en localhost:3000, el Dashboard:

1. Valida que exista una etiqueta html y que se puedan leer las estructuras de datos esperadas.
2. Guarda el contenido en assets/support/dashboard_alpina_2.html mediante POST /api/support-html.
3. Conserva una copia de conveniencia en localStorage para la sesion local.
4. Renderiza el contenido dentro de un iframe con sandbox y fondo transparente.
5. Fuerza el tema claro y oculta header, navegacion y footer originales para mantener el look and feel del Dashboard.
6. Mantiene las subpestanas del Dashboard y envia postMessage al iframe para abrir la vista solicitada.
7. Calcula las horas de la pestana seleccionada y sincroniza el valor del mes con STATIC_MONTHLY.soporte.
8. Reutiliza el HTML para GENERALIDADES y para la vista Resumen de la pestana principal.

Las subpestanas de SEGUIMIENTO A SOPORTE son los meses disponibles, Bots 2NV y Proyecto Makro. La vista Resumen del HTML se muestra en RESUMEN y Generalidades se muestra en la pestana principal GENERALIDADES.

Los botones Cargar HTML y Restablecer solo se muestran y funcionan en localhost:3000. En el ambiente publico se ocultan y el visitante solo consume el archivo versionado que se publico.

### Estructura y restricciones

- El payload tiene un limite de 1 MB.
- El HTML debe ser confiable y conservar las variables esperadas.
- El contenido se escapa cuando se genera HTML nativo del Dashboard.
- El iframe se ejecuta con sandbox y comunica horas mediante postMessage.
- La carga local no publica por si sola: requiere validar, versionar el archivo, hacer commit y hacer push a main.
## 7. Calculo de horas

El flujo comun es:

1. Convertir fechas.
2. Identificar meses.
3. Distribuir horas por dias efectivos.
4. Excluir skipIndices.
5. Separar ejecutadas y en curso.
6. Aplicar valores estaticos.
7. Sumar Desarrollo, Soporte, Actualizacion PDD y Actividades adicionales.
8. Calcular consumidas.
9. Calcular restantes.
10. Calcular porcentaje.

Reglas:

- inProgress evita que una tarea pasada se marque automaticamente como completada.
- Los valores bloqueados prevalecen cuando existen.
- La presentacion usa una decimal.
- La jornada es de 8 horas por dia.
- Horas contratadas es 4320.

## 8. Correos automatizados

El proyecto maneja dos correos independientes. Ambos pueden ejecutarse semanalmente desde tareas del PC, Outlook o el agente, pero tienen fuentes, asuntos y objetivos diferentes.

### 8.1 Reporte de consumo de horas

- Script: agente/reporte_horas.py.
- Fuente: GET del `public-state.json` publicado en GitHub Pages, con parámetro de cache para obtener la versión más reciente.
- Usa directamente reporteHoras, que contiene contratadas, consumidas, restantes, porcentaje, desarrollo y soporte.
- Valida que desarrollo + soporte coincida con consumidas; no recalcula esos valores con una logica paralela.
- Genera logos 2NV y Alpina, barra de consumo, KPIs de Desarrollo y Soporte, mensaje de umbral y cierre del correo.
- Si el consumo llega al 80 por ciento, genera el asunto y mensaje de alerta; si no, genera el reporte informativo.
- Escribe agente/asunto_horas.txt, agente/reporte_horas.html y agente/reporte_horas.log.
- El script prepara el asunto y el cuerpo; la entrega depende del flujo de Outlook configurado en el entorno.

### 8.2 Reporte semanal RPA

- El generador que prepara el correo para Power Automate es `agente/enviar_semanal.py`. La entrada `enviar_semanal.py` de la raíz llama al mismo generador. `generar-correo-semanal.js` se conserva como vista previa histórica independiente.
- El generador consulta `http://127.0.0.1:3000/api/data` sin caché. Los proyectos de Desarrollo usan `ganttRows` y `ganttDates`; **Migración Orión** usa `migrationPlan` y `migrationWorkdays`, las mismas fuentes del dashboard para Núcleo común, Nova, Feli y La Monita.
- El corte usa el calendario de Bogotá y la semana de lunes a viernes. Las actividades sin fecha no se cuentan en la semana. Una entrega de Orión aparece cuando la última tarea calendarizada termina dentro de la semana y no hay tareas de cierre sin fecha.
- El formato ejecutivo muestra proyectos con actividad, entregas e hitos con fecha y estado y una línea por proyecto, separada en Desarrollo y Migración Orión. El detalle de tareas queda en el dashboard. El HTML usa tablas de presentación, estilos inline, los logos de 2NV y Alpina y la firma PMAUTOMATION.
- La salida sigue siendo `agente/asunto_semanal.txt` y `agente/reporte_semanal.html`. El generador no envía correos ni cambia el asunto, los destinatarios o la frecuencia del flujo.
- Vista previa aislada: `python -B enviar_semanal.py --date 2026-12-15 --output-dir output/weekly-report-executive`. Pruebas: `python -B -m unittest discover -s agente/tests -p test_weekly_report.py`. Se verificó en Chromium de escritorio y móvil con imágenes bloqueadas; no se hicieron envíos ni pruebas en clientes reales de correo.

### 8.3 Outlook, scheduler y firma

- outlook_client.py soporta Microsoft Graph, SMTP Office 365 y Dry Run.
- email_generator.py usa una plantilla HTML si existe y un fallback HTML si no existe.
- scheduler.py configura el dia, hora, minuto y zona horaria desde agente/config/config.yaml y revisa trabajos pendientes cada 30 segundos.
- Las tareas programadas de Windows, Power Automate y el scheduler Python son capas independientes; se debe definir un unico responsable del envio para evitar duplicados o diferencias de horario.
- La plantilla agrega el cierre Quedo atento a los comentarios; la firma nativa depende de la configuracion de Outlook.
- Las credenciales de Graph o SMTP se cargan por variables de entorno y nunca se versionan.
## 9. Persistencia y sincronizacion

Al iniciar server.js:

1. Se abre database.db.
2. Se crean tablas si no existen.
3. Se siembran datos desde index.html en la primera ejecucion.
4. El navegador consulta /api/data.
5. El estado SQLite puede reemplazar los arreglos iniciales del HTML.

Los comandos administrativos pueden cambiar fechas, estados, horas, alertas, dias omitidos y horas estaticas. El estado se guarda en localStorage y SQLite.

La fuente publicable debe conservar los cambios en archivos versionados. No depender unicamente de localStorage o database.db.
## 10. Respaldos

Ejecutar:

    node backup-database.js

El script copia database.db con la API de backup de SQLite, guarda el archivo en backups, usa timestamp y elimina respaldos con mas de 30 dias.

Hacer respaldo antes de cambios masivos o sincronizaciones de datos.

## 11. Seguridad y limitaciones

Medidas actuales:

- Secretos por variables de entorno.
- Limite de 1 MB para HTML recibido.
- Escape de valores del soporte.
- iframe sandbox.
- Servidor local atado a 127.0.0.1.
- Restriccion de rutas servidas.
- Respaldos con retencion.

Limitaciones:

- Los POST locales no tienen autenticacion.
- La contrasena administrativa local usa localStorage y no reemplaza un sistema de identidad.
- GitHub Pages es estatico y no ejecuta server.js.
- SQLite y localStorage no se comparten entre ambientes.
- El HTML de soporte debe ser confiable.
- Los cambios solo guardados en SQLite no se publican automaticamente.
- El scheduler depende de la zona horaria y del proceso que lo mantenga activo.

## 12. Local versus publico

### Local

- http://localhost:3000
- Ejecuta server.js.
- Usa SQLite.
- Permite cargar y restablecer HTML.
- Permite sincronizar datos.
- Puede ejecutar el agente y probar el API.

### Publico

- GitHub Pages desde main.
- Sirve archivos estaticos.
- No ejecuta Node ni SQLite.
- No comparte localStorage con el ambiente local.
- Requiere commit y push de archivos versionados.
- Puede necesitar recarga sin cache despues de un despliegue.

Para publicar un HTML de soporte:

1. Cargarlo localmente.
2. Validar vista, datos y horas.
3. Confirmar cambio en assets/support/dashboard_alpina_2.html.
4. Confirmar que los datos necesarios estan en archivos versionados.
5. Hacer commit.
6. Hacer push a main.
7. Esperar GitHub Pages.
8. Validar la URL publica.

## 13. Ejecucion

Requisitos:

- Node.js.
- better-sqlite3.
- Python 3.12 o compatible para el agente.
- Dependencias de agente/requirements.txt.

Instalar Node:

    npm install

Levantar servidor:

    node server.js

o:

    .\start.ps1

Abrir:

    http://localhost:3000

API:

    http://127.0.0.1:3000/api/data

Pruebas Python:

    cd agente
    python -m pytest

## 14. Archivos principales

| Archivo | Responsabilidad |
|---|---|
| index.html | Interfaz completa, datos iniciales, Gantt, graficas y logica del navegador |
| reporte-horas.js | Calculo compartido de consumo |
| server.js | Servidor local y API |
| db.js | Persistencia y sincronizacion SQLite |
| database.db | Estado local de ejecucion |
| backup-database.js | Respaldos |
| generar-correo-semanal.js | Correo semanal Node |
| agente/src/dashboard_client.py | Cliente Python del API |
| agente/src/data_processor.py | Agrupacion de tareas |
| agente/src/email_generator.py | Generacion del correo |
| agente/src/outlook_client.py | Graph API, SMTP y Dry Run |
| agente/src/scheduler.py | Programacion semanal |
| agente/config/config.yaml | Configuracion del agente |
| assets/support/dashboard_alpina_2.html | HTML de soporte publicado |
| assets/logos | Logos |
| assets/video | Video de fondo |
| DOCUMENTACION.md | Historial cronologico |
| DOCUMENTACION_DASHBOARD.md | Documento funcional y tecnico maestro |

## 15. Convenciones de mantenimiento

- Trabajar primero en local.
- No hacer push a main sin solicitud explicita.
- Mantener la misma funcion de calculo para UI y API.
- Revisar indices de fechas despues de mover tareas.
- Mantener inProgress cuando el dia aun no termina.
- No contar festivos como trabajo.
- Guardar archivos en UTF-8.
- No versionar secretos, logs, bases locales ni archivos generados.
- Ejecutar git diff --check antes del commit.
- Validar local, API, graficas y correo antes de publicar.

## 16. Checklist previo a publicar

- [ ] localhost:3000 carga.
- [ ] La vista modificada abre.
- [ ] Gantt, fechas, horas y estados son correctos.
- [ ] Tareas en curso aparecen azules.
- [ ] Tareas terminadas aparecen verdes.
- [ ] Festivos no cuentan.
- [ ] Porcentajes y animaciones funcionan.
- [ ] El filtro inicia en Todos los meses.
- [ ] Horas contratadas coincide con distribucion por bloque.
- [ ] /api/data entrega reporteHoras.
- [ ] HTML de soporte carga en local.
- [ ] Las horas de soporte se reflejan.
- [ ] El correo genera asunto y cuerpo.
- [ ] No hay secretos ni archivos generados en el commit.
- [ ] git diff --check no reporta errores.
- [ ] Se reviso el commit antes del push.

## 17. Flujo operativo

1. Recibir el cambio solicitado.
2. Actualizar el ambiente local.
3. Verificar visual y funcionalmente.
4. Actualizar DOCUMENTACION.md con el historial.
5. Actualizar este documento solo si cambia la arquitectura o una funcionalidad transversal.
6. Esperar solicitud explicita de push.
7. Publicar en main.
8. Validar el ambiente publico.


## Actualización reciente (2026-09-02)

- Robotina: Pruebas UAT se extendió hasta el 2 de septiembre de 2026, con 14 días y 103.3 horas.
- Las actividades posteriores se desplazan un día conservando alertas, estados y datos históricos.
- Se actualizó la alerta de UAT para indicar una extensión de 8 días.

## Actualización reciente (2026-09-16)

- Robotina: Pruebas UAT se extendió hasta el 16 de septiembre de 2026; las actividades posteriores quedan pendientes desde el 17 de septiembre.
- La tarjeta de avance conserva el cálculo por fases: Estructura 100%, Gestión Usuarios 99%, Cierre 42% y avance total 80%.
- Se corrigió la animación de porcentajes para no reutilizar valores anteriores almacenados en data-progress-target.
- Las alertas del 15 y 16 de septiembre mantienen el mismo texto y el tooltip evita repetir mensajes idénticos.
- El orden de meses se calcula numéricamente para evitar que octubre aparezca antes de febrero.
## Actualización reciente (2026-09-17)

- Robotina: Pruebas UAT se separan en dos tramos, hasta el 15 y nuevamente el 17 de septiembre; el 16 queda como día gris sin actividad.
- La alerta del 16 indica que no se realizan pruebas por falta de casos, y el 17 registra la reanudación con casos nuevos.
- El corte diario incluye las 8 horas del 17 como horas en curso; no suma el 16 ni las actividades posteriores.
- El lanzador local ejecuta Node oculto para que cerrar una ventana auxiliar no detenga el servidor en el puerto 3000.
## Actualización reciente (2026-09-24)

- Robotina: Pruebas UAT mantiene duración visual hasta el 28 de septiembre de 2026; los días 17, 18, 21, 22, 23, 24 y 25 quedan grises sin actividad ni horas.
- La alerta de reanudación con casos nuevos permanece ubicada el 16 de septiembre.
- El total de UAT queda en 25 días y 190.8 horas, con un día activo agregado el 28 de septiembre.
- El cronograma posterior se desplaza un día: aprobación y entrega quedan el 29, salida a producción el 30 y soporte inicia el 1 de octubre.
- El HTML de soporte incorpora los registros recientes de septiembre y actualiza el seguimiento de Bots Cadenas de compensación.
- Se agregan cinco fechas laborables vacías para visualización al final del cronograma: 5, 6, 7, 8 y 9 de octubre de 2026.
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

## Migraciones a Python en proceso (2026-12-02)
- Se activaron como proyectos en proceso **Migración Nova - Python**, **Migración Feli - Python** y **Migración La Monita - Python**.
- Se incorporaron sus tarjetas de avance y cronogramas detallados desde los archivos de estimación Excel.
- Cada actividad conserva sus horas totales visibles y días con dos decimales; la secuencia consume jornadas de máximo 8 horas.
- Los cronogramas inician el 10 de diciembre de 2026, excluyen fines de semana y festivos, y marcan **Paso a producción** como hito con duración amarilla y bandera.
- El responsable de los tres proyectos es **Equipo Orión**.
- La pestaña **% Avance** separa automáticamente los proyectos en curso de los finalizados; los proyectos al 100% pasan al bloque de finalizados.
- Se regeneró `public-state.json` desde el API del ambiente local y se actualizó la versión de carga para evitar cache en producción.
- Se hizo única la URL de carga de `public-state.json` en cada apertura para evitar que el navegador conserve una versión anterior del estado público.
- Se corrigió la carga pública para no ejecutar los ajustes locales de Robotina después de leer `public-state.json`; el ambiente público conserva ahora el reporte recibido del API publicado.
## Márgenes de contingencia en migraciones a Python (2026-12-02)
- Se agregaron **10.8 horas** a las tareas de **Desarrollo** de **Migración Nova - Python**, con total actualizado a **82.0 horas**.
- Se agregaron **8.4 horas** a las tareas de **Desarrollo** de **Migración La Monita - Python**, con total actualizado a **64.1 horas**, conforme al Excel.
- Se agregaron **9.7 horas** a las tareas de **Desarrollo** de **Migración Feli - Python**, con total actualizado a **73.9 horas**.
- Las horas adicionales se distribuyen dentro de Desarrollo y desplazan secuencialmente las fechas posteriores del Gantt.
## Corrección de etiquetas en Gantt (2026-12-02)
- Se corrigió la fase **Diseño** en los tres Gantt de migración para conservar la ñ.
- En los tres Gantt de **Migración a Python** se eliminó la referencia a Outlook de la tarea de lectura de correo; se conserva únicamente Gmail.
## Ajuste de UAT Robotina y desplazamiento de migraciones (2026-12-02)
- Se agregó una jornada activa de **Pruebas UAT** para Robotina el 1 de diciembre, manteniendo la jornada realizada del 17 de noviembre como un bloque separado.
- Los días 2, 3 y 4 de diciembre quedan como días perdidos: columna gris, alerta por falta de casos y cero horas.
- Las actividades posteriores de Robotina se desplazaron al siguiente día laborable.
- Los tres Gantt de Migración a Python ahora inician el jueves 10 de diciembre de 2026.
## Festivo Robotina: 8 de diciembre de 2026
- El 8 de diciembre se excluyó del Gantt de Robotina como día festivo de Colombia.
- No se muestran actividades ni horas en esa columna; las tareas posteriores continúan en la siguiente fecha laborable.
## Actualización del HTML de soporte desde el ambiente local (2026-12-07)
- Se incorporó el HTML cargado desde el ambiente local `3000` en `assets/support/dashboard_alpina_2.html`.
- Se conservaron las actualizaciones de datos y el mes de diciembre en el reporte de soporte.
- Se actualizó el parámetro de versión del recurso para evitar que el ambiente público reutilice el HTML anterior en caché.
## Flujo de consumo de horas y reporte para Power Automate (2026-12-10)
- El generador `agente/reporte_horas.py` ahora identifica el contrato vigente y dirige el consumo al **Contrato 2 (1300 h)** una vez agotado el contrato inicial.
- El correo generado para Power Automate incluye el resumen completo de consumo: contrato activo, contratos definidos, porcentaje, horas restantes, bloques del dashboard y horas por mes.
- Se actualizó `agente/reporte_horas.html`, que es el HTML consumido por el flujo, con la lectura actual de **247.6 h consumidas**, **1052.4 h restantes** y **19.0%** del Contrato 2.
## Sincronización del estado público (2026-12-10)
- Se regeneró la sección `reporteHoras` de `public-state.json` con el resumen actual del API local, incluyendo el Contrato 2 y diciembre de 2026.
- Se actualizó el identificador de versión de la URL de `public-state.json` para forzar una descarga nueva en GitHub Pages.
## Ajuste de presentación del correo de consumo (2026-12-10)
- Se distribuyeron uniformemente las leyendas del contrato con sus valores.
- Se retiró únicamente la sección **Horas por mes** del HTML enviado por Power Automate.
- Se conservaron el resumen por bloques, el consumo del Contrato 2 y la información de contratos.

## Diseño Executive Corporate para el correo de consumo (2026-12-10)

- `agente/reporte_horas.py` presenta el porcentaje del contrato vigente, los indicadores de horas contratadas, consumidas y restantes, el desglose por bloque y los contratos definidos. Conserva los logos de 2NV y Alpina, el corte, los avisos de consumo y la firma.
- El correo usa tablas de presentación y estilos inline. Las barras indican consumo en azul y disponibilidad en verde; las cifras también se muestran como texto. No se incorpora JavaScript ni se vuelve a incluir la tabla **Horas por mes**.
- Se conserva el flujo de Power Automate: el generador lee `/api/data` del dashboard local y escribe `agente/reporte_horas.html` y `agente/asunto_horas.txt`. No cambian las fórmulas, el asunto, los destinatarios ni la frecuencia.
- Se verificaron cifras, asunto y legibilidad a 390 px con imágenes bloqueadas en Chromium, sin realizar envíos. La comprobación en clientes reales de Outlook y Gmail queda pendiente.
- La Skill personal `executive-html-email-designer` documenta el flujo de diseño, aprobación y validación; no es una dependencia de ejecución del proyecto.

## Sincronización de visualizaciones con GitHub Pages (2026-12-10)

- El dashboard público incorpora las mejoras del 3000 en las gráficas de consumo, horas mensuales, desarrollo y soporte, incluida la selección de meses y las transiciones lentas.
- El resumen espera la carga inicial de los datos antes de dibujar las gráficas. Los valores duplicados de soporte no reinician las animaciones.
- Se actualiza `public-state.json` con la misma estructura publicada y los datos vigentes de `/api/data`. El estado público y el HTML de soporte se solicitan con una nueva versión. Los totales acumulados y por contrato no cambian.

## Ajuste de UAT Robotina e inicio de migraciones Python (2026-12-14)

- Se agregó una jornada de **8 horas de Pruebas UAT** a Robotina el lunes 14 de diciembre de 2026; el total de UAT queda en **277.8 horas**.
- El cierre de Robotina se desplazó un día hábil: aprobación y entrega quedan el 15 de diciembre, salida a producción el 16 y estabilización del 17 al 23 de diciembre.
- Los Gantt de Migración Nova, Feli y La Monita a Python inician el miércoles 16 de diciembre de 2026. Se conserva la secuencia de tareas, horas de Excel y exclusión de fines de semana y festivos.
- El estado público `public-state.json` se sincroniza desde `/api/data` para Robotina y los tres Gantt de migración; se renueva el identificador de caché del dashboard.
- El resumen público `reporteHoras` también se actualiza desde `/api/data`: las 8 h de UAT dejan diciembre en **43.0 h**, el acumulado en **4575.6 h** y el Contrato 2 en **255.6 h consumidas**.

## Carga del HTML de soporte (2026-12-14)

- Se publica el HTML de soporte cargado en el 3000, con seis registros adicionales de diciembre que suman **9.0 h**.
- Se sincronizan las horas mensuales de soporte y el resumen desde `/api/data`: diciembre queda en **12.5 h de soporte** y **52.0 h totales**. El acumulado queda en **4584.6 h** y el Contrato 2 en **264.6 h consumidas (20.4%)**.
- Se actualizan las versiones del HTML de soporte y del estado público. No se modifican los cronogramas.

## Migración Orión: cronogramas y reporte de horas (2026-12-14)

- Los cuatro Gantt leen la copia local del portal en `assets/migration-portal-plan.js`, preparada a partir del HTML original y los CSV de avance y tareas. No hay sincronización automática con el artefacto.
- Los Gantt mantienen el detalle y las horas del HTML. Las pruebas con el cliente y el despliegue, cuando no tienen fecha en la fuente, aparecen sin barra ni fecha inventada. La fila **Total** usa las horas del plan, que incluyen gestión y margen; no representa únicamente la suma de las tareas detalladas. La tarjeta usa una cifra distinta: **Ejecutadas + En curso**.
- El responsable de los cuatro proyectos es **Equipo Orión**; los responsables individuales de cada tarea se conservan. Las tarjetas muestran **Entrega** con el fin de la última tarea calendarizada. Esta fecha no implica salida a producción.

| Gantt | Inicio | Entrega calendarizada | Total del plan | Horas al corte del 14 dic. |
| --- | --- | --- | ---: | ---: |
| Núcleo común | 10 dic. | 14 dic. | 17.60 | 16.79 |
| Nova | 10 dic. | 17 dic. | 64.40 | 17.26 |
| Feli | 14 dic. | 22 dic. | 73.90 | 8.00 |
| La Monita | 17 dic. | 24 dic. | 64.10 | 0.00 |

- `reporte-horas.js` comparte el cálculo entre las tarjetas y `/api/data`: se asignan hasta **8 horas planificadas por día hábil y proyecto**, sin contar días futuros al corte de Bogotá. En los cuatro Gantt, incluido el Núcleo común, las tareas que terminaron antes del corte se muestran finalizadas, las que abarcan el día de corte en curso y las futuras o sin fecha pendientes. El dashboard comprueba el cambio de día automáticamente.
- **Migración Orión** aparece como bloque propio en la distribución, las barras mensuales, el reporte, la exportación a Excel y el correo de consumo. No se vuelve a sumar en **Desarrollo**; sí forma parte del consumo general. Las barras mensuales desglosan los cinco frentes y la curva conserva el total mensual. En el bloque Orión, las barras individuales reflejan el avance general; el filtro mensual cambia las horas mostradas sin alterar el avance.
- Diciembre registra **94.05 h**: Desarrollo **39.00 h**, Migración Orión **42.05 h**, Soporte **12.50 h**, Actualización PDD **0.00 h** y Actividades adicionales **0.50 h**. La API, la gráfica y el Excel conservan los centésimos sin redondear el resultado a una décima.
- Validación del cálculo: `node --test reporte-horas-orion.test.js`.

## Corte del 15 de diciembre de 2026 y sincronización pública

- Robotina: se añaden **2 h** de elaboración de documentación el 15 de diciembre. La tarea queda en **38.43 h** acumuladas. Aprobación y entrega pasan al 16, salida a producción al 17 y estabilización del 18 al 24 de diciembre.
- **Pruebas UAT (277.8 h)** y **Empalme Nuevo desarrollador (24 h)** figuran como ejecutadas. El cambio de estado no suma horas nuevas; las 2 h de documentación sí se incorporan al corte de diciembre.
- La tarjeta de Robotina muestra **79%**: promedio redondeado hacia abajo de Estructura Base (**100%**), Gestión de Usuarios (**97%**) y Cierre (**42%**).
- El **Núcleo común** se cierra automáticamente al pasar su fecha de fin y queda primero en **Finalizados**, con **16.79 h ejecutadas**. Optimus, La Monita y Horas Extra quedan al final, en un grupo de tarjetas compactas.
- Se sincroniza `public-state.json` con el 3000. Al corte del 15 de diciembre, el resumen registra **112.05 h** en diciembre, **58.05 h** de ellas en **Migración Orión**, y **4644.65 h** acumuladas. GitHub Pages recalcula el reporte con los datos publicados al abrir el dashboard y al cambiar el día.

## Avance y entregas de Migración Orión (2026-12-15)

- Se incorporó el avance general del portal del 15 de diciembre: **Núcleo común 100%**, **Nova 19%**, **Feli 11%** y **La Monita 25%**. En las tarjetas, las tareas cerradas al corte cuentan al 100% dentro de su fase; los Gantt muestran solo el nombre de cada tarea en la columna de actividades.
- Se añadió **Gestiones internas de la migración** a los cuatro Gantt por la diferencia exacta entre la suma de tareas y el plan: **0.81 h** del Núcleo común, **7.33 h** de Nova, **7.48 h** de Feli y **7.46 h** de La Monita. Esas horas no tienen fecha y se integran en las horas de la tarjeta solo al finalizar el Gantt; no se cargan al consumo contractual.
- Se calendarizaron las pruebas con el cliente (**4.60 h**) y el despliegue, estabilización y entrega (**12.66 h**) de cada migración, respetando el tope de **8 h por día hábil y proyecto**. Los responsables son **Mario Paz / Equipo Alpina** en Feli y **Laura Quintero / Equipo Alpina** en Nova y La Monita.
- La Monita se reprogramó desde el **10 de diciembre**. Las fechas de entrega vigentes quedan así: **Núcleo común 14**, **Nova 21**, **La Monita 21** y **Feli 24 de diciembre**.
- El Núcleo común queda primero en **Finalizados**, sin sección inferior de tareas en curso y con **17.6 h** en su tarjeta. El consumo al corte conserva **16.79 h** programadas para su ejecución.
- Se reemplazó el corte público anterior por el estado vigente del 3000: **137.32 h** en diciembre, incluidas **83.32 h** de Migración Orión, **4669.92 h** acumuladas y **349.92 h** consumidas del Contrato 2.

## Corte del 16 de diciembre de 2026

- **Robotina**: elaboración de documentación figura ejecutada; aprobación de documentación y entrega al cliente (capacitación), ambas del 16, figuran en curso. No se modificaron duraciones ni fechas.
- Se incorporó el corte del portal para **Nova (43%)**, **Feli (23%)** y **La Monita (25%)**. Las tareas reportadas al 100% se muestran finalizadas desde la fecha del reporte, incluso si se anticiparon al cronograma. Solo se imputan horas calendarizadas hasta el corte, con el tope de 8 h por día hábil y proyecto.
- Horas de las migraciones al corte: **Nova 33.26 h** ejecutadas; **Feli 19.57 h** ejecutadas y **4.43 h** en curso (**24.00 h**); **La Monita 21.30 h** ejecutadas y **11.51 h** en curso (**32.81 h**). Se conservan las fechas de entrega y los presupuestos del plan.
- Se sincroniza el estado público con el 3000: **164.86 h** en diciembre, incluidas **106.86 h** de Migración Orión; **4697.46 h** acumuladas y **377.46 h** consumidas del Contrato 2.

## Corte del 17 de diciembre de 2026

- **Robotina**: la aprobación de documentación y la capacitación del 16 quedan finalizadas. El 17 aparece la alerta **Aprobación de Ciberseguridad y Alistamiento para salida a producción**, también visible en **En curso**, sin duración ni horas asignadas. La salida a producción pasa al **18** y la estabilización queda los días **21, 22, 23, 24 y 28**, sin incluir el festivo del 25. El avance sigue calculado por fase: **100%, 100% y 71%**, con **90%** general.
- **Migración Orión**: se conserva el avance reportado de **Nova (60%)**, **Feli (23%)**, **La Monita (25%)** y **Núcleo común (100%)**. Los tres Gantt de migración muestran el avance por fase cuando el portal lo reporta; en Nova, las pruebas unitarias detallan que HU02 a HU05 están al 100% individualmente.
- **La Monita** se reprogramó del **17 al 29 de diciembre**, sin cambiar las **64.1 h** del plan. Las pruebas con el cliente abarcan el **24 y el 28**; el despliegue y la entrega quedan el **28 y el 29**.
- Solo **La Monita** usa `hoursFromProgress`: las tareas al 100% cuentan completas como **Ejecutadas**, las parciales aportan `horas × avance` a **En curso** y las tareas al 0% no suman. La tarjeta, el filtro mensual, las gráficas y `/api/data` muestran **12.09 h ejecutadas + 5.17 h en curso = 17.26 h**. El avance acumulado se atribuye al mes del reporte sin sumar también las horas del calendario. Nova, Feli y Núcleo común conservan el cálculo por calendario y corte.
- Se sincronizan el estado público y el HTML de soporte con el 3000. Diciembre registra **167.31 h**, incluidas **107.31 h** de Migración Orión y **14.5 h** de soporte. El acumulado es **4699.91 h** y el Contrato 2 suma **379.91 h consumidas (29.2%)**.

## Corte del 18 de diciembre de 2026

- **Robotina** mantiene **90%** de avance. El 17 y el 18 tienen la misma alerta de ciberseguridad y alistamiento, sin duración ni horas. La salida a producción pasa al **21 de diciembre**; la estabilización queda el **22, 23, 24, 28 y 29**, sin contar el festivo del 25 ni el fin de semana.
- **Nova** queda en **65%**, con Análisis, Construcción y Pruebas unitarias completados. Mantiene el cálculo por calendario: **39.81 h ejecutadas** y **9.45 h en curso** al corte. El **Núcleo común** conserva su cálculo por calendario y aporta **16.79 h** a Orión.
- **Feli** queda en **47%**, con Análisis y Construcción al 100% y Pruebas unitarias al 10%. Desde el corte del 17 usa el avance por tarea para calcular las horas, igual que La Monita: **44.32 h ejecutadas** y **0.48 h en curso**, sin duplicar horas del calendario ni recalcular cortes anteriores.
- **La Monita** queda en **46%** calculado con la ponderación del portal y los hitos no actualizados sin cambios. Análisis está al 50%, Construcción al 100% y Pruebas unitarias al 25%. El reporte suma **29.36 h ejecutadas** y **3.80 h en curso** (**33.16 h**), con entrega el **29 de diciembre** y **64.1 h** planificadas.
- El estado público se sincroniza con el 3000. Diciembre suma **204.01 h**, incluidas **144.01 h** de Migración Orión y **14.5 h** de Soporte. El acumulado es **4736.61 h** y el Contrato 2 registra **416.61 h consumidas (32.0%)**.

## Corte del 21 de diciembre de 2026

- **Robotina**: la alerta de ciberseguridad y alistamiento abarca el **17, 18 y 21**, con columnas grises y sin horas. La salida a producción queda el **22** y la estabilización el **23, 24, 28, 29 y 30 de diciembre**. Se mantiene el **90%** de avance.
- **Nova (65%)**: el **18** queda en gris, con la alerta de espera para la reunión de UAT. Las UAT quedan el **21 y 22** y la entrega el **23**. El cálculo por calendario registra **39.81 h ejecutadas** y **4.60 h en curso** (**44.41 h**) al corte.
- **La Monita (54%)**: Análisis **50%**, Construcción **100%** y Pruebas unitarias **75%**. Acumula **29.36 h ejecutadas** y **6.22 h en curso** (**35.58 h**). Mantiene la entrega del **29** y el plan de **64.1 h**.
- **Feli (65%)**: Análisis y Construcción **100%**, y Pruebas unitarias **97%**. Acumula **44.32 h ejecutadas** y **4.69 h en curso** (**49.01 h**). Mantiene la entrega del **24** y el plan de **73.9 h**.
- En los Gantt de migración Python, **Actividad / Tarea** muestra solo los nombres. Las tarjetas de avance conservan los porcentajes; en Feli y La Monita, los estados y las horas reflejan el avance reportado por tarea.
- Se sincronizan el estado público y el HTML de soporte con el 3000. Diciembre suma **208.29 h**, incluidas **145.79 h** de Migración Orión y **17.00 h** de Soporte. El acumulado es **4740.89 h** y el Contrato 2 registra **420.89 h consumidas (32.4%)**.

## Corte del 22 de diciembre de 2026

- **Robotina**: el **22** repite la alerta de ciberseguridad y alistamiento, con columna gris y sin horas. La salida a producción queda el **23** y la estabilización el **24, 28, 29, 30 y 31 de diciembre**.
- **Nova (65%)**: los días **18, 21 y 22** quedan en gris, con la alerta de espera para la reunión de UAT y sin horas asignadas. Las UAT se reprograman al **23 y 24**; el despliegue y la estabilización quedan el **24 y 28**, con entrega el **28**. Al corte quedan **39.81 h ejecutadas** y **0 h en curso**.
- **Feli (78%)**: Análisis, Construcción y Pruebas unitarias están al **100%**. Las **Pruebas funcionales con el cliente** figuran **En curso** desde el 22. Al no tener porcentaje reportado, todavía no aportan horas. El corte registra **49.16 h ejecutadas** y conserva la entrega del **24**.
- Se sincroniza el estado público con el 3000. Diciembre suma **203.84 h**, incluidas **141.34 h** de Migración Orión y **17.00 h** de Soporte. El acumulado es **4736.44 h** y el Contrato 2 registra **416.44 h consumidas (32.0%)**. La diferencia frente al corte publicado del 21 corresponde a **4.60 h** de UAT de Nova reprogramadas y **0.15 h** adicionales de Pruebas unitarias de Feli.

## Corte del 23 de diciembre de 2026

- **Robotina**: el **23** repite la alerta de ciberseguridad y alistamiento, con columna gris y sin horas. La salida a producción queda el **24**; la estabilización abarca el **28, 29, 30 y 31 de diciembre** y el **4 de enero de 2027**. El calendario conserva el año de cada fecha al cruzar a enero.
- **Feli (78%)**: se conserva el inicio de las pruebas funcionales el **22**. El **23** queda en gris y sin horas, con la alerta **A la espera de insumos para hacer pruebas funcionales**. El despliegue y la estabilización se mueven al **24 y 28**, con entrega el **28**. El corte registra **49.16 h ejecutadas**.
- **Nova (65%)**: inicia las UAT el **23**. El cálculo por calendario registra **39.81 h ejecutadas** y **4.60 h en curso** (**44.41 h**), sin cambio en la entrega del **28**.
- Se sincroniza el estado público con el 3000. Diciembre suma **208.44 h**, incluidas **145.94 h** de Migración Orión y **17.00 h** de Soporte. El acumulado es **4741.04 h** y el Contrato 2 registra **421.04 h consumidas (32.4%)**.

## Actualización de las migraciones Python al corte del 23 de diciembre de 2026

- **Nova (90%)**: las pruebas funcionales con el cliente quedan completadas al **100%**. La tarjeta y el reporte registran **51.74 h ejecutadas** y **0 h en curso**, incluidas **7.33 h** de gestiones internas. La entrega se mantiene el **28 de diciembre**.
- **Feli (83%)**: Pruebas unitarias al **100%** y pruebas funcionales con el cliente al **50%**, con barra amarilla. Registra **56.64 h ejecutadas**, incluidas **7.48 h** de gestiones internas, y **2.30 h en curso** (**58.94 h**). La entrega se mantiene el **28 de diciembre**.
- **La Monita (90%)**: las pruebas funcionales con el cliente quedan completadas al **100%**. Registra **51.44 h ejecutadas** y **0 h en curso**, incluidas **7.46 h** de gestiones internas. La entrega se mantiene el **29 de diciembre**.
- Las gestiones internas de los tres proyectos se incluyen como ejecutadas desde el **23**, sin esperar al cierre ni duplicarse al finalizar. No se modifica el **Núcleo común**, que aporta **16.79 h** a Orión.
- El corte público actualizado registra **241.41 h** en diciembre, incluidas **178.91 h** de Migración Orión y **17.00 h** de Soporte. El acumulado es **4774.01 h** y el Contrato 2 registra **454.01 h consumidas (34.9%)**.

## Corte operativo del 24 de diciembre de 2026

- **Robotina**: el 24 se agrega a los días de espera por **Aprobación de Ciberseguridad y Alistamiento para salida a producción**. La columna queda gris y sin horas. La salida a producción se desplaza al siguiente día hábil, el **28 de diciembre**, porque el 25 es festivo y después sigue el fin de semana. La estabilización queda del **29 de diciembre al 5 de enero de 2027**, en días hábiles.
- **Migración Nova, Python**: el 24 se agrega en la tarea **Despliegue, estabilización y entrega** la alerta **Alistamiento Para Salida a Producción**; la columna queda gris y ese día no añade duración. La tarea se desplaza al **28 y 29 de diciembre** y conserva sus **12.66 h** planificadas.
- **Migración Feli, Python**: las **Pruebas funcionales con el cliente** conservan el **50%** y la alerta **A la espera de insumos para hacer pruebas funcionales** se repite el 24 en columna gris, sin horas para ese día. **Despliegue, estabilización y entrega** se desplaza al **28 y 29 de diciembre** y mantiene **12.66 h** planificadas. No cambian el avance general reportado (**83%**) ni las horas de la tarjeta (**56.64 h ejecutadas + 2.30 h en curso = 58.94 h**).
- Se actualizó el parámetro de versión del plan para que el navegador solicite la información vigente y no reutilice la versión anterior en caché.

## Corte del 28 de diciembre de 2026

- **Robotina**: el 28 repite la alerta de ciberseguridad y alistamiento del 24, con columna gris, sin duración ni horas adicionales. La salida a producción pasa al **29 de diciembre**; la estabilización queda el **30 y 31 de diciembre y el 4, 5 y 6 de enero de 2027**, respetando los días hábiles.
- Avance general reportado: **Nova 95%**, **Feli 88%** y **La Monita 95%**. La tarea **Despliegue, estabilización y entrega** queda **en curso al 50%** desde el 28 en las tres migraciones; las tarjetas muestran la barra amarilla hasta ese porcentaje. Se conservan las fechas y las **12.66 h** planificadas de cada tarea.
- La Monita admite horas por calendario para una tarea iniciada sin porcentaje, limitadas al corte y a 8 h por día hábil. Cuando se informa un porcentaje, prevalece el cálculo proporcional sin duplicar horas: con Entrega al 50% aporta **6.33 h en curso** por esa tarea.
- Horas del corte: **Nova 51.74 h ejecutadas + 8.00 h en curso = 59.74 h** (calendario); **Feli 56.64 h ejecutadas + 8.63 h en curso = 65.27 h** (avance reportado); **La Monita 51.44 h ejecutadas + 6.33 h en curso = 57.77 h** (avance reportado). El Núcleo común aporta **16.79 h** al bloque Orión. Los porcentajes generales no se calculan dividiendo horas por presupuesto.
- El HTML de soporte incluye los registros del 22 de diciembre de La Monita (**0.5 h**) y del 23 de diciembre de Compensación de Cadenas Alkosto (**1 h**). Soporte en diciembre suma **18.50 h**.
- Se exporta el estado vigente del 3000 para la publicación: diciembre **263.57 h**, incluidas **199.57 h** de Migración Orión; acumulado **4796.17 h**; Contrato 2 **476.17 h consumidas (36.6%)**. Las versiones de los scripts se actualizan para evitar reutilizar el código anterior en caché.
- Validación: **12 pruebas automatizadas de Orión aprobadas**, incluidos el 50% de Entrega, el cálculo de horas y la conservación de cortes históricos.

## Cierre de pruebas funcionales de Feli, 28 de diciembre de 2026

- **Migración Feli, Python**: las **Pruebas funcionales con el cliente** quedan finalizadas al **100%** desde el 28. Se conserva el historial del **50% al 23 de diciembre**, así como las alertas de espera del 23 y 24, sin modificar cortes anteriores.
- El avance general de Feli se actualiza al **95%**. **Despliegue, estabilización y entrega** permanece en curso al **50%**. No cambian fechas ni horas planificadas.
- La tarjeta y los reportes reflejan **61.24 h ejecutadas + 6.33 h en curso = 67.57 h**. Las **4.60 h** de las pruebas funcionales cuentan completas como ejecutadas; ya no aportan horas en curso.
- Se sincroniza `public-state.json` con la API del 3000: diciembre **265.87 h**, incluidas **201.87 h** de Migración Orión; acumulado **4798.47 h**; Contrato 2 **478.47 h consumidas (36.8%)**.
- Validación: **13 pruebas de Orión aprobadas**, con cobertura del cierre de pruebas funcionales y del traslado de sus horas a ejecutadas. Se actualiza la versión del plan para evitar caché anterior.

## Soporte de noviembre y respaldo diario, 28 de diciembre de 2026

- **Soporte de noviembre de 2026** queda en **47 h**, valor confirmado y coincidente con el HTML de soporte; el estado publicado tenía 46.5 h. Noviembre suma **65 h**: Desarrollo 16, Soporte 47 y Actividades adicionales 2.
- Se sincroniza `public-state.json` con la API del 3000: soporte **1027.5 h**; acumulado **4798.97 h**; Contrato 2 **478.97 h consumidas (36.8%)** y **821.03 h restantes**. Diciembre se mantiene en **265.87 h**, incluidas **201.87 h** de Migración Orión. No cambian avances, cronogramas, fórmulas ni visuales.
- **Respaldo diario**: la tarea programada fallaba porque usaba Node 22 y `better-sqlite3` está compilado para Node 24. Ahora usa Node 24, con el mismo horario (8:00 p. m.) y el mismo script. La ejecución manual terminó correctamente y el respaldo generado pasó la revisión de integridad de SQLite.
- Los 23 respaldos anteriores se conservan en `backups/historico-hasta-2026-10-15`, subcarpeta que la retención de 30 días no elimina. Los respaldos no se versionan.
- Validación: **13 pruebas de Orión** y **3 pruebas del reporte semanal** aprobadas. La única diferencia de datos de origen frente al estado publicado es el soporte de noviembre. No cambian los scripts del dashboard, por lo que no se modifican sus versiones de caché.

## Mejoras visuales y correcciones de Proyectos, 28 de diciembre de 2026

- **Proyectos**: las barras de progreso de las migraciones Nova, Feli y La Monita ahora son visibles, con el color de cada una.
- **% Avance**: en pantallas de 1280 px o más, los cuatro proyectos en curso van en una sola fila. Los nombres largos de fases y tareas se muestran completos.
- **Reporte de horas**: el bloque Actividades adicionales ocupa todo el ancho.
- **Gantt**: al abrir o recargar se posiciona en la fecha de hoy y la columna de actividad queda fija al desplazarse, también en celular. Los cronogramas que no incluyen la fecha de hoy abren desde el inicio.
- **Lectura**: más contraste, texto del Gantt más grande, una sola tipografía para las cifras y foco visible al navegar con teclado.
- **NOVA**: % Avance muestra la salida a producción el **19 de mayo de 2026**, fecha confirmada e igual a la de Proyectos. En el Gantt la tarea conserva el 19 y 20 de mayo, con sus **16 h**.
- **ROBOTINA**: en Proyectos figura **En Proceso**, con 90%. Un proyecto ya iniciado y con tareas por terminar permanece en ese grupo aunque hoy sea un día de espera.
- No cambian datos, horas, fórmulas ni tipos de gráfica. `public-state.json` ya coincidía con la API del 3000: diciembre **265.87 h**, acumulado **4798.97 h** y Contrato 2 **478.97 h consumidas (36.8%)**. Solo cambia `index.html`, por lo que se conservan las versiones de caché de scripts y estado.
- Validación: **13 pruebas de Orión** y **3 pruebas del reporte semanal** aprobadas. Comparación de textos antes y después en escritorio y celular para las mejoras visuales; las dos correcciones de datos visibles se compararon en escritorio.

## Rediseño visual futurista, 28 de diciembre de 2026

- El dashboard pasa a un estilo oscuro tipo centro de control en todas las pestañas, incluidos los Gantt y los marcos de Soporte y Generalidades. Se conservan datos, cálculos, estados, filtros, gráficas, logos, banderas y columnas grises de espera.
- La capa visual está en `assets/visual-futurista.css` y `assets/visual-futurista.js`. `index.html` solo enlaza ambos archivos y llama a `aplicarVisualFuturista()` al inicio de su script principal. Al modificarlos se debe cambiar el parámetro `?v=` en los dos enlaces.
- El Resumen agrega la franja Próximas entregas. Toma el avance y la fecha de las tarjetas en curso de % Avance, sin datos propios. Las donas y las tarjetas de los contratos 1, 2 y 3 mantienen sus gráficas.
- Movimiento: cada gráfica se anima desde cero al cargar, al pulsar una pestaña y al entrar en pantalla, y las cifras principales cuentan hasta el valor calculado. Hay efectos continuos en curvas, anillo del contrato y elementos en curso. No se simulan datos y se respeta la preferencia de movimiento reducido.
- Los Gantt quedan estáticos por solicitud: sin animación al recargar, cambiar de pestaña o bajar.
- Dentro de los marcos de Soporte no se anima el texto de los indicadores, porque el dashboard puede leer las horas desde ahí.
- El fondo reutiliza `assets/video/dashboard-background.mp4`, teñido de azul noche. El contraste mínimo medido de los textos secundarios sobre el video es 5,4 a 1.
- Cifras del corte sin cambios: contrato 2 con 478.97 h consumidas y 821.03 h restantes; 4798.97 h acumuladas. `public-state.json` se comparó con `/api/data` y es idéntico.
- Validación: textos y cifras de 14 vistas comparados antes y después (la única diferencia es Próximas entregas), revisión en escritorio y celular, 13 pruebas de horas y 3 del reporte semanal.

## Movimiento más lento y fluido, 28 de diciembre de 2026

- Las animaciones de las gráficas duran un 60% más. La velocidad se controla con `RITMO` en `assets/visual-futurista.js`: un valor más alto es más lento.
- El fondo usa `assets/video/dashboard-background-azul.mp4`, copia del video original ya teñida de azul. Antes el color se aplicaba con filtros en vivo y trababa la página.
- El video y los destellos continuos se detienen mientras se baja la página, y cada gráfica crea su animación solo al entrar en pantalla.
- Los Gantt siguen estáticos. No cambian datos ni cálculos.

## Migración Robotina - Python, 28 de diciembre de 2026

- Proyecto nuevo `robotinapython` en `assets/migration-portal-plan.js`, con Gantt, tarjeta, fases, Proyectos, Próximas entregas, bloque Migración Orión y correo semanal. No se mezcla con el bot histórico ROBOTINA. Responsable de tarjeta: Equipo Orión.
- Avance reportado: 22% al 28 de diciembre. Presupuesto: 72.8 h, con 47.4 h de tareas programadas, 17.26 h de pruebas con el cliente y despliegue sin fecha (`undatedTasks`), repartidas de forma estimada en 4.6 y 12.66 h, y 8.14 h de gestión interna.
- El 25, 26 y 27 de diciembre cuentan como hábiles solo en este Gantt (`extraWorkdays`). El calendario de los demás proyectos no cambia.
- Las horas se calculan por progreso reportado. La gestión interna suma completa desde el 28 de diciembre, una sola vez.
- Horas extras (`overtime`): se registran 14.5 h y se muestran en una tabla bajo el Gantt. Las 12 h del 26 y 27 llevan `inPlan` porque son el mismo trabajo del plan y no suman otra vez. Las 2.5 h del 25 sí suman.
- Aporte al consumo: 12.26 h de avance, 8.14 h de gestión y 2.5 h extras, para un total de 22.90 h.
- Cifras del corte: contrato 2 con 501.87 h consumidas (38.6%) y 798.13 h restantes; 4821.87 h acumuladas. `public-state.json` se exportó desde `/api/data`.
- Validación: 15 pruebas de horas y 3 del reporte semanal aprobadas.

## Feli según el portal de migración, 28 de diciembre de 2026

- El avance de las cinco migraciones Python se comparó con el portal de migración. Núcleo común (100%), Nova (95%), La Monita (95%) y Robotina (22%) ya coincidían. También coinciden las fechas de las tareas que el portal programa.
- **Migración Feli, Python** pasa del 95% al **88%**: las **Pruebas funcionales con el cliente** vuelven a **en curso, 50%**, con reporte del 23 de diciembre, porque el portal las mantiene abiertas. Reemplaza el cierre registrado antes en este mismo corte. **Despliegue, estabilización y entrega** sigue en curso al 50%.
- No cambian fechas, horas planificadas, alertas de espera ni cortes anteriores.
- Horas de Feli: **56.64 h ejecutadas + 8.63 h en curso = 65.27 h** (antes 67.57 h).
- Cifras del corte: diciembre **286.47 h**, incluidas **222.47 h** de Migración Orión; acumulado **4819.57 h**; contrato 2 con **499.57 h consumidas (38.4%)** y **800.43 h restantes**. `public-state.json` se exportó desde `/api/data`.
- Las migraciones se actualizan con el portal solo a pedido. Se actualiza la versión del plan para evitar caché anterior.
- Validación: 15 pruebas de horas y 3 del reporte semanal aprobadas; tarjeta de Feli revisada en escritorio y celular.

## Robotina en pausa, 29 de diciembre de 2026

- **ROBOTINA** (bot histórico) queda en pausa. **Salida a Producción** y **Soporte postproducción y estabilización** pasan a **pendiente** en el Gantt y en la tarjeta. No hay fecha de reanudación. Migración Robotina - Python no cambia.
- El avance queda en **90%** (Cierre 71%). El 95% que aparecía el 29 se debía a que el cálculo por calendario daba por hecha la salida a producción al llegar su fecha.
- Horas sin cambio: **1084.58 h**. Mientras siga en pausa, las 40 h de estabilización no se suman al consumo.
- Las dos barras quedan en gris en su última posición, solo como referencia. La tarjeta y Proyectos muestran Pendiente en lugar de fechas, y Proyectos muestra **En pausa** dentro de En Proceso.
- El correo semanal omite las tareas en pausa y ya no anuncia esa salida.
- Uso técnico: `ROBOTINA_PAUSED` en `index.html` marca `pending` en las filas desde el hito. El campo se guarda en la columna `pending` de `gantt_rows` y lo respeta `reporte-horas.js`. Para reanudar: ponerlo en `false` y asignar las fechas nuevas.
- Cifras del corte: diciembre **291.13 h**, incluidas **227.13 h** de Migración Orión; acumulado **4824.23 h**; contrato 2 con **504.23 h consumidas (38.8%)** y **795.77 h restantes**. El aumento de 4.66 h frente al corte anterior corresponde a la jornada del 29 de Migración Nova, no a Robotina. `public-state.json` se exportó desde `/api/data`.
- Validación: 16 pruebas de horas y 4 del reporte semanal aprobadas; Gantt y tarjeta revisados en escritorio.

## Migraciones según el portal, 29 de diciembre de 2026

- **Migración Feli, Python** pasa del 88% al **95%**: las **Pruebas funcionales con el cliente** quedan finalizadas al **100%** desde el 29. Se conserva el historial del 50% al 23 de diciembre. **Despliegue, estabilización y entrega** sigue en curso al 50%. Horas: **61.24 h ejecutadas + 6.33 h en curso = 67.57 h**.
- **Migración Robotina - Python** pasa del 22% al **50%**: las 12 historias de usuario están al 100% y la fase **Construcción** queda completa desde el 29, antes de lo planificado. Las pruebas unitarias siguen en 0% y se mantiene la entrega del 31. Horas: **49.74 h ejecutadas** (39.10 h de avance, 8.14 h de gestión y 2.5 h extras).
- **Núcleo común (100%)**, **Nova (95%)** y **La Monita (95%)** no cambian en el portal. La Monita conserva su última tarea al 50%.
- No cambian fechas, horas planificadas ni cortes anteriores.
- Cifras del corte: diciembre **320.27 h**, incluidas **256.27 h** de Migración Orión; acumulado **4853.37 h**; contrato 2 con **533.37 h consumidas (41%)** y **766.63 h restantes**. `public-state.json` se exportó desde `/api/data`.
- Validación: 16 pruebas de horas y 4 del reporte semanal aprobadas; tarjetas de las migraciones revisadas en escritorio y celular.

## Cierre de Migración Feli, 29 de diciembre de 2026

- **Migración Feli, Python** queda finalizada al **100%**: el portal registra el paso a producción el 29. **Despliegue, estabilización y entrega** pasa al 100% y conserva el historial del 50% al 28 de diciembre. La tarjeta pasa a Finalizados, después de Núcleo común, sin bloque de tareas en curso. Horas: **73.90 h ejecutadas**, iguales al plan.
- **Proyectos**: una migración del portal con avance del 100% se muestra en **Finalizados**. Antes Feli seguía En Proceso porque sus filas conservaban la marca de en curso. Las fechas de esa pestaña no cambian.
- **Núcleo común (100%)**, **Nova (95%)**, **La Monita (95%)** y **Robotina - Python (50%)** no cambian. La entrega de Nova y La Monita sigue en curso en el portal.
- Cifras del corte: diciembre **326.60 h**, incluidas **262.60 h** de Migración Orión; acumulado **4859.70 h**; contrato 2 con **539.70 h consumidas (41.5%)** y **760.30 h restantes**. `public-state.json` se exportó desde `/api/data`.
- Validación: 16 pruebas de horas y 4 del reporte semanal aprobadas; % Avance, Proyectos, Próximas entregas y Gantt de Feli revisados en escritorio y celular.

## Entrega de Migración Nova en curso, 29 de diciembre de 2026

- **Migración Nova - Python**: **Despliegue, estabilización y entrega** se mantiene **en curso al 50%** hasta que se indique otro avance. Sin este ajuste, el cálculo por calendario la habría mostrado finalizada desde el 30 de diciembre solo por pasar su fecha. La Monita ya se comportaba así.
- No cambian el avance general (**95%**), las fechas ni las horas: **51.74 h ejecutadas + 12.66 h en curso = 64.40 h**. El contrato 2 sigue en **539.70 h consumidas**.
- Uso técnico: `startedOn: "2026-12-28"` en la tarea de Entrega de `novapython`. Al reportarse 100% pasa a finalizada. `public-state.json` se exportó desde `/api/data`.
- Validación: 17 pruebas de horas y 4 del reporte semanal aprobadas; tarjeta y Próximas entregas revisadas en escritorio y celular con fecha del 29 y simulando el 30.

## Orden de finalizados, fechas de Feli y correo semanal, 29 de diciembre de 2026

- **Finalizados** se ordena del cierre más reciente al más antiguo en **% Avance** y en **Proyectos**. Reemplaza la regla anterior de Núcleo común primero. Las tarjetas compactas quedan en orden Horas Extra, La Monita y Optimus.
- **Distribución en % Avance**: las tarjetas de cada fila tienen la misma altura y **NOVA** ocupa dos columnas por su número de fases, sin espacios vacíos a su lado.
- **Migración Feli - Python** en Proyectos: **Salida a Producción** y **Fin** pasan al **29 de diciembre**, igual que la entrega del portal. Las fechas de Nova y La Monita en esa pestaña no cambian.
- **Correo semanal**: una tarea de Orión ya iniciada (`startedOn`) y por debajo del 100% se muestra **En curso** aunque haya pasado su fecha. Aplica a las entregas de Nova y La Monita. No cambian asunto, destinatarios, frecuencia ni rutas.
- No cambian horas ni avances: contrato 2 con **539.70 h consumidas**. `public-state.json` coincide con `/api/data`.
- Uso técnico: `projectFinishKey` y `byMostRecentFinish` en `index.html`; `still_open` en `agente/enviar_semanal.py`.
- Validación: 17 pruebas de horas y 5 del reporte semanal aprobadas; % Avance y Proyectos revisados en escritorio y celular; correo revisado en vistas previas del 29, 30 y 31 de diciembre, sin envío.

## Universo de comunicaciones en el portal, 30 de diciembre de 2026

- Nueva pestaña **Universo de comunicaciones** en el portal, **solo lectura**: línea de tiempo y grafo 3D con los proyectos del dashboard y Soporte.
- Publica únicamente **día, proyectos asociados y cantidades**. No contiene asuntos, remitentes, destinatarios, direcciones ni textos de correos, y no ofrece acciones de escritura.
- Corte publicado: **29 de diciembre de 2026, 626 correos**. Un correo asociado con varios proyectos cuenta en cada uno. Los datos cambian solo al volver a publicar `assets/universo/datos.json`.
- Uso técnico: `assets/universo/` (`universo.js`, `espacio.js`, `universo.css`, `datos.json`), cargado al abrir la pestaña. Lienzo nativo, sin librerías externas.
- No cambian horas, avances, fechas, correos programados ni `public-state.json`, que coincide con `/api/data`.
- Validación: revisión del formato de los datos publicados, 17 pruebas de horas y recorrido de la pestaña en escritorio y celular.

## Título y descripción en el Universo de comunicaciones, 30 de diciembre de 2026

- Al seleccionar un correo en el portal se muestran su **título**, la **fecha**, una **breve descripción** y los proyectos asociados. Reemplaza la regla anterior de publicar solo fecha, proyectos y cantidades.
- La descripción es una frase armada con una **lista fija de temas** y se asigna por reglas; no copia texto del correo. Si no se reconoce el tema, se indica.
- Siguen sin publicarse remitentes, destinatarios y cuerpo. En los títulos se ocultan direcciones de correo, teléfonos, claves, enlaces, puertos y nombres de personas; los títulos sobre seguridad aparecen como **[título oculto]**.
- Corte publicado: **30 de diciembre de 2026, 626 correos**, 606 con tema reconocido.
- No cambian horas, avances, fechas ni `public-state.json`.
- Validación: revisión de los títulos publicados, 17 pruebas de horas y recorrido de la pestaña en escritorio y celular.

## Invitaciones y texto justificado en el Universo de comunicaciones, 30 de diciembre de 2026

- El portal incluye también las **invitaciones y cancelaciones de reunión**, que antes no se leían. Las respuestas automáticas de aceptar o rechazar quedan por fuera.
- La descripción del correo se muestra **justificada**.
- Corte publicado: **30 de diciembre de 2026, 922 correos**, 885 con tema reconocido; el más reciente es del 29 de diciembre. Los que no tienen proyecto asignado no se publican.
- Se mantienen las reglas de privacidad: sin remitentes, destinatarios ni cuerpo, y con nombres, direcciones y títulos de seguridad ocultos.
- No cambian horas, avances, fechas ni `public-state.json`, que coincide con `/api/data`.
- Validación: revisión de los títulos nuevos, 17 pruebas de horas y recorrido de la pestaña en escritorio y celular.

## Correos asignados en el Universo de comunicaciones, 30 de diciembre de 2026

- Se agregan al portal **117 invitaciones de reunión** que ya tienen proyecto asignado. Corte publicado: **30 de diciembre de 2026, 1039 correos**, 1000 con tema reconocido.
- Se mantienen las reglas de privacidad del título y la descripción. No cambia el funcionamiento de la pestaña.
- No cambian horas, avances, fechas ni `public-state.json`, que coincide con `/api/data`.
- Validación: revisión de los títulos nuevos, 17 pruebas de horas y recorrido de la pestaña en escritorio y celular.

## Avance y horas extras de Migración Robotina - Python, 30 de diciembre de 2026

- Avance general: **60 %** (antes 50 %), según el portal de migración; se conserva el historial de 22 % y 50 %.
- **Regla vigente: ninguna hora extra suma** en la tarjeta, el proyecto, los bloques, los contratos ni los reportes de correo. Solo se cuentan las horas planificadas. Reemplaza la regla del 28 de diciembre, que sumaba las 2,5 h del 25 de diciembre. Se aplica en `reporte-horas.js` y ya no se usa la marca `inPlan`.
- La tabla de horas extras se conserva como registro, con **22 h**: el 25 de diciembre queda en 5 h en total, con Mario Paz y Javier Gonzalez (antes 2,5 h, solo Mario Paz), y se agregan 3 h del 28 y 2 h del 29 de diciembre.
- Horas ejecutadas del proyecto: de 49,74 a **47,24**. Migración Orión: de 262,60 a **260,10**. Contrato 2: de 539,70 a **537,20 de 1300 h** (41,3 %). Los demás proyectos no cambian.
- `public-state.json` se exportó desde `/api/data`. Validación: 17 pruebas de horas, pruebas del reporte semanal, comparación de la API antes y después, y revisión de la tarjeta y del Gantt.

## Próximos: La Monita Fase 2 y distribución de tarjetas, 30 de diciembre de 2026

- **La Monita Fase 2** (Proyectos, Próximos): se adiciona un segundo punto al detalle, sobre la integración de los desarrollos existentes para automatizar de extremo a extremo los pedidos de clientes en SAP. Se conserva el punto anterior.
- **Distribución**: **Próximos** ocupa todo el ancho, en dos filas de tres tarjetas en escritorio y una fila de seis en pantallas muy anchas. **En Proceso** y **Próximos** usan también el espacio que queda debajo de la gráfica Horas de Desarrollo por Proyecto, que sigue junto a Finalizados.
- Uso técnico: reglas `.proyectos-section.proximo` y `.proyectos-wrapper:has(> #proyectos-chart)` en `index.html`. Las tres columnas están pensadas para seis tarjetas; revisar si cambia la cantidad.
- No cambian horas, avances ni fechas. `public-state.json` coincide con `/api/data`.
- Validación: 17 pruebas de horas y 5 del reporte semanal aprobadas; Proyectos revisado en escritorio, tableta y celular, al recargar en la pestaña y al llegar desde Resumen.

## Fases finales de Migración Robotina - Python, 30 de diciembre de 2026

- **Pruebas funcionales con el cliente** (4,6 h) queda programada el **4 de enero de 2027** y **Despliegue, estabilización y entrega** (12,66 h) el **5 y 6 de enero de 2027**. La tarjeta muestra la entrega el **6 de enero** (antes 31 de diciembre).
- Regla: los días salen de las horas registradas en cada fase, a 8 h por día hábil (0,58 y 1,58 días). El 1 de enero es festivo.
- Ambas fases quedan pendientes. No cambian el avance (**60 %**), las horas del proyecto (**47,24 h**) ni el contrato 2 (**537,20 h**). Las fechas siguientes no suman horas mientras no se reporte avance.
- Uso técnico: las dos tareas pasan de `undatedTasks` a `tasks` en `assets/migration-portal-plan.js`, con versión nueva en `index.html`. La entrega aparece en el correo semanal de la semana del 4 de enero.
- `public-state.json` se exportó desde `/api/data`. Validación: 18 pruebas de horas y 5 del reporte semanal aprobadas; comparación de la API antes y después; Gantt revisado en escritorio y celular.

## Migración Robotina - Python con el plan de 100 h, 30 de diciembre de 2026

- **Presupuesto: 100 h** (antes 72,8 h), igual que el portal de migración. Cada tarea toma las horas del portal: análisis 7,12; construcción 46,65; pruebas unitarias 11,39; pruebas con el cliente 6,32; entrega 17,39; gestión interna 11,13.
- **Entrega en curso al 50 %** desde el 30, porque el portal marca el paso a producción en curso. El avance general sigue en 60 % y el historial se conserva.
- Fechas: pruebas con el cliente el 4 de enero; entrega del **5 al 7 de enero de 2027** (antes 5 y 6), a 8 h por día hábil. Se agrega el 7 de enero al calendario.
- Horas: **64,90 h ejecutadas + 8,70 h en curso = 73,60 h** (antes 47,24 h). Los cortes del 28 y 29 se recalculan con el plan de 100 h.
- Las horas extras no cambian (22 h, solo registro). El portal muestra 2,5 h el 25 de diciembre; se conservan las 5 h registradas aquí.

## Preparación de la publicación del plan de 100 h, 30 de diciembre de 2026

- Regla aplicada a Robotina - Python: horas planeadas del portal y «paso a producción: en curso» como entrega al 50 %.
- Cifras del corte: diciembre incluye Migración Orión **286,46 h**; acumulado **4883,56 h**; contrato 2 con **563,56 h consumidas (43,4 %)** y **736,44 h restantes**.
- `public-state.json` se exportó desde `/api/data` después de reiniciar el 3000. Frente al estado anterior solo cambian el calendario (7 de enero), el plan de migración y el resumen de horas.
- Validación: 18 pruebas de horas y 5 del reporte semanal aprobadas; tarjeta, Gantt y contratos revisados en el 3000.
- El cambio local de `server.js` (módulo local opcional) queda por fuera de la publicación.

## Avance de Migración Robotina - Python, 31 de diciembre de 2026

- Avance general: **65 %** (antes 60 %), según el portal de migración. Se conserva el historial de 22 %, 50 % y 60 %.
- **Pruebas unitarias** en curso al **33 %**: el portal registra al 100 % las de HU01 a HU04, 4 de 12, reportadas el 30 de diciembre.
- No cambian el plan de 100 h, las fechas ni la entrega del 7 de enero de 2027.
- Horas del proyecto: **64,90 h ejecutadas + 12,45 h en curso = 77,35 h** (antes 73,60 h).
- Cifras del corte: Migración Orión **290,21 h**; acumulado **4887,31 h**; contrato 2 con **567,31 h consumidas (43,6 %)** y **732,69 h restantes**. `public-state.json` se exportó desde `/api/data`.
- Validación: contraste con el portal, 18 pruebas de horas y 5 del reporte semanal aprobadas, comparación de la API antes y después, y revisión de la tarjeta en el 3000.

## Migración Robotina - Python al 69 %, 31 de diciembre de 2026

- Avance general: **69 %** (antes 65 %), según el portal de migración. Se conserva el historial de 22 %, 50 %, 60 %, 65 % y 68 %.
- **Pruebas unitarias** en curso al **63 %** (antes 33 %): el portal registra HU01 a HU07 al 100 % y HU08 al 50 %.
- No cambian el plan de 100 h, las fechas ni la entrega del 7 de enero de 2027.
- Horas del proyecto: **64,90 h ejecutadas + 15,87 h en curso = 80,77 h** (antes 77,35 h).
- Cifras del corte: Migración Orión **293,63 h**; acumulado **4890,73 h**; contrato 2 con **570,73 h consumidas (43,9 %)** y **729,27 h restantes**. `public-state.json` se exportó desde `/api/data`.
- Validación: contraste con el portal, 18 pruebas de horas y 5 del reporte semanal aprobadas, comparación de la API antes y después, y revisión de la tarjeta en el 3000.
