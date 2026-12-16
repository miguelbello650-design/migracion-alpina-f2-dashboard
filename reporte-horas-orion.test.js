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
    alpinacore:16.79, novapython:17.26, lamonitapython:17.27, felipython:8
  });
  assert.equal(projects.felipython.inProgress, 8);
  assert.equal(projects.novapython.completed, 5.18);
  assert.equal(report.bloques.Desarrollo, 0);
  assert.equal(report.bloques[ORION_LABEL], 59.32);
  assert.equal(report.mensuales.find(row => row.month === '2026-12').migracionOrion, 59.32);
  assert.equal(report.consumidas, 71.82);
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

test('Feli fits client testing and deployment into the schedule through December 24', () => {
  const ganttDates = Array.from({ length: 15 }, (_, i) => new Date(2026, 11, i + 14));
  const feliAt = day => calculateReporteHoras({
    ganttDates, migrationPlan, now:new Date(2026, 11, day)
  }).migracionProyectos.felipython;
  assert.equal(feliAt(15).total, 16);
  assert.equal(feliAt(22).total, 53.76);
  assert.equal(feliAt(23).total, 61.76);
  assert.equal(feliAt(24).total, 66.42);
});

test('Nova and La Monita both close December 21 without booking the weekend', () => {
  const ganttDates = Array.from({ length: 22 }, (_, i) => new Date(2026, 11, i + 10));
  const at = day => calculateReporteHoras({
    ganttDates, migrationPlan, now:new Date(2026, 11, day)
  }).migracionProyectos;
  assert.equal(at(15).novapython.total, 25.26);
  assert.equal(at(15).lamonitapython.total, 25.27);
  assert.equal(at(18).novapython.total, 49.26);
  assert.equal(at(21).novapython.total, 57.07);
  assert.equal(at(17).lamonitapython.total, 40.81);
  assert.equal(at(18).lamonitapython.total, 48.81);
  assert.equal(at(20).lamonitapython.total, 48.81);
  assert.equal(at(21).lamonitapython.total, 56.64);
});

test('Reported completion applies from its report date but does not allocate future hours', () => {
  const ganttDates = Array.from({ length: 22 }, (_, i) => new Date(2026, 11, i + 10));
  const at = day => calculateReporteHoras({
    ganttDates, migrationPlan, now:new Date(2026, 11, day)
  }).migracionProyectos;
  const prior = at(15);
  assert.equal(prior.felipython.inProgress, 10.82);
  const current = at(16);
  assert.deepEqual(
    [current.novapython.completed, current.novapython.inProgress, current.novapython.total],
    [33.26, 0, 33.26]
  );
  assert.deepEqual(
    [current.felipython.completed, current.felipython.inProgress, current.felipython.total],
    [19.57, 4.43, 24]
  );
  assert.equal(current.lamonitapython.total, 32.81);
});
