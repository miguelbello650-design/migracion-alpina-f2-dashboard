const assert = require('node:assert/strict');
const test = require('node:test');
const { calculateReporteHoras, migrationHoursAtCutoff, portalTaskStatus, ORION_LABEL } = require('./reporte-horas');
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

test('Nova closes December 21 and La Monita runs from December 17 to 29 on business days', () => {
  const ganttDates = Array.from({ length: 22 }, (_, i) => new Date(2026, 11, i + 10));
  const at = day => calculateReporteHoras({
    ganttDates, migrationPlan, now:new Date(2026, 11, day)
  }).migracionProyectos;
  assert.equal(at(15).novapython.total, 25.26);
  assert.equal(at(18).novapython.total, 49.26);
  assert.equal(at(21).novapython.total, 57.07);
  const monita = migrationPlan.lamonitapython;
  const plannedAt = day => [...migrationHoursAtCutoff(monita.tasks, ganttDates, '2026-12-' + day).values()]
    .reduce((sum, hours) => sum + hours, 0) / 100;
  assert.equal(plannedAt(16), 0);
  assert.equal(plannedAt(17), 5.18);
  assert.equal(plannedAt(24), 40.81);
  assert.equal(plannedAt(25), 40.81);
  assert.equal(plannedAt(27), 40.81);
  assert.equal(plannedAt(28), 48.81);
  assert.equal(plannedAt(29), 56.64);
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
});

test('La Monita reports the latest task progress in all totals without also billing calendar hours', () => {
  const ganttDates = Array.from({ length: 22 }, (_, i) => new Date(2026, 11, i + 10));
  const reportAt = (day, plan = migrationPlan, dates = ganttDates) => calculateReporteHoras({
    ganttDates:dates, migrationPlan:plan, now:new Date(2026, 11, day)
  });
  const expected = { completed:12.09, inProgress:5.17, total:17.26 };
  assert.equal(reportAt(15).migracionProyectos.lamonitapython.total, 0);
  for (const day of [16, 17, 29]) {
    const before = reportAt(day, { ...migrationPlan, lamonitapython: { ...migrationPlan.lamonitapython, progressDate: null } });
    const report = reportAt(day);
    assert.deepEqual(report.migracionProyectos.lamonitapython, { ...expected, monthly:{ '2026-12':expected } });
    assert.equal(report.bloques[ORION_LABEL], Number((before.bloques[ORION_LABEL] + 17.26).toFixed(2)));
    assert.equal(report.consumidas, Number((before.consumidas + 17.26).toFixed(2)));
  }
  const monthlyOnly = reportAt(17, { lamonitapython:migrationPlan.lamonitapython }, []);
  assert.equal(monthlyOnly.mensuales.find(month => month.month === '2026-12').migracionOrion, 17.26);
});

test('Early progress is visible without charging the task before its scheduled date', () => {
  const nova = migrationPlan.novapython;
  const unitTests = nova.tasks.find(task => task.task === 'Pruebas unitarias');
  const dates = [16, 17].map(day => new Date(2026, 11, day));
  assert.equal(portalTaskStatus(unitTests, '2026-12-15', nova.progressDate), 'pending');
  assert.equal(portalTaskStatus(unitTests, '2026-12-16', nova.progressDate), 'inProgress');
  assert.equal(migrationHoursAtCutoff(nova.tasks, dates, '2026-12-16').get(unitTests), 0);
});
