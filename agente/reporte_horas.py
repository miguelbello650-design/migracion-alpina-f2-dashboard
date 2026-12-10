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
    soporte = float(bloques.get("Soporte", rh.get("soporte", 0)))
    actualizacion = float(bloques.get("Actualización PDD", 0))
    actividades = float(bloques.get("Actividades adicionales", 0))

    if contratadas <= 0:
        raise Exception("La API no devolvio reporteHoras.contratadas valido")
    bloques_total = sum(float(bloques.get(k, 0)) for k in ("Desarrollo", "Soporte", "Actualización PDD", "Actividades adicionales"))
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
    contract_cards_html = ''.join(
        '<div style="flex:1;min-width:180px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;text-align:left"><div style="font-size:11px;color:#64748b;font-weight:700">CONTRATO %s</div><div style="font-size:17px;color:#1e3a5f;font-weight:800;margin-top:3px">%s</div><div style="font-size:12px;color:#475569;margin-top:5px">%s</div></div>' % (
            c.get("numero"),
            "Pendiente" if c.get("horas") is None else "%.1f h · %.1f%%" % (float(c.get("horas", 0)), float(c.get("porcentaje", 0))),
            html_lib.escape(c.get("estado", ""))
        ) for c in contratos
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

    html = """<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f7fc;font-family:Arial,sans-serif">

<div style="max-width:600px;margin:30px auto;background:#fff;border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,0.08);padding:32px 24px;text-align:center">

<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto 16px">
<tr>
<td style="padding-right:14px"><img src="%s" alt="2NV" width="48" style="display:block;height:auto;border:0"></td>
<td style="border-left:1px solid #d1d9e6;height:32px;width:1px"></td>
<td style="padding-left:14px"><img src="%s" alt="Alpina" width="78" style="display:block;height:auto;border:0"></td>
</tr>
</table>

<h2 style="font-size:20px;color:%s;font-weight:700;margin:0 0 4px">%s</h2>

<p style="font-size:13px;color:#94a3b8;margin:0 0 20px">%s</p>

<div style="max-width:100%%;margin:20px auto">
<div style="height:20px;background:#e2e8f0;border-radius:10px;overflow:hidden;display:flex">
<div style="height:100%%;width:%.1f%%;background:#0033a0"></div>
<div style="height:100%%;width:%.1f%%;background:#10b981"></div>
</div>
</div>

<div style="display:flex;justify-content:center;gap:24px;font-size:13px;color:#475569;margin:12px 0;flex-wrap:wrap">

<div>
<span style="display:inline-block;width:10px;height:10px;border-radius:50%%;background:#1e3a5f;margin-right:6px;vertical-align:middle"></span>
Contratadas <strong style="color:#1e293b">%.1f h</strong>
</div>

<div>
<span style="display:inline-block;width:10px;height:10px;border-radius:50%%;background:#0033a0;margin-right:6px;vertical-align:middle"></span>
Consumidas <strong style="color:#1e293b">%.1f h</strong>
</div>

<div>
<span style="display:inline-block;width:10px;height:10px;border-radius:50%%;background:#10b981;margin-right:6px;vertical-align:middle"></span>
Restantes <strong style="color:#1e293b">%.1f h</strong>
</div>

</div>

<div style="display:flex;justify-content:center;gap:12px;font-size:13px;color:#475569;margin:16px 0 0;flex-wrap:wrap">

<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 14px">
Desarrollo <strong style="color:#1e293b">%.1f h</strong>
</div>

<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 14px">
Soporte <strong style="color:#1e293b">%.1f h</strong>
</div>

<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 14px">
Actualización PDD <strong style="color:#1e293b">%.1f h</strong>
</div>

<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 14px">
Actividades adicionales <strong style="color:#1e293b">%.1f h</strong>
</div>

</div>

<h3 style="font-size:14px;color:#1e3a5f;text-align:left;margin:20px 0 8px">Consumo por contrato</h3>
<div style="display:flex;gap:10px;flex-wrap:wrap">%s</div>

<h3 style="font-size:14px;color:#1e3a5f;text-align:left;margin:20px 0 8px">Horas por mes</h3>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%%;border-collapse:collapse;text-align:left;font-size:12px;color:#475569">
<tr><th style="padding:7px 8px;text-align:left;border-bottom:1px solid #cbd5e1">Periodo</th><th style="padding:7px 8px;text-align:right;border-bottom:1px solid #cbd5e1">Horas</th><th style="padding:7px 8px;text-align:right;border-bottom:1px solid #cbd5e1">Acumulado</th></tr>
%s
</table>

%s

<hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0 14px">

<p style="font-size:12px;color:#94a3b8;margin:0">
Seguimiento: El detalle de horas se actualiza semanalmente en el Dashboard.
</p>

<p style="font-size:12px;color:#94a3b8;margin:8px 0 0">
Quedo atento a los comentarios,<br>
<b>PMAUTOMATION</b>
</p>

</div>
</body>
</html>""" % (
        LOGO_2NV_URL,
        LOGO_ALPINA_URL,
        color_titulo,
        titulo,
        now,
        pct,
        max(0, 100 - pct),
        contratadas,
        total,
        restantes,
        desarrollo,
        soporte,
        actualizacion,
        actividades,
        contract_cards_html,
        monthly_html,
        mensaje
    )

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
        "%.1f h" % total,
        "%.1f h" % restantes,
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
