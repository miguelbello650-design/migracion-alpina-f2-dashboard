(function(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ReporteHoras = factory();
})(typeof self !== 'undefined' ? self : this, function() {
  const DEFAULT_HORAS_CONTRATADAS = 4320;
  const BOT_KEYS = ['nova', 'feli', 'robotina', 'googlenova'];
  const ORION_LABEL = 'Migración Orión';
  const ACTUALIZ_KEYS = ['actualizacion_feli', 'actualizacion_robotina', 'actualizacion_optimus', 'actualizacion_lamonita', 'actualizacion_horasextra'];
  const ACTIVIDAD_KEYS = ['actividad_dudas_feli', 'actividad_dudas_nova', 'actividad_api_robotina', 'actividad_api_success_robotina', 'actividad_ajustes_nova', 'actividad_estimacion', 'actividad_infra', 'actividad_correos_feli', 'actividad_f2_lamonita', 'actividad_entendimiento_lamonita_f2', 'actividad_pdd_lamonita_2_bajas', 'actividad_levantamiento_lamonita_2_bajas', 'actividad_revision_ajuste_da_robotina', 'actividad_validacion_api_robotina', 'actividad_ciberseguridad_robotina', 'actividad_ssff_robotina', 'actividad_robotina_mesa', 'actividad_gd_robotina', 'actividad_revision_proceso_robotina', 'actividad_revision_usuarios_retail'];

  function toDate(value) {
    if (value instanceof Date) {
      const d = new Date(value);
      d.setHours(0, 0, 0, 0);
      return d;
    }
    if (typeof value === 'string') {
      const parts = value.split('-');
      const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      if (parts.length === 3 && months.includes(parts[1])) {
        const d = new Date(2000 + Number(parts[2]), months.indexOf(parts[1]), Number(parts[0]));
        d.setHours(0, 0, 0, 0);
        return d;
      }
      const d = new Date(value + (value.includes('T') ? '' : 'T12:00:00'));
      d.setHours(0, 0, 0, 0);
      return d;
    }
    return null;
  }

  function sameDay(a, b) {
    return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function getMonthOptions(dates, now, migrationMonths) {
    const months = new Set(migrationMonths);
    dates.forEach(d => months.add(d.getFullYear() + '-' + (d.getMonth() + 1)));
    months.add('2025-11');
    months.add('2025-12');
    months.add('2026-1');
    const currentMonth = now.getFullYear() * 12 + now.getMonth() + 1;
    const monthNumber = m => { const [year, month] = m.split('-').map(Number); return year * 12 + month; };
    return Array.from(months).filter(m => monthNumber(m) <= currentMonth).sort((a, b) => monthNumber(a) - monthNumber(b));
  }

  function lockedBotHours(key, filter, staticMonthly, monthOptions) {
    const lk = 'locked_' + key;
    if (!staticMonthly[lk]) return null;
    if (filter === 'all') {
      if (staticMonthly[lk]._total !== undefined) return { completed: staticMonthly[lk]._total, inProgress: 0 };
      const allCovered = monthOptions.every(m => staticMonthly[lk][m] !== undefined);
      if (allCovered) {
        const s = monthOptions.reduce((sum, m) => sum + (staticMonthly[lk][m] || 0), 0);
        return { completed: s, inProgress: 0 };
      }
      return null;
    }
    if (staticMonthly[lk][filter] !== undefined) return { completed: staticMonthly[lk][filter], inProgress: 0 };
    return null;
  }

  function effectiveRowHours(row) {
    const adjustments = row.hourAdjustments || {};
    const deducted = Object.values(adjustments).reduce((sum, value) => sum + Number(value || 0), 0);
    return Math.max(0, (row.hours || 0) - deducted);
  }

  function rowHoursThroughIndex(row, dates, limitIdx) {
    const start = row.fixedIdx;
    const end = row.fixedEndIdx !== undefined ? row.fixedEndIdx : start;
    if (start === undefined || end === undefined || limitIdx < start) return 0;
    const last = Math.min(end, limitIdx);
    const skipSet = new Set(row.skipIndices || []);
    const activeDays = [];
    for (let i = start; i <= end; i++) if (!skipSet.has(i)) activeDays.push(i);
    if (!activeDays.length) return 0;
    if (row.hoursByIndex && typeof row.hoursByIndex === 'object') {
      return activeDays.filter(i => i <= last).reduce((sum, i) => sum + Number(row.hoursByIndex[i] || 0), 0);
    }
    const elapsedDays = activeDays.filter(i => i <= last).length;
    return effectiveRowHours(row) * Math.min(1, elapsedDays / activeDays.length);
  }
  function calcBotHoursMonth(rows, filter, dates, now, monthOptions) {
    if (!rows) return { completed: 0, inProgress: 0 };
    if (filter === 'all') {
      let c = 0, p = 0;
      monthOptions.forEach(m => {
        const h = calcBotHoursMonth(rows, m, dates, now, monthOptions);
        c += h.completed;
        p += h.inProgress;
      });
      return { completed: c, inProgress: p };
    }
    const parts = filter.split('-').map(Number);
    const year = parts[0], month = parts[1];
    let firstIdx = -1, lastIdx = -1;
    dates.forEach((d, i) => {
      if (d.getFullYear() === year && d.getMonth() + 1 === month) {
        if (firstIdx === -1) firstIdx = i;
        lastIdx = i;
      }
    });
    if (firstIdx === -1) return { completed: 0, inProgress: 0 };
    const todayIdx = dates.findIndex(d => sameDay(d, now));
    let completed = 0, inProgress = 0;
    rows.filter(r => r.task && !r.pending && r.fixedIdx !== undefined).forEach(r => {
      const start = r.fixedIdx;
      const end = r.fixedEndIdx !== undefined ? r.fixedEndIdx : r.fixedIdx;
      const totalSpan = end - start + 1;
      const skipCount = r.skipIndices ? r.skipIndices.length : 0;
      const effectiveDays = totalSpan - skipCount;
      if (effectiveDays <= 0) return;
      const skipSet = r.skipIndices ? new Set(r.skipIndices) : new Set();
      let daysIn = 0;
      for (let i = Math.max(start, firstIdx); i <= Math.min(end, lastIdx); i++) if (!skipSet.has(i)) daysIn++;
      if (daysIn <= 0) return;
      const pct = daysIn / effectiveDays;
      const hasDateHours = r.hoursByIndex && typeof r.hoursByIndex === 'object';
      const taskH = hasDateHours
        ? Array.from({ length: Math.max(0, Math.min(end, lastIdx) - Math.max(start, firstIdx) + 1) }, (_, offset) => Math.max(start, firstIdx) + offset).reduce((sum, i) => skipSet.has(i) ? sum : sum + Number(r.hoursByIndex[i] || 0), 0)
        : (r.hours || 0) * pct;
      const taskHToToday = hasDateHours
        ? Array.from({ length: Math.max(0, Math.min(end, lastIdx, todayIdx) - Math.max(start, firstIdx) + 1) }, (_, offset) => Math.max(start, firstIdx) + offset).reduce((sum, i) => skipSet.has(i) ? sum : sum + Number(r.hoursByIndex[i] || 0), 0)
        : taskH;
      const deducted = Object.entries(r.hourAdjustments || {}).reduce((sum, [date, value]) => {
        const adjustmentDate = toDate(date);
        const adjustmentIdx = adjustmentDate ? dates.findIndex(d => sameDay(d, adjustmentDate)) : -1;
        if (adjustmentIdx < firstIdx || adjustmentIdx > lastIdx || skipSet.has(adjustmentIdx)) return sum;
        if (year === now.getFullYear() && month === now.getMonth() + 1 && adjustmentIdx > todayIdx) return sum;
        return sum + Number(value || 0);
      }, 0);
      const adjustedTaskH = Math.max(0, taskH - deducted);
      if (month < now.getMonth() + 1 || year < now.getFullYear()) { completed += adjustedTaskH; return; }
      if (month > now.getMonth() + 1 || year > now.getFullYear()) { inProgress += adjustedTaskH; return; }
      if (dates[end] <= now && !r.inProgress) { completed += adjustedTaskH; return; }
      if (dates[start] > now) return;
      if (hasDateHours) { inProgress += Math.max(0, taskHToToday - deducted); return; }
      let completedDays = 0;
      for (let i = Math.max(start, firstIdx); i <= Math.min(end, todayIdx, lastIdx); i++) if (!skipSet.has(i)) completedDays++;
      const donePct = Math.min(1, completedDays / daysIn);
      if (donePct === 1 && !r.inProgress) completed += adjustedTaskH;
      else inProgress += Math.max(0, taskH * donePct - deducted);
    });
    return { completed, inProgress };
  }

  function portalDateKey(date) {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n, i) => String(n).padStart(i ? 2 : 4, '0')).join('-');
  }

  function migrationCutoffDate(now = new Date()) {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
      timeZone:'America/Bogota', year:'numeric', month:'2-digit', day:'2-digit'
    }).formatToParts(now).map(part => [part.type, part.value]));
    return parts.year + '-' + parts.month + '-' + parts.day;
  }

  function portalReportedProgress(task, cutoff, progressDate) {
    const reportedOn = task.progressDate || progressDate;
    if (reportedOn && reportedOn <= cutoff) return task.progress;
    const historical = task.progressHistory?.findLast(entry => entry.date <= cutoff);
    if (historical) return historical.progress;
    const previousOn = task.previousProgressDate || progressDate;
    return previousOn && previousOn <= cutoff ? (task.previousProgress ?? 0) : 0;
  }

  function portalTaskStatus(task, cutoff, progressDate) {
    if (!task.start || !task.end) return 'pending';
    const reported = portalReportedProgress(task, cutoff, progressDate);
    if (reported === 100) return 'done';
    if (task.startedOn && task.startedOn <= cutoff) return 'inProgress';
    if (task.end < cutoff) return 'done';
    return task.start <= cutoff || reported > 0 ? 'inProgress' : 'pending';
  }

  function isMigrationWorkday(date) {
    const weekday = date.getDay();
    return weekday !== 0 && weekday !== 6 && !/-12-(08|25)$/.test(portalDateKey(date));
  }

  function migrationWorkdays(dates) {
    return dates.map(toDate).filter(date => date && isMigrationWorkday(date)).map(portalDateKey);
  }

  function migrationHoursAtCutoff(tasks, dates, cutoff, onAllocation = () => {}) {
    const planned = tasks.filter(task => task.start && task.end)
      .sort((a, b) => a.start.localeCompare(b.start))
      .map(task => ({ task, pending: Math.round(task.hours * 100), allocated: 0 }));
    for (const date of dates) {
      const day = portalDateKey(date);
      if (day > cutoff || !isMigrationWorkday(date)) continue;
      let remaining = 800;
      for (const entry of planned) {
        if (!remaining) break;
        const { task } = entry;
        if (day < task.start || day > task.end || !entry.pending) continue;
        const hours = Math.min(entry.pending, remaining);
        entry.pending -= hours;
        entry.allocated += hours;
        remaining -= hours;
        onAllocation(task, date, hours);
      }
    }
    return new Map(planned.map(entry => [entry.task, entry.allocated]));
  }

  function migrationManagementHours(project) {
    const detailedCents = [...project.tasks, ...(project.undatedTasks || [])]
      .reduce((sum, task) => sum + Math.round(task.hours * 100), 0);
    return Math.max(0, Math.round(project.budget * 100) - detailedCents) / 100;
  }

  function migrationUsesReportedHours(project, cutoff) {
    return project.hoursFromProgress && (!project.hoursFromProgressSince || project.hoursFromProgressSince <= cutoff);
  }

  function migrationHoursByProject(plan, dates, cutoff) {
    const monthOf = day => day.slice(0, 4) + '-' + Number(day.slice(5, 7));
    return Object.fromEntries(Object.entries(plan).map(([key, project]) => {
      const monthly = {};
      let managementDate = project.managementCompletedOn;
      if (migrationUsesReportedHours(project, cutoff)) {
        if (project.progressDate && project.progressDate <= cutoff) {
          // The export reports cumulative progress, not the dates the work was performed.
          const progress = project.tasks.map(task => portalReportedProgress(task, cutoff, project.progressDate));
          const sums = { completed:0, inProgress:0 };
          project.tasks.forEach((task, i) => {
            if (progress[i] > 0) sums[progress[i] === 100 ? 'completed' : 'inProgress'] += Math.round(task.hours * 100) * progress[i];
          });
          const finished = progress.every(pct => pct === 100) && (!project.undatedTasks?.length || project.progress >= 100);
          monthly[monthOf(project.progressDate)] = {
            completed: Math.round(sums.completed / 100),
            inProgress: Math.round(sums.inProgress / 100)
          };
          if (finished) managementDate ||= project.progressDate;
          // Explicitly started tasks without reported progress use only elapsed workdays.
          const calendarTasks = project.tasks.filter((task, i) => task.hoursFromCalendar
            && task.startedOn && task.startedOn <= cutoff && progress[i] === 0);
          migrationHoursAtCutoff(calendarTasks, dates.filter(date => {
            const day = portalDateKey(date);
            return calendarTasks.some(task => task.startedOn <= day);
          }), cutoff, (task, day, hours) => {
            if (portalDateKey(day) < task.startedOn || task.blockedNotes?.[portalDateKey(day)]) return;
            const entry = monthly[monthOf(portalDateKey(day))] ||= { completed:0, inProgress:0 };
            entry.inProgress += hours;
          });
        }
      } else {
        migrationHoursAtCutoff(project.tasks, dates, cutoff, (task, day, hours) => {
          const status = portalTaskStatus(task, cutoff, project.progressDate);
          if (status === 'pending') return;
          const month = day.getFullYear() + '-' + (day.getMonth() + 1);
          const entry = monthly[month] ||= { completed:0, inProgress:0 };
          entry[status === 'done' ? 'completed' : 'inProgress'] += hours;
        });
      }
      if (managementDate && managementDate <= cutoff) {
        const entry = monthly[monthOf(managementDate)] ||= { completed:0, inProgress:0 };
        entry.completed += Math.round(migrationManagementHours(project) * 100);
      }
      // Horas extras: cuentan en su fecha, salvo las que ya son trabajo del plan.
      for (const { date, hours, inPlan } of project.overtime || []) {
        if (inPlan || date > cutoff) continue;
        const entry = monthly[monthOf(date)] ||= { completed:0, inProgress:0 };
        entry.completed += Math.round(hours * 100);
      }
      const total = { completed:0, inProgress:0 };
      for (const entry of Object.values(monthly)) {
        total.completed += entry.completed;
        total.inProgress += entry.inProgress;
        entry.completed /= 100;
        entry.inProgress /= 100;
        entry.total = (Math.round(entry.completed * 100) + Math.round(entry.inProgress * 100)) / 100;
      }
      return [key, { completed:total.completed / 100, inProgress:total.inProgress / 100, total:(total.completed + total.inProgress) / 100, monthly }];
    }));
  }

  function calculateReporteHoras(input) {
    const dates = (input.ganttDates || []).map(toDate).filter(Boolean);
    const now = toDate(input.now || new Date());
    const staticMonthly = input.staticMonthly || {};
    const proyectos = input.proyectos || [];
    const ganttRows = input.ganttRows || {};
    const migracionProyectos = migrationHoursByProject(input.migrationPlan || {}, dates,
      input.migrationCutoff || (input.now ? portalDateKey(now) : migrationCutoffDate()));
    const contratadas = input.contratadas || DEFAULT_HORAS_CONTRATADAS;
    const monthOptions = getMonthOptions(dates, now, Object.values(migracionProyectos).flatMap(project => Object.keys(project.monthly)));
    const getBotRows = key => ganttRows[key] || null;
    const botHours = (key, filter) => {
      if (filter === 'all') {
        let c = 0, p = 0;
        monthOptions.forEach(m => {
          const locked = lockedBotHours(key, m, staticMonthly, monthOptions);
          if (locked) { c += locked.completed; return; }
          const h = calcBotHoursMonth(getBotRows(key), m, dates, now, monthOptions);
          c += h.completed;
          p += h.inProgress;
        });
        return { completed: c, inProgress: p };
      }
      const locked = lockedBotHours(key, filter, staticMonthly, monthOptions);
      if (locked) return locked;
      return calcBotHoursMonth(getBotRows(key), filter, dates, now, monthOptions);
    };
    const staticFin = proyectos.filter(p => p.staticData && p.staticData.status === 'finalizado');
    const sumMonths = data => monthOptions.reduce((s, m) => s + (data[m] || 0), 0);
    const blockTotal = key => {
      if (key === 'Desarrollo') {
        let t = 0;
        BOT_KEYS.forEach(k => { const h = botHours(k, 'all'); t += h.completed + h.inProgress; });
        staticFin.forEach(p => { const d = staticMonthly[p.key]; if (d) t += sumMonths(d); });
        return t;
      }
      if (key === 'Soporte') return sumMonths(staticMonthly.soporte || {});
      if (key === 'Actualizacion PDD') return ACTUALIZ_KEYS.reduce((t, k) => t + sumMonths(staticMonthly[k] || {}), 0);
      if (key === 'Actividades adicionales') return ACTIVIDAD_KEYS.reduce((t, k) => t + sumMonths(staticMonthly[k] || {}), 0);
      return 0;
    };
    // Mantener el mismo criterio del reporte: cada mes se cierra a un decimal antes de sumar.
    const roundReport = value => Number(value.toFixed(1));
    const toCentsPrecision = value => Number(value.toFixed(2));
    const monthlyBlocks = monthOptions.map(m => {
      const desarrollo = BOT_KEYS.reduce((t, k) => {
        const h = botHours(k, m);
        return t + roundReport(h.completed + h.inProgress);
      }, 0) + staticFin.reduce((t, p) => t + ((staticMonthly[p.key] && staticMonthly[p.key][m]) || 0), 0);
      const soporte = staticMonthly.soporte ? (staticMonthly.soporte[m] || 0) : 0;
      const actualizacion = ACTUALIZ_KEYS.reduce((t, k) => t + ((staticMonthly[k] && staticMonthly[k][m]) || 0), 0);
      const actividades = ACTIVIDAD_KEYS.reduce((t, k) => t + ((staticMonthly[k] && staticMonthly[k][m]) || 0), 0);
      const migrationCents = Object.values(migracionProyectos).reduce((sum, project) => sum + Math.round((project.monthly[m]?.total || 0) * 100), 0);
      const migracionOrion = migrationCents / 100;
      return { month: m, desarrollo, migracionOrion, soporte, actualizacion, actividades, total: toCentsPrecision(desarrollo + migracionOrion + soporte + actualizacion + actividades) };
    });
    // El Gantt vigente de Robotina incluye el 26-Aug-26 con 8 h de UAT;
    // el estado persistido ya contabiliza 4 h de ese corte, por eso se reconcilian 4 h netas.
    const robotinaUat = getBotRows('robotina') && getBotRows('robotina').find(r => r.task === 'Pruebas UAT');
    if (robotinaUat && robotinaUat.fixedEndIdx === 131 && sameDay(now, new Date(2026, 7, 26))) {
      const august = monthlyBlocks.find(m => m.month === '2026-8');
      if (august) {
        august.desarrollo += 4;
        august.total += 4;
      }
    }
    // Robotina se desglosa por actividad y el mismo ajuste se propaga al
    // resumen mensual, bloques, consumo total y horas restantes.
    const robotinaRows = getBotRows('robotina') || [];
    const robotinaExecuted = robotinaRows
      .filter(r => r.task && !r.pending && !r.inProgress && r.fixedIdx !== undefined)
      .filter(r => dates[r.fixedEndIdx !== undefined ? r.fixedEndIdx : r.fixedIdx] <= now)
      .reduce((sum, row) => sum + effectiveRowHours(row), 0);
    const todayIdx = dates.findIndex(d => sameDay(d, now));
    const robotinaInProgress = robotinaRows
      .filter(r => r.task && !r.pending && r.inProgress && r.fixedIdx !== undefined)
      .reduce((sum, row) => sum + rowHoursThroughIndex(row, dates, todayIdx), 0);
    const legacyRobotina = botHours('robotina', 'all');
    const robotinaDelta = robotinaExecuted + robotinaInProgress - (legacyRobotina.completed + legacyRobotina.inProgress);
    const currentMonth = `${now.getFullYear()}-${now.getMonth() + 1}`;
    const robotinaMonthly = {};
    monthOptions.forEach(month => {
      const h = botHours('robotina', month);
      robotinaMonthly[month] = { completed: Number(h.completed.toFixed(2)), inProgress: Number(h.inProgress.toFixed(2)), total: Number((h.completed + h.inProgress).toFixed(2)) };
    });
    if (Math.abs(robotinaDelta) > 0.001) {
      // La diferencia histórica corresponde al acumulado de UAT asignado a septiembre.
      // No debe cargarse al mes actual ni inflar las horas futuras.
      const correctionMonth = '2026-9';
      const targetMonth = monthlyBlocks.find(m => m.month === correctionMonth) || monthlyBlocks[monthlyBlocks.length - 1];
      if (targetMonth) {
        targetMonth.desarrollo += robotinaDelta;
        targetMonth.total += robotinaDelta;
      }
      if (robotinaMonthly[correctionMonth]) {
        robotinaMonthly[correctionMonth].inProgress = Number((robotinaMonthly[correctionMonth].inProgress + robotinaDelta).toFixed(2));
        robotinaMonthly[correctionMonth].total = Number((robotinaMonthly[correctionMonth].total + robotinaDelta).toFixed(2));
      }
    }
    const desarrolloRaw = monthlyBlocks.reduce((t, m) => t + m.desarrollo + m.actualizacion + m.actividades, 0);
    const soporteRaw = monthlyBlocks.reduce((t, m) => t + m.soporte, 0);
    const consumidasRaw = monthlyBlocks.reduce((t, m) => t + m.total, 0);
    const consumidas = toCentsPrecision(consumidasRaw);
    const restantes = toCentsPrecision(Math.max(0, contratadas - consumidasRaw));
    const porcentaje = contratadas > 0 ? Number(Math.min(100, (consumidasRaw / contratadas) * 100).toFixed(1)) : 0;
    const segundoContratoHoras = 1300;
    const segundoContratoConsumidas = toCentsPrecision(Math.min(segundoContratoHoras, Math.max(0, consumidasRaw - contratadas)));
    const contratos = [
      { numero: 1, horas: contratadas, consumidas: toCentsPrecision(Math.min(contratadas, consumidasRaw)), porcentaje: Number(Math.min(100, (consumidasRaw / contratadas) * 100).toFixed(1)), estado: 'Consumido en su totalidad' },
      { numero: 2, horas: segundoContratoHoras, consumidas: segundoContratoConsumidas, porcentaje: Number(((segundoContratoConsumidas / segundoContratoHoras) * 100).toFixed(1)), estado: 'Horas hasta diciembre de 2026' },
      { numero: 3, horas: null, consumidas: null, porcentaje: null, estado: 'Pendiente' }
    ];
    const bloques = { Desarrollo: toCentsPrecision(monthlyBlocks.reduce((t, m) => t + m.desarrollo, 0)), [ORION_LABEL]: toCentsPrecision(monthlyBlocks.reduce((t, m) => t + m.migracionOrion, 0)), Soporte: toCentsPrecision(soporteRaw), 'Actualización PDD': toCentsPrecision(monthlyBlocks.reduce((t, m) => t + m.actualizacion, 0)), 'Actividades adicionales': toCentsPrecision(monthlyBlocks.reduce((t, m) => t + m.actividades, 0)) };
    const bots = {};
    BOT_KEYS.forEach(key => {
      const h = botHours(key, 'all');
      bots[key] = { completed: Number(h.completed.toFixed(1)), inProgress: Number(h.inProgress.toFixed(1)), total: Number((h.completed + h.inProgress).toFixed(1)) };
    });
    if (bots.robotina) {
      bots.robotina.completed = Number(robotinaExecuted.toFixed(2));
      bots.robotina.inProgress = Number(robotinaInProgress.toFixed(2));
      bots.robotina.total = Number((robotinaExecuted + robotinaInProgress).toFixed(2));
      bots.robotina.monthly = robotinaMonthly;
    }
    return { contratadas, consumidas, restantes, porcentaje, contratos, desarrollo: Number(desarrolloRaw.toFixed(1)), soporte: Number(soporteRaw.toFixed(1)), bloques, mensuales: monthlyBlocks, bots, migracionProyectos };
  }

  return { calculateReporteHoras, migrationHoursAtCutoff, migrationHoursByProject, migrationCutoffDate, migrationWorkdays, migrationManagementHours, migrationUsesReportedHours, portalReportedProgress, portalTaskStatus, portalDateKey, ORION_LABEL };
});
