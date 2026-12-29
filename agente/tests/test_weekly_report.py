from datetime import date
from unittest import TestCase

from agente.enviar_semanal import ORION, build_email, collect_deliveries, collect_sections


class WeeklyReportTest(TestCase):
    def setUp(self):
        self.cutoff = date(2026, 12, 15)
        self.data = {
            "ganttDates": ["14-Dec-26", "15-Dec-26", "16-Dec-26"],
            "ganttRows": {
                "robotina": [
                    {"task": "Documentación", "fixedIdx": 0, "fixedEndIdx": 1, "inProgress": True},
                    {"task": "Sin jornada", "fixedIdx": 0, "fixedEndIdx": 1, "skipIndices": [0, 1]},
                    {"task": "Salida <producción>", "fixedIdx": 2, "milestone": True},
                ],
                "novapython": [{"task": "Plan reemplazado", "fixedIdx": 0}],
            },
            "migrationWorkdays": ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"],
            "migrationPlan": {key: {"tasks": []} for key in ORION},
        }
        self.data["migrationPlan"]["alpinacore"]["tasks"] = [
            {"task": "Pruebas del núcleo", "start": "2026-12-11", "end": "2026-12-14", "owner": "Mario Paz"}
        ]
        self.data["migrationPlan"]["novapython"]["tasks"] = [
            {"task": "Entrega <cliente>", "start": "2026-12-18", "end": "2026-12-21", "owner": "Laura Quintero"},
            {"task": "Sin fecha"},
        ]

    def test_merges_weekly_projects_without_legacy_orion_or_undated_tasks(self):
        groups, orion = collect_sections(self.data, self.cutoff)
        self.assertEqual(groups["Javier Gonzalez"][0][1][0][0], "Documentación")
        self.assertEqual(len(groups["Javier Gonzalez"][0][1]), 2)
        self.assertEqual(len(orion), 5)
        core = dict(orion)[ORION["alpinacore"]][0]
        nova = dict(orion)[ORION["novapython"]][0]
        self.assertEqual(core[1:], (date(2026, 12, 14), date(2026, 12, 14), "Finalizada", "Mario Paz"))
        self.assertEqual(nova[1:], (date(2026, 12, 18), date(2026, 12, 18), "Planificada", "Laura Quintero"))

    def test_highlights_only_deliveries_that_end_during_the_week(self):
        deliveries = collect_deliveries(self.data, self.cutoff)
        self.assertEqual(deliveries, [
            (date(2026, 12, 14), ORION["alpinacore"], "Entrega", "Finalizado"),
            (date(2026, 12, 16), "ROBOTINA", "Salida <producción>", "Programado"),
        ])

    def test_email_keeps_subject_and_signature_without_listing_tasks(self):
        subject, html, count = build_email(self.data, self.cutoff)
        self.assertEqual(subject, "Plan semanal RPA Alpina | Semana del 14/12 al 18/12")
        self.assertEqual(count, 4)
        for label in ["Migración Orión", *ORION.values(), "Salida &lt;producción&gt;", "PMAUTOMATION", "Ver tareas en el Dashboard"]:
            self.assertIn(label, html)
        for label in ["Plan reemplazado", "Sin jornada", "Sin fecha", "Documentación", "Entrega &lt;cliente&gt;"]:
            self.assertNotIn(label, html)

    def test_paused_tasks_are_not_announced(self):
        self.data["ganttRows"]["robotina"][2]["pending"] = True
        groups, _ = collect_sections(self.data, self.cutoff)
        self.assertEqual([task[0] for task in groups["Javier Gonzalez"][0][1]], ["Documentación"])
        self.assertNotIn("ROBOTINA", [delivery[1] for delivery in collect_deliveries(self.data, self.cutoff)])

    def test_started_delivery_stays_in_progress_after_its_date_until_completed(self):
        task = {"task": "Entrega", "start": "2026-12-14", "end": "2026-12-14", "startedOn": "2026-12-14", "progress": 50}
        self.data["migrationPlan"]["novapython"]["tasks"] = [task]
        for progress, section, delivery in ((50, "En curso", "En curso"), (100, "Finalizada", "Finalizado")):
            task["progress"] = progress
            _, orion = collect_sections(self.data, self.cutoff)
            self.assertEqual(dict(orion)[ORION["novapython"]][0][3], section)
            self.assertIn((date(2026, 12, 14), ORION["novapython"], "Entrega", delivery), collect_deliveries(self.data, self.cutoff))
