import argparse
import json
import sys
import traceback
from datetime import date, datetime, timedelta, timezone
from html import escape
from pathlib import Path
from urllib.request import Request, urlopen

BASE = Path(__file__).resolve().parent
API_URL = "http://127.0.0.1:3000/api/data"
DASHBOARD_URL = "https://miguelbello650-design.github.io/migracion-alpina-f2-dashboard/"
LOGOS = DASHBOARD_URL + "assets/logos"
BOGOTA = timezone(timedelta(hours=-5))
MONTHS = {month: i for i, month in enumerate(
    ("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"), 1
)}
BOTS = {
    "nova": ("Johan Sabino", "NOVA"),
    "feli": ("Cristian Bonilla", "FELI"),
    "robotina": ("Javier Gonzalez", "ROBOTINA"),
    "googlenova": ("Johan Sabino", "Migración Google - NOVA"),
}
ORION = {
    "alpinacore": "Núcleo común de migración",
    "novapython": "Migración Nova - Python",
    "felipython": "Migración Feli - Python",
    "lamonitapython": "Migración La Monita - Python",
    "robotinapython": "Migración Robotina - Python",
}


def week_bounds(cutoff):
    monday = cutoff - timedelta(days=cutoff.weekday())
    return monday, monday + timedelta(days=4)


def gantt_date(value):
    try:
        day, month, year = value.split("-")
        return date(2000 + int(year), MONTHS[month], int(day))
    except (ValueError, KeyError, AttributeError):
        return None


def still_open(task, cutoff):
    # Started tasks stay in progress after their planned end until the portal reports 100 %.
    started = task.get("startedOn")
    return bool(started) and date.fromisoformat(started) <= cutoff and task.get("progress", 0) < 100


def collect_sections(data, cutoff):
    monday, friday = week_bounds(cutoff)
    dates = [gantt_date(value) for value in data.get("ganttDates", [])]
    groups = {}

    for key, (owner, label) in BOTS.items():
        tasks = []
        for row in data.get("ganttRows", {}).get(key, []):
            start = row.get("fixedIdx")
            end = row.get("fixedEndIdx", start)
            if not row.get("task") or row.get("pending") or start is None or end is None:
                continue
            skipped = set(row.get("skipIndices", []))
            days = [
                dates[i] for i in range(max(0, start), min(end + 1, len(dates)))
                if i not in skipped and dates[i] and monday <= dates[i] <= friday
            ]
            if not days:
                continue
            status = "Planificada"
            if row.get("inProgress"):
                status = "En curso"
            elif 0 <= end < len(dates) and dates[end] and dates[end] < cutoff:
                status = "Finalizada"
            tasks.append((row["task"], min(days), max(days), status, None))
        if tasks:
            groups.setdefault(owner, []).append((label, tasks))

    # Orión uses the same dated tasks and working days as the dashboard.
    plan = data["migrationPlan"]
    orion_days = [
        day for value in sorted(set(data["migrationWorkdays"]))
        if monday <= (day := date.fromisoformat(value)) <= friday
    ]
    orion_projects = []
    for key, label in ORION.items():
        tasks = []
        for row in plan[key]["tasks"]:
            if not row.get("start") or not row.get("end"):
                continue
            start, end = date.fromisoformat(row["start"]), date.fromisoformat(row["end"])
            days = [day for day in orion_days if start <= day <= end]
            if days:
                status = "En curso" if still_open(row, cutoff) else "Finalizada" if end < cutoff else "En curso" if start <= cutoff else "Planificada"
                tasks.append((row["task"], days[0], days[-1], status, row.get("owner")))
        orion_projects.append((label, tasks))
    return groups, orion_projects


def collect_deliveries(data, cutoff):
    monday, friday = week_bounds(cutoff)
    dates = [gantt_date(value) for value in data.get("ganttDates", [])]
    deliveries = []
    for key, (_, label) in BOTS.items():
        for row in data.get("ganttRows", {}).get(key, []):
            idx = row.get("fixedEndIdx", row.get("fixedIdx"))
            if not row.get("milestone") or row.get("pending") or not row.get("task") or idx is None or not 0 <= idx < len(dates):
                continue
            day = dates[idx]
            if day and monday <= day <= friday:
                status = "En curso" if row.get("inProgress") else "Finalizado" if day < cutoff else "Programado"
                deliveries.append((day, label, row["task"], status))
    for key, label in ORION.items():
        project = data["migrationPlan"][key]
        if project.get("undatedTasks"):
            continue
        dated = [task for task in project["tasks"] if task.get("end")]
        if dated and monday <= (day := date.fromisoformat(max(task["end"] for task in dated))) <= friday:
            is_open = any(still_open(task, cutoff) for task in dated if task["end"] == day.isoformat())
            deliveries.append((day, label, "Entrega", "En curso" if is_open else "Finalizado" if day < cutoff else "Programado"))
    return sorted(deliveries)


def render_deliveries(deliveries):
    if not deliveries:
        return '<p style="font-size:13px;color:#435973;margin:0 0 12px">Sin entregas ni hitos programados esta semana.</p>'
    rows = []
    for day, project, title, status in deliveries:
        color = {"Finalizado": "#176447", "En curso": "#1246a5", "Programado": "#435973"}[status]
        rows.append(f"""<tr>
<td width="52" valign="top" style="padding:8px 5px 8px 0;border-bottom:1px solid #e2e8f0;font-weight:700">{day:%d/%m}</td>
<td style="padding:8px 0;border-bottom:1px solid #e2e8f0">
<strong>{escape(project)}</strong><br>
<span style="font-size:12px;color:{color}">{escape(title)} · {status}</span></td>
</tr>""")
    return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:14px">' + ''.join(rows) + '</table>'


def render_project_summary(title, projects, accent):
    if not projects:
        return ''
    rows = []
    for label, tasks in projects:
        counts = {status: sum(task[3] == status for task in tasks) for status in ("Finalizada", "En curso", "Planificada")}
        status_text = ' · '.join(
            f"{counts[status]} {singular if counts[status] == 1 else plural}"
            for status, singular, plural in (
                ("Finalizada", "cerrada", "cerradas"),
                ("En curso", "en curso", "en curso"),
                ("Planificada", "prevista", "previstas"),
            )
            if counts[status]
        ) or "Sin actividad esta semana"
        rows.append(f"""<tr>
<td style="padding:7px 8px;border-bottom:1px solid #e2e8f0;font-weight:700">{escape(label)}</td>
<td align="right" style="padding:7px 8px;border-bottom:1px solid #e2e8f0;color:#435973">{status_text}</td>
</tr>""")
    return f"""<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:13px">
<tr><td colspan="2" bgcolor="#eff5fb" style="padding:7px 8px;border-left:4px solid {accent};font-weight:700">{escape(title)}</td></tr>
{''.join(rows)}
</table>"""


def build_email(data, cutoff):
    monday, friday = week_bounds(cutoff)
    subject = f"Plan semanal RPA Alpina | Semana del {monday.day}/{monday.month} al {friday.day}/{friday.month}"
    groups, orion = collect_sections(data, cutoff)
    development = [project for group in groups.values() for project in group]
    projects = development + orion
    active_projects = sum(bool(tasks) for _, tasks in projects)
    task_count = sum(len(tasks) for _, tasks in projects)
    deliveries = collect_deliveries(data, cutoff)
    sections = render_project_summary("Desarrollo", development, "#1246a5")
    sections += render_project_summary("Migración Orión", orion, "#087f72")
    html = f"""<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(subject)}</title></head>
<body style="margin:0;background:#eaf0f6;font-family:Arial,sans-serif;color:#192e49">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eaf0f6">
<tr><td align="center" style="padding:16px 8px">
<!--[if mso]><table role="presentation" width="640" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:640px">
<tr><td style="padding:20px;border-top:5px solid #1246a5;border-bottom:1px solid #dce4ed">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="padding-right:14px"><img src="{LOGOS}/logo-2nv-header.png" alt="2NV" width="48" style="display:block;height:auto;border:0"></td>
<td width="1" style="border-left:1px solid #c4d2e1">&nbsp;</td>
<td style="padding-left:14px"><img src="{LOGOS}/logo-alpina-header.png" alt="Alpina" width="78" style="display:block;height:auto;border:0"></td>
</tr></table>
<h1 style="font-size:24px;line-height:1.25;margin:12px 0 4px">Plan semanal RPA Alpina</h1>
<p style="font-size:13px;color:#435973;margin:0">Semana del {monday:%d/%m/%Y} al {friday:%d/%m/%Y}</p>
</td></tr>
<tr><td style="padding:16px 20px 6px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f7fb"><tr>
<td width="50%" style="padding:10px 12px;border-right:1px solid #dce4ed"><strong style="font-size:22px;color:#1246a5">{active_projects}</strong><br><span style="font-size:12px">Proyectos con actividad</span></td>
<td width="50%" style="padding:10px 12px"><strong style="font-size:22px;color:#087f72">{len(deliveries)}</strong><br><span style="font-size:12px">Entregas e hitos</span></td>
</tr></table>
<h2 style="font-size:17px;margin:16px 0 4px">Entregas e hitos de la semana</h2>
{render_deliveries(deliveries)}
<h2 style="font-size:17px;margin:16px 0 8px">Resumen por proyecto</h2>
{sections}
<p style="margin:14px 0"><a href="{DASHBOARD_URL}" style="color:#1246a5;font-size:14px;font-weight:700">Ver tareas en el Dashboard</a></p>
</td></tr>
<tr><td bgcolor="#edf3f8" style="padding:16px 20px;border-top:1px solid #dce4ed;font-size:12px;line-height:1.5;color:#435973">
<p style="margin:8px 0 0">Quedo atento a los comentarios,<br><b>PMAUTOMATION</b></p>
</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>"""
    return subject, html, task_count


def main():
    parser = argparse.ArgumentParser(description="Genera el reporte semanal HTML sin enviar correos.")
    parser.add_argument("--date", type=date.fromisoformat, help="Fecha de corte para validar una semana.")
    parser.add_argument("--output-dir", type=Path, help="Directorio aislado para la vista previa.")
    args = parser.parse_args()
    if args.date and not args.output_dir:
        parser.error("--date requiere --output-dir para no sobrescribir el reporte activo.")
    output = args.output_dir or BASE
    output.mkdir(parents=True, exist_ok=True)

    def log(message):
        with (output / "reporte_semanal.log").open("a", encoding="utf-8") as file:
            file.write(f"[{datetime.now(BOGOTA):%Y-%m-%d %H:%M:%S}] {message}\n")

    try:
        log("=== INICIO REPORTE SEMANAL ===")
        url = API_URL + "?v=" + str(int(datetime.now(BOGOTA).timestamp()))
        request = Request(url, headers={"Cache-Control": "no-cache", "Pragma": "no-cache"})
        with urlopen(request, timeout=15) as response:
            data = json.load(response)
        subject, html, task_count = build_email(data, args.date or datetime.now(BOGOTA).date())
        for name, content in (("reporte_semanal.html", html), ("asunto_semanal.txt", subject)):
            destination = output / name
            temp = destination.with_suffix(destination.suffix + ".tmp")
            temp.write_text(content, encoding="utf-8")
            temp.replace(destination)
        log(f"ASUNTO_GENERADO={subject}")
        log(f"=== FIN OK REPORTE SEMANAL: {task_count} tareas ===")
        print(f"OK | Reporte semanal generado con {task_count} tareas")
        return 0
    except Exception:
        log(traceback.format_exc())
        print(f"ERROR: No se pudo generar el reporte semanal; revisa {output / 'reporte_semanal.log'}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
