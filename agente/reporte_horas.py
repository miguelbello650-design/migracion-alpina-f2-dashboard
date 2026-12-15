print("Script iniciado...", flush=True)

import sys
import os
import json
import traceback
import getpass
import html as html_lib
from datetime import datetime

BASE = r"C:\Users\2NV\Desktop\Prueba de IPM\agente"
LOG = os.path.join(BASE, "reporte_horas.log")
API_URL = "http://127.0.0.1:3000/api/data"  # Fuente viva del dashboard local
LOGO_2NV_URL = "https://miguelbello650-design.github.io/migracion-alpina-f2-dashboard/assets/logos/logo-2nv-header.png"
LOGO_ALPINA_URL = "https://miguelbello650-design.github.io/migracion-alpina-f2-dashboard/assets/logos/logo-alpina-header.png"

os.makedirs(BASE, exist_ok=True)

def log_msg(msg):
    try:
        with open(LOG, "a", encoding="utf-8") as f:
            f.write("[%s] %s\n" % (datetime.now().strftime("%Y-%m-%d %H:%M:%S"), msg))
    except Exception as e:
        print("  [log_msg fallo]: %s" % e, flush=True)

def write_atomic(path, content):
    # Reemplaza el archivo completo para que Outlook nunca lea un HTML parcial.
    tmp_path = path + ".tmp"
    with open(tmp_path, "w", encoding="utf-8") as f:
        f.write(content)
    os.replace(tmp_path, path)

def format_hours(hours):
    value = f"{float(hours):.2f}"
    return value[:-1] if value.endswith("0") else value

def progress_bar(percent, height):
    width = min(100, max(0, percent))
    cells = ""
    for share, color in ((width, "#1246a5"), (100 - width, "#13ad80")):
        if share:
            cells += (
                f'<td width="{share:.1f}%" height="{height}" bgcolor="{color}" '
                f'style="width:{share:.1f}%;height:{height}px;background-color:{color};'
                'font-size:1px;line-height:1px">&nbsp;</td>'
            )
    return f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>{cells}</tr></table>'


def metric_cell(label, hours, color):
    return (
        '<td width="33%" valign="top" bgcolor="#f4f7fa" '
        f'style="padding:11px 8px;border-top:3px solid {color};border-right:2px solid #ffffff;">'
        f'<div style="font-size:12px;color:#435973">{label}</div>'
        f'<strong style="font-size:17px;color:#192e49">{format_hours(hours)} h</strong></td>'
    )


def block_cell(label, hours):
    return (
        '<td width="50%" valign="top" bgcolor="#f4f7fa" '
        'style="padding:8px;border:2px solid #ffffff;">'
        f'<div style="font-size:12px;color:#435973">{label}</div>'
        f'<strong style="font-size:15px;color:#192e49">{format_hours(hours)} h</strong></td>'
    )


def contract_card(contract):
    number = contract.get("numero")
    percent = float(contract.get("porcentaje", 0))
    state = "Consumido en su totalidad" if number == 1 else html_lib.escape(contract.get("estado", ""))
    accent = "#0d8765" if percent >= 100 else "#1246a5"
    return (
        '<!--[if mso]><td width="286" valign="top"><![endif]-->'
        '<div style="display:inline-block;width:100%;max-width:286px;vertical-align:top;text-align:left;">'
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>'
        '<td style="padding:4px;">'
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">'
        f'<tr><td bgcolor="#f4f7fa" style="padding:13px;border-left:3px solid {accent};">'
        f'<div style="font-size:12px;color:#435973;font-weight:700">CONTRATO {number}</div>'
        f'<div style="font-size:17px;color:#192e49;font-weight:700;margin:4px 0 8px">{float(contract["horas"]):.1f} h · {percent:.1f}%</div>'
        f'{progress_bar(percent if contract["horas"] else 0, 8)}'
        f'<div style="font-size:13px;color:#192e49;margin:8px 0 3px">{format_hours(contract.get("consumidas", 0))} h consumidas</div>'
        f'<div style="font-size:12px;color:#435973">{state}</div>'
        '</td></tr></table></td></tr></table></div><!--[if mso]></td><![endif]-->'
    )

log_msg("=== INICIO ===")
log_msg("Usuario ejecutando: %s" % getpass.getuser())
log_msg("Python ejecutable: %s" % sys.executable)
log_msg("Directorio actual: %s" % os.getcwd())
SOURCE_URL = API_URL + "?v=" + str(int(datetime.now().timestamp()))
log_msg("SOURCE_URL: %s" % SOURCE_URL)

data = None

try:
    import requests
    log_msg("Intentando con requests...")
    resp = requests.get(SOURCE_URL, headers={"Cache-Control": "no-cache", "Pragma": "no-cache"}, timeout=15)
    log_msg("Status Code: %s" % resp.status_code)
    resp.raise_for_status()
    data = resp.json()
    log_msg("requests OK")
except Exception as e1:
    log_msg("requests fallo: %s" % str(e1))
    try:
        import urllib.request
        log_msg("Fallback con urllib...")
        request = urllib.request.Request(SOURCE_URL, headers={"Cache-Control": "no-cache", "Pragma": "no-cache"})
        with urllib.request.urlopen(request, timeout=15) as f:
            data = json.loads(f.read().decode("utf-8"))
        log_msg("urllib OK")
    except Exception as e2:
        log_msg("urllib tambien fallo: %s" % str(e2))
        data = None

if data is None:
    log_msg("ERROR: data es None")
    print("ERROR: No se pudieron obtener datos de la API. Revisa %s" % LOG)
    sys.exit(1)

try:
    # =========================
    # DATOS DIRECTOS DEL DASHBOARD
    # Grafica: Horas Contratadas vs Horas Restantes
    # =========================

    rh = data.get("reporteHoras", {})

    total_global = float(rh.get("consumidas", 0))
    contratos = rh.get("contratos", [])
    contrato_actual = next((c for c in contratos if c.get("numero") == 2), None) if contratos and contratos[0].get("consumidas", 0) >= contratos[0].get("horas", 0) else (contratos[0] if contratos else None)
    if not contrato_actual or contrato_actual.get("horas") in (None, 0):
        raise Exception("La API no devolvio un contrato vigente con horas validas")
    contratadas = float(contrato_actual["horas"])
    total = float(contrato_actual.get("consumidas", 0))
    restantes = max(0, contratadas - total)
    pct = (total / contratadas) * 100
    bloques = rh.get("bloques", {})
    desarrollo = float(bloques.get("Desarrollo", rh.get("desarrollo", 0)))
    migracion_orion = float(bloques.get("Migración Orión", 0))
    soporte = float(bloques.get("Soporte", rh.get("soporte", 0)))
    actualizacion = float(bloques.get("Actualización PDD", 0))
    actividades = float(bloques.get("Actividades adicionales", 0))

    if contratadas <= 0:
        raise Exception("La API no devolvio reporteHoras.contratadas valido")
    bloques_total = desarrollo + migracion_orion + soporte + actualizacion + actividades
    if abs(bloques_total - total_global) > 0.05:
        raise Exception("El desglose de bloques no coincide con reporteHoras.consumidas")

    log_msg("Datos tomados directamente de reporteHoras")
    log_msg("HORAS_CONTRATADAS=%.1f" % contratadas)
    log_msg("HORAS_CONSUMIDAS=%.1f" % total)
    log_msg("HORAS_RESTANTES=%.1f" % restantes)
    log_msg("HORAS_DESARROLLO=%.1f" % desarrollo)
    log_msg("HORAS_SOPORTE=%.1f" % soporte)
    log_msg("PORCENTAJE=%.1f%%" % pct)

    monthly_rows = rh.get("mensuales", [])
    monthly_html = ''.join(
        '<tr><td style="padding:7px 8px;border-top:1px solid #e2e8f0">%s</td><td style="padding:7px 8px;border-top:1px solid #e2e8f0;text-align:right">%.1f h</td><td style="padding:7px 8px;border-top:1px solid #e2e8f0;text-align:right">%.1f h</td></tr>' % (
            html_lib.escape(row.get("month", "")), float(row.get("total", 0)), sum(float(item.get("total", 0)) for item in monthly_rows[:index + 1])
        ) for index, row in enumerate(monthly_rows) if float(row.get("total", 0)) > 0
    )
    cards = [contract_card(c) for c in contratos if c.get("horas") is not None]
    contract_cards_html = "".join(
        '<div style="text-align:center;font-size:0">'
        '<!--[if mso]><table role="presentation" width="572" align="center" cellpadding="0" cellspacing="0" border="0"><tr><![endif]-->'
        + "".join(cards[i:i + 2])
        + '<!--[if mso]></tr></table><![endif]--></div>'
        for i in range(0, len(cards), 2)
    )

    now = datetime.now().strftime("%d/%m/%Y")

    if pct >= 100:
        titulo = "Alerta: horas contratadas agotadas"
        color_titulo = "#d9534f"
        mensaje = '<p style="color:#d9534f;font-weight:700;font-size:14px;margin:16px 0 0">Las horas contratadas se han agotado. Exceso: %.1f h.</p>' % (total - contratadas)
    elif pct >= 80:
        titulo = "Alerta de consumo de horas"
        color_titulo = "#f0ad4e"
        mensaje = '<p style="color:#f0ad4e;font-weight:700;font-size:14px;margin:16px 0 0">El consumo supera el 80%%. Quedan %.1f h disponibles.</p>' % restantes
    else:
        titulo = "Reporte de consumo de horas RPA Alpina"
        color_titulo = "#1e3a5f"
        mensaje = ""

    html = f"""<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#eaf0f6;font-family:Arial,sans-serif;color:#192e49">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eaf0f6">
<tr><td align="center" style="padding:16px 8px">
<!--[if mso]><table role="presentation" width="640" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;max-width:640px">
<tr><td style="padding:20px 20px 16px;border-top:5px solid #1246a5;border-bottom:1px solid #dce4ed">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td style="padding-right:14px"><img src="{LOGO_2NV_URL}" alt="2NV" width="48" style="display:block;height:auto;border:0"></td>
<td style="border-left:1px solid #c4d2e1;height:32px;width:1px">&nbsp;</td>
<td style="padding-left:14px"><img src="{LOGO_ALPINA_URL}" alt="Alpina" width="78" style="display:block;height:auto;border:0"></td>
</tr>
</table>
<h1 style="font-size:24px;line-height:1.25;color:{color_titulo};margin:12px 0 4px">{titulo}</h1>
<p style="font-size:12px;color:#435973;margin:0">Corte · {now}</p>
</td></tr>
<tr><td style="padding:16px 20px 20px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td bgcolor="#eff5fb" style="padding:14px;border-left:4px solid #1246a5">
<div style="font-size:12px;color:#435973">CONTRATO {contrato_actual.get("numero")}</div>
<div style="font-size:36px;line-height:1.15;color:#133a72;font-weight:700">{pct:.1f}%</div>
<div style="font-size:12px;color:#435973;padding-bottom:10px">consumido</div>
{progress_bar(pct, 9)}
</td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td colspan="3" height="10" style="font-size:1px;line-height:1px">&nbsp;</td></tr>
<tr>
{metric_cell("Contratadas", contratadas, "#315774")}
{metric_cell("Consumidas", total, "#1246a5")}
{metric_cell("Restantes", restantes, "#13ad80")}
</tr>
</table>
<h2 style="font-size:16px;color:#192e49;margin:18px 0 6px">Desglose de horas</h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr>{block_cell("Desarrollo", desarrollo)}{block_cell("Soporte", soporte)}</tr>
<tr>{block_cell("Actualización PDD", actualizacion)}{block_cell("Actividades adicionales", actividades)}</tr>
<tr>{block_cell("Migración Orión", migracion_orion)}<td></td></tr>
</table>
<h2 style="font-size:16px;color:#192e49;margin:18px 0 5px">Consumo por contrato</h2>
{contract_cards_html}
{mensaje}
</td></tr>
<tr><td bgcolor="#edf3f8" style="border-top:2px solid #d1e0ed;padding:16px 20px;font-size:12px;line-height:1.5;color:#435973">
<p style="margin:0">Seguimiento: El detalle de horas se actualiza semanalmente en el Dashboard.</p>
<p style="margin:8px 0 0">Quedo atento a los comentarios,<br><b>PMAUTOMATION</b></p>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>"""

    asunto = "[IMPORTANTE] %s | %.1f%% consumido" % (titulo, pct)

    log_msg("ASUNTO_GENERADO=%s" % asunto)

    archivo_asunto = os.path.join(BASE, "asunto_horas.txt")
    archivo_html = os.path.join(BASE, "reporte_horas.html")

    write_atomic(archivo_asunto, asunto)
    write_atomic(archivo_html, html)

    # Verifica que el archivo que abrira Power Automate contiene la misma lectura.
    with open(archivo_html, "r", encoding="utf-8") as f:
        html_generado = f.read()
    valores_esperados = [
        format_hours(total) + " h",
        format_hours(restantes) + " h",
        "Consumo por contrato",
        "%.1f h" % desarrollo,
        "%.1f h" % soporte,
    ]
    if not all(valor in html_generado for valor in valores_esperados):
        raise Exception("El HTML generado no contiene todos los valores consultados")

    log_msg("Archivo asunto escrito: %s" % archivo_asunto)
    log_msg("Archivo html escrito y validado: %s" % archivo_html)
    log_msg("=== FIN OK ===")

    print("OK | %.1f%% consumido (%.1f/%.1f h)" % (pct, total, contratadas))
    sys.exit(0)

except Exception as e:
    log_msg("ERROR en procesamiento: %s" % str(e))
    log_msg("TRACEBACK:\n%s" % traceback.format_exc())
    print("ERROR: %s - Revisa %s" % (e, LOG))
    sys.exit(1)
