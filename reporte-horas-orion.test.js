const assert = require('node:assert/strict');
const test = require('node:test');
const { calculateReporteHoras, migrationHoursAtCutoff, migrationManagementHours, portalReportedProgress, portalTaskStatus, ORION_LABEL } = require('./reporte-horas');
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
    alpinacore:16.79, novapython:17.26, lamonitapython:0, felipython:8, robotinapython:0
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

test('Feli skips December 23 and 24 and the holiday before resuming December 28', () => {
  const ganttDates = Array.from({ length: 15 }, (_, i) => new Date(2026, 11, i + 14));
  const scheduledAt = day => [...migrationHoursAtCutoff(migrationPlan.felipython.tasks, ganttDates, '2026-12-' + day).values()]
    .reduce((sum, hours) => sum + hours, 0) / 100;
  assert.equal(scheduledAt(15), 16);
  assert.equal(scheduledAt(22), 53.76);
  assert.equal(scheduledAt(23), 53.76);
  assert.equal(scheduledAt(24), 53.76);
  assert.equal(scheduledAt(25), 53.76);
  assert.equal(scheduledAt(27), 53.76);
  assert.equal(scheduledAt(28), 61.76);
});

test('Nova starts client testing December 23 and La Monita keeps its business-day schedule', () => {
  const ganttDates = Array.from({ length: 22 }, (_, i) => new Date(2026, 11, i + 10));
  const at = day => calculateReporteHoras({
    ganttDates, migrationPlan, now:new Date(2026, 11, day)
  }).migracionProyectos;
  assert.equal(at(15).novapython.total, 25.26);
  assert.equal(at(18).novapython.total, 39.81);
  assert.equal(at(20).novapython.total, 39.81);
  assert.equal(at(21).novapython.total, 39.81);
  assert.equal(at(22).novapython.total, 39.81);
  assert.equal(at(23).novapython.total, 51.74);
  assert.equal(at(24).novapython.total, 51.74);
  assert.equal(at(25).novapython.total, 51.74);
  assert.equal(at(27).novapython.total, 51.74);
  assert.equal(at(28).novapython.total, 59.74);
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
  const previous = { completed:12.09, inProgress:5.17, total:17.26 };
  const intermediate = { completed:29.36, inProgress:3.8, total:33.16 };
  const december21 = { completed:29.36, inProgress:6.22, total:35.58 };
  const latest = { completed:51.44, inProgress:0, total:51.44 };
  assert.equal(migrationPlan.lamonitapython.progress, 95);
  assert.equal(reportAt(15).migracionProyectos.lamonitapython.total, 0);
  for (const day of [16, 17, 18, 20, 21, 22, 23, 29]) {
    const expected = day < 18 ? previous : day < 21 ? intermediate : day < 23 ? december21
      : day === 29 ? { completed:51.44, inProgress:6.33, total:57.77 } : latest;
    const before = reportAt(day, { ...migrationPlan, lamonitapython: { ...migrationPlan.lamonitapython, progressDate: null, managementCompletedOn: null } });
    const report = reportAt(day);
    assert.deepEqual(report.migracionProyectos.lamonitapython, { ...expected, monthly:{ '2026-12':expected } });
    assert.equal(report.bloques[ORION_LABEL], Number((before.bloques[ORION_LABEL] + expected.total).toFixed(2)));
    assert.equal(report.consumidas, Number((before.consumidas + expected.total).toFixed(2)));
  }
  const monthlyOnly = reportAt(23, { lamonitapython:migrationPlan.lamonitapython }, []);
  assert.equal(monthlyOnly.mensuales.find(month => month.month === '2026-12').migracionOrion, 51.44);
  const project = migrationPlan.lamonitapython;
  const finished = reportAt(29, { lamonitapython: {
    ...project, progress:100, tasks:project.tasks.map(task => ({ ...task, progress:100 }))
  } });
  assert.equal(finished.migracionProyectos.lamonitapython.completed, 64.1);
});

test('Early progress is visible without charging the task before its scheduled date', () => {
  const nova = migrationPlan.novapython;
  const unitTests = nova.tasks.find(task => task.task === 'Pruebas unitarias');
  const dates = [16, 17].map(day => new Date(2026, 11, day));
  assert.equal(portalTaskStatus(unitTests, '2026-12-15', nova.progressDate), 'pending');
  assert.equal(portalTaskStatus(unitTests, '2026-12-16', nova.progressDate), 'inProgress');
  assert.equal(migrationHoursAtCutoff(nova.tasks, dates, '2026-12-16').get(unitTests), 0);
});

test('Nova completes unit testing on December 17 without moving dates or charging future work', () => {
  const nova = migrationPlan.novapython;
  const unitTests = nova.tasks.find(task => task.task === 'Pruebas unitarias');
  const ganttDates = Array.from({ length: 22 }, (_, i) => new Date(2026, 11, i + 10));
  assert.equal(nova.progress, 95);
  assert.equal(nova.status, 'En curso');
  assert.equal(nova.reportedPhases['Pruebas unitarias'], 100);
  assert.equal(portalTaskStatus(unitTests, '2026-12-17', nova.progressDate), 'done');
  const report = calculateReporteHoras({ ganttDates, migrationPlan, now:new Date(2026, 11, 17) });
  const { completed, inProgress, total } = report.migracionProyectos.novapython;
  assert.deepEqual([completed, inProgress, total], [39.81, 0, 39.81]);
});

test('Nova keeps started client tests in progress until completion is reported', () => {
  const nova = migrationPlan.novapython;
  const uat = nova.tasks.find(task => task.phase === 'Pruebas con el cliente');
  assert.equal(uat.progress, 100);
  assert.equal(nova.reportedPhases['Pruebas con el cliente'], 100);
  const statusAt = (day, task = uat) => portalTaskStatus(task, '2026-12-' + day, nova.progressDate);
  const partial = { ...uat, progress:50 };
  assert.equal(statusAt(22), 'pending');
  assert.equal(statusAt(23, partial), 'inProgress');
  assert.equal(statusAt(28, partial), 'inProgress');
  assert.equal(statusAt(23), 'done');
});

test('Feli uses reported hours from December 17 in project, month and contract totals', () => {
  const feli = migrationPlan.felipython;
  const cutoff = '2026-12-17';
  const statusOf = task => portalTaskStatus(task, cutoff, feli.progressDate);
  const unitTests = feli.tasks.find(task => task.phase === 'Pruebas unitarias');
  const ganttDates = Array.from({ length: 22 }, (_, i) => new Date(2026, 11, i + 10));
  assert.equal(feli.progress, 100);
  assert.equal(feli.reportedPhases['Pruebas unitarias'], 100);
  assert.equal(feli.reportedPhases['Pruebas con el cliente'], 100);
  assert.equal(feli.tasks.filter(task => statusOf(task) === 'done').length, 9);
  assert.equal(unitTests.progress, 100);
  assert.equal(statusOf(unitTests), 'inProgress');
  assert.equal(portalTaskStatus(unitTests, '2026-12-22', feli.progressDate), 'done');
  assert.equal(migrationHoursAtCutoff(feli.tasks, ganttDates, cutoff).get(unitTests), 0);
  for (const day of [17, 20, 21, 22, 23]) {
    const input = { ganttDates, migrationPlan, now:new Date(2026, 11, day), contratadas:100 };
    const report = calculateReporteHoras(input);
    const calendar = calculateReporteHoras({ ...input, migrationPlan:{ ...migrationPlan, felipython:{ ...feli, hoursFromProgress:false } } });
    const expected = day < 21 ? { completed:44.32, inProgress:0.48, total:44.8 }
      : day === 21 ? { completed:44.32, inProgress:4.69, total:49.01 }
      : day === 22 ? { completed:49.16, inProgress:0, total:49.16 }
      : { completed:56.64, inProgress:2.3, total:58.94 };
    assert.deepEqual(report.migracionProyectos.felipython, { ...expected, monthly:{ '2026-12':expected } });
    const delta = expected.total - calendar.migracionProyectos.felipython.total;
    assert.equal(report.bloques[ORION_LABEL], Number((calendar.bloques[ORION_LABEL] + delta).toFixed(2)));
    assert.equal(report.consumidas, Number((calendar.consumidas + delta).toFixed(2)));
    assert.equal(report.contratos[1].consumidas, Number((report.consumidas - 100).toFixed(2)));
    assert.equal(report.mensuales.at(-1).migracionOrion, report.bloques[ORION_LABEL]);
  }
});

test('Python delivery phases report 50 percent from December 28 without changing historical cuts', () => {
  const ganttDates = Array.from({ length: 22 }, (_, i) => new Date(2026, 11, i + 10));
  const at = day => calculateReporteHoras({ ganttDates, migrationPlan, now:new Date(2026, 11, day) }).migracionProyectos.lamonitapython;
  assert.equal(at(23).inProgress, 0);
  assert.equal(at(27).inProgress, 0);
  assert.deepEqual([at(28).completed, at(28).inProgress, at(28).total], [51.44, 6.33, 57.77]);
  assert.deepEqual([at(29).completed, at(29).inProgress, at(29).total], [51.44, 6.33, 57.77]);
  for (const key of ['novapython', 'felipython', 'lamonitapython']) {
    const plan = migrationPlan[key];
    const delivery = plan.tasks.find(task => task.phase === 'Entrega');
    assert.equal(portalReportedProgress(delivery, '2026-12-28', plan.progressDate), 50);
    assert.equal(delivery.progress, key === 'felipython' ? 100 : 50);
    assert.equal(portalTaskStatus(delivery, '2026-12-28', plan.progressDate), 'inProgress');
    assert.equal(portalTaskStatus(delivery, '2026-12-24', plan.progressDate), 'pending');
  }
  assert.equal(migrationPlan.lamonitapython.progress, 95);
});

test('Nova and La Monita deliveries stay in progress after their planned end until progress is reported', () => {
  const ganttDates = Array.from({ length: 22 }, (_, i) => new Date(2026, 11, i + 10));
  for (const key of ['novapython', 'lamonitapython']) {
    const plan = migrationPlan[key];
    const delivery = plan.tasks.find(task => task.phase === 'Entrega');
    assert.equal(portalTaskStatus(delivery, '2026-12-27', plan.progressDate), 'pending');
    for (const day of ['2026-12-29', '2026-12-30', '2027-01-15']) assert.equal(portalTaskStatus(delivery, day, plan.progressDate), 'inProgress');
  }
  const nova = calculateReporteHoras({ ganttDates, migrationPlan, now:new Date(2026, 11, 30) }).migracionProyectos.novapython;
  assert.deepEqual([nova.completed, nova.inProgress, nova.total], [51.74, 12.66, 64.4]);
});

test('Feli client tests stay at 50 percent until the portal closes them with the delivery on December 29', () => {
  const ganttDates = Array.from({ length: 22 }, (_, i) => new Date(2026, 11, i + 10));
  const plan = migrationPlan.felipython;
  const task = plan.tasks.find(task => task.phase === 'Pruebas con el cliente');
  assert.equal(portalTaskStatus(task, '2026-12-23', plan.progressDate), 'inProgress');
  assert.equal(portalTaskStatus(task, '2026-12-28', plan.progressDate), 'inProgress');
  assert.equal(portalTaskStatus(task, '2026-12-29', plan.progressDate), 'done');
  const hoursAt = day => calculateReporteHoras({ ganttDates, migrationPlan, now:new Date(2026, 11, day) }).migracionProyectos.felipython;
  const values = day => (({ completed, inProgress, total }) => [completed, inProgress, total])(hoursAt(day));
  assert.deepEqual(values(28), [56.64, 8.63, 65.27]);
  assert.deepEqual(values(29), [73.9, 0, 73.9]);
  assert.equal(plan.progress, 100);
});

test('The three Python migrations include internal management hours before closing', () => {
  const ganttDates = Array.from({ length: 22 }, (_, i) => new Date(2026, 11, i + 10));
  const report = calculateReporteHoras({ ganttDates, migrationPlan, now:new Date(2026, 11, 23) });
  const totals = Object.fromEntries(Object.entries(report.migracionProyectos).map(([key, {completed, inProgress}]) => [key, [completed, inProgress]]));
  assert.deepEqual(totals, { alpinacore:[16.79, 0], novapython:[51.74, 0], lamonitapython:[51.44, 0], felipython:[56.64, 2.3], robotinapython:[0, 0] });
  assert.equal(report.bloques[ORION_LABEL], 178.91);
});

test('Robotina Python charges progress and management but never overtime', () => {
  const ganttDates = Array.from({ length: 22 }, (_, i) => new Date(2026, 11, i + 10));
  const at = (day, plan = migrationPlan) => calculateReporteHoras({ ganttDates, migrationPlan:plan, now:new Date(2026, 11, day), contratadas:100 });
  const { robotinapython, ...others } = migrationPlan;
  const hoursAt = day => at(day).migracionProyectos.robotinapython.total;
  assert.deepEqual([24, 25, 26, 27].map(hoursAt), [0, 0, 0, 0]);
  const report = at(28);
  const { completed, inProgress, total } = report.migracionProyectos.robotinapython;
  assert.deepEqual([completed, inProgress, total], [27.74, 0.22, 27.96]);
  const without = at(28, others);
  assert.equal(report.consumidas, Number((without.consumidas + 27.96).toFixed(2)));
  assert.equal(report.contratos[1].consumidas, Number((without.contratos[1].consumidas + 27.96).toFixed(2)));
  assert.equal(report.bloques[ORION_LABEL], Number((without.bloques[ORION_LABEL] + 27.96).toFixed(2)));
  assert.equal(report.bloques.Desarrollo, without.bloques.Desarrollo);
  const closed = at(29).migracionProyectos.robotinapython;
  assert.deepEqual([closed.completed, closed.inProgress, closed.total], [64.9, 0, 64.9]);
  assert.equal(migrationPlan.robotinapython.progress, 69);
});

test('Robotina Python keeps the 100 h of the plan with overtime apart', () => {
  const plan = migrationPlan.robotinapython;
  const sum = rows => Number(rows.reduce((total, row) => total + row.hours, 0).toFixed(2));
  assert.equal(plan.budget, 100);
  assert.equal(sum(plan.tasks), 88.87);
  assert.equal(plan.undatedTasks, undefined);
  assert.equal(migrationManagementHours(plan), 11.13);
  assert.equal(sum(plan.overtime), 22);
  for (const key of ['alpinacore', 'novapython', 'felipython', 'lamonitapython']) assert.equal(migrationPlan[key].extraWorkdays, undefined);
});

test('Robotina Python delivery is in progress at 50% with its January dates', () => {
  const plan = migrationPlan.robotinapython;
  assert.deepEqual(plan.tasks.slice(-2).map(({ phase, start, end, progress }) => [phase, start, end, progress]), [
    ['Pruebas con el cliente', '2027-01-04', '2027-01-04', 0],
    ['Entrega', '2027-01-05', '2027-01-07', 50]
  ]);
  const ganttDates = [30, 31].map(day => new Date(2026, 11, day)).concat([4, 5, 6, 7].map(day => new Date(2027, 0, day)));
  for (const now of [new Date(2026, 11, 30), new Date(2027, 0, 4), new Date(2027, 0, 8)]) {
    const { completed, inProgress, total } = calculateReporteHoras({ ganttDates, migrationPlan, now }).migracionProyectos.robotinapython;
    // Las unitarias pasan de 33 % (30 de diciembre) a 63 % (31 de diciembre).
    assert.deepEqual([completed, inProgress, total], now.getDate() === 30 ? [64.9, 12.45, 77.35] : [64.9, 15.87, 80.77]);
  }
});

test('Paused Robotina tasks never add hours when their planned dates pass', () => {
  const ganttDates = [16, 29, 30, 31].map(day => new Date(2026, 11, day)).concat([4, 5, 6, 7].map(day => new Date(2027, 0, day)));
  const rows = pending => [
    { task:'Entrega', hours:2, fixedIdx:0, fixedEndIdx:0 },
    { task:'Salida a Producción', hours:0, fixedIdx:1, fixedEndIdx:1, milestone:true, pending },
    { task:'Soporte postproducción', hours:40, fixedIdx:2, fixedEndIdx:6, pending }
  ];
  const at = (now, pending) => calculateReporteHoras({ ganttDates, now, ganttRows:{ robotina:rows(pending) } });
  for (const now of [new Date(2026, 11, 29), new Date(2026, 11, 31), new Date(2027, 0, 7)]) {
    const report = at(now, true);
    assert.equal(report.bots.robotina.total, 2);
    assert.equal(report.consumidas, 2);
  }
  assert.equal(at(new Date(2027, 0, 7), false).bots.robotina.total, 42);
});
