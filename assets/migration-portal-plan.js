// Snapshot of the portal's project and task exports.
const MIGRATION_PORTAL_PLAN = {
  "alpinacore": {
    "owner": "Equipo Orión",
    "progress": 100,
    "status": "Liberado",
    "budget": 17.6,
    "tasks": [
      {
        "phase": "Construcción",
        "task": "Logs y ACI",
        "hours": 1.15,
        "start": "2026-12-10",
        "end": "2026-12-10",
        "owner": "Mario Paz",
        "progress": 100.0
      },
      {
        "phase": "Construcción",
        "task": "Cliente SAP GUI (sesión, login, esperas)",
        "hours": 4.6,
        "start": "2026-12-10",
        "end": "2026-12-10",
        "owner": "Mario Paz",
        "progress": 100.0
      },
      {
        "phase": "Construcción",
        "task": "Base: estructura, config, credenciales y errores",
        "hours": 3.45,
        "start": "2026-12-10",
        "end": "2026-12-11",
        "owner": "Mario Paz",
        "progress": 100.0
      },
      {
        "phase": "Construcción",
        "task": "Correo: lectura y notificador",
        "hours": 3.45,
        "start": "2026-12-11",
        "end": "2026-12-11",
        "owner": "Mario Paz",
        "progress": 100.0
      },
      {
        "phase": "Pruebas unitarias",
        "task": "Pruebas unitarias del núcleo",
        "hours": 4.14,
        "start": "2026-12-11",
        "end": "2026-12-14",
        "owner": "Mario Paz",
        "progress": 100.0
      }
    ]
  },
  "novapython": {
    "owner": "Equipo Orión",
    "progress": 95,
    "progressDate": "2026-12-16",
    "managementCompletedOn": "2026-12-23",
    "reportedPhases": { "Análisis": 100, "Construcción": 100, "Pruebas unitarias": 100, "Pruebas con el cliente": 100 },
    "status": "En curso",
    "budget": 64.4,
    "tasks": [
      {
        "phase": "Análisis",
        "task": "Análisis y diseño",
        "hours": 5.18,
        "start": "2026-12-10",
        "end": "2026-12-10",
        "owner": "Laura Quintero",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "Orquestación, cola y excepciones (HU05, HU06)",
        "hours": 7.48,
        "start": "2026-12-11",
        "end": "2026-12-14",
        "owner": "Laura Quintero",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "SAP VA01 · nota por SKU",
        "hours": 4.6,
        "start": "2026-12-14",
        "end": "2026-12-15",
        "owner": "Laura Quintero",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "SAP VA02 · nota por familia",
        "hours": 4.6,
        "start": "2026-12-15",
        "end": "2026-12-15",
        "owner": "Laura Quintero",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "SAP ZSD_NC_VALOR · nota por familia",
        "hours": 4.6,
        "start": "2026-12-15",
        "end": "2026-12-16",
        "owner": "Laura Quintero",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "Correo y aprobación (HU02, HU03)",
        "hours": 2.88,
        "start": "2026-12-16",
        "end": "2026-12-16",
        "owner": "Laura Quintero",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "Excel y homologación (HU04)",
        "hours": 2.88,
        "start": "2026-12-16",
        "end": "2026-12-16",
        "owner": "Laura Quintero",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "SAP VF01 · facturación",
        "hours": 2.3,
        "start": "2026-12-16",
        "end": "2026-12-17",
        "owner": "Laura Quintero",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "Cierre operativo (HU07)",
        "hours": 1.15,
        "start": "2026-12-17",
        "end": "2026-12-17",
        "owner": "Laura Quintero",
        "progress": 100
      },
      {
        "phase": "Pruebas unitarias",
        "task": "Pruebas unitarias",
        "hours": 4.14,
        "start": "2026-12-17",
        "end": "2026-12-17",
        "owner": "Laura Quintero",
        "progress": 100,
        "progressDate": "2026-12-17",
        "previousProgress": 67,
        "progressNote": "Fase completada al 100 % al 17 de diciembre. HU02, HU03, HU04 y HU05: pruebas unitarias al 100 % cada una."
      },
      {
        "phase": "Pruebas con el cliente",
        "task": "Pruebas funcionales con el cliente",
        "hours": 4.6,
        "start": "2026-12-23",
        "end": "2026-12-24",
        "owner": "Laura Quintero / Equipo Alpina",
        "startedOn": "2026-12-23",
        "progress": 100,
        "progressDate": "2026-12-23",
        "blockedNotes": {
          "2026-12-18": "Espera a la reunión con la persona experta para las pruebas UAT",
          "2026-12-21": "Espera a la reunión con la persona experta para las pruebas UAT",
          "2026-12-22": "Espera a la reunión con la persona experta para las pruebas UAT"
        }
      },
      {
        "phase": "Entrega",
        "task": "Despliegue, estabilización y entrega",
        "hours": 12.66,
        "start": "2026-12-28",
        "end": "2026-12-29",
        "owner": "Laura Quintero / Equipo Alpina",
        "startedOn": "2026-12-28",
        "progress": 50,
        "progressDate": "2026-12-28",
        "previousProgress": 0,
        "blockedNotes": {
          "2026-12-24": "Alistamiento Para Salida a Producción"
        }
      }
    ]
  },
  "lamonitapython": {
    "owner": "Equipo Orión",
    "progress": 95,
    "progressDate": "2026-12-16",
    "hoursFromProgress": true,
    "statusFromProgress": true,
    "managementCompletedOn": "2026-12-23",
    "reportedPhases": { "Análisis": 100, "Construcción": 100, "Pruebas unitarias": 100, "Pruebas con el cliente": 100 },
    "status": "En curso",
    "budget": 64.1,
    "tasks": [
      {
        "phase": "Análisis",
        "task": "Análisis y diseño",
        "hours": 5.18,
        "start": "2026-12-17",
        "end": "2026-12-18",
        "owner": "Laura Quintero",
        "progress": 100,
        "progressDate": "2026-12-23",
        "previousProgress": 50
      },
      {
        "phase": "Construcción",
        "task": "Orquestación, config y excepciones",
        "hours": 6.91,
        "start": "2026-12-18",
        "end": "2026-12-21",
        "owner": "Laura Quintero",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "SAP VA01 · crear pedido (HU06.1)",
        "hours": 5.18,
        "start": "2026-12-21",
        "end": "2026-12-22",
        "owner": "Laura Quintero",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "Ambiente, validación de archivo y estructura (HU02–HU04)",
        "hours": 4.03,
        "start": "2026-12-22",
        "end": "2026-12-22",
        "owner": "Laura Quintero",
        "progress": 100,
        "progressDate": "2026-12-18",
        "previousProgress": 64
      },
      {
        "phase": "Construcción",
        "task": "7 formatos PDF · canal Droguerías",
        "hours": 4.03,
        "start": "2026-12-22",
        "end": "2026-12-23",
        "owner": "Laura Quintero",
        "progress": 100,
        "progressDate": "2026-12-18"
      },
      {
        "phase": "Construcción",
        "task": "7 formatos PDF · canal Institucional",
        "hours": 4.03,
        "start": "2026-12-23",
        "end": "2026-12-23",
        "owner": "Laura Quintero",
        "progress": 100,
        "progressDate": "2026-12-18"
      },
      {
        "phase": "Construcción",
        "task": "SAP VA02 · cancelar, cierre y ACI (HU06.2, HU07, HU08)",
        "hours": 3.45,
        "start": "2026-12-23",
        "end": "2026-12-24",
        "owner": "Laura Quintero",
        "progress": 100,
        "progressDate": "2026-12-18"
      },
      {
        "phase": "Construcción",
        "task": "Extracción Excel y homologación (HU05)",
        "hours": 1.73,
        "start": "2026-12-24",
        "end": "2026-12-24",
        "owner": "Laura Quintero",
        "progress": 100,
        "progressDate": "2026-12-18"
      },
      {
        "phase": "Pruebas unitarias",
        "task": "Pruebas unitarias",
        "hours": 4.84,
        "start": "2026-12-24",
        "end": "2026-12-24",
        "owner": "Laura Quintero",
        "progress": 100,
        "progressDate": "2026-12-23",
        "progressHistory": [
          { "date": "2026-12-18", "progress": 25 },
          { "date": "2026-12-21", "progress": 75 }
        ],
        "progressNote": "Pruebas unitarias completadas al 23 de diciembre."
      },
      {
        "phase": "Pruebas con el cliente",
        "task": "Pruebas funcionales con el cliente",
        "hours": 4.6,
        "start": "2026-12-24",
        "end": "2026-12-28",
        "owner": "Laura Quintero / Equipo Alpina",
        "progress": 100,
        "progressDate": "2026-12-23"
      },
      {
        "phase": "Entrega",
        "task": "Despliegue, estabilización y entrega",
        "hours": 12.66,
        "start": "2026-12-28",
        "end": "2026-12-29",
        "owner": "Laura Quintero / Equipo Alpina",
        "startedOn": "2026-12-28",
        "hoursFromCalendar": true,
        "progress": 50,
        "progressDate": "2026-12-28",
        "previousProgress": 0
      }
    ]
  },
  "felipython": {
    "owner": "Equipo Orión",
    "progress": 100,
    "progressDate": "2026-12-16",
    "hoursFromProgress": true,
    "hoursFromProgressSince": "2026-12-17",
    "statusFromProgress": true,
    "managementCompletedOn": "2026-12-23",
    "reportedPhases": { "Análisis": 100, "Construcción": 100, "Pruebas unitarias": 100, "Pruebas con el cliente": 100, "Entrega": 100 },
    "status": "Liberado",
    "budget": 73.9,
    "tasks": [
      {
        "phase": "Análisis",
        "task": "Análisis y diseño",
        "hours": 5.18,
        "start": "2026-12-14",
        "end": "2026-12-14",
        "owner": "Mario Paz",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "Temp, orquestación, reglas y notificaciones",
        "hours": 14.39,
        "start": "2026-12-14",
        "end": "2026-12-16",
        "owner": "Mario Paz",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "SAP NWBC: login y descarga (HU2)",
        "hours": 6.91,
        "start": "2026-12-16",
        "end": "2026-12-17",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-17",
        "previousProgress": 75
      },
      {
        "phase": "Construcción",
        "task": "Costos, ACI y trazabilidad (HU7)",
        "hours": 6.91,
        "start": "2026-12-17",
        "end": "2026-12-18",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-17"
      },
      {
        "phase": "Construcción",
        "task": "Validación del insumo (HU2)",
        "hours": 3.45,
        "start": "2026-12-18",
        "end": "2026-12-18",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-17"
      },
      {
        "phase": "Construcción",
        "task": "MM01 · creación y reglas por vista (HU3)",
        "hours": 2.3,
        "start": "2026-12-18",
        "end": "2026-12-18",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-17"
      },
      {
        "phase": "Construcción",
        "task": "MM01 · extensión por centros (HU6)",
        "hours": 2.3,
        "start": "2026-12-18",
        "end": "2026-12-21",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-17"
      },
      {
        "phase": "Construcción",
        "task": "MBC1 y MMSC (HU4, HU5)",
        "hours": 1.73,
        "start": "2026-12-21",
        "end": "2026-12-21",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-17"
      },
      {
        "phase": "Construcción",
        "task": "Identificación del caso en Gmail (HU1)",
        "hours": 1.15,
        "start": "2026-12-21",
        "end": "2026-12-21",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-17"
      },
      {
        "phase": "Pruebas unitarias",
        "task": "Pruebas unitarias",
        "hours": 4.84,
        "start": "2026-12-21",
        "end": "2026-12-22",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-22",
        "progressHistory": [
          { "date": "2026-12-17", "progress": 10 },
          { "date": "2026-12-21", "progress": 97 }
        ],
        "progressNote": "Pruebas unitarias completadas al 22 de diciembre."
      },
      {
        "phase": "Pruebas con el cliente",
        "task": "Pruebas funcionales con el cliente",
        "hours": 4.6,
        "start": "2026-12-22",
        "end": "2026-12-22",
        "owner": "Mario Paz / Equipo Alpina",
        "startedOn": "2026-12-22",
        "progress": 100,
        "progressDate": "2026-12-29",
        "previousProgress": 0,
        "progressHistory": [
          { "date": "2026-12-23", "progress": 50 }
        ],
        "blockedNotes": {
          "2026-12-23": "A la espera de insumos para hacer pruebas funcionales",
          "2026-12-24": "A la espera de insumos para hacer pruebas funcionales"
        }
      },
      {
        "phase": "Entrega",
        "task": "Despliegue, estabilización y entrega",
        "hours": 12.66,
        "start": "2026-12-28",
        "end": "2026-12-29",
        "owner": "Mario Paz / Equipo Alpina",
        "progress": 100,
        "progressDate": "2026-12-29",
        "previousProgress": 0,
        "progressHistory": [
          { "date": "2026-12-28", "progress": 50 }
        ]
      }
    ]
  },
  "robotinapython": {
    "owner": "Equipo Orión",
    "progress": 69,
    "progressDate": "2026-12-28",
    // 69 % según el portal al 31 de diciembre: pruebas unitarias de HU01 a HU07 al 100 % y de HU08 al 50 %.
    "previousProgress": 68,
    "progressHistory": [
      { "date": "2026-12-28", "progress": 22 },
      { "date": "2026-12-29", "progress": 50 },
      { "date": "2026-12-30", "progress": 60 },
      { "date": "2026-12-31", "progress": 65 },
      { "date": "2026-12-31", "progress": 68 }
    ],
    "hoursFromProgress": true,
    "statusFromProgress": true,
    "managementCompletedOn": "2026-12-28",
    "status": "En curso",
    // Plan del portal: 100 h. Antes se registraban 72,8 h (28 al 30 de diciembre).
    "budget": 100,
    "start": "2026-12-25",
    // Solo este proyecto cuenta estos días como hábiles.
    "extraWorkdays": ["2026-12-25", "2026-12-26", "2026-12-27"],
    "tasks": [
      {
        "phase": "Análisis",
        "task": "Análisis y diseño",
        "hours": 7.12,
        "start": "2026-12-26",
        "end": "2026-12-26",
        "owner": "Mario Paz",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "Base de datos, orquestación y excepciones (HU00)",
        "hours": 9.49,
        "start": "2026-12-26",
        "end": "2026-12-27",
        "owner": "Mario Paz",
        "progress": 100
      },
      {
        "phase": "Construcción",
        "task": "Referencias e ingresos de SuccessFactors (HU01, HU02)",
        "hours": 5.54,
        "start": "2026-12-27",
        "end": "2026-12-28",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-29",
        "progressHistory": [
          { "date": "2026-12-28", "progress": 4 }
        ]
      },
      {
        "phase": "Construcción",
        "task": "Casos en Helix (HU03, HU10)",
        "hours": 2.38,
        "start": "2026-12-28",
        "end": "2026-12-28",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-29"
      },
      {
        "phase": "Construcción",
        "task": "SAP SU01D · jefe inmediato (HU04)",
        "hours": 3.16,
        "start": "2026-12-28",
        "end": "2026-12-28",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-29"
      },
      {
        "phase": "Construcción",
        "task": "Directorio Activo (HU05 a HU07)",
        "hours": 11.85,
        "start": "2026-12-28",
        "end": "2026-12-29",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-29"
      },
      {
        "phase": "Construcción",
        "task": "SAP SU01 · usuarios (HU08)",
        "hours": 9.49,
        "start": "2026-12-29",
        "end": "2026-12-30",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-29"
      },
      {
        "phase": "Construcción",
        "task": "SUSI, credenciales y reportes (HU09, HU11, HU12)",
        "hours": 4.74,
        "start": "2026-12-30",
        "end": "2026-12-30",
        "owner": "Mario Paz",
        "progress": 100,
        "progressDate": "2026-12-29"
      },
      {
        "phase": "Pruebas unitarias",
        "task": "Pruebas unitarias",
        "hours": 11.39,
        "start": "2026-12-30",
        "end": "2026-12-31",
        "owner": "Mario Paz",
        "progress": 63,
        "progressDate": "2026-12-31",
        "previousProgress": 0,
        "progressHistory": [
          { "date": "2026-12-30", "progress": 33 },
          { "date": "2026-12-31", "progress": 50 }
        ]
      },
      // Días según las horas de cada fase, a 8 h por día hábil: 4.6 h = 1 día y 12.66 h = 2 días.
      {
        "phase": "Pruebas con el cliente",
        "task": "Pruebas funcionales con el cliente",
        "hours": 6.32,
        "start": "2027-01-04",
        "end": "2027-01-04",
        "owner": "Mario Paz / Equipo Alpina",
        "progress": 0
      },
      {
        "phase": "Entrega",
        "task": "Despliegue, estabilización y entrega",
        "hours": 17.39,
        "start": "2027-01-05",
        "end": "2027-01-07",
        "owner": "Mario Paz / Equipo Alpina",
        "startedOn": "2026-12-30",
        "progress": 50,
        "progressDate": "2026-12-30",
        "previousProgress": 0
      }
    ],
    // Horas extras del portal: solo se muestran en la tabla; ninguna suma al consumo.
    "overtime": [
      { "date": "2026-12-25", "start": "14:00", "hours": 5, "owner": "Mario Paz / Javier Gonzalez", "note": "Reunión de contextualización y muestra de código actual en Rocketbot" },
      { "date": "2026-12-26", "start": "08:00", "hours": 6, "owner": "Mario Paz", "note": "Contextualización, revisión de documentación del proceso, revisión de la carpeta de migración y códigos de Python" },
      { "date": "2026-12-27", "start": "08:00", "hours": 6, "owner": "Mario Paz", "note": "Revisión de código de Python desde las HU01-HU06, preparación de la máquina con el código, documentación config y todo lo necesario para iniciar las pruebas" },
      { "date": "2026-12-28", "start": "17:00", "hours": 3, "owner": "Mario Paz", "note": "Revisión de código de Python desde las HU06-HU12, todo lo necesario para iniciar las pruebas" },
      { "date": "2026-12-29", "start": "17:00", "hours": 2, "owner": "Mario Paz", "note": "Migración y ambientación de todo lo relacionado al bot desde la máquina de Azure a la máquina de AWS" }
    ]
  }
};
if (typeof module === 'object' && module.exports) module.exports = MIGRATION_PORTAL_PLAN;
