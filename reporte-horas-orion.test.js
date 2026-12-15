const assert = require('node:assert/strict');
const test = require('node:test');
const { calculateReporteHoras, ORION_LABEL } = require('./reporte-horas');
const migrationPlan = require('./assets/migration-portal-plan');

test('Orión uses the four calendars at the cut-off without counting legacy development rows', () => {
  const ganttDates = Array.from({ length: 22 }, (_, i) => new Date(2026, 11, i + 10));
  const report = calculateReporteHoras({
    ganttDates,
    now: new Date(2026, 11, 14),
    ganttRows: { felipython: [{ task:'Legacy plan', hours:99, fixedIdx:0, fixedEndIdx:0 }] },
    staticMonthly: { soporte: { '2026-12':12.5 } },
    migrationPlan
  });
  const projects = report.migracionProyectos;
  assert.deepEqual(Object.fromEntries(Object.entries(projects).map(([k, v]) => [k, v.total])), {
    alpinacore:16.79, novapython:17.26, lamonitapython:0, felipython:8
  });
  assert.equal(projects.felipython.inProgress, 8);
  assert.equal(projects.novapython.completed, 5.18);
  assert.equal(report.bloques.Desarrollo, 0);
  assert.equal(report.bloques[ORION_LABEL], 42.05);
  assert.equal(report.mensuales.find(row => row.month === '2026-12').migracionOrion, 42.05);
  assert.equal(report.consumidas, 54.55);
});

test('Core tests close after their end date without changing accumulated hours', () => {
  const ganttDates = [10, 11, 14, 15].map(day => new Date(2026, 11, day));
  const input = { ganttDates, migrationPlan };
  const coreAt = day => calculateReporteHoras({ ...input, now:new Date(2026, 11, day) }).migracionProyectos.alpinacore;
  const onEnd = coreAt(14);
  const nextDay = coreAt(15);
  assert.deepEqual([onEnd.completed, onEnd.inProgress, onEnd.total], [12.65, 4.14, 16.79]);
  assert.deepEqual([nextDay.completed, nextDay.inProgress, nextDay.total], [16.79, 0, 16.79]);
});
