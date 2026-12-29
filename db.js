const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const dbPath = path.join(__dirname, 'database.db');
let db;

function open() {
  if (db) return db;
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  return db;
}

function init() {
  const d = open();
  d.exec(`
    CREATE TABLE IF NOT EXISTS gantt_rows (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bot TEXT NOT NULL, sort_idx INTEGER,
      phase TEXT, task TEXT, resp TEXT,
      hours REAL, hoursByIndex TEXT, days REAL,
      fixedIdx INTEGER, fixedEndIdx INTEGER,
      skipIndices TEXT, notesIdx TEXT, hourAdjustments TEXT,
      milestone INTEGER DEFAULT 0,
      inProgress INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS static_monthly (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      skey TEXT NOT NULL, month TEXT NOT NULL, hours REAL NOT NULL,
      UNIQUE(skey, month)
    );
    CREATE TABLE IF NOT EXISTS proyectos (
      pkey TEXT PRIMARY KEY, name TEXT, icon TEXT,
      responsable TEXT, color TEXT,
      status TEXT, progress REAL,
      startDate TEXT, endDate TEXT,
      hours REAL, descr TEXT
    );
    CREATE TABLE IF NOT EXISTS gantt_notes (
      nidx INTEGER PRIMARY KEY, ntext TEXT
    );
    CREATE TABLE IF NOT EXISTS gray_days (
      bot TEXT NOT NULL, day_idx INTEGER NOT NULL,
      PRIMARY KEY(bot, day_idx)
    );
    CREATE TABLE IF NOT EXISTS config (
      ckey TEXT PRIMARY KEY, cvalue TEXT
    );
  `);
  try { d.exec('ALTER TABLE gantt_rows ADD COLUMN hourAdjustments TEXT'); } catch (_) {}
  try { d.exec('ALTER TABLE gantt_rows ADD COLUMN hoursByIndex TEXT'); } catch (_) {}
  try { d.exec('ALTER TABLE gantt_rows ADD COLUMN pending INTEGER DEFAULT 0'); } catch (_) {}
  return d;
}

function hasData() {
  const d = open();
  return d.prepare('SELECT COUNT(*) as c FROM config WHERE ckey = ?').get('seeded').c > 0;
}

function markSeeded() {
  const d = open();
  d.prepare('INSERT OR REPLACE INTO config (ckey,cvalue) VALUES (?,?)').run('seeded', '1');
}

function clearAll() {
  const d = open();
  ['gantt_rows','static_monthly','proyectos','gantt_notes','gray_days','config'].forEach(t => d.prepare('DELETE FROM ' + t).run());
}

// Convert JS object/array literal to JSON, handling single quotes and unquoted keys
function jsLiteralToJSON(str) {
  let out = '';
  let inStr = false, strChar = null;
  for (let i = 0; i < str.length; i++) {
    const c = str[i], prev = i > 0 ? str[i-1] : '';
    if (inStr) {
      if (c === strChar && prev !== '\\') {
        // End of string - output closing delimiter
        out += '"';
        inStr = false; strChar = null;
      } else if (c === '"') {
        // Double quote inside single-quoted string - escape it
        out += '\\"';
      } else {
        out += c;
      }
      continue;
    }
    if (c === "'") {
      // Start single-quoted string - output double quote instead
      out += '"';
      inStr = true; strChar = "'";
    } else if (c === '"') {
      // Start double-quoted string
      out += '"';
      inStr = true; strChar = '"';
    } else if (c === '`') {
      // Template literal - treat as string, use double quotes
      out += '"';
      inStr = true; strChar = '`';
    } else if (c === ',' || c === '{' || c === '}') {
      out += c;
    } else if (c === ' ' || c === '\n' || c === '\r' || c === '\t') {
      out += c;
    } else if (c === ':' && i > 0 && /[\w"'\]}]/.test(str[i-1])) {
      // Likely a key-value separator
      out += ':';
    } else if (/[a-zA-Z_$]/.test(c)) {
      // Check if this is an unquoted key before ':'
      // Read ahead to see if we have word: pattern
      let j = i;
      while (j < str.length && /\w/.test(str[j])) j++;
      if (j < str.length && str[j] === ':') {
        // This is an unquoted key - quote it
        out += '"' + str.substring(i, j) + '":';
        i = j;
      } else {
        out += c;
      }
    } else {
      out += c;
    }
  }
  // Remove trailing commas
  out = out.replace(/,(\s*[}\]])/g, '$1');
  // Replace new Date(...) with its ISO string representation
  out = out.replace(/new Date\((\d{4}),(\d{1,2}),(\d{1,2})(?:,\d+,\d+,\d+)?\)/g, (m, y, mo, d) => {
    const dt = new Date(parseInt(y), parseInt(mo), parseInt(d));
    return '"' + dt.toISOString().split('T')[0] + '"';
  });
  return out;
}

// Extract a JS literal (array or object) with proper depth tracking
function extractJSLiteral(script, varName) {
  const idx = script.search(new RegExp('(?:let|const|var)\\s+' + varName + '\\s*='));
  if (idx === -1) return null;
  let pos = script.indexOf('=', idx) + 1;
  while (pos < script.length && script[pos] <= ' ') pos++;
  const origPos = pos;
  if (script[pos] !== '[' && script[pos] !== '{') return null;
  let depth = 0, inStr = false, strChar = null;
  const endChar = script[pos] === '[' ? ']' : '}';
  for (let i = pos; i < script.length; i++) {
    const c = script[i], prev = i > 0 ? script[i-1] : '';
    if (inStr) {
      if (c === strChar && prev !== '\\') inStr = false;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') { inStr = true; strChar = c; continue; }
    if (c === script[pos]) depth++;
    if (c === endChar) { depth--; if (depth === 0) { pos = i + 1; break; } }
  }
  const raw = script.substring(origPos, pos);
  // Convert JS to JSON
  try {
    const json = jsLiteralToJSON(raw);
    return JSON.parse(json);
  } catch(e) {
    console.log('  JSON parse error for ' + varName + ': ' + e.message.substring(0,100));
    return null;
  }
}

function seedFromHtml() {
  const d = init();
  if (hasData()) {
    const migrationRows = d.prepare("SELECT COUNT(*) AS c FROM gantt_rows WHERE bot IN ('novapython','felipython','lamonitapython')").get().c;
    if (migrationRows > 0) return;
  }
  console.log('Seeding database from index.html...');
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const s = html.indexOf('<script>'), e = html.indexOf('</script>');
  const script = html.substring(s + 8, e);

  const botMap = { GANTT_ROWS:'nova', GANTT_ROWS_FELI:'feli', GANTT_ROWS_ROBOTINA:'robotina', GANTT_ROWS_GOOGLE_NOVA:'googlenova', GANTT_ROWS_NOVA_PYTHON:'novapython', GANTT_ROWS_FELI_PYTHON:'felipython', GANTT_ROWS_LAMONITA_PYTHON:'lamonitapython' };
  const insRow = d.prepare('INSERT OR REPLACE INTO gantt_rows (bot,sort_idx,phase,task,resp,hours,hoursByIndex,days,fixedIdx,fixedEndIdx,skipIndices,notesIdx,hourAdjustments,milestone,inProgress) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
  Object.keys(botMap).forEach(varName => {
    const rows = extractJSLiteral(script, varName);
    if (!rows || !Array.isArray(rows)) { console.log('  No data for ' + varName); return; }
    const bot = botMap[varName];
    const tx = d.transaction(() => {
      rows.forEach((r, i) => {
        if (!r || !r.task) return;
        insRow.run(bot, i, r.phase||'', r.task||'', r.resp||'', r.hours||0, r.hoursByIndex ? JSON.stringify(r.hoursByIndex) : null, r.days||0, r.fixedIdx, r.fixedEndIdx, JSON.stringify(r.skipIndices||[]), JSON.stringify(r.notesIdx||[]), JSON.stringify(r.hourAdjustments||{}), r.milestone?1:0, r.inProgress?1:0);
      });
    });
    tx();
    console.log('  ' + varName + ': ' + rows.filter(r=>r&&r.task).length + ' rows');
  });

  // Estas filas se generan en el navegador desde etapas y calendario laboral;
  // se materializan aquí para que el reporte del servidor también las contabilice.
  const migrationRows = stages => {
    let cursor = 202;
    const rows = [];
    stages.forEach(s => {
      const start = cursor;
      let end = start;
      let remaining = s.days;
      while (remaining > 1) { end++; if (end === 206) end++; remaining--; }
      rows.push({ phase:s.phase, task:s.task, resp:'2NV', hours:s.hours, days:s.days, fixedIdx:start, fixedEndIdx:end, skipIndices:Array.from({length:end-start+1}, (_, i) => start+i).filter(i => i === 206), inProgress:true });
      cursor = end + 1;
      if (cursor === 206) cursor++;
    });
    rows.push({ phase:'Cierre', task:'Salida a Produccion', resp:'2NV - ALPINA', hours:0, days:0, fixedIdx:cursor, fixedEndIdx:cursor, milestone:true, inProgress:true });
    return rows;
  };
  const migrationSeed = {
    novapython: migrationRows([{phase:'Analisis',task:'Analisis y validacion de reglas de negocio',hours:5.89,days:1},{phase:'Diseño',task:'Revision y validacion de artefactos',hours:1.74,days:1},{phase:'Desarrollo',task:'Desarrollo de funcionalidades NOVA y nucleo comun',hours:37.5,days:5},{phase:'Pruebas',task:'Pruebas unitarias y funcionales con el cliente',hours:13.62,days:2},{phase:'Despliegue',task:'Paso a produccion y estabilizacion',hours:9.74,days:2},{phase:'Entrega',task:'Presentacion final',hours:2.74,days:1}]),
    felipython: migrationRows([{phase:'Analisis',task:'Analisis y validacion de reglas de negocio',hours:5.89,days:1},{phase:'Diseño',task:'Revision y validacion de artefactos',hours:1.74,days:1},{phase:'Desarrollo',task:'Desarrollo de funcionalidades FELI y nucleo comun',hours:34,days:5},{phase:'Pruebas',task:'Pruebas unitarias y funcionales con el cliente',hours:10.07,days:2},{phase:'Despliegue',task:'Paso a produccion y estabilizacion',hours:9.74,days:2},{phase:'Entrega',task:'Presentacion final',hours:2.74,days:1}]),
    lamonitapython: migrationRows([{phase:'Analisis',task:'Analisis y validacion de reglas de negocio',hours:5.89,days:1},{phase:'Diseño',task:'Revision y validacion de artefactos',hours:1.74,days:1},{phase:'Desarrollo',task:'Desarrollo de funcionalidades La Monita y nucleo comun',hours:25.5,days:4},{phase:'Pruebas',task:'Pruebas unitarias y funcionales con el cliente',hours:10.07,days:2},{phase:'Despliegue',task:'Paso a produccion y estabilizacion',hours:9.74,days:2},{phase:'Entrega',task:'Presentacion final',hours:2.74,days:1}])
  };
  Object.entries(migrationSeed).forEach(([bot, rows]) => rows.forEach((r, i) => insRow.run(bot, i, r.phase, r.task, r.resp, r.hours, null, r.days, r.fixedIdx, r.fixedEndIdx, JSON.stringify(r.skipIndices), '[]', '{}', r.milestone?1:0, 1)));

  const stats = extractJSLiteral(script, 'STATIC_MONTHLY');
  if (stats) {
    const insStat = d.prepare('INSERT OR REPLACE INTO static_monthly (skey,month,hours) VALUES (?,?,?)');
    const tx = d.transaction(() => {
      Object.keys(stats).forEach(k => {
        Object.keys(stats[k]).forEach(m => {
          if (m.startsWith('_')) return;
          insStat.run(k, m, stats[k][m]);
        });
      });
    });
    tx();
    console.log('  STATIC_MONTHLY: ' + Object.keys(stats).length + ' keys');
  }

  const proys = extractJSLiteral(script, 'PROYECTOS');
  if (proys && Array.isArray(proys)) {
    const insP = d.prepare('INSERT OR REPLACE INTO proyectos (pkey,name,icon,responsable,color,status,progress,startDate,endDate,hours,descr) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
    const tx = d.transaction(() => {
      proys.forEach(p => {
        const sd = p.staticData || {};
        insP.run(p.key, p.name, p.icon, p.responsable, p.color, sd.status||'', sd.progress, sd.startDate||null, sd.endDate||null, sd.hours, sd.desc||'');
      });
    });
    tx();
    console.log('  PROYECTOS: ' + proys.length + ' projects');
  }

  // Extract GANTT_NOTES (GANTT_NOTES[idx] = "text" statements)
  const notesRe = /GANTT_NOTES\[(\d+)\]\s*=\s*"((?:[^"\\]|\\.)*)"/g;
  let nM;
  const notesOut = {};
  while ((nM = notesRe.exec(script)) !== null) notesOut[parseInt(nM[1])] = nM[2];
  if (Object.keys(notesOut).length) {
    const insN = d.prepare('INSERT OR REPLACE INTO gantt_notes (nidx,ntext) VALUES (?,?)');
    const tx = d.transaction(() => {
      Object.keys(notesOut).forEach(k => {
        insN.run(parseInt(k), notesOut[k]);
      });
    });
    tx();
    console.log('  GANTT_NOTES: ' + Object.keys(notesOut).length + ' entries');
  }

  markSeeded();
  console.log('Database seeded');
}

function getGanttRows(bot) {
  const d = open();
  return d.prepare('SELECT * FROM gantt_rows WHERE bot = ? ORDER BY sort_idx').all(bot).map(r => {
    const obj = { phase: r.phase, task: r.task, resp: r.resp, hours: r.hours, days: r.days, fixedIdx: r.fixedIdx, fixedEndIdx: r.fixedEndIdx };
    if (r.hoursByIndex) obj.hoursByIndex = JSON.parse(r.hoursByIndex);
    if (r.hourAdjustments) obj.hourAdjustments = JSON.parse(r.hourAdjustments);
    const si = JSON.parse(r.skipIndices||'[]');
    if (si.length) obj.skipIndices = si;
    const ni = JSON.parse(r.notesIdx||'[]');
    if (ni.length) obj.notesIdx = ni;
    if (r.milestone) obj.milestone = true;
    if (r.inProgress) obj.inProgress = true;
    if (r.pending) obj.pending = true;
    return obj;
  });
}

function updateGanttRow(bot, sortIdx, data) {
  const d = open();
  const fields = [], vals = [];
  ['fixedIdx','fixedEndIdx','hours','days','phase','task','resp'].forEach(f => {
    if (data[f] !== undefined) { fields.push(f+'=?'); vals.push(data[f]); }
  });
  if (data.inProgress !== undefined) { fields.push('inProgress=?'); vals.push(data.inProgress?1:0); }
  if (data.skipIndices) { fields.push('skipIndices=?'); vals.push(JSON.stringify(data.skipIndices)); }
  if (data.notesIdx) { fields.push('notesIdx=?'); vals.push(JSON.stringify(data.notesIdx)); }
  if (data.hourAdjustments) { fields.push('hourAdjustments=?'); vals.push(JSON.stringify(data.hourAdjustments)); }
  if (data.hoursByIndex) { fields.push('hoursByIndex=?'); vals.push(JSON.stringify(data.hoursByIndex)); }
  if (data.milestone !== undefined) { fields.push('milestone=?'); vals.push(data.milestone?1:0); }
  if (!fields.length) return false;
  vals.push(bot, sortIdx);
  d.prepare('UPDATE gantt_rows SET ' + fields.join(',') + ' WHERE bot=? AND sort_idx=?').run(...vals);
  return true;
}

function replaceGanttRows(bot, rows) {
  const d = open();
  const insert = d.prepare('INSERT INTO gantt_rows (bot,sort_idx,phase,task,resp,hours,hoursByIndex,days,fixedIdx,fixedEndIdx,skipIndices,notesIdx,hourAdjustments,milestone,inProgress,pending) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
  d.transaction(() => {
    d.prepare('DELETE FROM gantt_rows WHERE bot=?').run(bot);
    rows.forEach((row, index) => {
      if (!row || !row.task) return;
      insert.run(bot, index, row.phase||'', row.task, row.resp||'', row.hours||0, row.hoursByIndex ? JSON.stringify(row.hoursByIndex) : null, row.days||0, row.fixedIdx, row.fixedEndIdx, JSON.stringify(row.skipIndices||[]), JSON.stringify(row.notesIdx||[]), JSON.stringify(row.hourAdjustments||{}), row.milestone?1:0, row.inProgress?1:0, row.pending?1:0);
    });
  })();
}

function getAllGanttRows() {
  const d = open();
  const rows = d.prepare('SELECT * FROM gantt_rows ORDER BY bot, sort_idx').all();
  const result = { nova: [], feli: [], robotina: [], googlenova: [], novapython: [], felipython: [], lamonitapython: [] };
  rows.forEach(r => {
    if (!r.task) return;
    const obj = { phase: r.phase, task: r.task, resp: r.resp, hours: r.hours, days: r.days, fixedIdx: r.fixedIdx, fixedEndIdx: r.fixedEndIdx };
    if (r.hoursByIndex) obj.hoursByIndex = JSON.parse(r.hoursByIndex);
    if (r.hourAdjustments) obj.hourAdjustments = JSON.parse(r.hourAdjustments);
    const si = JSON.parse(r.skipIndices||'[]');
    if (si.length) obj.skipIndices = si;
    const ni = JSON.parse(r.notesIdx||'[]');
    if (ni.length) obj.notesIdx = ni;
    if (r.milestone) obj.milestone = true;
    if (r.inProgress) obj.inProgress = true;
    if (r.pending) obj.pending = true;
    if (result[r.bot]) result[r.bot].push(obj);
  });
  return result;
}

function getStaticMonthly(key) {
  const d = open();
  const rows = d.prepare('SELECT month, hours FROM static_monthly WHERE skey = ?').all(key);
  const obj = {};
  rows.forEach(r => obj[r.month] = r.hours);
  return obj;
}

function getAllStaticMonthly() {
  const d = open();
  const rows = d.prepare('SELECT skey, month, hours FROM static_monthly').all();
  const result = {};
  rows.forEach(r => {
    if (!result[r.skey]) result[r.skey] = {};
    result[r.skey][r.month] = r.hours;
  });
  return result;
}

function updateStaticMonthly(key, month, hours) {
  const d = open();
  d.prepare('INSERT OR REPLACE INTO static_monthly (skey,month,hours) VALUES (?,?,?)').run(key, month, hours);
}

function setAllStaticMonthly(data) {
  const d = open();
  const ins = d.prepare('INSERT OR REPLACE INTO static_monthly (skey,month,hours) VALUES (?,?,?)');
  const tx = d.transaction(() => {
    d.prepare('DELETE FROM static_monthly').run();
    Object.keys(data).forEach(k => {
      Object.keys(data[k]).forEach(m => {
        if (m.startsWith('_')) return;
        ins.run(k, m, data[k][m]);
      });
    });
  });
  tx();
}

function getProyectos() {
  const d = open();
  return d.prepare('SELECT * FROM proyectos').all().map(p => {
    const result = { key: p.pkey, name: p.name, icon: p.icon, responsable: p.responsable, color: p.color };
    if (p.status) {
      result.staticData = { status: p.status };
      if (p.progress !== null && p.progress !== undefined) result.staticData.progress = p.progress;
      if (p.hours !== null && p.hours !== undefined) result.staticData.hours = p.hours;
      if (p.descr) result.staticData.desc = p.descr;
      if (p.startDate) result.staticData.startDate = p.startDate;
      if (p.endDate) result.staticData.endDate = p.endDate;
    }
    return result;
  });
}

function getGanttNotes() {
  const d = open();
  const rows = d.prepare('SELECT nidx, ntext FROM gantt_notes').all();
  const obj = {};
  rows.forEach(r => obj[r.nidx] = r.ntext);
  return obj;
}

function getAllData() {
  return {
    ganttRows: getAllGanttRows(),
    staticMonthly: getAllStaticMonthly(),
    proyectos: getProyectos(),
    ganttNotes: getGanttNotes()
  };
}

function close() {
  if (db) db.close();
}

module.exports = { init, seedFromHtml, open, close, getGanttRows, updateGanttRow, replaceGanttRows, getAllGanttRows, getStaticMonthly, getAllStaticMonthly, updateStaticMonthly, setAllStaticMonthly, getProyectos, getGanttNotes, getAllData };
